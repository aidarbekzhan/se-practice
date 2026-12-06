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
| Builder | |
| Plan (must be a free one: say so) | |
| Built-in AI used (`no`, or `yes` and for what) | |
| Export (what is in `lowcode/`) | |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | |
| Duration control | |
| Room-status control | |
| Current-time control | |
| Bookings data (where B1 and B2 live) | |
| Availability workflow (the rules, in order) | |
| Expressions or scripts (paste each one) | |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| | |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min (now 09:00, blocked = no) | Available · `available` | `isAvailable: true`, `reasonCode: available`, `Room A-101 is available 11:30-12:30.` | PASS | | |
| T2 | 10:30, 60 min (now 09:00, blocked = no) | Unavailable · `overlap` | `isAvailable: false`, `reasonCode: overlap`, `Overlaps the booking B1 10:00-11:00.` | PASS | | |
| T3 | 11:30, 60 min, blocked = yes (now 09:00) | Unavailable · `room_blocked` | `isAvailable: false`, `reasonCode: room_blocked`, `Room A-101 is blocked.` | PASS | | |
| T4 | 11:30, 0 min (now 09:00, blocked = no) | validation error · `invalid_time` | `isAvailable: false`, `reasonCode: invalid_time`, `Enter a duration from 1 to 120 minutes.` | PASS | | |
| T5 | 11:30, 121 min (now 09:00, blocked = no) | validation error · `too_long` | `isAvailable: false`, `reasonCode: too_long`, `A booking can last at most 120 minutes.` | PASS | | |
| T6 | 08:00, 30 min (now 09:00, blocked = no) | validation error · `past_time` | `isAvailable: false`, `reasonCode: past_time`, `Choose a start time later than now (09:00).` | PASS | | |
| T7 | 13:00, 60 min (ends when B2 starts; now 09:00, blocked = no) | Available · `available` | `isAvailable: true`, `reasonCode: available`, `Room A-101 is available 13:00-14:00.` | PASS | | |
| T8 | run T1–T7, then inspect bookings | still exactly B1 and B2 · `unchanged` | Existing Bookings still shows exactly B1 (`10:00-11:00`) and B2 (`14:00-15:00`); `unchanged`. | PASS | | |

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | | |
| Implementation | | |
| Debugging | | |
| Testing | | |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | | |
| Unresolved defects (a number) | | |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | | |
| How it is exported | | |
| How it is version-controlled | | |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| | |
| | |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | | | | |
| Permissions and public sharing | | | | |
| Secrets | | | | |
| Connector access | | | | |
| Dependency and platform updates (SCA) | | | | |
| Safe manual runtime checks (DAST) | | | | |

**Only my own builds and my own account were tested:** yes / no

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | | | |
| Build and repair time | | | |
| Customization | | | |
| Security controls | | | |
| Versioning / portability | | | |
| Ongoing cost | | | |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted):

```text
(paste here)
```

The answer, unedited:

```text
(paste here)
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| | | |
| | | |
| | | |

### 9.4 My recommendation

**Recommended:** code-based / low-code

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |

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
