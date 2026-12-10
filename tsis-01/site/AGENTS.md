# AGENTS.md — Instructions for Coding Assistants (`site/`)

## Scope
Build and maintain a truthful, static, dark-themed personal website for Aidar Bekzhan (KBTU SITE student) in Kazakh (`kk`), Russian (`ru`), and English (`en`), deployable directly to InfinityFree static hosting over HTTPS.

## Commands
- Serve locally for testing: `cd site && python -m http.server 8080`
- Run TSIS checker (from `tsis-01/`): `python tests/check_tsis.py`
- Validate submission declaration (from `tsis-01/`): `python tests/validate_submission.py`

## Conventions
- Keep all copy truthful: do **not** invent projects, awards, work experience, or technical skills.
- Keep private data out of `site/`: never include student ID, phone number, home address, grades, documents, or credentials.
- Separate content from presentation: all UI and body text for Kazakh, Russian, and English lives in `lang/kk.json`, `lang/ru.json`, and `lang/en.json`.
- Use semantic HTML5 (`header`, `nav`, `main`, `section`, `footer`), `<meta charset="utf-8">`, descriptive `alt` attributes on every `<img>`, and accessible focus styles.
- Keep `site/` lightweight (well under 25 MB) with zero build tools or `node_modules/`.

## Acceptance Criteria
- Switching between `kk`, `ru`, and `en` updates `<html lang="...">`, `<title>`, metadata, UI controls, validation messages, and section copy while keeping the visitor on the current `#section`.
- Kazakh characters (`ә, ғ, қ, ң, ө, ұ, ү, һ, і`) and Russian Cyrillic render cleanly in UTF-8.
- Layout adapts cleanly to desktop (`>= 1024px`) and mobile (`~375px`) viewports without horizontal overflow.
- Contact form validates name, email, and message on the client with localized feedback and triggers a safe `mailto:` handoff without storing data.
- Broken image assets fall back cleanly without collapsing layout.
