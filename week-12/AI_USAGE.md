# AI Usage Disclosure — Week 12

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Antigravity | Gemini 4 Hydrogen | the code-based build, with the deck's implementation prompt (Task 3) | `week-12/app/src/validation.js`, `week-12/app/src/booking.js`, `week-12/app/src/App.jsx`, `week-12/app/src/index.css`, `week-12/app/src/contract.test.js` |
| None (Google Sheets built via Antigravity browser agent without Sheets Gemini AI) | Google Sheets Personal Free | the low-code build: the builder's own AI, if you used it (Task 4) | none (Google Sheet `Checker` & `Bookings` tabs and linked Google Form) |
| Antigravity (`research` subagent) | Gemini 4 Hydrogen | the comparison, with the deck's comparison prompt (Part 8) | none — a chat |

**Every file the assistant changed in Task 3 was reviewed by me before I accepted it (§4.4):** yes
<!-- Name anything you accepted without reading. -->

**The contract and T1–T8's expected results were committed before either build:** yes

**No booking rule was changed to make one build pass:** yes

**No simulated, mocked or hand-typed result is counted as a PASS in §6:** yes

**I tested only my own builds and my own account in §8:** yes

**I labelled every claim in §9.3 after checking it myself:** yes

**I used another assistant as well (to explain an error, to draft text in lab-report.md, …):** yes
<!-- If "yes": which one, the exact model, and for which section. -->
Used Antigravity (`Gemini 4 Hydrogen`, `browser` subagent `Flash`) to execute browser UI tests/screenshots (`evidence/*.png`), construct the Google Sheets + Form low-code build, and draft/format `lab-report.md` and `AI_USAGE.md` from observed outputs.

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes

**Anything I accepted from the AI without fully understanding it:**
None — all code diffs, Vitest runs, Google Sheets formulas, CSV exports, and `npm audit` outputs were inspected directly.

Signed: Aidar Bekzhan
Date: 2026-12-06
