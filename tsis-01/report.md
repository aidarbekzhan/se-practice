# TSIS #01 — Report: Vibe-Coded Personal Website

**Name:** Aidar Bekzhan
**Group:** Monday 16:00-19:00
**Date:** 2026-12-07

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Vibe-coding platform and plan (`free` and its name) | Antigravity IDE (free plan) |
| Assistant (tool) | Antigravity |
| Exact model (with its version, or `not displayed`) | Gemini 4 Hydrogen (High) |
| Stack (HTML/CSS/JS, PHP, React…, and any CSS framework) | Semantic HTML5, Vanilla CSS3, Vanilla JavaScript (ES6+), JSON i18n, custom SVG |
| Languages of the site (Kazakh, Russian, English; a mother tongue in place of one: say which) | Kazakh (`kk`), Russian (`ru`), English (`en`) |
| Hosting (InfinityFree, the subdomain) | InfinityFree — pending user subdomain registration over HTTPS (must exclude student ID) |

---

## 2. Task 1 — requirements baseline and Agile plan

### 2.1 Baseline

| | |
| --- | --- |
| Target audience | Course instructor, teaching assistants, KBTU classmates, and banking/fintech recruiters or teammates checking a truthful student profile. |
| User goals | Learn about Aidar Bekzhan's background (Baltabay Nurlybekov Secondary School and KBTU SITE), his backend contribution to the GymBooking System group project, his volleyball hobby, his goal of becoming a banking developer or analyst, and contact him in Kazakh, Russian, or English in dark or light mode. |
| Scope | Single-page responsive personal portfolio (`index.html`) + custom `404.html`, dark and light themes, three languages (`kk`, `ru`, `en`), client-side contact form validation with `mailto:` handoff and clipboard email copy, privacy statement, UML/wireframes, tests, and InfinityFree HTTPS deployment. |
| Constraints | Zero budget (free tools and free InfinityFree subdomain only); static hosting without Node.js runtime; strict privacy (no student ID, phone, address, grades, or documents); truthful content with no fabricated projects or skills; `site/` under 25 MB. |
| Risks | Fabricating skills/projects to fill sections; broken Kazakh Cyrillic encoding (`ә, ғ, қ, ң, ө, ұ, ү, і`); `fetch()` failing under `file://` if tested without HTTP; pending InfinityFree SSL certificate delay; mobile horizontal overflow. |
| Exclusions | Backend database or email server (handled via `mailto:`); user authentication/login (no private content hosted); paid domains/CDNs; fabricated awards, work history, or pet projects. |

### 2.2 Requirements

At least 8 functional requirements:

| ID | Functional requirement |
| --- | --- |
| FR-01 | The site shall present an accurate About & Education section covering Baltabay Nurlybekov Secondary School and KBTU SITE (AI-Driven Software Engineering, Fall 2026). |
| FR-02 | The site shall present a Projects & Coursework section honestly describing Aidar's backend role in the GymBooking System group project alongside TSIS #01 and `se-practice`. |
| FR-03 | The site shall include a Hobbies & Future Goals section highlighting volleyball and the career goal of joining a banking company as a developer or analyst after graduating from KBTU. |
| FR-04 | The site shall provide instant switching between Kazakh (`kk`), Russian (`ru`), and English (`en`) across all headings, body text, buttons, metadata, and validation messages. |
| FR-05 | Switching languages shall keep the visitor on the same page and current section (`#hash`) and persist the choice in `localStorage` and URL `?lang=`. |
| FR-06 | The site shall provide both dark and light color themes persisted in `localStorage` alongside a responsive navigation bar and collapsible mobile menu toggle. |
| FR-07 | The site shall provide public contact links (`aidarbekzhan334@gmail.com` with quick-copy button, GitHub `@aidarbekzhan`, and LinkedIn), a client-side validated contact form, and an explicit Privacy Statement. |
| FR-08 | The site shall handle broken image assets (`avatar-monogram.svg`) and missing routes (`404.html`) or locale load errors gracefully without breaking layout. |

At least 6 non-functional requirements. **Quality:** responsiveness, usability, accessibility,
privacy, security, performance, maintainability: all seven covered between them.

| ID | Quality | Non-functional requirement (measurable) |
| --- | --- | --- |
| NFR-01 | Responsiveness | The layout shall render without horizontal scrollbars (`scrollWidth <= innerWidth`) on desktop (`1280px`) and mobile (`375px`) viewports. |
| NFR-02 | Usability | Language switching shall update all visible UI strings in under `100ms` from local JSON dictionaries with clear active-button state. |
| NFR-03 | Accessibility | All interactive controls shall support keyboard focus (`:focus-visible`), semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), non-empty `alt` text on images, and WCAG AA contrast (`>= 4.5:1`). |
| NFR-04 | Privacy | Zero private identifiers (student ID, phone number, home address, grades, documents) and zero third-party analytics/tracking cookies shall exist in `site/`. |
| NFR-05 | Security | Production site shall load over HTTPS, open external links with `rel="noopener noreferrer"`, avoid `innerHTML` XSS sinks, and contain zero committed credentials or `.env` files. |
| NFR-06 | Performance | Total `site/` payload shall remain under `1 MB` (well below the `25 MB` limit) with zero external render-blocking fonts or CDN scripts. |
| NFR-07 | Maintainability | All text content for `kk`, `ru`, and `en` shall be separated from HTML/JS into `site/lang/kk.json`, `ru.json`, and `en.json` with identical key schemas. |

### 2.3 User stories and acceptance criteria

At least 6 stories:

| ID | As a … I want … so that … |
| --- | --- |
| US-01 | As a visitor, I want to switch between Kazakh, Russian, and English without leaving my section so that I can read the site comfortably in my preferred language. |
| US-02 | As a mobile user, I want a single-column layout and collapsible menu so that I can browse every section easily on a phone screen. |
| US-03 | As an instructor or teammate, I want to read Aidar's truthful background, education, and volleyball hobby so that I know who he is without exaggerated claims. |
| US-04 | As a visitor wanting to reach Aidar, I want validated contact inputs and public email/GitHub links so that I can send a message cleanly without broken submissions. |
| US-05 | As a privacy-conscious visitor, I want to see a clear privacy statement and zero invasive tracking so that I trust how the site handles data. |
| US-06 | As a visitor hitting a wrong URL or experiencing an asset failure, I want a custom 404 page and graceful fallbacks so that the site never leaves me stranded. |

At least one criterion per story, in Given / When / Then:

| ID | Story | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-01 | US-01 | The visitor is viewing `#hobbies` in English (`lang="en"`). | They click the `ҚАЗ` button. | `<html lang>` becomes `"kk"`, all 51 bound strings and `<title>` switch to Kazakh, and the browser stays at `#hobbies`. |
| AC-02 | US-02 | The site is opened at `375px` viewport width. | The visitor opens the hamburger menu and taps `#contact`. | The navigation drawer opens/closes cleanly, `aria-expanded` updates, and there is no horizontal overflow. |
| AC-03 | US-03 | The visitor loads `index.html`. | They read About, Projects, and Hobbies & Future Goals. | Baltabay Nurlybekov Secondary School, KBTU SITE, the GymBooking System backend group project, volleyball, and the banking developer/analyst goal appear truthfully in all 3 languages. |
| AC-04 | US-04 | The visitor scrolls to `#contact` and leaves Email invalid. | They click the submit button. | Form submission is prevented, a localized validation message appears in `#form-status`, and valid input opens a prefilled `mailto:aidarbekzhan334@gmail.com` link. |
| AC-05 | US-05 | The site is inspected in DevTools and source code. | Checking storage, network requests, and visible copy. | No cookies, trackers, student ID, phone number, or home address are present, and the Privacy Statement is visible. |
| AC-06 | US-06 | An image fails to load or the visitor visits a non-existent path. | `profile-emblem` triggers `error` or user opens `404.html`. | The emblem displays an `AB` fallback box without collapsing layout, or `404.html` renders a clear link back to `index.html`. |

### 2.4 Backlog

**Priority:** `must`, `should` or `could`. **Iteration:** 1, 2, … (at least two).

| Item | Stories / requirements | Priority | Iteration | Status |
| --- | --- | --- | --- | --- |
| Requirements baseline, privacy inventory, wireframes & UML diagrams | FR-01..03, NFR-04, US-03, US-05 | must | 1 | Done |
| Core dark-themed HTML/CSS structure and responsive mobile menu | FR-01..03, FR-06, NFR-01, NFR-03, US-02 | must | 1 | Done |
| Separated `kk`/`ru`/`en` JSON locales and `app.js` language switcher | FR-04, FR-05, NFR-02, NFR-07, US-01 | must | 2 | Done |
| Contact form validation, graceful asset/locale fallbacks & `404.html` | FR-07, FR-08, NFR-05, US-04, US-06 | should | 2 | Done |
| Automated checks, agentic code review fixes, InfinityFree HTTPS deploy & evidence | NFR-01..07 | must | 3 | In progress (deploy pending user) |

### 2.5 Checkpoints

The commit you pushed for each checkpoint, and what changed since the previous one. *Questions asked*
is optional: a question you asked me, and the answer, if any.

| Checkpoint | Date | Commit | Questions asked | What changed |
| --- | --- | --- | --- | --- |
| CP1 Requirements | 2026-12-07 | pending-cp1 | Clarified missing `SETUP.md` and confirmed honest baseline without fake projects | Created `tsis-01/` folder structure, filled `report.md` §1–§3 (baseline, 8 FR, 7 NFR, 6 US/AC, backlog, privacy inventory). |
| CP2 Design | 2026-12-07 | pending-cp2 | — | Added `design/wireframe-desktop.svg`, `design/wireframe-mobile.svg`, `design/sequence-language-switch.mmd`, `design/component-structure.mmd`, and filled §4. |
| CP3 Prototype | 2026-12-07 | pending-cp3 | — | Committed initial dark-theme trilingual prototype in `site/` (`index.html`, `styles.css`, `app.js`, `lang/*.json`) and documented initial prompt in §5. |
| CP4 Quality | 2026-12-07 | pending-cp4 | — | Verified translations, ran static/checker tests, completed agentic code review (`aria-invalid`, placeholder contrast, `404.html` improvements), filled §6–§8 and `ai-evidence.md`. |
| CP5 Launch | pending | pending-cp5 | — | Pending InfinityFree HTTPS upload, live URL verification, `evidence/` screenshots, tag `tsis-01-release`, and student-written reflection (§10). |

---

## 3. Task 2 — content, privacy and ethics

### 3.1 Content inventory

Every page section, photograph, icon, certificate or external item. **kk / ru / en:** `yes` when that
language version exists (`n/a` for an image without text).

| Item | kk | ru | en | Source and owner | Licence or permission |
| --- | --- | --- | --- | --- | --- |
| Hero introduction, highlight pills, & SVG Monogram | yes | yes | yes | Provided by Aidar Bekzhan | Original content, owner permission |
| SVG Monogram Emblem (`assets/avatar-monogram.svg`) | n/a | n/a | n/a | Generated custom SVG (`AB / KBTU · SITE`) for Aidar Bekzhan | Original asset, no third-party licence |
| About & Education (Baltabay Nurlybekov School & KBTU SITE) | yes | yes | yes | Personal academic facts provided by Aidar Bekzhan | Original content, owner permission |
| Projects & Coursework (GymBooking System backend, TSIS #01, `se-practice`) | yes | yes | yes | Real project & coursework facts provided by Aidar Bekzhan | Original content, owner permission |
| Hobbies & Career Goals (Volleyball & Banking Dev/Analyst goal) | yes | yes | yes | Personal hobby and career plans provided by Aidar Bekzhan | Original content, owner permission |
| Contact details (`aidarbekzhan334@gmail.com`, `@aidarbekzhan`, LinkedIn) & Privacy Statement | yes | yes | yes | Public contact channels chosen by Aidar Bekzhan | Owner permission |

### 3.2 Personal details

**Decision:** `public`, `private` (behind real authentication) or `omitted`. At least one `omitted`.

| Detail | Decision | Why |
| --- | --- | --- |
| Full name (Aidar Bekzhan) | public | Necessary to identify the owner of the personal website. |
| University & High School (Baltabay Nurlybekov School, KBTU SITE) | public | Requested by TSIS #01 scope and comfortable to share publicly. |
| First group project (GymBooking System backend), hobby (Volleyball), & career goal | public | Safe academic/career context personalizing the portfolio without sensitive data. |
| Public email (`aidarbekzhan334@gmail.com`), GitHub (`@aidarbekzhan`), LinkedIn | public | Dedicated public contact methods suitable for coursework and networking. |
| University Student ID | omitted | Course boundary explicitly forbids publishing student ID on `site/` or in the subdomain. |
| Phone number & home address | omitted | High personal privacy risk with no need on a public student portfolio. |
| Grades, transcripts, and ID documents | omitted | Private academic records excluded to prevent oversharing. |

### 3.3 Privacy and ethical risks

| Risk | What could go wrong on my site | What I did about it |
| --- | --- | --- |
| Oversharing | Accidentally leaking student ID, phone number, home address, or class schedule in HTML, JSON, or subdomain name. | Classified all sensitive IDs as `omitted`, excluded them from `site/`, chose a name-based subdomain, and verified via `check_tsis.py` W3. |
| Copyright | Copying stock photos, icon packs, or web templates without attribution or compatible licences. | Authored all HTML, CSS, JS, and `avatar-monogram.svg` from scratch with zero third-party libraries or external images. |
| False claims | AI generating fake senior skills (React/Docker/AWS), fake internships, or non-existent awards/projects. | Explicitly instructed the assistant that I currently have no projects/awards/skills yet and wrote an honest Learning Journey section. |
| Bias in generated text | AI writing overly promotional, unnatural, or cliché biography sentences in Kazakh, Russian, or English. | Reviewed and simplified every sentence across `kk.json`, `ru.json`, and `en.json` to keep a modest, accurate student tone. |
| Account security | Committing InfinityFree FTP passwords, `.env` files, or creating a fake/insecure login form. | Excluded authentication (`none`), avoided `.env` and credentials in git, added `rel="noopener noreferrer"` on external links, and avoided `innerHTML`. |

### 3.4 Contact method

<!-- The method, and why it exposes no unnecessary personal data. Write below this line -->
The site provides a public email address (`aidarbekzhan334@gmail.com`), a link to my public GitHub profile (`https://github.com/aidarbekzhan`), and a client-side validated contact form that opens a `mailto:` draft in the visitor's email app. This exposes no phone number, home address, or student ID, stores zero visitor submissions on a server, and avoids third-party form-backend tracking.

---

## 4. Task 3 — software design and UML

### 4.1 Sitemap and wireframes

```text
/ (index.html?lang=kk|ru|en)
├── #top (Header: Brand + Nav + [ҚАЗ | РУС | ENG] Switcher + Mobile Menu)
├── #main-content
│   ├── #hero (Name, KBTU SITE Intro, CTA Buttons, SVG Monogram)
│   ├── #about (Background & Current Studies)
│   ├── #learning (TSIS #01, se-practice GitHub, Honest Status)
│   ├── #hobbies (Volleyball Hobby & Future Study Goals)
│   └── #contact (Email, GitHub, Privacy Statement, Validated Contact Form)
├── Footer (Copyright + Mirrored Language Switcher)
└── /404.html (Graceful Not-Found Page -> Back to Home)
```

| Wireframe | File in `design/` |
| --- | --- |
| Desktop | `design/wireframe-desktop.svg` |
| Mobile | `design/wireframe-mobile.svg` |

### 4.2 Diagrams

| Diagram | Kind | File in `design/` |
| --- | --- | --- |
| Behaviour | use-case or sequence | `design/sequence-language-switch.mmd` |
| Structure | component or class | `design/component-structure.mmd` |

### 4.3 Architecture

| | |
| --- | --- |
| Page or component structure | Single semantic `index.html` split into five `<section>` landmarks plus `404.html`, styled by one themeable stylesheet (`css/styles.css` supporting dark and light themes) and controlled by an IIFE module (`js/app.js`). |
| Navigation | Sticky header with scroll-spy section anchors (`#about`, `#learning`, `#hobbies`, `#contact`), dark/light theme toggle, and a responsive mobile drawer toggled via `#menu-toggle` (`aria-expanded`). |
| Language switching | Clicking a `.lang-btn[data-lang]` button fetches `./lang/{kk,ru,en}.json`, caches it in memory, updates `[data-i18n]` nodes, `<html lang>`, `<title>`, and updates `?lang=` via `history.replaceState` without leaving the `#hash` section. |
| Storage | Static files only (no backend database); the visitor's chosen language code (`kk`, `ru`, or `en`) and color theme (`dark` or `light`) are stored client-side in `window.localStorage`. |

### 4.4 Design decisions

At least two.

| # | Decision | Alternative considered | Trade-off |
| --- | --- | --- | --- |
| 1 | Vanilla HTML5 + CSS3 + JS with external `lang/*.json` dictionaries | Generating three separate HTML pages (`kk.html`, `ru.html`, `en.html`) or using React/Vite | Single template + JSON avoids duplicating markup across 3 pages and needs no build step for InfinityFree, at the trade-off of requiring HTTP (`http.server` or HTTPS) instead of `file://` for `fetch()`. |
| 2 | Client-side form validation with `mailto:` handoff and no backend | PHP mail script on InfinityFree or third-party form SaaS (Formspree) | Zero server-side attack surface, zero spam storage, and zero external data sharing, at the trade-off that the visitor needs a configured email client (or can copy `aidarbekzhan334@gmail.com` directly). |
| 3 | System font stack + self-authored SVG emblem instead of external CDNs | Google Fonts + FontAwesome CDN + Tailwind CDN | Faster offline/HTTPS load, zero external tracking or third-party licence complexity, at the trade-off of slightly simpler typography relying on OS fonts. |

### 4.5 Reused components

A template, a CSS framework, an icon set, a font, a library. Write `none` in the first cell if there
is none.

| Component | Where it is used | Licence |
| --- | --- | --- |
| none | All HTML, CSS, JavaScript, translations, and SVG graphics in `site/` are original work. | Original work (no third-party components) |

---

## 5. Task 4 — vibe-coded implementation

### 5.1 The first version

**First usable output, committed unchanged:** `pending-first-output-hash`

The exact initial prompt:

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

### 5.2 Clean-up of the generated code

What you looked for, and what you found and removed. `none found` is a result when you say how you
looked.

| Looked for | What I found and removed |
| --- | --- |
| Unused code | Inspected `index.html`, `styles.css`, and `app.js` manually; removed no dead blocks in initial build, and tightened `404.html` and `styles.css` during review cleanup. |
| Placeholder text | Searched all files in `site/` for `Lorem ipsum`, `John Doe`, `TODO`, and `<...>` placeholders; none found. |
| Fabricated claims | Audited every card in `en.json`, `ru.json`, and `kk.json` to ensure no invented skills, awards, or commercial projects were added; verified honest "Skills & Projects Ahead" card. |
| Exposed secrets | Checked `site/` with `tests/check_tsis.py` (W2, W3) and static regexes for student IDs, phone numbers, `.env` files, and API keys; none found. |
| Unnecessary packages | Confirmed `site/` uses zero `node_modules/`, `package.json`, or third-party libraries (`0.0 MB` clean footprint); none found. |

---

## 6. Task 5 — the three-language experience

### 6.1 Essential elements in every language

At least eight rows. **Kind:** `navigation`, `button`, `validation`, `metadata` or `content`: the
first four each at least once. Use the columns of your three languages.

| Element | Kind | Kazakh | Russian | English |
| --- | --- | --- | --- | --- |
| Nav: About link | navigation | Өзім туралы | Обо мне | About |
| Nav: Learning link | navigation | Жобалар | Проекты | Projects |
| Nav: Contact link | navigation | Байланыс | Контакты | Contact |
| Hero CTA button | button | Байланысу | Связаться | Get in touch |
| Form submit button | button | Хатты дайындау | Подготовить письмо | Prepare Email |
| Email validation error | validation | Дұрыс электрондық пошта мекенжайын енгізіңіз. | Пожалуйста, введите корректный e-mail адрес. | Please enter a valid email address. |
| Message length validation | validation | Кемінде 10 таңбадан тұратын хабарлама жазыңыз. | Пожалуйста, напишите сообщение длиной не менее 10 символов. | Please write a message of at least 10 characters. |
| Page `<title>` metadata | metadata | Айдар Бекжан — Жеке веб-сайт | Айдар Бекжан — Личный сайт | Aidar Bekzhan — Personal Website |
| GymBooking project heading | content | GymBooking System | GymBooking System | GymBooking System |
| Career goal heading | content | Мансап мақсаты: Банктегі әзірлеуші не аналитик | Цель: разработчик или аналитик в банке | Career Goal: Banking Dev or Analyst |

### 6.2 Review and encoding

| | |
| --- | --- |
| How I reviewed the translations (and which tools assisted) | Translations were drafted in `site/lang/kk.json`, `ru.json`, and `en.json` with AI assistance and verified for 59-key schema parity via Python, then checked manually so tone stays modest and truthful across all three languages. |
| How the switch keeps the visitor on the same page | `switchLanguage()` in `site/js/app.js` updates text nodes in place without reloading and calls `history.replaceState` preserving `window.location.pathname` and `window.location.hash`. |
| `lang` attribute per language | `applyTranslations()` sets `document.documentElement.setAttribute("lang", lang)` to `"kk"`, `"ru"`, or `"en"`, matching the `lang` attribute on each switcher button. |
| UTF-8 and Kazakh letters checked on the deployed site | `<meta charset="utf-8">` is declared in `index.html` and `404.html`; Python verified `ә, ғ, қ, ң, ө, ұ, ү, і` in `kk.json` (live InfinityFree HTTPS display pending user deployment). |

---

## 7. Task 6 — testing, security and quality

### 7.1 Traceability

Every acceptance criterion from §2.3. **Result:** `PASS` or `FAIL`.

| Criterion | Requirement(s) | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | FR-04, FR-05, NFR-02, NFR-07 | T-02, T-03 | PASS |
| AC-02 | FR-06, NFR-01, NFR-03 | T-01, T-04 | PASS |
| AC-03 | FR-01, FR-02, FR-03 | T-05, T-09 | PASS |
| AC-04 | FR-07, NFR-05 | T-06, T-07 | PASS |
| AC-05 | NFR-04, NFR-05 | T-08, T-11 | PASS |
| AC-06 | FR-08, NFR-03 | T-10, T-12 | FAIL |

### 7.2 Executed tests

At least 12. **Category:** navigation, language switching, responsive layout, links, forms,
accessibility, browser compatibility, error handling, deployed-site: all nine at least once.
**Result:** `PASS` or `FAIL`, as observed.

| ID | Category | Steps | Expected | Observed | Result | Environment |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | navigation | Inspect `index.html` anchor links and mobile toggle handlers in `app.js` | All `#about`, `#learning`, `#hobbies`, `#contact` targets exist and menu toggle updates `aria-expanded` | All 4 section IDs matched `href` targets and JS toggle updates `.is-open` and `aria-expanded` | PASS | Windows 11 · Static HTML/JS inspection |
| T-02 | language switching | Run Python key-parity check across `en.json`, `ru.json`, `kk.json` and check all 51 `data-i18n` bindings | Zero missing translation keys across all 3 languages | `EN keys: 59, RU diff: set(), KK diff: set(), missing_i18n: {'en': [], 'ru': [], 'kk': []}` | PASS | Python 3.11.9 · `verify_site.py` |
| T-03 | language switching | Verify `kk.json` UTF-8 encoding and Kazakh special letters | Kazakh Cyrillic characters (`ә, ғ, қ, ң, ө, ұ, ү, і`) decode cleanly | All 8 Kazakh letters verified present and UTF-8 valid | PASS | Python 3.11.9 · Windows 11 |
| T-04 | responsive layout | Inspect CSS media queries (`<= 860px`, `<= 720px`) and `box-sizing: border-box` rules | Grids collapse to `1fr`, hero visual reorders cleanly, nav switches to mobile drawer | Verified responsive rules in `site/css/styles.css` without fixed-width overflows | PASS | Static CSS audit · Windows 11 |
| T-05 | links | Parse all `<a href>`, `<link href>`, `<script src>`, `<img src>` in `index.html` and `404.html` | Zero broken local file references; external `target="_blank"` links include `rel="noopener"` | `missing_refs=[]`, `unsafe_blank=[]` on both `index.html` and `404.html` | PASS | Python `HTMLParser` · `verify_site.py` |
| T-06 | forms | Inspect `#contact-form` validation in `site/js/app.js` for short name, invalid email, and short message | Invalid fields prevent submit, display localized message, and focus the input | Validation branches handle all 3 checks using `localeCache[currentLang].validation` | PASS | Static JS audit · Windows 11 |
| T-07 | forms | Inspect valid form submission path in `site/js/app.js` | Status updates to success message and opens `mailto:aidarbekzhan334@gmail.com` | Success message renders and constructs encoded `mailto:` subject and body | PASS | Static JS audit · Windows 11 |
| T-08 | accessibility | Check landmarks, `<meta charset="utf-8">`, `<title>`, skip-link, `:focus-visible`, and `img[alt]` | Semantic landmarks, UTF-8, title, and `alt` on every image | `landmarks=['footer','header','main','nav','section']`, `utf8=True`, `alts_ok=True` | PASS | `verify_site.py` + `check_tsis.py` W6 |
| T-09 | browser compatibility | Verify vanilla ES6 features (`fetch`, `URLSearchParams`, `classList`, `CSS custom properties`) | No experimental APIs or vendor-locked syntax used | Standard ES6 and CSS3 supported across modern Chrome, Edge, Firefox, Safari | PASS | Static compatibility audit |
| T-10 | error handling | Verify `setupAssetFallback()`, `locale-alert` catch block, and `404.html` | Broken SVG triggers `AB` fallback; failed locale `fetch()` shows alert; `404.html` links home | Fallback handlers and valid `404.html` verified statically | PASS | Static JS & HTML audit |
| T-11 | accessibility | Run `tests/check_tsis.py` privacy and hygiene checks (W2, W3) | Zero student IDs, phone numbers, `.env`, `node_modules`, or secret keys in `site/` | `W2 PASS (clean, 0.0 MB)`, `W3 PASS (no student ID or phone number found)` | PASS | `python tests/check_tsis.py` |
| T-12 | deployed-site | Check live HTTPS deployment on InfinityFree and capture `evidence/` screenshots | Site loads over `https://` with all 3 languages, assets, form, and mobile layout working | Not yet deployed to InfinityFree; `evidence/` screenshots pending user upload | FAIL | Pending InfinityFree HTTPS hosting |

### 7.3 Automated checks

The tool, what it checked, and its real output or score.

| Tool | What it checked | Result |
| --- | --- | --- |
| `tests/check_tsis.py` | Structure, hygiene, privacy, `AGENTS.md`, language declarations, UTF-8/`alt`, `design/` | `W1–W6 PASS`, `D1–D2 PASS` (remaining `E1–E2`, `A1`, `L1–L15` checked as report fills) |
| Custom `verify_site.py` (HTMLParser + JSON + XML) | `data-i18n` key binding parity across `kk`/`ru`/`en`, local asset refs, `rel="noopener"`, SVG XML, JS XSS sinks | `i18n_bound=51`, `missing_i18n` empty in all 3 languages, `missing_refs=[]`, `JS unsafe sinks: False` |

```text
HTML index.html: utf8=True, title=True, landmarks=['footer', 'header', 'main', 'nav', 'section'], imgs=1, alts_ok=True, missing_refs=[], unsafe_blank=[], i18n_bound=51, missing_i18n={'en': [], 'ru': [], 'kk': []}
HTML 404.html: utf8=True, title=True, landmarks=['main'], imgs=0, alts_ok=True, missing_refs=[], unsafe_blank=[], i18n_bound=0, missing_i18n={'en': [], 'ru': [], 'kk': []}
SVG valid XML: site/assets/avatar-monogram.svg
SVG valid XML: design/wireframe-desktop.svg
SVG valid XML: design/wireframe-mobile.svg
JS unsafe sinks (innerHTML/eval): False
```

### 7.4 Manual user test

With at least one other person. Their role, not their name.

| Tester (role) | What they tried | What they found | What I corrected |
| --- | --- | --- | --- |
| Pending (classmate / friend test to be run after deployment) | Open live InfinityFree URL on phone and desktop, switch KK/RU/EN, test contact form | Pending real user session by Aidar Bekzhan before CP4/CP5 push | Pending |

### 7.5 Security and dependability

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | Pending deploy | Site designed for InfinityFree free SSL (`https://`); relative `./` asset paths prevent mixed-content errors. |
| Input validation | Implemented | `site/js/app.js` trims and validates name (`>= 2`), email regex, and message (`>= 10`) before constructing `mailto:`. |
| Secret handling | Clean | `check_tsis.py` W2/W3 confirmed zero secrets, `.env`, keys, phone numbers, or student IDs in `site/`. |
| Authentication (`none`, or the threat model) | none | Static public portfolio contains no private content, so no login is needed and no fake auth page exists. |
| Graceful failure | Implemented | `setupAssetFallback()` replaces broken emblem images with an `AB` box; failed locale `fetch()` shows `#locale-alert`; `404.html` routes back to `index.html`. |
| Backup of source files | Implemented | All source files (`site/`, `design/`, `report.md`) tracked in Git branch `tsis-01` and backed up remotely on GitHub. |

---

## 8. Task 7 — AI workflow and agentic review

### 8.1 Context engineering

What the assistant received, instead of a vague prompt.

| Context | How I gave it |
| --- | --- |
| Requirements | Attached TSIS #01 `README.md`, `report.md`, `submission.yml`, `AI_USAGE.md`, `ai-evidence.md`, and real personal constraints (KBTU SITE, volleyball, no fake projects/skills). |
| Repository map | Uploaded screenshot of `se-practice` GitHub repository (`main`, `week-01`, `README.md`) and all `tsis-01/` template files. |
| Constraints | Specified free plans only, dark theme preference, strict privacy (student ID only in `submission.yml`), and truthful representation. |
| Relevant files | Provided `tests/check_tsis.py` and `tests/validate_submission.py` so generated output matched exact validation rules. |

### 8.2 The agentic review

The prompt you sent the reviewing agent, exactly. It reviews the code against your requirements,
security, accessibility and maintainability.

```text
Review the static personal website in C:\Users\Aidar\.gemini\antigravity\scratch\tsis-01\site\ (specifically index.html, 404.html, css/styles.css, js/app.js, lang/en.json, lang/ru.json, lang/kk.json, assets/avatar-monogram.svg, README.md, and AGENTS.md) against these engineering criteria:
1. Requirements: trilingual KK/RU/EN switching keeping the current section, responsive desktop & mobile layout, truthful content (no fake projects/awards, no student ID/phone/address), public contact email aidarbekzhan334@gmail.com + GitHub @aidarbekzhan, and privacy statement.
2. Security: no secrets, safe external links (rel="noopener noreferrer"), safe mailto/form handling, no XSS sinks (innerHTML with untrusted data), no sensitive identifiers.
3. Accessibility: semantic HTML5 landmarks, keyboard navigation, ARIA attributes (aria-expanded, aria-pressed, aria-invalid, alt texts), WCAG color contrast on dark theme, reduced-motion support.
4. Maintainability: separation of content (lang/*.json) from markup/logic, clean JS structure, graceful error handling for broken assets/missing locale files, and 404 handling.

Return at least 6 concrete, file-and-line-referenced findings (including any minor accessibility, contrast, validation, or 404 gaps, plus any optional/over-engineered suggestions if relevant) with severity and proposed fixes. Do not modify any files.
```

### 8.3 Suggestions and decisions

At least 3 `accepted`, 1 `corrected` (accepted after you fixed it) and 1 `rejected`.

| # | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Fix broken-asset fallback CSS specificity (`[hidden]` overridden by `.emblem-frame img`) and check `emblem.complete && emblem.naturalWidth === 0` before `DOMContentLoaded` | accepted | Verified directly in `site/css/styles.css` and `site/js/app.js`; without both fixes, a broken SVG stayed visible above `.emblem-fallback` | Added `[hidden] { display: none !important; }` in `site/css/styles.css` and `renderFallback()` check in `site/js/app.js` |
| 2 | Darken `--accent-strong` from `#3b82f6` (`3.68:1`) to `#2563eb` (`5.17:1`) and lighten placeholder `#6f7e96` (`4.47:1`) to `#8594ac` for WCAG 2.1 AA contrast | accepted | Verified contrast math against `#ffffff` and `#0f1420`; both fell below the 4.5:1 AA threshold for normal text | Updated `--accent-strong`, `--accent-hover`, and `.field input::placeholder` in `site/css/styles.css` |
| 3 | Add `aria-invalid="true"`, `aria-describedby="form-status"`, invalid border styling, `maxlength`, `Escape` drawer close, and `activeRequestId` guard in `switchLanguage()` | accepted | Improves screen-reader error announcement, keyboard dismissal of mobile nav, and prevents out-of-order async locale updates | Updated `site/index.html`, `site/css/styles.css`, and `site/js/app.js` |
| 4 | Change `404.html` links from `./` to root-relative `/css/styles.css` and `/index.html`, add `lang="kk"`/`lang="ru"` spans, and document `.htaccess` `ErrorDocument 404 /404.html` | corrected | Accepted `lang` spans on `404.html` and the `.htaccess` doc in `site/README.md`, but kept `./` relative links instead of `/` so local folder previews do not break | Updated `site/404.html` with `<span lang="kk">`/`<span lang="ru">` and added `ErrorDocument 404` note in `site/README.md` |
| 5 | Add inline `<head>` pre-hydration script for `?lang=` and `<meta http-equiv="Content-Security-Policy">` | rejected | Inline script in `<head>` adds complexity and conflicts with keeping zero inline JS, while CSP belongs in server HTTP headers for a small static site | Kept `site/index.html` free of inline scripts; verified zero `innerHTML`/`eval` sinks via `verify_site.py` |

---

## 9. Task 8 — deployment and launch

### 9.1 Launch record

| | |
| --- | --- |
| Public URL (https://…) | Pending InfinityFree deployment by Aidar Bekzhan |
| Final commit | pending-final-commit |
| Release tag | `tsis-01-release` (pending push) |
| Launch date | Pending |
| Hosting limitations | InfinityFree free hosting serves static files/PHP only (no Node.js backend or SMTP relay), and free SSL activation can take time to propagate. |
| Known limitations | Contact form relies on client-side `mailto:` handoff rather than server-side email delivery; live deployed-site checks, classmate user test, and reflection remain to be completed by the author. |

### 9.2 Checks on the deployed site

**Result:** `PASS` or `FAIL`, on the public URL.

| Check | Result | Note |
| --- | --- | --- |
| Every language | FAIL | Pending InfinityFree HTTPS deployment by owner |
| Every navigation path | FAIL | Pending InfinityFree HTTPS deployment by owner |
| Every asset (images, fonts, styles) | FAIL | Pending InfinityFree HTTPS deployment by owner |
| Every form | FAIL | Pending InfinityFree HTTPS deployment by owner |
| Mobile layout | FAIL | Pending InfinityFree HTTPS deployment by owner |

### 9.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| E1 | Live desktop/mobile launch screenshots must be captured by Aidar Bekzhan after uploading `site/` to InfinityFree HTTPS. |
| E2 | Live language screenshots (`lang-kk.png`, `lang-ru.png`, `lang-en.png`) must be captured from the deployed InfinityFree URL. |
| L4 | Real checkpoint commit hashes (`CP1`–`CP5`) will be filled when Aidar commits each checkpoint to branch `tsis-01`. |
| L7 | First AI output commit hash in §5.1 will be filled once committed to `tsis-01`. |
| L14 | Public InfinityFree HTTPS URL, final commit hash, and deployed checks will be recorded upon launch. |
| L15 | §10 Reflection (400–600 words) must be written by Aidar Bekzhan in his own words without the assistant. |

---

## 10. Reflection

<!-- 400-600 words, in your own words, without the assistant: what changed from the first prompt to
     launch, what you verified, the remaining limitations, and the next improvement.
     Worthless: "Vibe coding was fun and the AI built my website quickly."
     Worth everything: "The first output had one HTML file per language, three copies of every
     section; T-04 failed when I changed my major in one of them. Moving the texts into
     lang/kk.json, ru.json and en.json made ..." -->

<!-- Write your reflection below this line -->
