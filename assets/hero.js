/* Hero: a toy GPS-denied localization demo.
   Five UAVs take noisy range measurements to a hidden jammer (your cursor).
   A particle filter estimates where it is; the UAVs steer to surround the estimate.
   Not thesis code. It only shows the shape of the problem. */
(function () {
  'use strict';
  var canvas = document.getElementById('field');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var hero = canvas.parentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var N = 5;            // UAVs
  var M = 400;          // particles
  var PX_TO_M = 0.25;   // display scale for the ERR readout
  var W = 0, H = 0, dpr = 1;
  var colors = { accent: '#C6F432', alert: '#FF3D7F', ink: '#E9E6DC', muted: '#8A928B', line: '#222925' };

  var uav = [], jam = { x: 0, y: 0 }, est = { x: 0, y: 0, s: 40 };
  var px = new Float32Array(M), py = new Float32Array(M), pw = new Float32Array(M);
  var tx = new Float32Array(M), ty = new Float32Array(M);
  var meas = new Float32Array(N), sig = new Float32Array(N), dm = new Float32Array(N);
  var de = { x: 0, y: 0, s: 40 };   // smoothed estimate that is actually drawn
  var pointer = { x: 0, y: 0, last: -1e9 };
  var t = 0, lastTs = 0, measAcc = 0, hudAcc = 0, raf = 0, running = false;
  var grid = null;
  var hudErr = document.getElementById('hud-err');
  var hudFix = document.getElementById('hud-fix');

  function gauss() {
    var u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function readColors() {
    var s = getComputedStyle(document.documentElement);
    ['accent', 'alert', 'ink', 'muted', 'line'].forEach(function (k) {
      var v = s.getPropertyValue('--' + k).trim();
      if (v) colors[k] = v;
    });
  }
  function rgba(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function buildGrid() {
    grid = document.createElement('canvas');
    grid.width = W * dpr; grid.height = H * dpr;
    var g = grid.getContext('2d');
    g.scale(dpr, dpr);
    g.fillStyle = rgba(colors.muted, 0.28);
    var step = 48;
    for (var x = step / 2; x < W; x += step)
      for (var y = step / 2; y < H; y += step) g.fillRect(x - 0.5, y - 0.5, 1.5, 1.5);
  }


  // ---- topographic contour layer: built once per size, never animated ----
  var topo = null;
  function hash2(i, j, seed) {
    var h = (i * 374761393 + j * 668265263 + seed * 2147483647) | 0;
    h = (h ^ (h >>> 13)) * 1274126177 | 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vnoise(x, y, seed) {
    var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    var u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    var a = hash2(i, j, seed), b = hash2(i + 1, j, seed), c = hash2(i, j + 1, seed), d = hash2(i + 1, j + 1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function terrain(x, y) {
    var S = 1 / 340, v = 0, amp = 0.58, f = 1, tot = 0;
    for (var o = 0; o < 3; o++) { v += amp * vnoise(x * S * f + 11.3, y * S * f + 4.7, 7 + o); tot += amp; amp *= 0.5; f *= 2.1; }
    return v / tot;
  }
  function buildTopo() {
    topo = document.createElement('canvas');
    topo.width = W * dpr; topo.height = H * dpr;
    var g = topo.getContext('2d');
    g.scale(dpr, dpr);
    var cs = 7, nx = Math.ceil(W / cs) + 1, ny = Math.ceil(H / cs) + 1;
    var f = new Float32Array(nx * ny), i, j;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) f[j * nx + i] = terrain(i * cs, j * cs);
    var STEP = 0.034, norm = new Path2D(), idx = new Path2D();
    function lerp(l, a, b) { return (l - a) / (b - a); }
    for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
      var a = f[j * nx + i], b = f[j * nx + i + 1], c = f[(j + 1) * nx + i + 1], d = f[(j + 1) * nx + i];
      var lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      var x0 = i * cs, y0 = j * cs;
      for (var k = Math.ceil(lo / STEP); k * STEP <= hi; k++) {
        var L = k * STEP, path = (k % 5 === 0) ? idx : norm;
        var code = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (code === 0 || code === 15) continue;
        var T = [x0 + cs * lerp(L, a, b), y0], R = [x0 + cs, y0 + cs * lerp(L, b, c)],
            B = [x0 + cs * lerp(L, d, c), y0 + cs], Lf = [x0, y0 + cs * lerp(L, a, d)], seg = [];
        switch (code) {
          case 1: case 14: seg = [Lf, B]; break;
          case 2: case 13: seg = [B, R]; break;
          case 3: case 12: seg = [Lf, R]; break;
          case 4: case 11: seg = [T, R]; break;
          case 6: case 9: seg = [T, B]; break;
          case 7: case 8: seg = [T, Lf]; break;
          case 5: case 10:
            var hiC = (a + b + c + d) / 4 > L;
            seg = ((code === 5) === hiC) ? [T, Lf, B, R] : [T, R, Lf, B]; break;
        }
        for (var q = 0; q < seg.length; q += 2) { path.moveTo(seg[q][0], seg[q][1]); path.lineTo(seg[q + 1][0], seg[q + 1][1]); }
      }
    }
    g.lineCap = 'round';
    g.strokeStyle = rgba(colors.accent, 0.15); g.lineWidth = 1; g.stroke(norm);
    g.strokeStyle = rgba(colors.accent, 0.36); g.lineWidth = 1.4; g.stroke(idx);
    // quiet where the text sits (bottom-left), clearest top-right
    g.globalCompositeOperation = 'destination-in';
    var m = g.createLinearGradient(0, H, W, 0);
    m.addColorStop(0, 'rgba(0,0,0,0.22)'); m.addColorStop(0.5, 'rgba(0,0,0,0.7)'); m.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = m; g.fillRect(0, 0, W, H);
  }

  function resize(keepState) {
    var r = hero.getBoundingClientRect();
    var nw = Math.max(320, Math.round(r.width)), nh = Math.max(320, Math.round(r.height));
    var ow = W, oh = H;
    if (keepState && nw === W && nh === H) return;
    W = nw; H = nh;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readColors();
    buildGrid(); buildTopo();
    if (keepState && ow && oh) {
      var fx = W / ow, fy = H / oh;
      uav.forEach(function (u) { u.x *= fx; u.y *= fy; u.trail.length = 0; });
      for (var i = 0; i < M; i++) { px[i] *= fx; py[i] *= fy; }
      jam.x *= fx; jam.y *= fy; est.x *= fx; est.y *= fy;
    } else init();
  }

  function init() {
    uav.length = 0;
    var cx = W * 0.5, cy = H * 0.45, R = Math.min(W, H) * 0.28;
    for (var i = 0; i < N; i++) {
      var a = i * 2 * Math.PI / N;
      uav.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, vx: 0, vy: 0, trail: [] });
    }
    jam.x = cx; jam.y = cy; est.x = cx; est.y = cy; de.x = cx; de.y = cy; de.s = 40;
    for (var j = 0; j < M; j++) { px[j] = Math.random() * W; py[j] = Math.random() * H; pw[j] = 1 / M; }
  }

  function autoTarget() {
    return { x: W * (0.5 + 0.3 * Math.sin(t * 0.11)), y: H * (0.42 + 0.2 * Math.sin(t * 0.15 + 1.2)) };
  }

  function measure() {
    for (var i = 0; i < N; i++) {
      var d = Math.hypot(uav[i].x - jam.x, uav[i].y - jam.y);
      sig[i] = 5 + 0.035 * d;
      meas[i] = Math.max(1, d + gauss() * sig[i]);
    }
    // predict + weight
    var maxLog = -1e30, i2, k;
    for (k = 0; k < M; k++) {
      px[k] += gauss() * 5; py[k] += gauss() * 5;
      if (px[k] < 0) px[k] = 0; else if (px[k] > W) px[k] = W;
      if (py[k] < 0) py[k] = 0; else if (py[k] > H) py[k] = H;
      var ll = 0;
      for (i2 = 0; i2 < N; i2++) {
        var dd = Math.hypot(px[k] - uav[i2].x, py[k] - uav[i2].y);
        var z = (dd - meas[i2]) / sig[i2];
        ll -= 0.5 * z * z;
      }
      pw[k] = ll;
      if (ll > maxLog) maxLog = ll;
    }
    var sum = 0;
    for (k = 0; k < M; k++) { pw[k] = Math.exp(pw[k] - maxLog); sum += pw[k]; }
    var ess = 0;
    for (k = 0; k < M; k++) { pw[k] /= sum; ess += pw[k] * pw[k]; }
    ess = 1 / ess;
    // estimate
    var mx = 0, my = 0;
    for (k = 0; k < M; k++) { mx += px[k] * pw[k]; my += py[k] * pw[k]; }
    var vr = 0;
    for (k = 0; k < M; k++) vr += pw[k] * ((px[k] - mx) * (px[k] - mx) + (py[k] - my) * (py[k] - my));
    est.x += (mx - est.x) * 0.5; est.y += (my - est.y) * 0.5; est.s = Math.sqrt(vr);
    // systematic resampling when degenerate
    if (ess < M * 0.5) {
      var u0 = Math.random() / M, c = pw[0], idx = 0;
      for (k = 0; k < M; k++) {
        var u = u0 + k / M;
        while (u > c && idx < M - 1) { idx++; c += pw[idx]; }
        tx[k] = px[idx]; ty[k] = py[idx];
      }
      for (k = 0; k < M; k++) {
        px[k] = tx[k]; py[k] = ty[k]; pw[k] = 1 / M;
      }
      // recovery: a few random particles in case the source jumped
      for (k = 0; k < M * 0.04; k++) { px[k] = Math.random() * W; py[k] = Math.random() * H; }
    }
  }

  function step(dt) {
    t += dt;
    var tgt = pointerActive() ? pointer : autoTarget();
    var k = Math.min(1, dt * 3);
    jam.x += (tgt.x - jam.x) * k; jam.y += (tgt.y - jam.y) * k;

    var m = Math.min(W, H);
    for (var i = 0; i < N; i++) {
      var a = i * 2 * Math.PI / N + t * 0.09;
      var R = 0.2 * m + 0.05 * m * Math.sin(t * 0.5 + i * 1.3);
      var gx = Math.min(W - 24, Math.max(24, est.x + Math.cos(a) * R * 1.3));
      var gy = Math.min(H - 24, Math.max(24, est.y + Math.sin(a) * R));
      var u = uav[i], f = Math.min(1, dt * 0.55);
      var nx = u.x + (gx - u.x) * f, ny = u.y + (gy - u.y) * f;
      u.vx = nx - u.x; u.vy = ny - u.y; u.x = nx; u.y = ny;
      u.trail.push(nx, ny);
      if (u.trail.length > 90) u.trail.splice(0, 2);
    }
    measAcc += dt;
    while (measAcc >= 0.05) { measAcc -= 0.05; measure(); }
    var sr = Math.min(1, dt * 2), se = Math.min(1, dt * 5);
    for (i = 0; i < N; i++) dm[i] += (meas[i] - dm[i]) * sr;
    de.x += (est.x - de.x) * se; de.y += (est.y - de.y) * se; de.s += (est.s - de.s) * sr;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (topo) ctx.drawImage(topo, 0, 0, W, H);
    if (grid) ctx.drawImage(grid, 0, 0, W, H);
    var i, k;

    // jammer: two slow, faint alarm rings
    for (i = 0; i < 2; i++) {
      var ph = ((t * 0.16 + i / 2) % 1);
      ctx.strokeStyle = rgba(colors.alert, 0.2 * (1 - ph));
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(jam.x, jam.y, 8 + ph * 64, 0, 6.2832); ctx.stroke();
    }
    ctx.fillStyle = rgba(colors.alert, 0.9);
    ctx.beginPath(); ctx.arc(jam.x, jam.y, 2.6, 0, 6.2832); ctx.fill();

    // range rings (smoothed so they glide instead of twitching)
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(colors.accent, 0.14);
    for (i = 0; i < N; i++) { ctx.beginPath(); ctx.arc(uav[i].x, uav[i].y, dm[i], 0, 6.2832); ctx.stroke(); }

    // soft uncertainty halo instead of a flickering particle cloud
    var hr = Math.max(18, Math.min(80, de.s * 1.6));
    var g = ctx.createRadialGradient(de.x, de.y, 0, de.x, de.y, hr);
    g.addColorStop(0, rgba(colors.accent, 0.22)); g.addColorStop(1, rgba(colors.accent, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(de.x, de.y, hr, 0, 6.2832); ctx.fill();

    // trails + UAVs
    for (i = 0; i < N; i++) {
      var u = uav[i], tr = u.trail;
      if (tr.length > 4) {
        ctx.strokeStyle = rgba(colors.ink, 0.1); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tr[0], tr[1]);
        for (k = 2; k < tr.length; k += 2) ctx.lineTo(tr[k], tr[k + 1]);
        ctx.stroke();
      }
      var ang = Math.atan2(u.vy, u.vx || 0.0001);
      ctx.save(); ctx.translate(u.x, u.y); ctx.rotate(ang);
      ctx.fillStyle = rgba(colors.ink, 0.85);
      ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, 5); ctx.lineTo(-2, 0); ctx.lineTo(-5, -5); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = colors.muted; ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.fillText('U' + (i + 1), u.x + 10, u.y - 8);
    }

    // error vector + steady crosshair
    ctx.setLineDash([3, 5]); ctx.strokeStyle = rgba(colors.alert, 0.45); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(de.x, de.y); ctx.lineTo(jam.x, jam.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = rgba(colors.accent, 0.9); ctx.lineWidth = 1.2;
    var r = 11;
    ctx.beginPath(); ctx.arc(de.x, de.y, r, 0, 6.2832); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(de.x - r - 7, de.y); ctx.lineTo(de.x - r + 4, de.y);
    ctx.moveTo(de.x + r - 4, de.y); ctx.lineTo(de.x + r + 7, de.y);
    ctx.moveTo(de.x, de.y - r - 7); ctx.lineTo(de.x, de.y - r + 4);
    ctx.moveTo(de.x, de.y + r - 4); ctx.lineTo(de.x, de.y + r + 7);
    ctx.stroke();
  }

  function updateHud() {
    var e = Math.hypot(de.x - jam.x, de.y - jam.y);
    if (hudErr) hudErr.textContent = (e * PX_TO_M).toFixed(1) + ' m';
    if (hudFix) {
      var ok = e < 26;
      hudFix.textContent = ok ? 'LOCKED' : 'SEARCHING';
      hudFix.className = ok ? 'ok' : '';
    }
  }

  function frame(ts) {
    if (!running) return;
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    step(dt); draw();
    hudAcc += dt;
    if (hudAcc > 0.7) { hudAcc = 0; updateHud(); }
    raf = requestAnimationFrame(frame);
  }

  function start() { if (running || reduce) return; running = true; lastTs = 0; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function staticFrame() {
    for (var s = 0; s < 160; s++) { t += 0.05; stepNoPointer(); }
    for (var q = 0; q < N; q++) dm[q] = meas[q];
    de.x = est.x; de.y = est.y; de.s = est.s;
    draw(); updateHud();
  }
  function stepNoPointer() {
    var a = autoTarget(); jam.x = a.x; jam.y = a.y;
    var m = Math.min(W, H);
    for (var i = 0; i < N; i++) {
      var an = i * 2 * Math.PI / N + t * 0.09, R = 0.2 * m;
      var u = uav[i];
      u.x += (est.x + Math.cos(an) * R * 1.3 - u.x) * 0.1; u.y += (est.y + Math.sin(an) * R - u.y) * 0.1;
    }
    measure();
  }

  /* Pointer = the jammer. After 2.5 s without movement it wanders on its own path. */
  function pointerActive() { return pointer.last > 0 && performance.now() - pointer.last < 2500; }
  function onMove(e) {
    var r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    pointer.last = performance.now();
  }
  readColors();
  resize(false);
  hero.addEventListener('pointermove', onMove, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(function () { resize(true); if (reduce) { staticFrame(); } }).observe(hero);
  else window.addEventListener('resize', function () { resize(true); });

  document.addEventListener('themechange', function () { readColors(); buildGrid(); buildTopo(); if (reduce) draw(); });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : (inView && start()); });
  var inView = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; inView ? start() : stop(); }, { threshold: 0.01 }).observe(hero);
  }
  if (reduce) staticFrame(); else start();
})();
