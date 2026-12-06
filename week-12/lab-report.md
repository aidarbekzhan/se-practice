# Week 12 — Lab report

**Name:** Aidar Bekzhan
**Group:** SE-Practice
**Date:** 2026-12-06

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Starting point (`week-11`, `week-10`, `week-08` or `new`) | week-11 |
| Baseline commit — Part 1, step 5 | 4bec71d |
| Code-based stack (language, framework, test runner) | JavaScript, React 18 + Vite 5, Vitest 4.1.12 |
| Low-code builder | Google Sheets + Google Form |
| Assistant (tool) | Antigravity |
| Its exact model (with its version, or `not displayed`) | Gemini 4 Hydrogen |
| Where the code build ran (Bolt.new / my computer / Codespace) | my computer |

---

## 2. Task 1 — the baseline

### 2.1 The frozen version

| | |
| --- | --- |
| Current version (commit hash) | ffd46b4 (week-11/app brought onto week-12 from main e9c67e9) |
| The availability function (file and name) | src/booking.js: availabilityReason / canBook; src/availability.js: checkRoomAvailability |
| The booking data the page holds now | Room 101 (Seminar Room): B1 "Calculus Discussion" 10:00 - 11:00; Room 102 (Lab, blocked): no bookings |
| The behaviour I expect, in one sentence | The baseline page accepts start and end times (not duration), checks AC1-AC5 against Room 101's single 10:00-11:00 booking, and shows Available/Unavailable without displaying reasonCode. |

### 2.2 The existing checks

The command you ran and its **real** output, before any change. A project with no checks yet: write
`none:` and why, in the block.

```text
$ npx vitest run

 RUN  v4.1.12 C:/Users/Aidar/se-practice/week-12/app

 ✓ src/booking.test.js (20 tests) 9ms
 ✓ src/explain.test.js (12 tests) 64ms

 Test Files  2 passed (2)
      Tests  32 passed (32)
   Start at  15:52:33
   Duration  419ms (transform 74ms, setup 0ms, import 134ms, tests 74ms, environment 0ms)
```

### 2.3 The baseline screenshot

<!-- What evidence/baseline.png shows. Write below this line -->

The baseline page running locally at http://localhost:5173 before any edits: Room 101 (Seminar Room) selected, Supplied Current Time 09:00, Candidate Start Time 11:00, Candidate End Time 12:00, returning an AVAILABLE banner for 60 min and listing the single existing booking Calculus Discussion (10:00 - 11:00).

---

## 3. Task 2 — the common contract, before any build

### 3.1 The user story

<!-- One story both builds share: As a ..., I want ..., so that ... -->

As a student, I want to check whether Room A-101 is available for a chosen future start time and duration in minutes, so that I receive a clear Available or Unavailable decision with an exact reason code without altering existing bookings.

### 3.2 SC1–SC6, for both builds

How each build will **show** the criterion: the field, the message, the rule.

| ID | Criterion (the deck's) | Code-based build | Low-code build |
| --- | --- | --- | --- |
| SC1 | Start time must be in the future. | `start` & `now` inputs; rule checks `start > now`; returns `isAvailable=false`, `reasonCode="past_time"`, message asking for a start time later than `now`. | Checker sheet cells `start` & `now` (and Form inputs); `IF` formula checks `start <= now`; outputs `FALSE`, `past_time`, message asking for a start time later than `now`. |
| SC2 | Duration must be greater than zero and at most 120 minutes. | `durationMinutes` numeric input; <= 0 / non-integer / end > 24:00 gives `invalid_time`; > 120 gives `too_long` with descriptive `message`. | `durationMinutes` cell/Form field; formula checks `<=0`, non-integer, or end > `24:00` (`invalid_time`) and `>120` (`too_long`) with descriptive `message`. |
| SC3 | Overlapping bookings are unavailable. | Fixed `bookings` list (B1 10:00-11:00, B2 14:00-15:00); rule checks `start < b.end && end > b.start`; touching allowed; overlap gives `overlap` and conflicting slot message. | `Bookings` tab rows B1 and B2; `COUNTIFS`/range overlap formula checks `start < b_end` and `end > b_start`; touching allowed; overlap outputs `FALSE`, `overlap`, and conflicting slot message. |
| SC4 | Blocked room is unavailable. | `roomBlocked` yes/no control; when `yes`, rule returns `isAvailable=false`, `reasonCode="room_blocked"`, message stating Room A-101 is blocked. | `roomBlocked` dropdown (`yes`/`no`) cell and Form choice; formula checks `roomBlocked="yes"` after time/duration checks; outputs `FALSE`, `room_blocked`, blocked message. |
| SC5 | Display a clear decision without changing existing bookings. | Decision panel shows `isAvailable`, `reasonCode`, `message`; `bookings` array is read-only constant B1 & B2 never mutated on check. | `Checker` / `Form Responses 1` displays `isAvailable`, `reasonCode`, `message`; fixed B1 & B2 live on separate `Bookings` tab untouched by checks (Form rows append to `Form Responses 1`). |
| SC6 | Invalid input receives understandable feedback. | Validation layer catches missing/malformed `start`, `now`, non-whole or <=0 `durationMinutes`, or end > 24:00 and displays `invalid_time` with plain-text guidance. | Formula `IFERROR` / input validation catches non-numeric/empty/non-integer/<=0 duration or invalid `HH:MM` and outputs `FALSE`, `invalid_time`, and plain-text guidance. |

### 3.3 Inputs and outputs

| Field | Type and allowed values | Code-based control or value | Low-code control or value |
| --- | --- | --- | --- |
| `start` | time `HH:MM`, same day | HTML `<input type="time">` or text `HH:MM` input (`start`) | Google Sheet input cell `B3` (`HH:MM` text/time) & Google Form Short Answer (`HH:MM`) |
| `durationMinutes` | whole number of minutes (1..120 valid) | Number/text input (`durationMinutes`, e.g. `60`) | Google Sheet input cell `B4` (number) & Google Form Short Answer (number) |
| `roomBlocked` | `yes` / `no` | Select/checkbox (`yes` / `no`) for Room A-101 blocked status | Google Sheet data-validated dropdown `B5` (`yes`/`no`) & Google Form Multiple Choice (`yes`/`no`) |
| `now` | time `HH:MM` (`09:00` in tests) | Time/text input (`now`, default `09:00`) | Google Sheet input cell `B6` (`09:00`) & Google Form Short Answer (`now`, default `09:00`) |
| `bookings` | fixed list B1 `10:00-11:00`, B2 `14:00-15:00`, read-only | Constant array `INITIAL_BOOKINGS` in React state/data, rendered as read-only list | Separate `Bookings` tab in Google Sheet with B1 (`10:00`, `11:00`) and B2 (`14:00`, `15:00`) |
| `isAvailable` | `true` / `false` | Decision card badge (`Available` / `Unavailable`) + explicit `isAvailable: true/false` text | Formula output cell (`TRUE` / `FALSE`) in `Checker` tab and `Form Responses 1` |
| `reasonCode` | one of 6 codes (`invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, `available`) | Displayed code badge/field showing exact `reasonCode` string | Formula output cell returning exact lowercase `reasonCode` string |
| `message` | clear sentence shown to student | Plain-text paragraph in decision banner showing `message` | Formula output cell showing full explanatory sentence |

---

## 4. Task 3 — the code-based build

### 4.1 Three parts

| Part | File in `app/` (and function) | What it does |
| --- | --- | --- |
| Validation | `src/validation.js` (`validateAvailabilityInput`, `parseTimeHHMM`, `formatMinutesHHMM`) | Parses `start` and `now` (`HH:MM`), checks `durationMinutes` is a whole integer > 0, checks `end <= 24:00`, and normalizes `roomBlocked` (`yes`/`no`). |
| Availability calculation | `src/booking.js` (`evaluateAvailability`, `availabilityReason`, `canBook`) | Evaluates deterministic rules in exact §3.3 order against immutable `FIXED_BOOKINGS` (`B1`, `B2`) and returns `{ isAvailable, reasonCode, message }`. |
| UI display | `src/App.jsx` (and `src/index.css`) | Renders inputs (`now`, `roomBlocked`, `start`, `durationMinutes`), displays `isAvailable`, `reasonCode`, `message` as plain text (no `innerHTML`), and shows read-only `B1`/`B2`. |

### 4.2 How to run it

```text
cd week-12/app
npm ci
npx vitest run
npx vite --port 5173
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it):

```text
Act as a software engineering assistant. Implement the Smart Campus availability contract in my Vite + React + JavaScript project (week-12/app). Keep all six acceptance criteria unchanged. Use fictional data only. Separate deterministic booking rules from presentation. Explain limitations and provide tests. Do not invent successful test results.

Contract (§3): Room A-101, fixed bookings B1 10:00-11:00 and B2 14:00-15:00, inputs start (HH:MM), durationMinutes (whole number), roomBlocked (yes/no), now (HH:MM, 09:00 in tests); outputs isAvailable, reasonCode (invalid_time, past_time, too_long, room_blocked, overlap, available in that exact order), message.
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
Implemented the Week 12 Smart Campus availability contract in week-12/app with three separated layers:
- src/validation.js: added parseTimeHHMM, formatMinutesHHMM, and validateAvailabilityInput to validate HH:MM inputs, reject non-integer or <= 0 durationMinutes (including strings like "abc" or "-5"), reject end > 24:00, and normalize roomBlocked.
- src/booking.js: added ROOM_NAME ("Room A-101"), immutable FIXED_BOOKINGS (B1 10:00-11:00, B2 14:00-15:00), and evaluateAvailability while preserving existing availabilityReason and canBook functions in exact rule order (invalid_time, past_time, too_long, room_blocked, overlap, available).
- src/App.jsx & src/index.css: replaced end-time controls with start (HH:MM), durationMinutes (text numeric input), roomBlocked (yes/no select), and now (HH:MM); displayed isAvailable, reasonCode pill, plain-text message, and read-only B1/B2 bookings with responsive layout.
- src/contract.test.js: added 10 Vitest unit tests covering T1-T8, hostile/invalid inputs, end > 24:00, and rule precedence.
Limitations: booking data is client-side fictional constant data (no backend persistence or authentication). Ran npx vitest run: 3 test files passed (42/42 tests).
```

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| `src/validation.js` | Created input validation & HH:MM parser (`validateAvailabilityInput`) | accept | Separates input parsing and Rule 1 (`invalid_time`) from booking logic; rejects non-integers and hostile strings safely. |
| `src/booking.js` | Added `ROOM_NAME`, `FIXED_BOOKINGS` (B1 & B2), and `evaluateAvailability` | accept | Preserves existing `availabilityReason`/`canBook` rules in exact §3.3 order without mutating `bookings`. |
| `src/App.jsx` | Updated UI to take `start`, `durationMinutes`, `roomBlocked`, `now` and show `isAvailable`, `reasonCode`, `message` | accept | Meets §3.2/§3.3 contract, renders outputs as React text nodes (no `innerHTML`), and keeps B1/B2 read-only. |
| `src/index.css` | Added `.meta-row`, `.reason-pill`, and flex-wrap styling on `.result-header` | accept | Keeps `reasonCode` badge readable and prevents horizontal overflow on 390px phone screens. |
| `src/contract.test.js` | Added 10 tests for T1–T8, invalid/hostile inputs, and precedence | accept | Covers every §3.5 case and security input without modifying §3.3 rules; all 42 tests verified passing. |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->

`evidence/code-desktop.png` (1280x800) shows the two-column form (`now = 09:00`, `roomBlocked = no`, `start = 11:30`, `durationMinutes = 60`) with the T1 `Available` result (`isAvailable: true`, `reasonCode: available`, `Room A-101 is available 11:30-12:30.`) and the read-only B1/B2 bookings card. `evidence/code-narrow.png` (390x844) shows the single-column mobile layout (`@media (max-width: 640px)` collapsing `.grid-2` and `.button-row` to `1fr`, plus `flex-wrap: wrap` on `.result-header`) with 0 horizontal overflow across all 56 visible elements.

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | Google Sheets + Google Form |
| Plan (must be a free one: say so) | Google personal free plan (no subscription) |
| Built-in AI used (`no`, or `yes` and for what) | no |
| Export (what is in `lowcode/`) | `Smart_Campus_Availability_Checker_Week_12_-_Bookings.csv`, `Smart_Campus_Availability_Checker_Week_12_-_Checker.csv`, and `formulas.md` (raw formulas since CSV exports values; `.xlsx` blocked in agent browser sandbox) |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | `Checker!B3` text/time input (`HH:MM`) and Google Form short-answer `start (HH:MM)` |
| Duration control | `Checker!B4` numeric/text input (`durationMinutes`) and Google Form short-answer `durationMinutes` |
| Room-status control | `Checker!B5` data-validation dropdown (`no`, `yes`) and Google Form multiple-choice `roomBlocked` |
| Current-time control | `Checker!B6` text/time input (`09:00`) and Google Form short-answer `now (HH:MM)` |
| Bookings data (where B1 and B2 live) | Separate `Bookings` tab (`A1:D3`): `B1` (`10:00`–`11:00`) and `B2` (`14:00`–`15:00`) for `Room A-101`; Form responses go to `Form Responses 1` |
| Availability workflow (the rules, in order) | Formula `IFS` chain in `Checker!B14` evaluating: (1) `invalid_time` -> (2) `past_time` -> (3) `too_long` -> (4) `room_blocked` -> (5) `overlap` -> (6) `available`, feeding `B15` (`isAvailable`) and `B16` (`message`) |
| Expressions or scripts (paste each one) | `B8`: `=IF(B3="", -1, IF(ISNUMBER(B3), IF(AND(B3>=0, B3<1), ROUND(B3*1440, 0), -1), IFERROR(ROUND(TIMEVALUE(TRIM(B3))*1440, 0), -1)))`; `B10`: `=AND(ISNUMBER(B4), B4>0, B4=INT(B4))`; `B12`: `=IF(OR(B8<0, B11<0), 0, SUMPRODUCT((Bookings!C2:C3*1440 < B11) * (Bookings!D2:D3*1440 > B8)))`; `B14`: `=IFS(OR(B8<0, B9<0, NOT(B10), B11>1440), "invalid_time", B8<=B9, "past_time", B4>120, "too_long", LOWER(TRIM(B5))="yes", "room_blocked", B12>0, "overlap", TRUE, "available")` |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| Google Form cannot compute or display live \isAvailable\, easonCode\, or \message\ on the form UI without custom Apps Script | Used the \Checker\ tab in the linked Google Sheet for live formula evaluation and linked the Google Form to \Form Responses 1\ for structured input collection |
| Google Sheets \AND(ISNUMBER(B4), B4>0, B4=INT(B4))\ does not short-circuit, so non-numeric strings (\bc\, \<img...>\) produce \#VALUE!\ instead of \invalid_time\ | Recorded this as an unresolved formula defect on the \Checker\ tab (would require wrapping \B10\ in \IFERROR(..., FALSE)\) |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

None for the `Checker` evaluation logic itself (all T1–T8 results come from live Google Sheets formulas against the `Bookings` tab). The linked Google Form collects inputs into `Form Responses 1` without rendering a live availability verdict back to the respondent.

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min (now 09:00, blocked = no) | Available · `available` | `isAvailable: true`, `reasonCode: available`, `Room A-101 is available 11:30-12:30.` | PASS | `isAvailable: TRUE`, `reasonCode: available`, `Room A-101 is available 11:30-12:30.` | PASS |
| T2 | 10:30, 60 min (now 09:00, blocked = no) | Unavailable · `overlap` | `isAvailable: false`, `reasonCode: overlap`, `Overlaps the booking B1 10:00-11:00.` | PASS | `isAvailable: FALSE`, `reasonCode: overlap`, `Overlaps an existing booking in Room A-101.` | PASS |
| T3 | 11:30, 60 min, blocked = yes (now 09:00) | Unavailable · `room_blocked` | `isAvailable: false`, `reasonCode: room_blocked`, `Room A-101 is blocked.` | PASS | `isAvailable: FALSE`, `reasonCode: room_blocked`, `Room A-101 is blocked.` | PASS |
| T4 | 11:30, 0 min (now 09:00, blocked = no) | validation error · `invalid_time` | `isAvailable: false`, `reasonCode: invalid_time`, `Enter a duration from 1 to 120 minutes.` | PASS | `isAvailable: FALSE`, `reasonCode: invalid_time`, `Enter a valid start time (HH:MM) and a whole duration from 1 to 120 minutes ending by 24:00.` | PASS |
| T5 | 11:30, 121 min (now 09:00, blocked = no) | validation error · `too_long` | `isAvailable: false`, `reasonCode: too_long`, `A booking can last at most 120 minutes.` | PASS | `isAvailable: FALSE`, `reasonCode: too_long`, `A booking can last at most 120 minutes.` | PASS |
| T6 | 08:00, 30 min (now 09:00, blocked = no) | validation error · `past_time` | `isAvailable: false`, `reasonCode: past_time`, `Choose a start time later than now (09:00).` | PASS | `isAvailable: FALSE`, `reasonCode: past_time`, `Choose a start time later than now (09:00).` | PASS |
| T7 | 13:00, 60 min (ends when B2 starts; now 09:00, blocked = no) | Available · `available` | `isAvailable: true`, `reasonCode: available`, `Room A-101 is available 13:00-14:00.` | PASS | `isAvailable: TRUE`, `reasonCode: available`, `Room A-101 is available 13:00-14:00.` | PASS |
| T8 | run T1–T7, then inspect bookings | still exactly B1 and B2 · `unchanged` | Existing Bookings still shows exactly B1 (`10:00-11:00`) and B2 (`14:00-15:00`); `unchanged`. | PASS | `Bookings` tab still holds exactly `B1` (`10:00`–`11:00`) and `B2` (`14:00`–`15:00`); `unchanged`. | PASS |

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 8 | 5 |
| Implementation | 4 | 6 |
| Debugging | 0 | 2 |
| Testing | 3 | 3 |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | 8/8 | 8/8 |
| Unresolved defects (a number) | 0 | 2 |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | Git diff and Pull Request line-by-line review across `src/` files + Vitest suite | Manual inspection of cell formulas and Google Sheets Version History (`File -> Version history`) |
| How it is exported | Plain source repository (`git archive` / GitHub clone / `npm run build` static bundle) | Download per-tab `.csv` (values only, strips formulas) or `.xlsx` workbook |
| How it is version-controlled | Git commits and branches (`week-12` PR against `main`) with readable diffs | Google Drive cloud revision snapshots only; no text diffing or automated PR checks |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| Code-based build+repair took 4 minutes (4 min implementation + 0 min debugging) compared to 8 minutes (6 min implementation + 2 min debugging) for the Google Sheets + Form build, starting from the Week 11 baseline. | measured |
| Manual test execution across T1–T7 felt noticeably slower and more error-prone in Google Sheets cells than running `npx vitest run` (42 automated checks in 339 ms). | impression |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | Inspected `src/validation.js` + `src/App.jsx` rendering and Sheets `Checker!B10:B16` formulas | ok | issue | Code uses `INTEGER_RE` + React text nodes (no `innerHTML`). Sheets escapes text safely, but `AND(ISNUMBER(B4), ..., B4=INT(B4))` does not short-circuit, returning `#VALUE!` on non-numeric strings (`abc`, `<img...>`). |
| Permissions and public sharing | Checked local Vite dev binding (`localhost:5173`) and Google Sheets `File -> Share` settings | ok | ok | Code build runs locally on `localhost` with no public auth surface; Google Sheet is set to Restricted (`Доступ ограничен` — owner `aidarbekzhan334@gmail.com` only). |
| Secrets | Scanned `week-12/app/` and inspected Google Sheets formulas/Form config | ok | ok | `check_comparison.py` A2 secret scan found zero keys; no `.env`, API tokens, or credentials appear in source, formulas, or screenshots. |
| Connector access | Audited network calls in `week-12/app/` and Google Sheets/Form integrations | n/a | ok | Code build uses in-memory `FIXED_BOOKINGS` only (`n/a` — no external connectors). Google Form connects solely to owner's `Form Responses 1` sheet under owner's Google account. |
| Dependency and platform updates (SCA) | Ran `npm audit` in `week-12/app/` and reviewed Google Workspace patching model | issue | ok | `npm audit` reported 2 dev-dependency vulnerabilities (1 moderate `esbuild <=0.24.2` via `vite <=6.4.3`, 1 high); Google patches Sheets/Forms SaaS platform centrally. |
| Safe manual runtime checks (DAST) | Entered `abc`, `-5`, and `<img src=x onerror=alert(1)>` into `durationMinutes` on both own running builds | ok | issue | Code UI returned `invalid_time` and rendered no HTML/script for all 3 inputs. Google Sheets blocked XSS (`dialogCount=0`, literal text) and caught `-5` (`invalid_time`), but returned `#VALUE!` on `abc` and `<img...>` due to eager `INT(B4)`. |

**Only my own builds and my own account were tested:** yes

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | 8/8 | 8/8 | Both builds passed T1–T8 in §6 against the fixed contract (`Bookings` untouched in T8). |
| Build and repair time | 4 min | 8 min | §7.1: code-based 4 min impl + 0 min debug; low-code 6 min impl (incl. US locale & Form) + 2 min debug. |
| Customization | Full control over validation, rules, UI, and unit tests | Constrained by spreadsheet formula semantics & Form UI | Code handled `abc`/`<img...>` cleanly (`0` defects); Sheets `AND()` caused `#VALUE!` and Form cannot show live verdicts (`2` defects). |
| Security controls | `ok` on validation/XSS/DAST; `issue` in dev-dep SCA (`npm audit`: 2 vulns) | `ok` on sharing/secrets/SCA; `issue` on non-numeric validation (`#VALUE!`) | §8: React escapes text and regex rejects `abc`; Sheets restricts sharing to owner and escapes HTML, but lacks short-circuit validation. |
| Versioning / portability | Git diffs, PR review, standard JS/React portable anywhere | Google Drive snapshots; CSV strips formulas; tied to Google ecosystem | §7.3 & `lowcode/`: `git diff` tracks every rule line; CSV export lost formulas, requiring `formulas.md`. |
| Ongoing cost | Free local/static hosting; MIT OSS stack; developer time for dep updates | Free personal Google plan (paid Workspace if org features/Apps Script scaling needed) | Both cost \$0 on free plans; code incurs `npm` dev-dep maintenance (`esbuild` advisory), low-code relies on Google account quota. |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted):

```text
Compare these code-based and low-code implementations against the same requirements and test evidence. Assess correctness, maintainability, portability, cost, and security. Identify unsupported assumptions. For each risk, provide the observable evidence needed to verify it. Do not treat a platform as secure merely because it is low-code.

Attached/pasted: §3 Common Contract (Room A-101, B1 10:00-11:00, B2 14:00-15:00, SC1-SC6), §6 T1-T8 table (8/8 PASS on both), §7 Effort & Operations (Code: 8/4/0/3 min, 0 defects; Low-code Google Sheets + Form: 5/6/2/3 min, 2 defects), and §8 Security Review (Code: ok on validation/DAST, issue on npm audit 2 dev-dep vulns; Low-code: ok on Restricted sharing/SCA, issue on #VALUE! for non-numeric durationMinutes).
```

The answer, unedited:

```text
### Comparison: Code-Based vs. Low-Code Room Checker

**1. Correctness**
Both pass T1–T8 (8/8) and keep `B1`/`B2` unchanged. Code has **0 unresolved defects** (and names `B1 10:00-11:00` in T2); low-code has **2 unresolved defects**: (1) Google Sheets' non-short-circuiting `AND(ISNUMBER(B4), B4>0, B4=INT(B4))` returns `#VALUE!` on strings (`abc`, `<img...>`), violating SC6 outside T1–T8; (2) Google Form cannot display a live verdict without Apps Script.

**2. Maintainability**
Code (15 min total; 4 min build+repair) provides modular JS (`validation.js`, `booking.js`, `App.jsx`), Git diffs/PRs/branches, and automated Vitest (`contract.test.js`). Low-code (16 min total; 8 min build+repair, 2 min debugging) relies on manual cell inspection and Drive Version History without automated tests or branch review.

**3. Portability**
Code exports via `git archive` or static bundle to any host. Low-code is tied to Google Sheets/Forms: `.csv` strips formulas, `.xlsx` equivalence is untested, and live Form verdicts require Google Apps Script.

**4. Cost**
Total effort is similar (15 vs. 16 min), though low-code doubled build+repair time (8 vs. 4 min). Code requires ongoing npm maintenance; low-code outsources hosting to Google (long-term licensing/scaling costs are unmeasured).

**5. Security**
Low-code is not secure by default. Both avoid XSS (`0 alerts`) and restrict access (`localhost:5173` vs. owner-only Drive), and Google manages platform patching. However, low-code fails DAST input validation (`#VALUE!` on string/HTML inputs) and depends on Drive ACL hygiene. Code passes DAST (`INTEGER_RE`, React text nodes) but has 2 `npm audit` dev-dependency advisories (moderate `esbuild <=0.24.2`, high `vite` path-traversal/dev-server).

**6. Unsupported Assumptions**
- Passing T1–T8 implies full SC6 compliance (disproven by `#VALUE!` on non-numeric strings).
- `vite`/`esbuild` advisories are assumed benign on `localhost:5173` without verifying production build exposure or network binding.
- Fixed `now=09:00`, owner-only access, and `.xlsx` export are assumed sufficient for live multi-student use.

**7. Risks & Observable Verification Evidence**
- **Low-code SC6/`#VALUE!` defect**: Verify via `Checker`/Form test outputs for strings, HTML, and formula payloads (`=1+1`) after replacing `AND` with nested `IF(ISNUMBER(...))`.
- **Low-code ACL/connector exposure**: Verify via Drive/Form sharing ACL snapshots and Apps Script OAuth scope reviews.
- **Code `vite`/`esbuild` CVEs**: Verify via `npm audit --omit=dev`, upgraded `package-lock.json`, and dev-server interface binding logs (`127.0.0.1` vs. `0.0.0.0`).
- **Export/portability failure**: Verify by executing T1–T8 on exported `.xlsx` in Excel/LibreOffice.
- **Concurrency/live-time gaps**: Verify via simultaneous student submission tests using real system time.
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| Google Sheets' non-short-circuiting `AND(ISNUMBER(B4), B4>0, B4=INT(B4))` returns `#VALUE!` on strings (`abc`, `<img...>`) | Inspected `Checker!B10` formula and observed live Google Sheet outputs for `durationMinutes = "abc"` and `"<img src=x onerror=alert(1)>"`: both returned `#VALUE!` in `B14:B16` | confirmed |
| Low-code `.csv` export strips formulas and `.xlsx` equivalence is untested | Opened `lowcode/Smart_Campus_Availability_Checker_Week_12_-_Checker.csv` (contains static values like `available` and `TRUE`, not formulas) and confirmed `.xlsx` download was blocked in the browser (`DOWNLOAD_BLOCKED`) | confirmed |
| Code has 2 `npm audit` dev-dependency advisories while production build exposure and network binding were unverified | Ran `npm audit --omit=dev` in `week-12/app/` (`found 0 vulnerabilities` in runtime `react`/`react-dom`) and checked `npx vite --port 5173` log (`Local: http://localhost:5173/`, loopback only without `--host`) | confirmed |
| Google manages platform patching and low-code long-term scaling costs are unmeasured | Checked Google Sheets settings and free personal Drive account UI; Google exposes no CVE patch changelog or multi-user enterprise quota SLA on the free plan | plausible |

### 9.4 My recommendation

**Recommended:** code-based

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->

For this Smart Campus availability checker, I recommend **code-based**. Both builds passed **8/8** contract cases (`T1`–`T8`, §6), yet the React/Vite build required half the build-and-repair time (**4 min** vs. **8 min** in §7.1) and finished with **0** unresolved defects versus **2** in Google Sheets + Form (§7.2). In §8, code-based passed all DAST inputs cleanly via `INTEGER_RE` and React text escaping while `npm audit --omit=dev` confirmed **0** production vulnerabilities, whereas Sheets returned `#VALUE!` on `abc` and `<img...>` and `.csv` exports stripped formulas.

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | All 18 checks in \check_comparison.py\ pass on the clean repository tree. |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the AI produced, what it got
     wrong, and what you verified yourself. Name at least one test case (T1...).
     Worthless: "Low-code was easier but code is more flexible. AI helped a lot."
     Worth everything: "The builder's AI wrote the overlap rule with <=, so T7 (13:00, 60 min) came
     back Unavailable; I fixed the expression to <. The comparison answer said the builder 'encrypts
     all data', which I marked unsupported: nothing on the free plan's settings page says so. Setup
     took 34 minutes against 6." -->

<!-- Write your reflection below this line -->

The coding assistant separated validation (`src/validation.js`), booking rules (`src/booking.js`), and UI rendering (`src/App.jsx`), and wrote 10 Vitest cases covering T1–T8. I verified every rule in `App.jsx` and tested T1–T8 plus hostile inputs (`abc`, `-5`, `<img src=x onerror=alert(1)>`) live in both builds. On the low-code side, Google Sheets passed T1–T8 (including T7's adjacent `13:00`–`14:00` slot), but I caught two issues the happy-path suite missed: Russian-locale Sheets broke comma formulas until switched to US locale, and `AND(ISNUMBER(B4), B4>0, B4=INT(B4))` did not short-circuit, returning `#VALUE!` on `abc` and `<img...>`. I also verified the comparison AI's `vite`/`esbuild` claim using `npm audit --omit=dev` (`0` production vulnerabilities) and inspected `lowcode/` CSV exports to confirm formulas were stripped.
