# Melih Can Kök — portfolio

Zero-build static site (HTML, CSS, vanilla JS). Dark only. EN by default, TR with the toggle or `?lang=tr`.
Live URL: **https://melihcan1115.github.io/cv/** (the QR code in the contact section points here).

## Publish on GitHub Pages
`melihcan1115.github.io` is already the PenguSoftech studio site, so this portfolio lives in its own repo:

1. Create a **public** repo named exactly `cv` under `MelihCan1115`.
2. Upload everything in this folder to the `main` branch (keep the folder structure).
3. Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
4. After about a minute: https://melihcan1115.github.io/cv/

If you pick another repo name, replace `/cv/` in `index.html` (canonical, og:url, og:image, JSON-LD),
in the `SITE` constant at the top of `assets/js/main.js`, and regenerate the QR code (see below).

## Identity (locked)
| Token | Value | Use |
| --- | --- | --- |
| `--bg` | #06090C | Page |
| `--surface` / `--surface2` | #0B1117 / #101922 | Cards, panels |
| `--line` / `--line2` | #17222C / #243445 | Dividers, borders |
| `--ink` / `--ink2` / `--muted` | #E7EEF4 / #AEBBC7 / #7A8A9C | Text (muted is 5.6:1 on `--bg`) |
| `--accent` | #3DD9F5 | Prompts, links, active states, one filled button per view |
| `--alert` | #FF4D6D | Only the jammer and "GPS DENIED" in the hero |

Fonts (all SIL OFL, self-hosted): **Big Shoulders Display** 800 for the name and section titles,
**IBM Plex Sans** 400/600 for text, **IBM Plex Mono** 400/500 for prompts, labels and tags.
Different from PenguSoftech (amber on navy) and RadioSub (phosphor green) on purpose.

## Edit
- Projects: the JSON block at the bottom of `index.html` (`#projects-data`). Fill `repo` with the exact GitHub
  repo name. At runtime the site calls the public GitHub API once per hour per visitor and adds language, stars,
  last-update date and the direct link. Repos not in the list show up under "Also on GitHub". If the API is
  rate-limited or offline, the curated cards stay as they are.
- Text (English): `index.html`. Turkish strings: the `TR` object at the top of `assets/js/main.js`
  (keys match the `data-i="…"` attributes).
- Identity tokens (palette, fonts): top of `assets/css/styles.css`.
- Hero simulation: `assets/js/hero.js` (`N` UAVs, `M` particles).
- CV PDF: edit `tools/cv.html`, open it in Chrome, print to PDF (A4, background graphics on), save as
  `assets/cv/Melih-Can-Kok-CV.pdf`.
- QR code: `pip install segno`, then
  `python -c "import segno; segno.make('https://melihcan1115.github.io/cv/', error='m').save('assets/qr-cv.svg', scale=10, border=2, dark='#06090C', light='#E7EEF4')"`
  `assets/qr-cv.png` is a print-size version (dark modules on white).

## After publishing: quick checks
- Open https://melihcan1115.github.io/cv/ on a phone and scan `assets/qr-cv.png` from a screen or print.
- PageSpeed Insights (pagespeed.web.dev), WAVE (wave.webaim.org) and the W3C validator (validator.w3.org).
- Link preview: LinkedIn Post Inspector, or opengraph.xyz. LinkedIn caches previews, so re-inspect after changes.
- Local Lighthouse baseline before publishing (mobile profile): performance 99, accessibility 100, best practices 100, SEO 100.

## Not published on purpose
Phone number, date of birth and home address from the PDF CV.
