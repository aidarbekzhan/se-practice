# Personal Website — Aidar Bekzhan (`site/`)

Static dark-themed personal website for **TSIS #01** (AI-Driven Software Engineering, Fall 2026, KBTU SITE).
Supports **Kazakh (`kk`)**, **Russian (`ru`)**, and **English (`en`)** on desktop and mobile viewports.

## Structure

- `index.html` — Semantic HTML5 landing page (Hero, About & Education, Learning Journey, Hobbies & Goals, Contact & Privacy)
- `404.html` — Custom not-found fallback page
- `css/styles.css` — Responsive dark-theme stylesheet with reduced-motion and keyboard focus support
- `js/app.js` — Client-side language switcher (`?lang=` + `localStorage`, preserves `#hash`), mobile menu toggle, asset fallback, and localized contact form validation
- `lang/kk.json`, `lang/ru.json`, `lang/en.json` — Separated translation dictionaries
- `assets/avatar-monogram.svg` — Self-authored vector monogram emblem

## Run Locally

Because `js/app.js` loads `lang/*.json` via `fetch()`, serve `site/` over HTTP rather than opening `index.html` via `file://`:

```bash
cd site
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy to InfinityFree

1. Log into your InfinityFree control panel and open **Online File Manager** (or connect via FTP) inside `htdocs/`.
2. Upload all contents of `site/` (`index.html`, `404.html`, `css/`, `js/`, `lang/`, `assets/`) directly into `htdocs/`.
3. Issue and verify the free SSL certificate in the InfinityFree panel so the site loads over `https://`.
4. Optional for Apache/InfinityFree: add `ErrorDocument 404 /404.html` in `htdocs/.htaccess` so missing URLs serve the custom `404.html` page.
5. Do **not** upload `README.md` or `AGENTS.md` if you prefer keeping only runtime assets in `htdocs/`, though they contain no secrets.

## Licences of Reused Parts

- **None** — all HTML, CSS, JavaScript, translations, and the SVG monogram were authored specifically for this site without external CSS/JS libraries or third-party media.
