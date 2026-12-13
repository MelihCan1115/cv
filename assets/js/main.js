/* UI: i18n (EN default, TR), live GitHub projects, vCard/QR/share, scroll effects, command palette. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
    sget: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  var SITE = 'https://melihcan1115.github.io/cv/';
  var GH_USER = 'MelihCan1115';
  var PROFILE = 'https://github.com/' + GH_USER;
  var mail = ['mcan.kok.1115', 'gmail.com'].join('@');

  /* ── Turkish strings. English lives in the HTML itself (SEO, no-JS). ── */
  var TR = {
    'skip': 'İçeriğe geç',
    'nav.about': 'hakkında', 'nav.research': 'araştırma', 'nav.experience': 'deneyim',
    'nav.projects': 'projeler', 'nav.stack': 'teknolojiler', 'nav.education': 'eğitim', 'nav.contact': 'iletişim',
    'pal.open': 'Komut paletini aç', 'pal.ph': 'Şuraya git…', 'pal.help': '↑ ↓ gezin · Enter çalıştır · Esc kapat',
    'lang.aria': 'EN: dili İngilizceye çevir',
    'hud.title': 'Canlı demo: GPS kesintisinde konum kestirimi',
    'hud.hint': 'İmleci hareket ettir. Karıştırıcı (jammer) sensin.',
    'hero.tag': 'Sinyal kesildiğinde bile <em>çalışmaya devam eden</em> yazılımlar geliştiriyorum.',
    'who.role': 'Yazılım ve yapay zeka mühendisi', 'who.now': 'Yüksek lisans tezi · PenguSoftech kurucusu',
    'who.focus': 'GPS kesintisinde İHA navigasyonu, jammer konum kestirimi', 'who.base': 'Konya, Türkiye',
    'hero.cv': 'CV’yi indir', 'hero.proj': 'Projeleri gör',
    'about.title': 'Hakkında',
    'about.p1': 'Elektrik-elektronik ve bilgisayar mühendisliği geçmişine sahip bir yazılım mühendisi ve yüksek lisans araştırmacısıyım.',
    'about.p2': 'Yazılım ve yapay zeka ürün stüdyosu PenguSoftech’i yönetiyor, orada TactiCS’i geliştiriyorum. Bununla birlikte bilgisayar mühendisliği yüksek lisansımı yapıyorum: GPS kesildiğinde uçmaya devam eden dronlar ve kesintiye yol açan jammer’ların yerini bulma üzerine çalışıyorum.',
    'about.p3': 'Elektronikle başladım, bu yüzden sistemi bütün olarak düşünürüm: sinyal, sensör, gömülü yazılım, backend, uygulama.',
    'f.studio': 'Stüdyo', 'f.uni': 'Üniversite', 'f.lang': 'Diller', 'f.langv': 'Türkçe (ana dil) · İngilizce (B1)',
    'f.goal': 'Hedef', 'f.goalv': 'Savunma ve havacılık için otonom yapay zeka',
    'res.title': 'Araştırma',
    'res.h': 'GPS kesintili ortamda İHA navigasyonu ve jammer konum kestirimi',
    'res.p1': 'Selçuk Üniversitesi’ndeki yüksek lisans tezimde (2025–2027), GPS’in olmadığı ortamlarda sinyal karıştırıcının (jammer) konumunu kestirmek ve İHA yörüngelerini en iyilemek için pekiştirmeli öğrenme kullanıyorum.',
    'res.p2': 'Sayfanın üstündeki animasyon, bu site için yazdığım, parçacık süzgeçli basit bir üç noktadan konum bulma modelidir. Tez kodu değildir. Problemin şeklini gösterir: gürültülü mesafe ölçümleri, gizli bir kaynak ve onu daha iyi görmek için hareket eden araçlar.',
    'res.meta': 'Tez başlığı: Otonom İHA’larda Pekiştirmeli Öğrenme ile Jammer Konum Kestirimi ve Yörünge Optimizasyonu',
    'exp.title': 'Deneyim',
    'exp1.when': 'Tem 2025 — Devam ediyor', 'exp1.role': 'Kurucu', 'exp1.org': '· Konya, uzaktan',
    'exp1.p': 'Yazılım ve yapay zeka ürünleri geliştiren bir ürün stüdyosu. TactiCS, mobil uygulamalar ve backend sistemlerinin mühendisliğini yürütüyor, stüdyonun uzun vadeli teknoloji bahislerini yönetiyorum.',
    'exp2.when': 'Şub 2025 — Haz 2025', 'exp2.role': 'Ar-Ge Mühendisi', 'exp2.org': '· Tam zamanlı, Konya',
    'exp2.l1': 'TÜBİTAK 2209 Otomatik Tartım ve Ayırma Sistemi için gömülü arayüz sistemini geliştirdim.',
    'exp2.l2': 'TÜBİTAK 2215 Süt Analizi Sistemi için izleme, kayıt ve görselleştirme yapan Windows Forms uygulamasını tasarladım.',
    'exp2.l3': 'UART haberleşmesini yerel bir MS SQL Server veritabanıyla entegre ettim.',
    'exp3.when': 'Şub 2024 — May 2024', 'exp3.role': 'Ar-Ge Mühendisliği Stajyeri', 'exp3.org': '· Konya',
    'exp3.l1': 'CAN-Bus üzerinde çalışan bir telsiz prototipi geliştirdim.',
    'exp3.l2': 'STM32 ve MEMS mikrofon ile ses işleme algoritmalarını optimize ettim.',
    'exp3.l3': 'ESP32 ve MAX98357A ile I2S üzerinden Bluetooth tabanlı dijital-analog ses hattı kurdum.',
    'exp3.l4': 'Arduino Pro Micro tabanlı bir makro klavyeyi Windows uygulamasıyla birlikte geliştirdim. 2.000’den fazla bileşenli SMT PCB prototiplerinin montaj ve testine katıldım.',
    'exp4.when': 'Tem 2023', 'exp4.role': 'Bilgisayar Mühendisliği Stajyeri', 'exp4.org': '· İstanbul',
    'exp4.p': 'Fuar personelinin randevu, tanıtım ve müşteri yönetimini dijitalleştiren bir mobil uygulama üzerinde çalıştım. Kotlin ile Android arayüzüyle başladım, sonra Flutter’a geçişe katkı verdim. Bulut verisi ve senkronizasyon için Firebase kullandım.',
    'exp5.when': 'Tem 2023 — Ağu 2023', 'exp5.role': 'Bilgisayar Mühendisliği Stajyeri', 'exp5.org': '· İstanbul',
    'exp5.p': 'Flutter ile mobil uygulama geliştirme.',
    'proj.title': 'Projeler', 'fl.all': 'tümü', 'fl.product': 'ürün', 'fl.tools': 'araçlar', 'fl.hardware': 'donanım',
    'more.h': 'GitHub’da ayrıca',
    'stack.title': 'Teknolojiler',
    'st.lang': 'Diller', 'st.app': 'Uygulama ve backend', 'st.emb': 'Gömülü ve donanım', 'st.ai': 'Yapay zeka ve simülasyon',
    'st.rl': 'Pekiştirmeli öğrenme', 'st.tools': 'Araçlar',
    'edu.title': 'Eğitim ve belgeler',
    'e1.when': '2025 — 2027 (beklenen)', 'e1.h': 'Bilgisayar Müh. Yüksek Lisans (tezli)', 'e1.o': 'Selçuk Üniversitesi · Not ortalaması 96,42 / 100',
    'e2.h': 'Bilgisayar Mühendisliği (çift anadal)', 'e2.o': 'Selçuk Üniversitesi',
    'e3.h': 'Elektrik-Elektronik Mühendisliği', 'e3.o': 'Selçuk Üniversitesi · Not ortalaması 3,34 / 4 · Yüksek onur',
    'c1': 'BTK Akademi, Google, Türkiye Girişimcilik Vakfı · katılımcı, takım lideri',
    'c2b': 'Yapay Zekâ ve Makine Öğrenmesi modülü', 'c2': 'YÖK Veri Analizi Okulu · Marmara Üniv. (ODTÜ, İTÜ, Boğaziçi katkısıyla)',
    'c3b': 'TEI Havacılık Motorları Okulu', 'c3': 'TEI – TUSAŞ Motor Sanayii · 17 haftalık program',
    'c4': 'Turkcell Geleceği Yazanlar',
    'c5b': 'Proteus ile devre tasarımı', 'c6b': 'Flutter ile Uygulama Geliştirme',
    'c7b': 'Proje Sergisi ikinciliği', 'c7': 'Selçuk Üniversitesi Teknoloji Fakültesi, Elektrik-Elektronik',
    'ct.title': 'Tam sinyal.', 'ct.p': 'Otonomi, yapay zeka ya da gömülü yazılımın önemli olduğu bir işte mi çalışıyorsun? Duymak isterim.',
    'ct.vcard': 'Kişi kartını kaydet (.vcf)', 'ct.copy': 'Bağlantıyı kopyala', 'qr.cap': 'Bu sayfayı açmak için tara',
    'foot.p': 'Elle yazılmış HTML, CSS ve JS. Framework yok. Yazı tipleri: Big Shoulders Display, IBM Plex Sans ve Mono.'
  };
  var UI = {
    en: { copied: 'Link copied', vcard: 'Contact card saved', fail: 'Could not copy. Link: ' + SITE, upd: 'updated', none: '' },
    tr: { copied: 'Bağlantı kopyalandı', vcard: 'Kişi kartı kaydedildi', fail: 'Kopyalanamadı. Bağlantı: ' + SITE, upd: 'güncellendi', none: '' }
  };
  var TITLE = {
    en: 'Melih Can Kök — Software & AI Engineer · UAV Researcher',
    tr: 'Melih Can Kök — Yazılım ve Yapay Zeka Mühendisi · İHA Araştırmacısı'
  };
  var DESC = {
    en: 'Software and AI engineer, founder of PenguSoftech, and M.Sc. researcher on GPS-denied UAV navigation and jammer localization. Embedded systems, mobile apps, reinforcement learning.',
    tr: 'Yazılım ve yapay zeka mühendisi, PenguSoftech kurucusu ve GPS kesintili ortamlarda İHA navigasyonu ile jammer konum kestirimi üzerine yüksek lisans araştırmacısı.'
  };

  var lang = root.getAttribute('lang') === 'tr' ? 'tr' : 'en';
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function applyLang(l, save) {
    lang = l; root.setAttribute('lang', l);
    $$('[data-i]').forEach(function (el) {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      var tr = TR[el.dataset.i];
      el.innerHTML = (l === 'tr' && tr) ? tr : el.dataset.en;
    });
    $$('[data-i-aria]').forEach(function (el) {
      if (el.dataset.enAria === undefined) el.dataset.enAria = el.getAttribute('aria-label') || '';
      var tr = TR[el.dataset.iAria];
      el.setAttribute('aria-label', (l === 'tr' && tr) ? tr : el.dataset.enAria);
    });
    $$('[data-i-ph]').forEach(function (el) {
      if (el.dataset.enPh === undefined) el.dataset.enPh = el.getAttribute('placeholder') || '';
      var tr = TR[el.dataset.iPh];
      el.setAttribute('placeholder', (l === 'tr' && tr) ? tr : el.dataset.enPh);
    });
    document.title = TITLE[l];
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', DESC[l]);
    var btn = $('#lang'); if (btn) btn.textContent = l === 'tr' ? 'EN' : 'TR';
    if (save) store.set('mck-lang', l);
    renderProjects(); renderMore(); buildPalette();
  }

  /* ── Projects: curated JSON + live GitHub layer ── */
  var DATA = [];
  try { DATA = JSON.parse($('#projects-data').textContent); } catch (e) { DATA = []; }
  var live = {};          // lowercased repo name -> GitHub repo object
  var liveList = [];      // all public repos
  var filter = 'all';
  var CATS = { product: 'product', ai: 'ai / ml', tools: 'tools', hardware: 'hardware' };

  function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { month: 'short', year: 'numeric' }); } catch (e) { return ''; }
  }
  function linkFor(p) {
    if (p.url) return p.url;
    if (p.repo) {
      var r = live[p.repo.toLowerCase()];
      return r ? r.html_url : PROFILE + '?tab=repositories&q=' + encodeURIComponent(p.repo);
    }
    return null;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function renderProjects() {
    var grid = $('#grid'); if (!grid) return;
    grid.innerHTML = '';
    DATA.filter(function (p) { return filter === 'all' || p.cat === filter; }).forEach(function (p) {
      var href = linkFor(p);
      var card = el(href ? 'a' : 'div', 'card');
      if (href) { card.href = href; card.target = '_blank'; card.rel = 'noopener'; }
      var top = el('div', 'card-top');
      var st = lang === 'tr' ? (p.status_tr || p.status) : p.status;
      if (st) top.appendChild(el('span', 'status mono', st));
      top.appendChild(el('span', 'cat mono', CATS[p.cat] || p.cat));
      card.appendChild(top);
      card.appendChild(el('h3', '', p.title));
      if (p.repo) card.appendChild(el('p', 'repo mono', '↳ ' + p.repo));
      card.appendChild(el('p', 'd', lang === 'tr' && p.desc_tr ? p.desc_tr : p.desc));
      var tags = el('p', 'tags mono');
      p.tags.forEach(function (t) { tags.appendChild(el('span', '', t)); });
      card.appendChild(tags);
      var meta = el('p', 'live mono');
      var r = p.repo && live[p.repo.toLowerCase()];
      if (r) {
        if (r.language) { var l = el('span'); l.appendChild(el('i', 'dot')); l.appendChild(document.createTextNode(r.language)); meta.appendChild(l); }
        if (r.stargazers_count) meta.appendChild(el('span', '', '★ ' + r.stargazers_count));
        if (r.pushed_at) meta.appendChild(el('span', '', UI[lang].upd + ' ' + fmtDate(r.pushed_at)));
      }
      card.appendChild(meta);
      grid.appendChild(card);
    });
  }
  function renderMore() {
    var box = $('#more'), list = $('#more-list'); if (!box || !list) return;
    var known = {};
    DATA.forEach(function (p) { if (p.repo) known[p.repo.toLowerCase()] = 1; });
    var rest = liveList.filter(function (r) {
      var n = r.name.toLowerCase();
      return !r.fork && !known[n] && n !== 'cv' && n !== GH_USER.toLowerCase() && !/\.github\.io$/.test(n);
    }).slice(0, 8);
    list.innerHTML = '';
    rest.forEach(function (r) {
      var li = document.createElement('li');
      var a = el('a'); a.href = r.html_url; a.target = '_blank'; a.rel = 'noopener';
      a.appendChild(el('span', '', r.name));
      a.appendChild(el('small', '', (r.language || '') + (r.pushed_at ? (r.language ? ' · ' : '') + fmtDate(r.pushed_at) : '')));
      li.appendChild(a); list.appendChild(li);
    });
    box.hidden = rest.length === 0;
  }
  function useLive(repos) {
    liveList = repos.filter(function (r) { return r && r.name && !r.private; })
      .sort(function (a, b) { return new Date(b.pushed_at) - new Date(a.pushed_at); });
    live = {};
    liveList.forEach(function (r) { live[r.name.toLowerCase()] = r; });
    renderProjects(); renderMore();
  }
  function loadLive() {
    var cached = store.sget('mck-gh');
    if (cached) {
      try { var c = JSON.parse(cached); if (Date.now() - c.t < 3600e3) { useLive(c.d); return; } } catch (e) { /* refetch */ }
    }
    if (!window.fetch) return;
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    fetch('https://api.github.com/users/' + GH_USER + '/repos?per_page=100&sort=pushed', {
      headers: { 'Accept': 'application/vnd.github+json' }, signal: ctl ? ctl.signal : undefined
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        clearTimeout(to);
        if (!Array.isArray(d)) return;
        var slim = d.map(function (r) {
          return { name: r.name, html_url: r.html_url, language: r.language, stargazers_count: r.stargazers_count, pushed_at: r.pushed_at, fork: r.fork, private: r.private };
        });
        store.sset('mck-gh', JSON.stringify({ t: Date.now(), d: slim }));
        useLive(slim);
      })
      .catch(function () { /* rate-limited or offline: curated cards stay */ });
  }
  $$('#filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.dataset.f;
      $$('#filters button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderProjects();
    });
  });

  /* ── Share: email, vCard, copy link ── */
  $$('[data-mail]').forEach(function (a) {
    a.href = 'mailto:' + mail;
    var s = $('[data-mail-text]', a); if (s) s.textContent = mail;
  });
  function vcard() {
    var L = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Kök;Melih Can;;;', 'FN:Melih Can Kök', 'ORG:PenguSoftech',
      'TITLE:Software & AI Engineer', 'EMAIL;TYPE=INTERNET:' + mail, 'URL:' + SITE,
      'URL:' + PROFILE, 'URL:https://www.linkedin.com/in/melih-can-kok/', 'END:VCARD'];
    var blob = new Blob([L.join('\r\n') + '\r\n'], { type: 'text/vcard;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'Melih-Can-Kok.vcf';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast(UI[lang].vcard);
  }
  function copyLink() {
    function ok() { toast(UI[lang].copied); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = SITE; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var done = false; try { done = document.execCommand('copy'); } catch (e) { /* ignore */ }
      document.body.removeChild(ta); done ? ok() : toast(UI[lang].fail);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(SITE).then(ok, fallback);
    else fallback();
  }
  var bv = $('#vcard'); if (bv) bv.addEventListener('click', vcard);
  var bc = $('#copy'); if (bc) bc.addEventListener('click', copyLink);

  /* ── Reveal on scroll ── */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (n) { ro.observe(n); });
  } else reveals.forEach(function (n) { n.classList.add('in'); });

  /* ── Nav highlight + signal meter ── */
  var links = $$('.bar nav a');
  var secs = links.map(function (a) { return $(a.getAttribute('href')); });
  var bars = $$('.signal i');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, y / max) : 0;
      var lit = Math.round(p * bars.length);
      bars.forEach(function (b, i) { b.classList.toggle('on', i < Math.max(1, lit)); });
      var cur = -1, line = window.innerHeight * 0.35;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < line) cur = i; });
      links.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ── Command palette ── */
  var dlg = $('#pal'), q = $('#pal-q'), list = $('#pal-list');
  var cmds = [], shown = [], sel = 0;
  function L(en, tr) { return lang === 'tr' ? tr : en; }
  function goto(id) { var n = $(id); if (n) n.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  function buildPalette() {
    cmds = [
      { n: L('About', 'Hakkında'), k: L('go', 'git'), f: function () { goto('#about'); } },
      { n: L('Research', 'Araştırma'), k: L('go', 'git'), f: function () { goto('#research'); } },
      { n: L('Experience', 'Deneyim'), k: L('go', 'git'), f: function () { goto('#experience'); } },
      { n: L('Projects', 'Projeler'), k: L('go', 'git'), f: function () { goto('#projects'); } },
      { n: L('Stack', 'Teknolojiler'), k: L('go', 'git'), f: function () { goto('#stack'); } },
      { n: L('Education', 'Eğitim'), k: L('go', 'git'), f: function () { goto('#education'); } },
      { n: L('Contact and QR code', 'İletişim ve QR kod'), k: L('go', 'git'), f: function () { goto('#contact'); } },
      { n: L('Download CV (PDF)', 'CV’yi indir (PDF)'), k: 'pdf', f: function () { var a = document.createElement('a'); a.href = 'assets/cv/Melih-Can-Kok-CV.pdf'; a.download = ''; a.click(); } },
      { n: L('Save contact card (.vcf)', 'Kişi kartını kaydet (.vcf)'), k: 'vcf', f: vcard },
      { n: L('Copy page link', 'Sayfa bağlantısını kopyala'), k: L('copy', 'kopyala'), f: copyLink },
      { n: L('Copy email address', 'E-posta adresini kopyala'), k: L('copy', 'kopyala'), f: function () { if (navigator.clipboard) navigator.clipboard.writeText(mail).then(function () { toast(UI[lang].copied); }); } },
      { n: L('Switch to Turkish', 'İngilizceye geç'), k: L('lang', 'dil'), f: function () { applyLang(lang === 'tr' ? 'en' : 'tr', true); } },
      { n: 'GitHub', k: L('open', 'aç'), f: function () { window.open(PROFILE, '_blank', 'noopener'); } },
      { n: 'LinkedIn', k: L('open', 'aç'), f: function () { window.open('https://www.linkedin.com/in/melih-can-kok/', '_blank', 'noopener'); } },
      { n: 'PenguSoftech', k: L('open', 'aç'), f: function () { window.open('https://melihcan1115.github.io/', '_blank', 'noopener'); } }
    ];
    if (dlg && dlg.open) render();
  }
  function norm(s) { return s.toLocaleLowerCase(lang === 'tr' ? 'tr' : 'en'); }
  function render() {
    var v = norm(q.value.trim());
    shown = cmds.filter(function (c) { return !v || norm(c.n).indexOf(v) > -1 || norm(c.k).indexOf(v) > -1; });
    if (sel >= shown.length) sel = 0;
    list.innerHTML = '';
    shown.forEach(function (c, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option'); li.id = 'pal-o' + i;
      li.setAttribute('aria-selected', i === sel ? 'true' : 'false');
      li.appendChild(el('span', '', c.n)); li.appendChild(el('small', '', c.k));
      li.addEventListener('click', function () { run(i); });
      li.addEventListener('mousemove', function () { if (sel !== i) { sel = i; mark(); } });
      list.appendChild(li);
    });
    q.setAttribute('aria-activedescendant', shown.length ? 'pal-o' + sel : '');
  }
  function mark() {
    $$('#pal-list li').forEach(function (li, i) { li.setAttribute('aria-selected', i === sel ? 'true' : 'false'); });
    q.setAttribute('aria-activedescendant', 'pal-o' + sel);
    var n = $('#pal-o' + sel); if (n && n.scrollIntoView) n.scrollIntoView({ block: 'nearest' });
  }
  function run(i) { var c = shown[i]; if (!c) return; dlg.close(); c.f(); }
  function openPal() { if (!dlg || dlg.open) return; q.value = ''; sel = 0; render(); if (dlg.showModal) dlg.showModal(); q.focus(); }
  if (dlg) {
    q.addEventListener('input', function () { sel = 0; render(); });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPal(); }
  });

  /* ── Wire up ── */
  $('#open-pal').addEventListener('click', openPal);
  $('#lang').addEventListener('click', function () { applyLang(lang === 'tr' ? 'en' : 'tr', true); });
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  applyLang(lang, false);
  onScroll();
  loadLive();
})();
