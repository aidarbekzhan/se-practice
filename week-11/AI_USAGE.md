# AI Usage Disclosure — Week 11

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Antigravity | Gemini 4 Hydrogen | the feature: mock adapter, explain.ts, the button (Task 3) | `app/src/booking.js`, `app/src/explain.js`, `app/src/App.jsx`, `app/src/index.css`, `app/index.html`, `app/src/main.jsx`, `app/vite.config.js` |
| Antigravity (research subagent) | not displayed | the three prompts compared (Task 4) | none — a fresh chat per prompt |
| Antigravity (read-only research subagent) | not displayed | read-only agentic review (Task 6) | none — "Do not edit files" |
| Antigravity | Gemini 4 Hydrogen | the two fixes (Task 7) | `app/src/explain.js`, `app/src/explain.test.js` |

**Every file the assistant changed in Task 3 was reviewed by me before I accepted it (§4.2):** yes
<!-- Reviewed every diff across booking.js, explain.js, App.jsx, index.css, index.html, main.jsx, and vite.config.js. -->

**No API key, token or provider call is anywhere in `app/src/`:** yes

**The review in Task 6 ran in a mode where the assistant could not edit, and `git status` showed no
change afterwards:** yes

**I labelled every finding in §7.3 after verifying it myself:** yes

**I used another assistant as well (to explain an error, to draft text in lab-report.md, …):** yes
<!-- Antigravity (browser subagent, Flash model not displayed) was used to interact with the live Vite dev server and capture evidence screenshots. -->

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes

**I can explain how explainAvailability handles a timeout and a contradicting answer, without the
assistant:** yes

**Anything I accepted from the AI without fully understanding it:**
None. All generated code, tests, diffs, and validation rules were inspected, tested with Vitest, and verified in the live browser.

Signed: Aidar Bekzhan
Date: 2026-11-29
