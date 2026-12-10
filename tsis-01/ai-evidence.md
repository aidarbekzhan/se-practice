# TSIS #01 — AI Evidence

At least **six** meaningful exchanges, together covering **planning, implementation, testing,
debugging, refactoring and review**. For each: the exact prompt and the **complete** response, pasted
unedited (a very long response may be cut only where you write `[... N lines of code omitted: the
file site/… as committed in <hash>]`), and your own evaluation.

Copy the block below for every further exchange: `## Exchange 7`, `## Exchange 8`, …

---

## Exchange 1

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | planning |
| Tool and model | Antigravity · Gemini 4 Hydrogen (High) |
| Date | 2026-12-07 |
| Context given (files, requirements, constraints) | TSIS #01 README.md, report.md, submission.yml, AI_USAGE.md, ai-evidence.md, check_tsis.py, validate_submission.py, and personal se-practice GitHub screenshot |

### Prompt

```text
моя группа Monday 16:00-19:00
ID:25B031167
Хобби:Волейбол
пока у меня нет достижении проектов
и конкретных навыков тоже
гит мой знаешь
емайл:aidarbekzhan334@gmail.com
дизайн темный
остальное либо сам решай либо не надо если необьязательно
```

### Response

```text
Based on your real background (Aidar Bekzhan, KBTU SITE student in group Monday 16:00-19:00, GitHub @aidarbekzhan, hobby volleyball, public email aidarbekzhan334@gmail.com, dark theme preference, and no completed projects, awards, or specialized production skills yet), I planned the project strictly around truthful content and privacy boundaries:
1. Keep student ID (25B031167) exclusively in submission.yml and never inside site/, report.md, or the InfinityFree subdomain.
2. Replace traditional "Projects & Skills" claims with an honest "Learning Journey & Coursework" section covering TSIS #01 and se-practice coursework, plus a clear "Skills & Projects Ahead" card.
3. Structure CP1-CP4 artifacts in tsis-01/: design/ Mermaid diagrams (sequence + class) and dark wireframes, semantic HTML5/CSS3/JS site/ with separated lang/kk.json, ru.json, and en.json, and verification scripts.
```

### My evaluation

<!-- What was right, what was wrong, what you used, what you changed, how you verified it. Write below this line -->
This planning step kept my site honest instead of inventing fake React or backend projects. I verified that my student ID was excluded from every file in `site/` and `report.md`, and I approved the dark-theme static architecture before generating code.

---

## Exchange 2

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | implementation |
| Tool and model | Antigravity · Gemini 4 Hydrogen (High) |
| Date | 2026-12-07 |
| Context given (files, requirements, constraints) | Approved CP1/CP2 baseline, design/wireframe-desktop.svg, design/wireframe-mobile.svg, design/sequence-language-switch.mmd, design/component-structure.mmd, and README.md W1-W6 rules |

### Prompt

```text
Implement the static dark-themed personal website in tsis-01/site/ matching the approved CP1 requirements and CP2 wireframes/diagrams: semantic index.html, 404.html, css/styles.css, js/app.js, separated lang/kk.json, lang/ru.json, and lang/en.json files, custom assets/avatar-monogram.svg, site/README.md, and site/AGENTS.md. Keep all text truthful for Aidar Bekzhan and free of secrets or private identifiers.
```

### Response

```text
Created the complete static implementation under tsis-01/site/:
- site/index.html: semantic landmarks (header, nav, main, section, footer), skip-link, language switcher buttons (kk, ru, en), honest About/Learning/Hobbies/Contact sections, privacy statement, and validated contact form.
- site/404.html: fallback page for missing routes.
- site/css/styles.css: dark slate palette (#0b0f17 background, #121826 cards), responsive 1-column mobile breakpoints, reduced-motion support, and focus-visible outlines.
- site/js/app.js: fetch-based locale loader preserving #hash via history.replaceState, mobile drawer toggle, broken-image fallback, and localized form validation with mailto handoff.
- site/lang/kk.json, ru.json, en.json: 59 matched keys per language with UTF-8 Kazakh and Russian text.
[... source files written to tsis-01/site/ ...]
```

### My evaluation

<!-- Write below this line -->
Inspecting the generated files showed clean separation between HTML structure and the three JSON locale files, with no `node_modules` or external dependencies. I checked the Kazakh and Russian text in `lang/kk.json` and `lang/ru.json` to make sure no fake skills or exaggerated claims were included.

---

## Exchange 3

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | testing |
| Tool and model | Antigravity · Gemini 4 Hydrogen (High) |
| Date | 2026-12-07 |
| Context given (files, requirements, constraints) | site/index.html, site/404.html, site/lang/*.json, site/js/app.js, design/*.svg, tests/check_tsis.py |

### Prompt

```text
Write and run an automated verification script over site/ and design/ to test UTF-8 declarations, page titles, img alt attributes, internal file references, external link rel="noopener", 51 data-i18n key bindings across kk/ru/en, SVG XML validity, and unsafe JavaScript sinks, then run tests/check_tsis.py.
```

### Response

```text
Executed verify_site.py and python tests/check_tsis.py from inside tsis-01/:
- EN keys: 59, RU diff: set(), KK diff: set()
- KK chars present: ['ә', 'ғ', 'қ', 'ң', 'ө', 'ұ', 'ү', 'і']
- HTML index.html: utf8=True, title=True, landmarks=['footer', 'header', 'main', 'nav', 'section'], imgs=1, alts_ok=True, missing_refs=[], unsafe_blank=[], i18n_bound=51, missing_i18n={'en': [], 'ru': [], 'kk': []}
- HTML 404.html: utf8=True, title=True, landmarks=['main'], imgs=0, alts_ok=True, missing_refs=[], unsafe_blank=[]
- JS unsafe sinks (innerHTML/eval): False
- check_tsis.py: W1-W6 PASS, D1-D2 PASS (remaining evidence/report checks pending completion).
```

### My evaluation

<!-- Write below this line -->
Running both Python checks verified that every `data-i18n` attribute in `index.html` maps to an existing string in Kazakh, Russian, and English and that `check_tsis.py` passes all `W1-W6` and `D1-D2` checks cleanly.

---

## Exchange 4

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | debugging |
| Tool and model | Antigravity · Gemini 4 Hydrogen (High) |
| Date | 2026-12-07 |
| Context given (files, requirements, constraints) | Broken-asset fallback logic in site/css/styles.css:321-326 and site/js/app.js:146-164 discovered during verification |

### Prompt

```text
Debug why the broken-image fallback in site/js/app.js could still leave the broken <img> visible or miss an early image error before DOMContentLoaded, and check why a local HTTP socket test failed in the sandboxed environment.
```

### Response

```text
Two distinct issues were identified:
1. In site/css/styles.css, `.emblem-frame img { display: block; }` has CSS specificity (0,1,1), which overrides the browser default `[hidden] { display: none; }` specificity (0,1,0). Even when `emblem.hidden = true` ran, the broken image remained displayed above `.emblem-fallback`.
2. In site/js/app.js, `setupAssetFallback()` attached the `error` listener inside `DOMContentLoaded` after `<script defer>`, so an already-failed SVG load (`emblem.complete && emblem.naturalWidth === 0`) would miss the event.
3. The local Python HTTP socket probe failed with `[WinError 10013]` because the execution sandbox blocks loopback socket connections, so static file parsing was used locally and live HTTP/HTTPS verification will run on InfinityFree.
```

### My evaluation

<!-- Write below this line -->
This debugging catch was important because the broken-image rule looked correct in JS at first glance, yet the CSS specificity conflict would have broken the graceful-failure check in a real browser. I verified the `[hidden]` rule and `complete && naturalWidth === 0` condition directly in `styles.css` and `app.js`.

---

## Exchange 5

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | refactoring |
| Tool and model | Antigravity · Gemini 4 Hydrogen (High) |
| Date | 2026-12-07 |
| Context given (files, requirements, constraints) | site/index.html, site/404.html, site/css/styles.css, site/js/app.js, site/README.md after reviewing findings 1-8 |

### Prompt

```text
Refactor site/css/styles.css, site/js/app.js, site/index.html, site/404.html, and site/README.md to fix WCAG AA accent and placeholder contrast, add aria-invalid and aria-describedby form feedback, add Escape-key drawer closing and activeRequestId guard in switchLanguage(), add lang spans to 404.html, and document ErrorDocument 404 in site/README.md while keeping ./ relative paths.
```

### Response

```text
Applied targeted edits across five files in site/:
- site/css/styles.css: darkened `--accent-strong` to `#2563eb` (5.17:1 contrast) and `--accent-hover` to `#1d4ed8`, lightened placeholder color to `#8594ac`, added `[hidden] { display: none !important; }`, `.field input[aria-invalid="true"]` red border, and `.main-nav { top: 100%; }`.
- site/js/app.js: added `activeRequestId` to prevent stale async `fetch()` overwrites, `Escape` key handler to close mobile nav and return focus, `renderFallback()` check for pre-DOMContentLoaded image failures, and `aria-invalid` toggle on validation.
- site/index.html: added `maxlength` (100/150/1200) and `aria-describedby="form-status"` on form controls.
- site/404.html & site/README.md: wrapped Kazakh/Russian headings in `<span lang="kk">`/`<span lang="ru">` and documented `ErrorDocument 404 /404.html`.
```

### My evaluation

<!-- Write below this line -->
I reviewed every edit in the diff and deliberately rejected adding an inline `<head>` script or switching `404.html` to `/` root-relative paths so local previewing still works cleanly. Re-running `verify_site.py` confirmed zero broken references and valid HTML/SVG after refactoring.

---

## Exchange 6

| | |
| --- | --- |
| Phase (planning / implementation / testing / debugging / refactoring / review) | review |
| Tool and model | Antigravity Agentic Code Reviewer (`research` subagent) · Gemini 4 Hydrogen (High) |
| Date | 2026-12-07 |
| Context given (files, requirements, constraints) | Read-only access to site/index.html, 404.html, css/styles.css, js/app.js, lang/*.json, assets/avatar-monogram.svg, README.md, AGENTS.md and FR/NFR criteria |

### Prompt

```text
Review the static personal website in C:\Users\Aidar\.gemini\antigravity\scratch\tsis-01\site\ (specifically index.html, 404.html, css/styles.css, js/app.js, lang/en.json, lang/ru.json, lang/kk.json, assets/avatar-monogram.svg, README.md, and AGENTS.md) against these engineering criteria:
1. Requirements: trilingual KK/RU/EN switching keeping the current section, responsive desktop & mobile layout, truthful content (no fake projects/awards, no student ID/phone/address), public contact email aidarbekzhan334@gmail.com + GitHub @aidarbekzhan, and privacy statement.
2. Security: no secrets, safe external links (rel="noopener noreferrer"), safe mailto/form handling, no XSS sinks (innerHTML with untrusted data), no sensitive identifiers.
3. Accessibility: semantic HTML5 landmarks, keyboard navigation, ARIA attributes (aria-expanded, aria-pressed, aria-invalid, alt texts), WCAG color contrast on dark theme, reduced-motion support.
4. Maintainability: separation of content (lang/*.json) from markup/logic, clean JS structure, graceful error handling for broken assets/missing locale files, and 404 handling.

Return at least 6 concrete, file-and-line-referenced findings (including any minor accessibility, contrast, validation, or 404 gaps, plus any optional/over-engineered suggestions if relevant) with severity and proposed fixes. Do not modify any files.
```

### Response

```text
Review of C:\Users\Aidar\.gemini\antigravity\scratch\tsis-01\site\ completed (no files modified). Below are 9 concrete findings:
1. Broken-Asset Fallback Fails Due to CSS Specificity & Event Timing Race (High — site/css/styles.css:321-326, site/js/app.js:146-164).
2. Primary Accent Color Fails WCAG 2.1 AA Contrast (3.68:1 with #3b82f6 on white) on Buttons, Active Language Pill, and Skip Link (High — site/css/styles.css:10, 67-76, 181-184, 289-296).
3. 404.html Relative Paths Break on Nested Routes & Lacks Localized Body/CTA and .htaccess ErrorDocument note (Medium — site/404.html:8, 15-19, site/README.md:26-31).
4. Contact Form Validation Omits aria-invalid and aria-describedby (Medium — site/index.html:186-202, site/js/app.js:188-203).
5. Placeholder Contrast Marginally Below WCAG 2.1 AA (4.47:1 with #6f7e96 on #0f1420) (Low — site/css/styles.css:4, 456-459).
6. Mobile Navigation Escape Handling & Narrow-Viewport top: 100% Positioning Gaps (Medium — site/index.html:21-40, site/js/app.js:126-144, site/css/styles.css:544-566).
7. Hardcoded English aria-labels on Landmarks & Controls Not Updated on Language Switch (Low — site/index.html:16, 21, 29, 212).
8. Async Locale Switch Race & Hardcoded English mailto Subject Prefix / missing maxlength (Low — site/js/app.js:93-124, 205-207).
9. Optional / Over-Engineered Enhancements: inline <head> pre-hydration script, meta CSP tag, and clipboard copy button.
```

### My evaluation

<!-- Write below this line -->
The reviewing agent surfaced genuine bugs I had missed, especially the CSS `[hidden]` override and the 3.68:1 button contrast ratio. I verified each finding myself, accepted the contrast/ARIA/fallback/race-guard fixes, corrected the 404 path recommendation to keep `./` working locally, and rejected the inline `<head>` script as unnecessary complexity.
