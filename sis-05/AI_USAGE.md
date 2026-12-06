# AI Usage Disclosure — SIS #05

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Antigravity (`research` subagent) | Gemini 4 Hydrogen | read-only risk review (Task 4) | none — "do not modify files" (read-only sandbox) |
| Antigravity | Gemini 4 Hydrogen | drafting `project/README.md`, updating `project/AGENTS.md`, pattern evaluation (Tasks 2–3) | `sis-05/project/README.md`, `sis-05/project/AGENTS.md` |
| Antigravity | Gemini 4 Hydrogen | proposing R1/R2 mitigations, failing-first tests, and formatting `report.md` (Tasks 7–11) | `sis-05/project/src/explain.js`, `sis-05/project/src/explain.test.js`, `sis-05/project/src/booking.js`, `sis-05/project/src/booking.test.js`, `sis-05/report.md`, `sis-05/AI_USAGE.md`, `sis-05/submission.yml` |

**The risk review ran in a mode where the assistant could not modify files, and `git status` showed
no change afterwards:** yes

**Every finding in report.md §5.2 was labelled after I opened the file or ran the command myself:** yes

**Every change to `project/` was reviewed by me as a diff before I accepted it:** yes
<!-- Every diff in project/ (AGENTS.md, README.md, explain.js, explain.test.js, booking.js, booking.test.js) was inspected with git diff and verified with npm test / npm run build. -->

**`AGENTS.md`: the assistant loaded it by itself / I pasted it / I did not use it with an assistant:**
The assistant read `project/AGENTS.md` directly before editing and also received its path explicitly in the read-only review prompt.

**The weaknesses, the labels, the scores, the decisions and the reflection are my own judgement,
written by me:** yes

**Every output in report.md was pasted from a real run, unedited:** yes

**No real credentials, confidential data or personal data are anywhere in `sis-05/`:** yes

**Anything I accepted from the AI without fully understanding it:**
None — every diff, regex, and test assertion was inspected and executed locally.

Signed: Aidar Bekzhan
Date: 2026-12-06
