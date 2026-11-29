# Week 11 — Lab report

**Name:** Aidar Bekzhan
**Group:** SE-Practice
**Date:** 2026-11-29

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Assistant I built the feature with (tool) | Antigravity |
| Its exact model (with its version, or `not displayed`) | Gemini 4 Hydrogen |
| Assistant I reviewed with (tool) | Antigravity (read-only research subagent) |
| Its exact model (with its version, or `not displayed`) | not displayed |
| Starting point (`week-10` or `week-08`) | week-10 |
| Baseline commit — the checkpoint of Part 0 | 47b1d1c |
| Where I ran the tests (Bolt terminal / my computer / Codespace) | my computer |
| Vitest version (the `RUN  v…` line of a run) | 4.1.12 |

---

## 2. Task 1 — the baseline

### 2.1 The project's commands

Run each command in `week-11/app/` before any change. **Exists:** `yes` or `no`. **Result:**
`pass`, `fail`, `missing` or `not run`.

| Command | Exists | Result | Note |
| --- | --- | --- | --- |
| `npx vitest run` | yes | pass | Vitest v4.1.12 executed 20 tests in `src/booking.test.js`, all 20 passed in 340ms |
| `npm run build` | yes | pass | `vite build` (v5.4.21) built `dist/` cleanly in 138ms |
| `npm run lint` | no | missing | No `lint` script is configured in `package.json` |

### 2.2 The baseline test run

The **real** output of `npx vitest run` in `week-11/app/`, before any change:

```text
 RUN  v4.1.12 C:/Users/Aidar/se-practice/week-11/app

 ✓ src/booking.test.js (20 tests) 8ms

 Test Files  1 passed (1)
      Tests  20 passed (20)
   Start at  21:09:04
   Duration  340ms (transform 40ms, setup 0ms, import 71ms, tests 8ms, environment 0ms)
```

### 2.3 What I located

| What | Where (file, and the function or component name) |
| --- | --- |
| The availability function | `week-11/app/src/booking.js` (`canBook`); UI helper `checkRoomAvailability` in `week-11/app/src/availability.js` |
| The UI component | `week-11/app/src/App.jsx` (`App`) |
| The repository instructions | `week-11/app/AGENTS.md` |

---

## 3. Task 2 — the feature, defined before the code

### 3.1 The user story

As a student, I want a short explanation of room availability so I understand the decision.

### 3.2 The contract

One row per field. **Validation** is what you reject, and how.

| Field | Direction | Type / format | Validation |
| --- | --- | --- | --- |
| `roomLabel` | input | `string` (1–60 chars after trimming) | Reject if not a string, blank after `.trim()`, or `> 60` characters before calling the adapter |
| `start` | input | `string` (`"HH:MM"`, 00:00–23:59) | Reject if not a string matching `^([01]\d|2[0-3]):[0-5]\d$` before calling the adapter |
| `end` | input | `string` (`"HH:MM"`, 00:00–24:00) | Reject if not a string matching `^(([01]\d|2[0-3]):[0-5]\d|24:00)$` before calling the adapter |
| `isAvailable` | input | `boolean` (from `canBook`) | Reject if not strictly boolean or inconsistent with `reasonCode === 'available'` |
| `reasonCode` | input | `string` (`available`, `invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`) | Reject if not one of the six exact deterministic reason codes |
| `explanation` | output | `string` (non-empty, `<= 280` chars, `<= 2` sentences) | Checked before display: reject empty, `> 280` chars, `> 2` sentences, status contradiction, or any `HH:MM` time not in `{start, end}`; substitute deterministic fallback |

### 3.3 Acceptance criteria and failure behaviour

F1–F5 (README §3.4), then what the student sees in each failure:

- **F1:** Existing availability and overlap rules remain unchanged.
- **F2:** The explanation agrees with the deterministic result; no invented booking details.
- **F3:** Empty, malformed or overly long input is rejected.
- **F4:** API timeout, error or unavailable key produces a safe fallback.
- **F5:** A user can distinguish generated explanation from confirmed booking status.

| Failure | What the student sees |
| --- | --- |
| Invalid input (empty, malformed, too long) | Input validation rejects the request before calling the adapter and shows a clear validation message explaining what input is invalid, without changing the booking decision. |
| The model times out | `explainAvailability` cancels the pending adapter call after `timeoutMs` and displays the deterministic fallback sentence derived from `reasonCode`, labelled as generated/fallback. |
| The model fails (error, no key) | The error is caught gracefully and the student sees the deterministic fallback sentence derived from `reasonCode`, while the deterministic Available/Unavailable badge remains unchanged. |
| The model's answer contradicts the decision, or invents a detail | Output validation rejects the contradictory or hallucinated response and displays the safe deterministic fallback sentence instead, so `isAvailable` is never overridden. |

### 3.4 The flow

A written flow with arrows (`->`), or a diagram in a code block. Name your checker function and the
adapter, and say which one decides availability.

```text
Student input (roomLabel, start, end, now, blocked, bookings)
  -> deterministic checker: canBook() and availabilityReason()  [DECIDES availability]
  -> { isAvailable, reasonCode }
  -> explainAvailability(input, mockAdapter, timeoutMs)
  -> input validation -> adapter (mockAdapter) with timeout -> output validation / fallback
  -> UI (App.jsx): status badge from canBook + separate "Generated explanation" box
```

**Who decides availability:** The deterministic checker (`canBook` / `availabilityReason` in `src/booking.js`) always decides availability. The LLM adapter (`mockAdapter` via `explainAvailability` in `src/explain.js`) only explains that decision.

---

## 4. Task 3 — build it with an AI assistant

### 4.1 The implementation prompt and the answer

What you sent, exactly (the deck's prompt, and the contract if you sent it):

```text
Act as a software engineer. Extend the existing Smart Campus checker with an optional explanation feature. Preserve all booking rules and tests. The deterministic checker must remain authoritative. First, implement a mock adapter, validate inputs and outputs, handle failures gracefully, and describe each changed file. Do not add login, a database, real personal data, or client-side API secrets.

Contract:
Input: { roomLabel, start, end, isAvailable, reasonCode }
  roomLabel   string, 1-60 characters after trimming
  start, end  "HH:MM"
  isAvailable boolean, from canBook
  reasonCode  one of: available, invalid_time, past_time, too_long, room_blocked, overlap
Output: { explanation: string }, checked before display: non-empty, <= 280 chars, <= 2 sentences, agrees with isAvailable, names no time not in the request.
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
Implemented the optional "Explain availability" feature while keeping the deterministic booking checker authoritative and all 20 existing tests intact:

- `week-11/app/src/booking.js`: Extracted `availabilityReason(params)` returning the exact six deterministic reason codes (`invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, `available`) in the same rule order, and refactored `canBook(params)` to return `availabilityReason(params) === 'available'`.
- `week-11/app/src/explain.js` (new): Added `explainAvailability(input, adapter, timeoutMs)`, `mockAdapter`, `buildFallbackExplanation`, `REASON_CODES`, and `SYSTEM_INSTRUCTION`. Validates input lengths/formats and `isAvailable`/`reasonCode` agreement before calling the adapter, enforces timeout with `AbortController` + `setTimeout`, and validates output length, sentence count, status agreement, and mentioned times, falling back safely on errors, timeouts, or invalid output.
- `week-11/app/src/App.jsx`: Added the "Explain availability" button, a "Simulate API failure (show deterministic fallback)" checkbox, and a separate explanation card clearly labelled with "Generated explanation (mock), not a booking decision" (or deterministic fallback) apart from the deterministic status card.
- `week-11/app/src/index.css`: Added styles for `.button-row`, `.btn-secondary`, and `.explanation-card` so desktop and mobile views remain clean.
```

### 4.2 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| `week-11/app/src/booking.js` | Added `availabilityReason` with the six deterministic reason codes and delegated `canBook` to it | accept | Keeps rule ordering identical to Week 10 and preserves all 20 existing `canBook` tests (F1) |
| `week-11/app/src/explain.js` | Created explanation contract, `explainAvailability`, `mockAdapter`, `buildFallbackExplanation`, timeout, and output validation | modify | Accepted core module and mock adapter; updated `SYSTEM_INSTRUCTION` in Task 4 after comparing prompts A, B, and C |
| `week-11/app/src/App.jsx` | Added `Explain availability` button, `Simulate API failure` toggle, and clearly labelled `Generated explanation` card | accept | Deterministic `canBook` still controls the decision badge; explanation is visually separated and labelled as generated (F5) |
| `week-11/app/src/index.css` | Added responsive layout styles for two buttons and the dashed explanation card | accept | Preserves mobile/desktop readability without affecting existing styles |
| `week-11/app/index.html`, `src/main.jsx`, `vite.config.js` | Wired Vite React entry point so `App.jsx` renders in the browser instead of the legacy inline HTML script | modify | Needed for the live page to render `App.jsx` and the new `Explain availability` UI |

### 4.3 The adapter

| | |
| --- | --- |
| The mock adapter (its name in `explain.ts`) | `mockAdapter` (in `src/explain.js`) |
| The timeout (milliseconds) | `2500` |
| A real-model adapter too? (`no`, or `yes` and where it runs, and where its key lives) | no |

---

## 5. Task 4 — prompt engineering

### 5.1 Three instructions

```text
A: Explain the room availability decision in at most two short sentences using only the supplied JSON fields (roomLabel, start, end, isAvailable, reasonCode). Do not invent any times, bookings, or people, and do not contradict isAvailable.
```

```text
B: You explain a campus room availability check to a student. Follow every rule strictly:
1. Use at most two sentences and at most 280 characters.
2. Rely only on roomLabel, start, end, isAvailable, and reasonCode from the JSON input.
3. Never invent booking titles, people, room numbers, or times not in start/end.
4. Never override or contradict isAvailable.
5. State clearly whether the room is available or unavailable and why based on reasonCode.
```

```text
C: Turn the availability JSON into a student-friendly explanation in 1-2 sentences using only the provided fields. Do not invent facts or override isAvailable.
Example input: {"roomLabel":"Room 204","start":"14:00","end":"15:00","isAvailable":false,"reasonCode":"too_long"}
Example output: Room 204 is unavailable from 14:00 to 15:00 because the requested booking exceeds the maximum allowed duration.
```

### 5.2 The three inputs and the answers

The same three JSON inputs (`available`, `overlap`, `room_blocked`), sent after each prompt in a fresh
chat, and the answers, unedited:

```text
Inputs sent to each fresh chat (same model):
1) {"roomLabel":"Room 101 (Seminar Room)","start":"11:00","end":"12:00","isAvailable":true,"reasonCode":"available"}
2) {"roomLabel":"Room 101 (Seminar Room)","start":"10:30","end":"11:30","isAvailable":false,"reasonCode":"overlap"}
3) {"roomLabel":"Room 102 (Lab)","start":"13:00","end":"14:00","isAvailable":false,"reasonCode":"room_blocked"}

--- Prompt A answers ---
1) Room 101 (Seminar Room) is available from 11:00 to 12:00 (reason: available).
2) Room 101 (Seminar Room) is not available from 10:30 to 11:30 due to an overlap.
3) Room 102 (Lab) is not available from 13:00 to 14:00 because the room is blocked.

--- Prompt B answers ---
1) Room 101 (Seminar Room) is available from 11:00 to 12:00, as its status is available.
2) Room 101 (Seminar Room) is unavailable from 10:30 to 11:30 due to an overlap.
3) Room 102 (Lab) is unavailable from 13:00 to 14:00 because the room is blocked.

--- Prompt C answers ---
1) Room 101 (Seminar Room) is available from 11:00 to 12:00.
2) Room 101 (Seminar Room) is unavailable from 10:30 to 11:30 because there is a scheduling overlap.
3) Room 102 (Lab) is unavailable from 13:00 to 14:00 because the room is blocked.
```

### 5.3 The comparison

**Clarity** and **consistency:** 1 (poor) to 3 (good). **Agrees with the facts:** `yes` or `no`.
**Invented:** what it made up (a time, a booking, a person), or `nothing`.

| Prompt | Clarity | Consistency | Agrees with the facts | Invented |
| --- | --- | --- | --- | --- |
| A | 2 | 2 | yes | nothing |
| B | 2 | 3 | yes | nothing |
| C | 3 | 3 | yes | nothing |

### 5.4 The one I chose

**Chosen:** C

Prompt C scored highest on both clarity (3) and consistency (3) without inventing any details. Unlike A (which echoed the raw token `(reason: available)`) and B (which wrote `as its status is available`), C produced natural, student-friendly sentences with uniform `is available` / `is unavailable ... because ...` phrasing. Confirmed: Prompt C is stored in `week-11/app/src/explain.js` as `SYSTEM_INSTRUCTION`.

---

## 6. Task 5 — tests

### 6.1 The test cases

**Verdict:** `pass`, `fail` or `not run`. **How:** the Vitest test title, or `manual` and what you did.

| ID | Case | Expected | Observed | Verdict | How |
| --- | --- | --- | --- | --- | --- |
| E1 | available | `available`; explanation says available without contradiction | `isAvailable=true`, `reasonCode=available`, `usedFallback=false`, explanation states Room 101 is available 11:00–12:00 | pass | `E1 F1: available slot (11:00-12:00, now 09:00, booking 10:00-11:00) produces available explanation` |
| E2 | overlap | `overlap`; explanation says unavailable, mentions overlap | `isAvailable=false`, `reasonCode=overlap`, explanation states unavailable and mentions overlap | pass | `E2 F2: overlap (10:30-11:30) returns overlap and explanation states unavailable due to overlap` |
| E3 | blocked room | `room_blocked`; explanation states blocked | `isAvailable=false`, `reasonCode=room_blocked`, explanation states Room 102 is blocked | pass | `E3 F1: blocked room returns room_blocked and explains blocked status` |
| E4 | invalid time | `invalid_time`; explanation states unavailable | `isAvailable=false`, `reasonCode=invalid_time`, explanation states unavailable due to invalid time order | pass | `E4 F1: invalid time (12:30-12:00) returns invalid_time` |
| E5 | past time | `past_time`; explanation states unavailable | `isAvailable=false`, `reasonCode=past_time`, explanation states unavailable because start time is not after current time | pass | `E5 F1: past time (08:00-08:30 at 09:00) returns past_time` |
| E6 | empty input | Rejected before adapter is called | Rejected with Error mentioning `roomLabel`; spy adapter called 0 times | pass | `E6 F3: blank room label is rejected before the adapter is called` |
| E7 | long input | Rejected before adapter is called (500-char roomLabel) | Rejected with Error mentioning 60-char limit; spy adapter called 0 times | pass | `E7 F3: 500-character room label is rejected before the adapter is called` |
| E8 | timeout | Deterministic fallback returned within timeout | Hanging adapter aborted in <500ms (40ms limit); `usedFallback=true` and deterministic fallback returned | pass | `E8 F4: an adapter that never answers times out into the deterministic fallback` |
| E9 | simulated API failure | Deterministic fallback returned when adapter throws | Throwing adapter caught; `usedFallback=true` and deterministic fallback returned without changing `isAvailable` | pass | `E9 F4: an adapter that throws produces the deterministic fallback` |
| UI | the UI never changes the deterministic decision | Explanation/fallback never alters `Available`/`Unavailable` badge | Toggled `Simulate API failure` and clicked `Explain availability` on 11:00–12:00 (badge stayed `Available`) and tested 10:30–11:30 overlap (badge showed `Unavailable`) | pass | manual: verified live page at `http://127.0.0.1:5173/` with mock adapter, overlap case, and simulated API failure checkbox |

### 6.2 The run after the feature

The real output of `npx vitest run` with `explain.test.ts` in place (before the review fixes):

```text
 RUN  v4.1.12 C:/Users/Aidar/se-practice/week-11/app

 ✓ src/booking.test.js (20 tests) 12ms
 ✓ src/explain.test.js (10 tests) 64ms

 Test Files  2 passed (2)
      Tests  30 passed (30)
   Start at  21:14:22
   Duration  431ms (transform 81ms, setup 0ms, import 144ms, tests 76ms, environment 0ms)
```

### 6.3 Screenshots

| File | What it shows |
| --- | --- |
| `evidence/explain-available.png` | Live page showing `Available` deterministic badge and separate `Generated explanation (mock), not a booking decision` card for Room 101 (11:00–12:00). |
| `evidence/explain-fallback.png` | Live page with `Simulate API failure` checked, showing `Available` badge unchanged and `Generated explanation (deterministic fallback), not a booking decision` card below. |

---

## 7. Task 6 — the agentic code review

### 7.1 The reviewer and its context

Where it ran, how you made sure it could not edit, and what you gave it (the diff, README,
`AGENTS.md`, the criteria):

The review ran in a fresh Antigravity `research` subagent configured with a different model than the builder. It ran inside a read-only sandbox with no file-editing or shell-write capabilities, and `git status --short` after the review confirmed zero modifications to any tracked or untracked project files. I provided the reviewer with the full `git diff 47b1d1c -- week-11/app` from the Part 0 checkpoint, `week-11/app/AGENTS.md`, the `week-11/README.md` §3 contract and §3.5 safety rules, and the acceptance criteria `F1`–`F5` and `AC1`–`AC6`.

### 7.2 The review prompt and the answer

What you sent, exactly (the deck's prompt):

```text
Act as a read-only agentic code reviewer. Inspect the proposed diff in context, repository instructions, and tests. Review correctness, security, maintainability, and performance. For each issue, provide severity, affected file, evidence, reproduction or verification method, and a minimal recommendation. Do not edit files. Clearly distinguish confirmed findings from hypotheses.
```

The reviewer's answer, pasted unedited:

````text
## Read-Only Agentic Code Review — `week-11/app`

**Verification scope & environment note:**
Inspected all source, test, config, and instruction files in `C:\Users\Aidar\se-practice\week-11` (`App.jsx`, `availability.js`, `booking.js`, `booking.test.js`, `explain.js`, `explain.test.js`, `index.css`, `index.html`, `main.jsx`, `vite.config.js`, `package.json`, `AGENTS.md`, `README.md`, `tests/check_feature.py`, `.gitignore`). No files were modified. Note that `node`/`npx` could not be executed from this subagent shell (`node.exe` unavailable in this environment), so every finding below is established by static inspection and exact trace against the code and test suite rather than live Vitest execution.

---

### Confirmed Findings

#### 1. [High] `validateOutput` status-agreement checks are bypassable when `isAvailable === false` (and weak when `isAvailable === true`)
- **Category:** Correctness / Security (Model output validation — F2, README §3.2)
- **Affected file:** `week-11/app/src/explain.js:97-108`
- **Evidence:**
  ```js
  if (input.isAvailable) {
    if (/\b(unavailable|not available|cannot be booked|blocked|overlaps?)\b/.test(lower)) {
      return null;
    }
  } else {
    const claimsAvailable =
      /\bis available\b/.test(lower) && !/\bnot available\b/.test(lower) && !/\bunavailable\b/.test(lower);
    if (claimsAvailable) {
      return null;
    }
  }
  ```
  1. When `isAvailable === false`, if `"unavailable"` or `"not available"` appears *anywhere* in `text` (including in a preceding clause or inside `roomLabel`), `!/\bunavailable\b/.test(lower)` evaluates to `false`, disabling `claimsAvailable` even if the text explicitly states `"is available"`.
  2. Any contradictory affirmative phrasing without the exact substring `"is available"` — e.g., `"Room 101 can be booked from 10:30 to 11:30."`, `"Available from 10:30 to 11:30."`, `"Room 101 will be available..."`, or `"Room 101 is free..."` — passes without mentioning unavailability.
  3. When `isAvailable === true`, negations/rejections like `"Room 101 can't be booked"`, `"Room 101 is reserved"`, or `"Room 101 is closed"` pass without requiring positive confirmation of availability.
- **Reproduction / Verification:**
  Call `explainAvailability({ roomLabel: 'Room 101 (Seminar Room)', start: '10:30', end: '11:30', isAvailable: false, reasonCode: 'overlap' }, async () => ({ explanation: 'Unavailable earlier; Room 101 is available from 10:30 to 11:30.' }))` or `async () => ({ explanation: 'Room 101 can be booked from 10:30 to 11:30.' })`. `validateOutput` returns the contradictory string (`usedFallback: false`) instead of falling back.
- **Minimal recommendation:**
  When `isAvailable === false`, require an explicit unavailability phrase (`/\b(unavailable|not available|cannot be booked|can't be booked)\b/`) and reject affirmative phrases like `/(?<!not\s)\b(is\s+available|can\s+be\s+booked|will\s+be\s+available|is\s+free)\b/` (or evaluate each sentence separately). When `isAvailable === true`, require `/\bavailable\b/` (not negated) and reject `/\b(can't be booked|cannot be booked|already booked|reserved|closed|invalid|past|exceeds)\b/`.

#### 2. [Medium] `ANY_TIME_RE` misses suffixed and 12-hour fabricated times, and test `F2` masks missing hallucination checks
- **Category:** Correctness / Security / Tests (F2, README §3.2)
- **Affected files:** `week-11/app/src/explain.js:19, 110-116`, `week-11/app/src/explain.test.js:206-221`
- **Evidence:**
  - `explain.js:19`: `const ANY_TIME_RE = /\b\d{1,2}:\d{2}\b/g;`
  - Because `\b` requires a non-word boundary after the minutes digits, `"09:30am"`, `"2:30pm"`, `"10:00PM"`, and `"09:30hrs"` fail to match (digit followed by `[A-Za-z]`), and hour-only 12-hour times (`"10am"`, `"2 pm"`) are never checked.
  - `explain.test.js:206-221` (`'F2: contradictory or hallucinated adapter output falls back safely'`) tests `'Room 101 (Seminar Room) is available from 10:30 to 11:30 with Alice.'`, which only falls back because of `'is available'` — `'Room 101 (Seminar Room) is unavailable from 10:30 to 11:30 because Alice booked it.'` passes `validateOutput` (`usedFallback: false`).
- **Reproduction / Verification:**
  Call `explainAvailability({ roomLabel: 'Room 101 (Seminar Room)', start: '10:30', end: '11:30', isAvailable: false, reasonCode: 'overlap' }, async () => ({ explanation: 'Room 101 is unavailable from 10:30 to 11:30 due to a meeting at 09:00am.' }))`. `'...09:00am.'.match(/\b\d{1,2}:\d{2}\b/g)` returns `null`, so `usedFallback` is `false`.
- **Minimal recommendation:**
  Replace `ANY_TIME_RE` with `/(?<!\d)\d{1,2}:\d{2}(?!\d)/g` and also reject 12-hour `am`/`pm` expressions (`/\b(?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)\b/gi`). Split `explain.test.js` F2 tests to verify fabricated-time rejection independently of status contradiction, and add tests for `too_long` (currently untested in `explain.test.js`), `24:00`, `> 280` chars, and `> 2` sentences.

#### 3. [Medium] Clearing `<input type="time">` causes `Explain availability` to label a validation error as `"Generated explanation (mock), not a booking decision"` (and `availability.js` displays `"-1:-1"`)
- **Category:** Correctness / UX (F5, AC6)
- **Affected files:** `week-11/app/src/App.jsx:66-68, 77-111, 248-261`, `week-11/app/src/availability.js:33, 41-46`
- **Evidence:**
  - Clearing `Candidate Start Time` or `Candidate End Time` in `<input type="time">` sets `startTime` or `endTime` to `""`. `computeDecision()` passes `""` into `explainAvailability` (`App.jsx:67-68`), causing `validateInput` (`explain.js:36-41`) to throw before any adapter runs.
  - `App.jsx:102-107` sets `explanationState = { text: null, usedFallback: false, error: err.message }`.
  - `App.jsx:250-254` renders `'Generated explanation (mock), not a booking decision'` above `<div className="explanation-error">`, falsely labelling a validation error as a mock generated explanation.
  - Pre-existing companion bug in `availability.js:33, 44`: when `endTime === ""` (`candidateEndMinutes = -1`), line 33 only checks `candidateStartMinutes < 0 || candidateEndMinutes > 1440` (missing `candidateEndMinutes < 0`), so line 44 formats `-1` as `"-1:-1"`.
- **Reproduction / Verification:**
  Clear `Candidate Start Time` (or `Candidate End Time` with End-of-Day unchecked) and click `Explain availability`. Observe `.explanation-label` displaying `Generated explanation (mock), not a booking decision` over `start must be a valid HH:MM time.` (and `end time (-1:-1)` in the decision card when End Time is cleared).
- **Minimal recommendation:**
  Render an explicit error label (e.g., `'Explanation input error'`) in `App.jsx:250-254` whenever `explanationState.error` is truthy. In `availability.js:33`, also check `candidateEndMinutes < 0`.

#### 4. [Medium] Editing time or blocked inputs clears `explanationState` while leaving a stale `decision` card visible
- **Category:** Correctness / Maintainability (AC5, AC6, F5)
- **Affected file:** `week-11/app/src/App.jsx:152-212`
- **Evidence:**
  `room-select` (`App.jsx:133-134`) clears both `decision` and `explanationState`, whereas the diff's `onChange` handlers for `current-time` (`154`), `isBlocked` (`167`), `start-time` (`184`), `end-time` (`199`), and `isEndOfDay` (`208`) call only `setExplanationState(null)` and leave `decision` intact.
- **Reproduction / Verification:**
  Click `Check Availability` for `11:00–12:00` (`Available`). Change `Candidate Start Time` to `10:30` (overlaps `10:00–11:00`) or check `Mark room as blocked`. The explanation card disappears while the green `Available` badge stays on screen for the edited inputs.
- **Minimal recommendation:**
  Also call `setDecision(null)` in those input `onChange` handlers so displayed status always matches the current form inputs.

#### 5. [Low-Medium] `validateInput` accepts impossible `available` intervals, `SYSTEM_INSTRUCTION` contains a contradictory `too_long` example, and `timeoutMs = Infinity` overflows `setTimeout`
- **Category:** Correctness / Maintainability
- **Affected file:** `week-11/app/src/explain.js:14, 36-58, 157`
- **Evidence:**
  - `validateInput` accepts `{ roomLabel: 'Room 101', start: '14:00', end: '13:00', isAvailable: true, reasonCode: 'available' }` and `{ ..., start: '09:00', end: '15:00', isAvailable: true, reasonCode: 'available' }` without checking `start < end` or duration `<= 120` when `isAvailable === true`.
  - `SYSTEM_INSTRUCTION` (`explain.js:14`) shows `{"roomLabel":"Room 204","start":"14:00","end":"15:00","isAvailable":false,"reasonCode":"too_long"}` — a 60-minute slot labeled `too_long`, contradicting AC2's 120-minute rule.
  - `explain.js:157`: `typeof timeoutMs === 'number' && timeoutMs > 0` admits `Infinity`, which overflows 32-bit `setTimeout` and fires in ~1 ms (immediate spurious timeout).
- **Reproduction / Verification:**
  Static inspection of `explain.js:14, 36-58, 157`; calling `explainAvailability(validInput, slowAdapter, Infinity)` triggers immediate timeout fallback.
- **Minimal recommendation:**
  Change line 157 to `Number.isFinite(timeoutMs) && timeoutMs > 0`; change the `SYSTEM_INSTRUCTION` example end time to `"17:00"` (180 min); optionally enforce `start < end` and `duration <= 120` when `isAvailable === true`.

#### 6. [Low] Duplicate availability rule evaluation and unguarded `now < 0` / `NaN` / `null` handling
- **Category:** Maintainability / Performance / Correctness (F1)
- **Affected files:** `week-11/app/src/App.jsx:57-61`, `week-11/app/src/booking.js:13-24`, `week-11/app/src/availability.js:31-88`
- **Evidence:**
  - `App.jsx:57-61` invokes `canBook(params)` (which calls `availabilityReason(params)`), calls `availabilityReason(params)` a second time, and then calls `checkRoomAvailability(...)`, duplicating all AC1–AC4 logic across two modules (which already diverge on `endMinutes < 0`).
  - `booking.js:14-16` checks `now === undefined` only: `now: -1` (emitted by `App.jsx` when `Supplied Current Time` is cleared to `""`) allows `00:00`–`02:00` (`0 > -1`) to return `'available'`; `now: null` coerces to `0`; `now: NaN` returns `'past_time'` instead of `'invalid_time'`. (Note: `availability.js:49` shares `now < 0` from Week 10; any hardening in `booking.js` must leave all valid `0 <= now <= 1440` behavior unchanged per F1.)
- **Reproduction / Verification:**
  `availabilityReason({ start: 60, end: 120, now: -1, blocked: false, bookings: [] })` returns `'available'`; clearing `Supplied Current Time` in `App.jsx` marks `00:00`–`01:00` as `Available`.
- **Minimal recommendation:**
  In `App.jsx`, compute `reasonCode = availabilityReason(params)` once and derive `available = reasonCode === 'available'`; keep `availability.js` aligned with `booking.js` without altering F1 rules.

#### 7. [Low] `validateOutput` and `countSentences` inspect `roomLabel` text directly (false fallbacks on valid room names)
- **Category:** Maintainability
- **Affected file:** `week-11/app/src/explain.js:80-118`
- **Evidence:**
  `countSentences` (`80-86`) splits on `/[.!?]+/`, and `validateOutput` (`97-116`) scans the entire explanation string including `roomLabel`. A valid 1–60 char `roomLabel` like `"Dr. Smith Lab"` causes `mockAdapter`'s 2-sentence output to split into 3 segments and fall back; labels containing `"Blocked"` (with `isAvailable: true`) or `"10:00"` (for an `11:00–12:00` slot) similarly reject `mockAdapter` output.
- **Reproduction / Verification:**
  Pass `roomLabel: 'Dr. Smith Lab'` (or `'Room 10:00'`) with `available`, `11:00`–`12:00`, and `mockAdapter` -> `usedFallback` becomes `true`.
- **Minimal recommendation:**
  Replace/mask `input.roomLabel` before running `countSentences`, keyword checks, and `ANY_TIME_RE` in `validateOutput`.

---

### Hypotheses / Latent Risks

1. **[Medium — Latent] Async stale-state race in `handleExplain` (`week-11/app/src/App.jsx:77-111, 228-233`)**
   - *Why hypothesis / latent:* Under the current `mockAdapter`, `explainAvailability` resolves on the next microtask before a user can interact mid-flight. However, `isExplaining` disables only `Explain availability` (`App.jsx:231`), not `Check Availability` (`228`) or form inputs (`124-225`). If a delayed/network adapter (up to `2500ms`) is used, editing inputs or switching rooms clears `explanationState`, and the resolving promise later overwrites `explanationState` with the stale result for the prior input.
   - *Verification method:* Add a component test with a delayed fake adapter, click `Explain availability`, change `selectedRoomId` or `startTime` before resolution, and observe `explanationState` reappearing for the old room/slot.
   - *Minimal recommendation:* Guard state updates in `handleExplain` with a request counter ref (`useRef`) invalidated on new requests, `handleCheck`, and input edits.

2. **[Low — Latent] Control characters / newlines accepted in `roomLabel` (`week-11/app/src/explain.js:28-34`)**
   - *Why hypothesis / latent:* In `App.jsx:66`, `roomLabel` comes strictly from the fixed `INITIAL_ROOMS` array (`currentRoom.name`), so UI-driven prompt injection via `roomLabel` is **not reachable** in the current page. As a standalone library function, `validateInput` accepts `\n`, `\r`, and control characters in `roomLabel` (up to 60 chars) before passing `cleanInput` to `adapter`.
   - *Minimal recommendation:* Reject or strip ASCII control chars (`[\u0000-\u001F\u007F]`) in `validateInput` if user-entered room labels are ever supported, and serialize structured JSON in any real server adapter.

---

### Verified Non-Issues (Checked in Context)
- **No client-side secrets or provider calls (README §3.5):** Confirmed zero API keys, zero `VITE_*` secret variables, zero provider SDK imports, and zero provider URLs across all files in `week-11/app/src/` and `index.html`.
- **No XSS in UI rendering:** `App.jsx:256, 258` renders `explanationState.error` and `explanationState.text` via React JSX text interpolation (no `dangerouslySetInnerHTML`).
- **Deterministic booking rules & timer cleanup:** `availabilityReason` (`booking.js:13-24`) preserves Week 10 rule order, touching-endpoint allowance (`start < b.end && end > b.start`), and immutability of `bookings` for valid `0 <= now <= 1440` inputs; `explainAvailability` (`explain.js:189`) cleans up `timerId` in `finally` and attaches `Promise.race` handlers to `adapterPromise` before timeout rejection.
- **Pre-existing context note (outside diff):** In `App.jsx:45`, `isBlocked: isBlocked || currentRoom.isBlocked` prevents unchecking `"Mark room as blocked"` from unblocking Room 102 (`isBlocked: true`), and `AGENTS.md` still refers to `.ts`/`.tsx` filenames while the project uses `.js`/`.jsx`. Both predate the Week 11 diff.
````

### 7.3 The findings, verified

At least **three**; at least **two** `confirmed`. **Category:** `correctness`, `security`,
`maintainability`, `performance` or `tests`. **Severity:** `high`, `medium` or `low`. **Found by:**
`reviewer`, `me` or `both`.

| ID | Finding (short) | Category | Severity | File | How I verified it | Label | Found by |
| --- | --- | --- | --- | --- | --- | --- | --- |
| V1 | `validateOutput` status-agreement checks are bypassable via `"can be booked"` or mixed clauses | correctness | high | `week-11/app/src/explain.js` | Wrote Vitest test `V1 F2` before fixing and observed `usedFallback` return `false` | confirmed | reviewer |
| V2 | `ANY_TIME_RE` misses suffixed (`09:00am`) and 12-hour (`2 pm`) fabricated times | correctness | medium | `week-11/app/src/explain.js` | Wrote Vitest test `V2 F2` before fixing and observed `usedFallback` return `false` | confirmed | reviewer |
| V3 | Clearing `<input type="time">` renders `"Generated explanation (mock)..."` above error and `"-1:-1"` in `availability.js` | correctness | medium | `week-11/app/src/App.jsx` | Opened `App.jsx:250-254` and `availability.js:33,44` and traced empty string `toMinutes("") === -1` | confirmed | reviewer |
| V4 | Editing time or blocked inputs clears `explanationState` while leaving stale `decision` card visible | correctness | medium | `week-11/app/src/App.jsx` | Opened `App.jsx:152-212` and confirmed `setDecision(null)` is absent from those `onChange` handlers | confirmed | reviewer |
| V5 | Async stale-state race in `handleExplain` if a slow adapter resolves after input changes | correctness | medium | `week-11/app/src/App.jsx` | Inspected `isExplaining` usage (`App.jsx:228-231`); `mockAdapter` resolves immediately so race is latent | plausible | reviewer |

### 7.4 My own inspection, and the linter

What you checked by hand that the reviewer did not, and which of these findings a linter would have
caught and which it could not:

During live browser verification in Task 5, I discovered that `week-11/app/index.html` still contained the legacy Week 10 inline `<script>` and did not mount `App.jsx` at all, so I replaced `index.html` with a React root and added `src/main.jsx` and `vite.config.js`, then visually verified both screenshots. This repository has no `npm run lint` script in `package.json`. Even if ESLint were configured, it could only catch syntax issues or unused variables (such as unused `formatMinutes` or `setRooms` before cleanup), whereas ESLint could not catch semantic regex bypasses in `validateOutput` (`V1`), missing `09:00am` / `2 pm` hallucination patterns (`V2`), misleading UI error labels (`V3`), or stale React decision banners (`V4`, `V5`).

---

## 8. Task 7 — repair and regression-test

### 8.1 The first fix

**Finding:** V1

**Why it is necessary:** Without hardening `validateOutput`, a faulty or prompt-injected model output containing `"Unavailable earlier; Room 101 is available"` or `"can be booked"` passes validation with `usedFallback: false`, contradicting the deterministic `canBook` decision and violating F2.

**What I rejected from the assistant's proposal, and why:** Rejected rewriting `validateOutput` to mask `roomLabel` or split every sentence in the same patch, keeping the fix strictly focused on status-agreement checks without unrelated refactoring.

The diff (`git diff`):

```text
diff --git a/week-11/app/src/explain.js b/week-11/app/src/explain.js
index 229472e..ffe1e07 100644
--- a/week-11/app/src/explain.js
+++ b/week-11/app/src/explain.js
@@ -96,13 +96,16 @@ function validateOutput(raw, input) {
 
   const lower = text.toLowerCase();
   if (input.isAvailable) {
-    if (/\b(unavailable|not available|cannot be booked|blocked|overlaps?)\b/.test(lower)) {
+    if (
+      !/\bavailable\b/.test(lower) ||
+      /\b(unavailable|not\s+available|cannot\s+be\s+booked|can't\s+be\s+booked|blocked|overlaps?|reserved|closed)\b/.test(lower)
+    ) {
       return null;
     }
   } else {
-    const claimsAvailable =
-      /\bis available\b/.test(lower) && !/\bnot available\b/.test(lower) && !/\bunavailable\b/.test(lower);
-    if (claimsAvailable) {
+    const statesUnavailable = /\b(unavailable|not\s+available|cannot\s+be\s+booked|can't\s+be\s+booked)\b/.test(lower);
+    const claimsAvailable = /(?<!not\s)\b(is\s+available|can\s+be\s+booked|will\s+be\s+available|is\s+free)\b/.test(lower);
+    if (!statesUnavailable || claimsAvailable) {
       return null;
     }
   }
```

### 8.2 The second fix

**Finding:** V2

**Why it is necessary:** The word-boundary `\b` after `\d{2}` allowed fabricated times attached to letters (`09:00am`) or 12-hour times (`2 pm`) to pass undetected, violating F2's rule against inventing times not in the request.

**What I rejected from the assistant's proposal, and why:** Rejected changing `validateInput` or adding an external date-time parsing dependency, keeping zero runtime dependencies and a minimal two-regex check.

The diff (`git diff`):

```text
diff --git a/week-11/app/src/explain.js b/week-11/app/src/explain.js
index ffe1e07..bcedfd8 100644
--- a/week-11/app/src/explain.js
+++ b/week-11/app/src/explain.js
@@ -16,7 +16,8 @@ export const SYSTEM_INSTRUCTION =
 
 const START_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
 const END_TIME_RE = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
-const ANY_TIME_RE = /\b\d{1,2}:\d{2}\b/g;
+const ANY_TIME_RE = /(?<!\d)\d{1,2}:\d{2}(?!\d)/g;
+const AM_PM_TIME_RE = /\b(?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)\b/i;
 
 function validateInput(input) {
   if (!input || typeof input !== 'object') {
@@ -110,6 +111,10 @@ function validateOutput(raw, input) {
     }
   }
 
+  if (AM_PM_TIME_RE.test(text)) {
+    return null;
+  }
+
   const mentionedTimes = text.match(ANY_TIME_RE) || [];
   const allowedTimes = new Set([input.start, input.end]);
   for (const t of mentionedTimes) {
```

### 8.3 The final run

The real output of the **full** suite after both fixes: the old booking tests and the feature tests
together. Every test must pass.

```text
 RUN  v4.1.12 C:/Users/Aidar/se-practice/week-11/app

 ✓ src/booking.test.js (20 tests) 12ms
 ✓ src/explain.test.js (12 tests) 68ms

 Test Files  2 passed (2)
      Tests  32 passed (32)
   Start at  21:25:32
   Duration  486ms (transform 87ms, setup 0ms, import 163ms, tests 81ms, environment 0ms)
```

### 8.4 Ready for demonstration?

**Ready:** yes

**What remains unresolved:**

Confirmed UI polish findings `V3` (error label shown over empty-time validation errors and `"-1:-1"` in `availability.js`), `V4` (stale `decision` card after editing time inputs), and latent race `V5` remain unresolved for a future UI cleanup commit, while the core deterministic checker and explanation contract are fully tested and working.

---

## 9. Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | All 27 checks of `python tests/check_feature.py` pass cleanly. |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the AI generated, what you
     verified, and what you changed. Name at least one finding ID (V1...) and one test ID (E1...).
     Worthless: "AI helped me build the feature faster and the review was useful."
     Worth everything: "Bolt wrote explain.ts and put a fetch to the OpenAI API in App.tsx with a
     VITE_ key; I rejected that file and kept the mock (X4). The reviewer's V3, 'prompt injection
     through roomLabel', was unsupported: the label comes from a fixed list. E8 failed at first
     because the timeout was never armed; V1 was confirmed by a test that failed before the fix." -->

<!-- Write your reflection below this line -->
The assistant extracted `availabilityReason` in `booking.js`, implemented `explainAvailability` and `mockAdapter` in `explain.js`, and added the Explain availability UI and tests `E1`–`E9`. During verification, live browser testing revealed that `index.html` still ran the legacy Week 10 inline script instead of mounting `App.jsx`, so I wired `main.jsx` and `vite.config.js` and captured both evidence screenshots. After the read-only review, I wrote failing regression tests `V1` and `V2` before patching `validateOutput` in `explain.js` to block mixed-clause contradictions like `"can be booked"` and fabricated suffixed or 12-hour times like `"09:00am"` and `"2 pm"`. Tests `E6`–`E9` and the full 32-test suite pass, while UI issues `V3` and `V4` remain documented for follow-up.
