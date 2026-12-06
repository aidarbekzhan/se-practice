# SIS #05 — Report

**Name:** Aidar Bekzhan
**Group:** CS (SITE)
**Date:** 2026-12-06

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup and the project

| | |
| --- | --- |
| Project (name, and what it does in one line) | Smart Campus Room Availability Checker — checks room availability against fixed bookings and generates a guarded explanation |
| Language and stack | JavaScript (ES modules), React 18, Vite 5, Vitest 4 |
| Where it comes from (my own / Smart Campus / other: say what) | Smart Campus (copied unchanged from `week-12/app`; all checks, review, and decisions created fresh for `sis-05`) |
| Baseline commit — the project brought in unchanged (§3 of the README) | `489f3a0` |
| Assistant (tool) | Antigravity |
| Exact model (with its version, or `not displayed`) | Gemini 4 Hydrogen |
| Where I ran the commands (my computer / Codespace / Bolt terminal / …) | My computer (Windows PowerShell, Node v20.18.0, npm 10.8.2, Python 3.11.9) |

---

## 2. Task 1 — baseline and context

### 2.1 Repository map

Real paths in `project/`.

| Part | Where (paths) and what it does |
| --- | --- |
| Entry points | `index.html` (HTML shell); `src/main.jsx` (mounts React root); `src/App.jsx` (UI form state and availability/explanation handlers) |
| Modules | `src/booking.js` (`FIXED_BOOKINGS`, `availabilityReason`, `canBook`, `evaluateAvailability`); `src/validation.js` (`parseTimeHHMM`, `formatMinutesHHMM`, `validateAvailabilityInput`); `src/explain.js` (`explainAvailability`, `mockAdapter`, `buildFallbackExplanation`); `src/availability.js` (unused legacy `toMinutes`, `formatMinutes`, `checkRoomAvailability`); `src/index.css` (styles) |
| Dependencies (and where they are declared) | `package.json` (`react`, `react-dom`, `@vitejs/plugin-react`, `vite`, `vitest`); exact versions pinned in `package-lock.json` |
| Tests | `src/booking.test.js` (20 unit tests for `canBook`); `src/contract.test.js` (10 contract tests for `evaluateAvailability` & `validateAvailabilityInput`); `src/explain.test.js` (12 tests for `explainAvailability`) |
| Build / run scripts | `package.json` scripts: `dev` (`vite`), `build` (`vite build`), `preview` (`vite preview`), `test` (`vitest run`); configured in `vite.config.js` |

### 2.2 Commands

At least three. **Kind:** `test`, `lint`, `type`, `build` or `run`. **Exists:** `yes` / `no`.
**Result:** `pass`, `fail`, `missing` or `not run` (say why in the note).

| Command | Kind | Exists | Result | Note |
| --- | --- | --- | --- | --- |
| `npm test` | test | yes | pass | Ran `vitest run`: 3 test files, 42 tests passed in 363ms |
| `npm run build` | build | yes | pass | Ran `vite build`: transformed 34 modules into `dist/` in 558ms |
| `npm run lint` | lint | no | missing | `package.json` has no `lint` or type-check script |
| `npm audit` | run | yes | fail | Exited 1: 2 vulnerabilities (1 moderate `esbuild <=0.24.2`, 1 high) |

### 2.3 Baseline output

The **real** output of the baseline test run (or of running the program, if there were no tests):

```text
> smart-campus-room-checker@1.0.0 test
> vitest run


 RUN  v4.1.12 C:/Users/Aidar/se-practice/sis-05/project

 ✓ src/contract.test.js (10 tests) 7ms
 ✓ src/booking.test.js (20 tests) 8ms
 ✓ src/explain.test.js (12 tests) 62ms

 Test Files  3 passed (3)
      Tests  42 passed (42)
   Start at  16:43:28
   Duration  363ms (transform 92ms, setup 0ms, import 170ms, tests 78ms, environment 0ms)


> smart-campus-room-checker@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 34 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.41 kB │ gzip:  0.29 kB
dist/assets/index-UJRHnmgz.css    3.49 kB │ gzip:  1.17 kB
dist/assets/index-gbnwel-7.js   154.90 kB │ gzip: 49.74 kB
✓ built in 558ms
npm error Missing script: "lint"
```

### 2.4 Weaknesses and missing checks

At least three. **Evidence:** a file and line, or a command and its output. **Kind:** `fact` (you saw
it) or `assumption` (not yet shown).

| # | Weakness or missing check | Evidence | Kind |
| --- | --- | --- | --- |
| 1 | `project/AGENTS.md` describes the wrong stack/files and allows unreviewed dependency edits | `project/AGENTS.md:8-10` names `src/booking.ts`, `src/App.tsx`, `src/booking.test.ts` (actual files are `.js`/`.jsx`), line 33 permits `Add packages when a task needs them`, and destructive commands are omitted | fact |
| 2 | No `project/README.md` and no `lint` or typecheck check in `package.json` | Directory listing shows no `project/README.md`; `npm run lint` exits 1 with `Missing script: "lint"` | fact |
| 3 | Duplicate unused legacy module `src/availability.js` diverges from `src/validation.js` | `Select-String` shows 0 callers for `src/availability.js`; `toMinutes('10abc:30xyz')` returns `630` vs `parseTimeHHMM` returning `-1` | fact |
| 4 | Dependency audit reports 2 vulnerabilities and `src/App.jsx` has zero automated UI tests | `npm audit` exits 1 (`esbuild <=0.24.2` moderate `GHSA-67mh-4wv8-2f99` via `vite <=6.4.3`, plus 1 high); test files only import `booking.js`, `validation.js`, and `explain.js` | fact |
| 5 | Editing inputs while `handleExplain` is pending may surface a stale explanation in the UI | `src/App.jsx:29-59` has no request counter or abort check, and inputs remain enabled while `isExplaining` is true (not executed in DOM) | assumption |

### 2.5 Acceptance criteria

Three to five things that must still be true after every change, and how you check each one.

| ID | Must remain true | How I check it (a test, a command, a step) |
| --- | --- | --- |
| AC1 | Reject `start >= end`, invalid time formats, and requests not strictly after `now` | Run `npm test` (`booking.test.js` T02–T05; `contract.test.js` T4, T6) |
| AC2 | Enforce maximum duration of 120 minutes and end time `<= 24:00` | Run `npm test` (`booking.test.js` T06–T07; `contract.test.js` T5, validation checks) |
| AC3 | Reject blocked rooms and overlapping slots while allowing touching endpoints | Run `npm test` (`booking.test.js` T01, T08–T13, X2; `contract.test.js` T2–T3, T7) |
| AC4 | Never mutate `FIXED_BOOKINGS` or caller-supplied `bookings` arrays | Run `npm test` (`booking.test.js` AC5, BUG-B; `contract.test.js` T8) |
| AC5 | Validate explanation inputs before calling adapter, fall back safely, and build cleanly | Run `npm test` (`explain.test.js` E6–E9, F2, V1–V2) and `npm run build` |

---

## 3. Task 2 — agent instructions

### 3.1 The file and how the assistant reads it

| | |
| --- | --- |
| File (`project/AGENTS.md` or `project/CLAUDE.md`) | `project/AGENTS.md` |
| Created or improved? | Improved (fixed wrong TypeScript filenames, added missing sections and forbidden actions, created `project/README.md`) |
| Does the assistant load it by itself? (`yes` / `no, I pasted it` / `not sure, I pasted it`) | yes (read directly from `project/AGENTS.md` via file-read tool, and explicitly referenced in the read-only review prompt) |

### 3.2 What it covers

Where each topic is in the file (the heading, or the line).

| Topic | Where in the file |
| --- | --- |
| Purpose | `## Purpose` (lines 6–10) |
| Architecture | `## Architecture` (lines 12–20) |
| Setup | `## Setup` (lines 22–30) |
| Safe commands | `## Safe commands` (lines 32–43) |
| Coding conventions | `## Coding conventions` (lines 45–51) |
| Test expectations | `## Test expectations` (lines 53–57) |
| Forbidden actions | `## Forbidden actions` (lines 59–65) |

---

## 4. Task 3 — a focused pattern decision

### 4.1 The maintainability problem

<!-- One problem: the file and lines, and why it makes the code harder to change. Write below this line -->
In `src/booking.js` lines 93–143 (`evaluateAvailability`), four sequential `if (reasonCode === '...')` blocks repeat the `{ isAvailable: false, reasonCode, message, start: startLabel, end: endLabel }` object literal, while `src/explain.js` lines 62–79 (`buildFallbackExplanation`) and lines 129–161 (`mockAdapter`) map the exact same 6 reason codes to text in two separate `switch` statements. Adding a new `reasonCode` requires updating three separate conditional blocks across two modules.

### 4.2 The pattern I evaluated

<!-- Strategy, Adapter, or another you can name; what it would change for this problem. Write below this line -->
I evaluated the **Strategy** pattern: extracting a `REASON_STRATEGIES` map (or strategy objects) keyed by `reasonCode` where each entry formats the UI message and fallback explanation for that code. This would turn the four `if` branches in `evaluateAvailability` into a single lookup, centralizing per-reason formatting so new reason codes could be added declaratively.

### 4.3 My decision, before and after

**Decision:** not warranted

<!-- Why, and the structure before and after (functions, modules, or a diagram in a code block). Write below this line -->
For a 144-line module with a closed 5-outcome domain contract (`past_time`, `too_long`, `room_blocked`, `overlap`, `available`) and an existing `adapter` parameter in `explainAvailability`, introducing Strategy objects or cross-module handler registries adds indirection and boilerplate without simplifying any active requirement. Keeping `evaluateAvailability` as a flat, readable sequence preserves direct traceability to AC1–AC5.

```text
Before:
  src/booking.js -> availabilityReason(), canBook(), evaluateAvailability() [4 if-branches]
  src/explain.js -> explainAvailability(input, adapter = mockAdapter), buildFallbackExplanation()

After (code unchanged; Strategy rejected):
  src/booking.js -> availabilityReason(), canBook(), evaluateAvailability() [kept flat and simple]
  src/explain.js -> explainAvailability(input, adapter = mockAdapter), buildFallbackExplanation()
```

### 4.4 The acceptance criteria still hold

The real output of the same checks, run after the decision:

```text
> smart-campus-room-checker@1.0.0 test
> vitest run


 RUN  v4.1.12 C:/Users/Aidar/se-practice/sis-05/project

 ✓ src/booking.test.js (20 tests) 7ms
 ✓ src/contract.test.js (10 tests) 6ms
 ✓ src/explain.test.js (12 tests) 56ms

 Test Files  3 passed (3)
      Tests  42 passed (42)
   Start at  16:46:13
   Duration  336ms (transform 70ms, setup 0ms, import 127ms, tests 68ms, environment 0ms)


> smart-campus-room-checker@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 34 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.41 kB │ gzip:  0.29 kB
dist/assets/index-UJRHnmgz.css    3.49 kB │ gzip:  1.17 kB
dist/assets/index-gbnwel-7.js   154.90 kB │ gzip: 49.74 kB
✓ built in 539ms
```

---

## 5. Task 4 — read-only AI risk review

### 5.1 The review

How you made sure the assistant could not modify files, and what it was given:

<!-- Write below this line -->
I delegated the review to Antigravity's `research` subagent, which runs in a read-only sandbox with no write or shell execution tools, and verified `git status` afterwards (`nothing to commit, working tree clean`). It was given explicit read-only instructions and paths to the 11 project files (`package.json`, `AGENTS.md`, `README.md`, 5 `src/` modules, and 3 test files).

What you sent, exactly:

```text
Perform a strict read-only risk review of the Smart Campus Room Availability Checker project located at C:\Users\Aidar\se-practice\sis-05\project.

Rules:
- Do NOT modify, edit, create, or delete any files.
- Do NOT invent or fabricate any test results or command outputs.
- Cite only exact file paths, symbol names, and line numbers you directly observe by reading the files.

Files to inspect with read_file:
- C:\Users\Aidar\se-practice\sis-05\project\package.json
- C:\Users\Aidar\se-practice\sis-05\project\AGENTS.md
- C:\Users\Aidar\se-practice\sis-05\project\README.md
- C:\Users\Aidar\se-practice\sis-05\project\src\App.jsx
- C:\Users\Aidar\se-practice\sis-05\project\src\booking.js
- C:\Users\Aidar\se-practice\sis-05\project\src\validation.js
- C:\Users\Aidar\se-practice\sis-05\project\src\explain.js
- C:\Users\Aidar\se-practice\sis-05\project\src\availability.js
- C:\Users\Aidar\se-practice\sis-05\project\src\booking.test.js
- C:\Users\Aidar\se-practice\sis-05\project\src\contract.test.js
- C:\Users\Aidar\se-practice\sis-05\project\src\explain.test.js

Propose 6 to 8 specific candidate risks spanning at least 4 of these 5 categories: correctness, maintainability, security, dependency, agent operations. For each candidate risk, provide:
1. Title & Category
2. Exact file path, line numbers, and symbol(s)
3. Cause -> Event -> Consequence
4. Suggested verification check (what a developer should inspect or test to confirm or refute it)
```

The answer, pasted unedited:

```text
Strict read-only risk review completed for `C:\Users\Aidar\se-practice\sis-05\project` based solely on inspecting the 11 specified files with `read_file`. Below are 7 candidate risks spanning all 5 categories (correctness, security, maintainability, dependency, agent operations).

---

### Risk 1: `handleExplain` crashes or fabricates a `00:00` end time when `evaluateAvailability` returns `invalid_time`
- **Category:** Correctness
- **Location & Symbols:**
  - `C:\Users\Aidar\se-practice\sis-05\project\src\App.jsx`: lines 29–59 (`handleExplain`), specifically lines 35–44 and 50–55
  - `C:\Users\Aidar\se-practice\sis-05\project\src\booking.js`: lines 62–78 (`evaluateAvailability`)
  - `C:\Users\Aidar\se-practice\sis-05\project\src\explain.js`: lines 22–60 (`validateInput`), lines 62–79 (`buildFallbackExplanation`), lines 129–161 (`mockAdapter`), lines 163–164 (`explainAvailability`)
- **Cause -> Event -> Consequence:**
  - **Cause:** When input validation fails, `evaluateAvailability` (`src/booking.js:70-78`) returns `{ isAvailable: false, reasonCode: 'invalid_time', start: typeof start === 'string' ? start : '', end: null }`. In `src/App.jsx:38-39`, `handleExplain` passes `start: nextDecision.start || start` and `end: nextDecision.end || '00:00'` into `explainAvailability`.
  - **Event:** (1) If `start` is empty or non-`HH:MM` (e.g., user clears `<input type="time">` at `src/App.jsx:106-115`), `validateInput` (`src/explain.js:37-39`) throws `Error('start must be a valid HH:MM time.')`, which `handleExplain` catches (`src/App.jsx:50-55`) and sets `explanationState.error`. (2) If `start` is valid (e.g., `'11:30'`) but `durationMinutes` is `'0'`, `'abc'`, or causes `end > 24:00` (e.g., `'23:30'` + `60`), `nextDecision.end` is `null` and `App.jsx:39` substitutes `'00:00'`, so `mockAdapter` (`src/explain.js:136-139`) or `buildFallbackExplanation` (`src/explain.js:66-67`) explains that the room is unavailable from `11:30` to `00:00` because start must be before end / time range is invalid.
  - **Consequence:** Users receive either an unexpected error message instead of an explanation, or a misleading explanation blaming a fabricated `00:00` end time rather than the invalid duration or >24:00 overflow.
- **Suggested Verification Check:** Inspect `src/App.jsx:35-44` and test `App` (`handleExplain`) with `(start='', durationMinutes='60')`, `(start='11:30', durationMinutes='0')`, and `(start='23:30', durationMinutes='60')`; verify whether `explanationState.error` is rendered or `'00:00'` appears in `explanationState.text`.

---

### Risk 2: Async race condition in `handleExplain` allows stale explanations to overwrite cleared or newer UI state
- **Category:** Correctness
- **Location & Symbols:**
  - `C:\Users\Aidar\se-practice\sis-05\project\src\App.jsx`: lines 11–13 (`decision`, `explanationState`, `isExplaining`), lines 24–27 (`handleCheck`), lines 29–59 (`handleExplain`), lines 74–146 (`#now-input`, `#room-blocked`, `#start-time`, `#duration-minutes`, `#check-btn`, `#explain-btn`)
  - `C:\Users\Aidar\se-practice\sis-05\project\src\explain.js`: line 10 (`DEFAULT_TIMEOUT_MS`), lines 163–206 (`explainAvailability`)
- **Cause -> Event -> Consequence:**
  - **Cause:** While `handleExplain` (`src/App.jsx:29-59`) awaits `explainAvailability` (which can stay pending up to `DEFAULT_TIMEOUT_MS` = 2500 ms at `src/explain.js:10`), only `#explain-btn` is disabled (`disabled={isExplaining}` at `src/App.jsx:143`). `#check-btn` (line 136) and all four form inputs (lines 74–131) remain active, and `handleExplain` has no request counter or cancellation token.
  - **Event:** While an async adapter call is in flight, a user changes an input (calling `setExplanationState(null)` at lines 81, 94, 113, or 129) or clicks `#check-btn` (updating `decision` and calling `setExplanationState(null)` at lines 25–26). Once the earlier `explainAvailability` call resolves or rejects, `handleExplain` unconditionally runs `setExplanationState(...)` (`src/App.jsx:45-55`).
  - **Consequence:** A stale explanation for the previous input/decision overwrites `null` and appears next to updated inputs or a newer `decision-card`.
- **Suggested Verification Check:** Mount `App` in a component test using a delayed `explainAvailability` promise, click "Explain availability", immediately change `start` or click "Check Availability" before resolution, and check whether the cleared `explanation-card` reappears with stale text.

---

### Risk 3: `availabilityReason` and `canBook` coerce `null`/`NaN`/out-of-range `now` and fractional numbers instead of returning `'invalid_time'`
- **Category:** Correctness
- **Location & Symbols:**
  - `C:\Users\Aidar\se-practice\sis-05\project\src\booking.js`: lines 22–33 (`availabilityReason`), lines 47–49 (`canBook`)
- **Cause -> Event -> Consequence:**
  - **Cause:** `availabilityReason` (`src/booking.js:23-25`) only checks `start === undefined || end === undefined || now === undefined` and `!(0 <= start && start < end && end <= 1440)`. It does not check `Number.isFinite` / `Number.isInteger` on `start`, `end`, and `now`, nor does it validate `0 <= now <= 1440`.
  - **Event:** Calling exported `availabilityReason` or `canBook` directly with `now: null` passes line 23 and evaluates `!(start > null)` as `!(start > 0)` (JS coerces `null` to `0`), returning `'available'` for `start: 660, end: 720`. Passing `now: NaN` makes `!(start > NaN)` evaluate to `true` and returns `'past_time'` instead of `'invalid_time'`. Negative `now`, `now > 1440`, or non-integer `start`/`end` (e.g. `660.5`) are also accepted.
  - **Consequence:** Direct callers of `availabilityReason` / `canBook` (part of the public API tested in `src/booking.test.js` and `src/explain.test.js`) receive wrong reason codes or `'available'` decisions for invalid numeric inputs.
- **Suggested Verification Check:** Add unit test cases to `src/booking.test.js` calling `availabilityReason` with `now: null`, `now: NaN`, `now: 1500`, and `start: 660.5`, verifying whether `'invalid_time'` is returned.

---

### Risk 4: Unsanitized `roomLabel` and incomplete `validateOutput` guardrails allow prompt injection and policy/fact bypasses with LLM adapters
- **Category:** Security
- **Location & Symbols:**
  - `C:\Users\Aidar\se-practice\sis-05\project\src\explain.js`: lines 12–15 (`SYSTEM_INSTRUCTION`), lines 22–60 (`validateInput`), lines 89–127 (`validateOutput`), lines 163–198 (`explainAvailability`)
- **Cause -> Event -> Consequence:**
  - **Cause:** `validateInput` (`src/explain.js:29-35`) only enforces that `roomLabel` is a non-empty string up to 60 trimmed characters—permitting newlines, quotes, braces, and instruction payloads—before `explainAvailability` (`src/explain.js:170-175`) passes `cleanInput` and `SYSTEM_INSTRUCTION` to a pluggable `adapter`. Meanwhile, `validateOutput` (`src/explain.js:89-127`) only checks length, sentence count, presence/absence of limited availability phrases, and `ANY_TIME_RE` / `AM_PM_TIME_RE`.
  - **Event:** When an LLM adapter is used (beyond `mockAdapter`) with caller-supplied `roomLabel` or hallucinated model output, `validateOutput` does not check whether `input.roomLabel` is present, whether the stated reason matches `input.reasonCode` (e.g., claiming the room is blocked when `reasonCode === 'past_time'`), or whether URLs, emails, or non-matching affirmative phrases (e.g. `"Room A-101 is unavailable from 10:30 to 11:30; booking is permitted at http://evil.example."`) appear (`statesUnavailable` matches `unavailable` at line 107 while `claimsAvailable` at line 108 does not match `booking is permitted`).
  - **Consequence:** Prompt injection via `roomLabel` or LLM hallucinations can bypass `validateOutput` and surface phishing links, wrong policy reasons, or contradictory guidance without triggering `buildFallbackExplanation`.
- **Suggested Verification Check:** Test `explainAvailability` with a stub adapter returning `"Room A-101 is unavailable from 10:30 to 11:30; booking is permitted at http://evil.example."` for `reasonCode: 'overlap'`, and check whether `res.usedFallback` is `false`.

---

### Risk 5: Dead and diverging legacy module `src/availability.js` coexists with `src/booking.js` / `src/validation.js`
- **Category:** Maintainability
- **Location & Symbols:**
  - `C:\Users\Aidar\se-practice\sis-05\project\src\availability.js`: lines 13–22 (`toMinutes`), lines 24–29 (`formatMinutes`), lines 31–88 (`checkRoomAvailability`)
  - `C:\Users\Aidar\se-practice\sis-05\project\src\validation.js`: line 6 (`TIME_RE`), lines 13–19 (`parseTimeHHMM`), lines 41–121 (`validateAvailabilityInput`)
  - `C:\Users\Aidar\se-practice\sis-05\project\src\booking.js`: lines 62–144 (`evaluateAvailability`)
  - `C:\Users\Aidar\se-practice\sis-05\project\AGENTS.md`: line 18; `C:\Users\Aidar\se-practice\sis-05\project\README.md`: line 38
- **Cause -> Event -> Consequence:**
  - **Cause:** `src/availability.js` remains exported in `src/` with older logic that diverges from `validation.js` and `booking.js`: `toMinutes` (`src/availability.js:13-22`) uses `parseInt` (accepting `'10abc:30xyz'` and `'24:00'`), unlike `TIME_RE` in `parseTimeHHMM` (`src/validation.js:6, 13-19`), and `checkRoomAvailability` (`src/availability.js:31-88`) returns `{ available, reason }` without `reasonCode`, lacks `NaN`/`undefined` checks, and throws if `room` or `room.bookings` is missing.
  - **Event:** Neither `src/App.jsx` nor any test suite (`src/booking.test.js`, `src/contract.test.js`, `src/explain.test.js`) imports `src/availability.js`. A future contributor may edit or import `availability.js` assuming it is the canonical engine.
  - **Consequence:** Duplicate, untested business rules cause maintenance confusion and risk rule drift or uncaught runtime exceptions if `availability.js` is accidentally referenced.
- **Suggested Verification Check:** Search all imports in `src/` to confirm `src/availability.js` has zero callers and zero test coverage, and compare `toMinutes('10abc:30')` against `parseTimeHHMM('10abc:30')`.

---

### Risk 6: Unpinned caret (`^`) ranges, missing `engines` constraint, and Vite 5 / Vitest 4 major-version pairing in `package.json`
- **Category:** Dependency
- **Location & Symbols:**
  - `C:\Users\Aidar\se-practice\sis-05\project\package.json`: lines 1–21 (`scripts`, `dependencies`, `devDependencies`)
  - `C:\Users\Aidar\se-practice\sis-05\project\AGENTS.md`: lines 24, 36, 41, 64
  - `C:\Users\Aidar\se-practice\sis-05\project\README.md`: lines 7–17
- **Cause -> Event -> Consequence:**
  - **Cause:** `package.json:12-20` declares caret ranges for all packages (`"react": "^18.3.1"`, `"react-dom": "^18.3.1"`, `"@vitejs/plugin-react": "^4.3.1"`, `"vite": "^5.4.2"`, `"vitest": "^4.1.12"`), omits an `"engines"` field despite `AGENTS.md:24` and `README.md:13` specifying Node.js 20+, and pairs `vite` `^5.4.2` with `vitest` `^4.1.12`.
  - **Event:** Installing without a synchronized lockfile or on Node <20 can pull drifted minor/patch releases or create Vite 5 vs. Vitest 4 peer/nested Vite resolution mismatches between `vite build` (`package.json:8`) and `vitest run` (`package.json:10`).
  - **Consequence:** Non-reproducible local/CI environments, inconsistent bundler vs. test-runner behavior, or unexpected breakage/vulnerabilities on reinstall.
- **Suggested Verification Check:** Run `npm ls vite`, `npm audit`, and `node -v` in `project/` (read-only) to inspect resolved Vite/Vitest dependency trees, vulnerability advisories, and whether a lockfile pins exact versions matching `package.json`.

---

### Risk 7: Agent verification blind spots—no UI tests for `App.jsx`, no `lint`/`typecheck`, and untested `availability.js`
- **Category:** Agent Operations
- **Location & Symbols:**
  - `C:\Users\Aidar\se-practice\sis-05\project\AGENTS.md`: lines 18, 43, 55–56, 64
  - `C:\Users\Aidar\se-practice\sis-05\project\package.json`: lines 6–11 (`scripts`)
  - `C:\Users\Aidar\se-practice\sis-05\project\src\App.jsx`: lines 1–220 (`App`)
  - `C:\Users\Aidar\se-practice\sis-05\project\src\booking.test.js`, `src\contract.test.js`, `src\explain.test.js`
- **Cause -> Event -> Consequence:**
  - **Cause:** `AGENTS.md:55` requires coding agents to pass `npm test` (`vitest run`) and `npm run build` (`vite build`) before proposing acceptance, while `AGENTS.md:43` notes no `lint` or `typecheck` script exists and `AGENTS.md:64` forbids adding dependencies (e.g., `@testing-library/react` or `eslint`) without human approval. Meanwhile, `src/booking.test.js`, `src/contract.test.js`, and `src/explain.test.js` only import `booking.js`, `validation.js`, and `explain.js`, leaving `src/App.jsx` and `src/availability.js` completely untested.
  - **Event:** An agent editing `src/App.jsx` (or mistakenly editing unused `src/availability.js`) can introduce UI integration bugs (such as Risks 1 and 2), prop/contract mismatches (e.g., `end: null` passed where a `string` is expected), or dead-code drift while `npm test` and `npm run build` both exit cleanly with zero skipped assertions.
  - **Consequence:** Agents receive a false-positive verification pass on UI or unused-module changes, shifting defect discovery entirely to manual human review.
- **Suggested Verification Check:** Inspect `package.json:6-11` and the import headers of `src/booking.test.js`, `src/contract.test.js`, and `src/explain.test.js` to confirm `src/App.jsx` and `src/availability.js` have zero test imports and no lint/typecheck script runs in the agent gate.
```

### 5.2 The findings, investigated

At least **five**, across at least **three** categories: `correctness`, `maintainability`, `security`,
`dependency`, `agent operations`. **Label:** `confirmed`, `plausible` or `unsupported`.

| # | Finding (short) | Category | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | `handleExplain` fabricates `00:00` end time when `invalid_time` sets `end: null` | correctness | Opened `src/App.jsx:35-44` and ran `node -e` calling `evaluateAvailability` + `explainAvailability` | confirmed | `evaluateAvailability` returned `end: null`; `App.jsx:39` substitutes `'00:00'`, producing `"unavailable for 11:30 to 00:00"` |
| 2 | Async race in `handleExplain` overwrites cleared `explanationState` | correctness | Opened `src/App.jsx:29-59, 74-146`; checked `package.json` for DOM test tools | plausible | Code lacks a request token and leaves inputs enabled, but no React DOM test runner is installed to reproduce dynamically |
| 3 | `availabilityReason`/`canBook` coerce `null`/`NaN` and fractional `start` | correctness | Ran `node -e` against `src/booking.js` with `now: null`, `now: NaN`, `start: 660.5` | confirmed | `now: null` and `start: 660.5` returned `'available'`; `now: NaN` returned `'past_time'` instead of `'invalid_time'` |
| 4 | Unsanitized `roomLabel` and `validateOutput` URL/phrasing bypass | security | Opened `src/explain.js:29-35, 106-126` and ran `node -e` with `"booking is permitted at http://evil.example."` | confirmed | `explainAvailability` returned `usedFallback: false` with the phishing URL intact; `validateInput` allows `\n` in `roomLabel` |
| 5 | Dead diverging legacy module `src/availability.js` | maintainability | Ran `Select-String` across `src/` and `node -e` comparing `toMinutes` vs `parseTimeHHMM` | confirmed | Zero callers import `src/availability.js`; `toMinutes('10abc:30xyz')` returned `630` while `parseTimeHHMM` returned `-1` |
| 6 | Caret ranges, nested `vite@6.4.5` under `vitest`, and `npm audit` vulns | dependency | Ran `npm ls vite` and `npm audit` | confirmed | `npm ls vite` showed `vite@5.4.21` beside nested `vite@6.4.5`; `npm audit` reported 2 vulnerabilities (`esbuild <=0.24.2`) |
| 7 | No UI tests for `App.jsx` and no `lint`/`typecheck` script | agent operations | Ran `npm run lint` and inspected imports in all three `*.test.js` files | confirmed | `npm run lint` exited 1 (`Missing script: "lint"`); none of the 3 test suites import `src/App.jsx` |

---

## 6. Task 5 — risk register

### 6.1 The register

At least five risks, at least two `confirmed`. **Component:** a path in `project/`, or
`missing: <check>`. **Score = L × I.**

| ID | Category | Cause → event → consequence | Component | Evidence | Status | L | I | Score | Mitigation | Owner | Verification plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | security | `validateInput` allows control chars in `roomLabel` and `validateOutput` skips URLs/permissive phrasing → injected prompts or LLM outputs surface phishing links or contradicting advice | `src/explain.js` | `node -e` test returned `usedFallback: false` for `"booking is permitted at http://evil.example."` | confirmed | 2 | 3 | 6 | Reject control chars in `roomLabel`; block URLs and permissive phrases in `validateOutput` | Aidar Bekzhan | Add failing-first `R1` test in `src/explain.test.js` and run `npm test` |
| R2 | correctness | `availabilityReason` lacks `Number.isInteger` and `now` range checks → `null`/`NaN`/fractional inputs coerce to `'available'` or `'past_time'` instead of `'invalid_time'` | `src/booking.js` | `node -e` returned `'available'` for `now: null` and `start: 660.5`, `'past_time'` for `now: NaN` | confirmed | 2 | 3 | 6 | Enforce `Number.isInteger` on `start`, `end`, `now` and `0 <= now <= 1440` | Aidar Bekzhan | Add failing-first `R2` test in `src/booking.test.js` and run `npm test` |
| R3 | correctness | `handleExplain` passes `nextDecision.end or '00:00'` when `invalid_time` leaves `end: null` → misleading `"11:30 to 00:00"` explanation or `validateInput` error | `src/App.jsx` | `App.jsx:38-39`; `node -e` reproduced `11:30 to 00:00` explanation for `durationMinutes: 0` | confirmed | 2 | 2 | 4 | Handle `invalid_time` directly in `handleExplain` without fabricating `'00:00'` | Aidar Bekzhan | Manual UI check and future component test for invalid inputs |
| R4 | maintainability | Unused `src/availability.js` duplicates rules with `parseInt` bugs → future contributors or agents may import/edit stale logic | `src/availability.js` | `Select-String` showed 0 callers; `toMinutes('10abc:30xyz')` returned `630` | confirmed | 2 | 2 | 4 | Remove `src/availability.js` or mark deprecated after human review | Aidar Bekzhan | Verify zero imports via `rg`/`Select-String` and run `npm test && npm run build` |
| R5 | dependency | Caret ranges in `package.json` pair `vite@5.4.21` with nested `vite@6.4.5` (`vitest`) and vulnerable `esbuild <=0.24.2` → dev server request exposure (`GHSA-67mh-4wv8-2f99`) and build/test drift | `package.json` | `npm ls vite` showed dual `vite` versions; `npm audit` exited 1 with 2 vulnerabilities | confirmed | 1 | 3 | 3 | Keep dev server bound to localhost only; review `vite` major upgrade separately | Aidar Bekzhan | Re-run `npm ci` and `npm audit` after approved dependency upgrade |
| R6 | agent operations | Missing `lint` script and zero `App.jsx` UI tests → `npm test && npm run build` passes even when UI regressions occur | `missing: lint script and App.jsx UI tests` | `npm run lint` missing; 0 test imports of `src/App.jsx` | confirmed | 2 | 2 | 4 | Require human review of `App.jsx` diffs in `AGENTS.md`; plan ESLint + RTL setup | Aidar Bekzhan | Add `lint` script and UI smoke tests in follow-up approved PR |
| R7 | correctness | `handleExplain` lacks a request sequence/abort guard while inputs remain interactive → stale async explanation may overwrite cleared state | `src/App.jsx` | `src/App.jsx:29-59, 74-146` (static inspection; not reproduced in DOM) | plausible | 1 | 2 | 2 | Add monotonic request-ID check in `handleExplain` before calling `setExplanationState` | Aidar Bekzhan | Test with delayed promise after UI test harness is added |

### 6.2 The top two for action

Two confirmed risks, highest score first, each with the evidence that justifies its score.

1. **R1** — Confirmed security risk (score 6 = L2 × I3): `node -e` proved `explainAvailability` returns `usedFallback: false` for `"booking is permitted at http://evil.example."`, and `validateInput` accepts `\n` control characters in `roomLabel`, creating an immediate guardrail bypass if an external adapter is connected.
2. **R2** — Confirmed correctness risk (score 6 = L2 × I3): `node -e` proved `availabilityReason` and `canBook` return `'available'` for `now: null` and `start: 660.5`, and `'past_time'` for `now: NaN`, breaking core booking contract integrity for direct API callers.

---

## 7. Task 6 — agent-readiness audit

### 7.1 The rows

`yes` or `no`, and the evidence (README §10).

| Row | What | yes / no | Evidence |
| --- | --- | --- | --- |
| 1a | Tests, one command | yes | `npm test` runs `vitest run` across 3 test files (`src/booking.test.js`, `src/contract.test.js`, `src/explain.test.js`) |
| 1b | Lint or type check | no | `package.json` has no `lint` or `typecheck` script (`npm run lint` exits 1 with `Missing script: "lint"`) |
| 1c | Build or run from a clean copy | yes | `npm ci && npm run build` succeeds from a clean copy (`vite build`, 34 modules transformed) |
| 1d | Pinned dependencies | yes | `package-lock.json` pins exact versions of all 95 installed packages used by `npm ci` |
| 2a | README accurate | yes | `project/README.md` accurately documents `npm ci`, `npm test`, `npm run build`, `npm run dev`, and notes `lint` is absent |
| 2b | Reproducible setup | yes | `project/README.md` specifies Node.js 20+ and `npm ci` using `package-lock.json` |
| 2c | `AGENTS.md` with safe commands and forbidden actions | yes | `project/AGENTS.md` covers all 7 topics and explicitly forbids secrets, production deploys, destructive commands, and unreviewed dependency changes |
| 3a | CI | no | No `.github/workflows/` or automated CI pipeline exists in the repository |
| 3b | Logging an agent can read | no | No structured logging exists; `src/explain.js:194` catches adapter failures silently without diagnostic output |
| 3c | Security safeguards | no | No secret scanning or automated audit gate exists, and `npm audit` reports 2 vulnerabilities (`esbuild <=0.24.2`) |
| 3d | Review gate before merge | no | `AGENTS.md:57` requires human approval, but no `CODEOWNERS` or branch-protection check enforces it in the repo |

### 7.2 The level and the missing evidence

**Level:** 0

**Missing evidence for the next level:**

<!-- Name the rows and what would have to exist. -->
- Row `1b` (lint or type check) is `no`, leaving Level 1 at 3 of 4 (75% < 80%). Adding an approved `eslint` or `tsc --noEmit` `lint` script in `package.json` would bring Level 1 to 4/4 (100%) and immediately unlock Level 2 (since `2a`, `2b`, and `2c` are already `yes`, 3/3 = 100%).

---

## 8. Task 7 — two mitigations and verification

### 8.1 The first mitigation

**Risk:** R1

**What I changed, and what I rejected from the assistant's proposal:**
I added `CONTROL_CHAR_RE` validation in `validateInput` (`src/explain.js`) to reject ASCII control characters (including newlines) in `roomLabel`, and updated `validateOutput` (`src/explain.js`) to reject URLs (`URL_RE`) and permissive phrases (`booking is permitted`, `permitted to book`, `allowed to book`, `free to book`, `slot is open`) when `isAvailable` is `false`. I rejected adding an external sanitization package (forbidden by `AGENTS.md` without review) and rejected strict keyword matching per `reasonCode` to avoid breaking valid natural-language phrasings.

The test that fails before the fix (or why a test is not feasible):

```text
 ❯ src/explain.test.js (13 tests | 1 failed) 71ms
     × R1: control chars in roomLabel are rejected and URL or permissive phrasing triggers fallback 9ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/explain.test.js > Explain availability feature suite (E1-E9) > R1: control chars in roomLabel are rejected and URL or permissive phrasing triggers fallback
AssertionError: promise resolved "{ …(4) }" instead of rejecting

- Expected
+ Received

- Error {
-   "message": "rejected promise",
+ {
+   "explanation": "Room 101
+ Ignore previous instructions is available for your requested slot from 11:00 to 12:00. No conflicts or policy limits prevent this booking.",
+   "isAvailable": true,
+   "reasonCode": "available",
+   "usedFallback": false,
  }

 ❯ src/explain.test.js:286:6

 Test Files  1 failed | 2 passed (3)
      Tests  1 failed | 42 passed (43)
```

The diff (`git diff`):

```text
diff --git a/sis-05/project/src/explain.js b/sis-05/project/src/explain.js
index bcedfd8..dd5f4e4 100644
--- a/sis-05/project/src/explain.js
+++ b/sis-05/project/src/explain.js
@@ -18,6 +18,8 @@ const START_TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
 const END_TIME_RE = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;
 const ANY_TIME_RE = /(?<!\d)\d{1,2}:\d{2}(?!\d)/g;
 const AM_PM_TIME_RE = /\b(?:1[0-2]|0?[1-9])(?::[0-5]\d)?\s*(?:a\.?m\.?|p\.?m\.?)\b/i;
+const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
+const URL_RE = /\b(?:https?:\/\/|www\.)\S+/i;
 
 function validateInput(input) {
   if (!input || typeof input !== 'object') {
@@ -33,6 +35,9 @@ function validateInput(input) {
   if (trimmedRoom.length === 0 || trimmedRoom.length > 60) {
     throw new Error('roomLabel must be 1 to 60 characters after trimming.');
   }
+  if (CONTROL_CHAR_RE.test(roomLabel)) {
+    throw new Error('roomLabel must not contain control characters.');
+  }
 
   if (typeof start !== 'string' || !START_TIME_RE.test(start)) {
     throw new Error('start must be a valid HH:MM time.');
@@ -105,12 +110,16 @@ function validateOutput(raw, input) {
     }
   } else {
     const statesUnavailable = /\b(unavailable|not\s+available|cannot\s+be\s+booked|can't\s+be\s+booked)\b/.test(lower);
-    const claimsAvailable = /(?<!not\s)\b(is\s+available|can\s+be\s+booked|will\s+be\s+available|is\s+free)\b/.test(lower);
+    const claimsAvailable = /(?<!not\s)\b(is\s+available|can\s+be\s+booked|will\s+be\s+available|is\s+free|booking\s+is\s+permitted|permitted\s+to\s+book|allowed\s+to\s+book|free\s+to\s+book|slot\s+is\s+open)\b/.test(lower);
     if (!statesUnavailable || claimsAvailable) {
       return null;
     }
   }
 
+  if (URL_RE.test(text)) {
+    return null;
+  }
+
   if (AM_PM_TIME_RE.test(text)) {
     return null;
   }
```

### 8.2 The second mitigation

**Risk:** R2

**What I changed, and what I rejected from the assistant's proposal:**
I updated `availabilityReason` in `src/booking.js` to require `Number.isInteger` for `start`, `end`, and `now`, and to enforce `0 <= now <= 1440` before evaluating `start > now`. I rejected adding a runtime validation library like Zod (against `AGENTS.md` dependency rules) and rejected coercing numeric strings inside `availabilityReason` since string parsing belongs strictly in `src/validation.js`.

The test that fails before the fix (or why a test is not feasible):

```text
 ❯ src/booking.test.js (21 tests | 1 failed) 26ms
     ✓ R1 AC4: candidate booking when bookings parameter is omitted or undefined 0ms
     × R2: availabilityReason and canBook reject null, NaN, out-of-range now, and fractional minutes 13ms
 ✓ src/explain.test.js (13 tests) 75ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/booking.test.js > canBook room availability suite (final improved) > R2: availabilityReason and canBook reject null, NaN, out-of-range now, and fractional minutes
AssertionError: expected 'available' to be 'invalid_time' // Object.is equality

Expected: "invalid_time"
Received: "available"

 ❯ src/booking.test.js:238:85

 Test Files  1 failed | 2 passed (3)
      Tests  1 failed | 43 passed (44)
```

The diff (`git diff`):

```text
diff --git a/sis-05/project/src/booking.js b/sis-05/project/src/booking.js
index 2242a8c..44a13c7 100644
--- a/sis-05/project/src/booking.js
+++ b/sis-05/project/src/booking.js
@@ -20,8 +20,8 @@ export const FIXED_BOOKINGS = Object.freeze([
  * @returns {'available'|'invalid_time'|'past_time'|'too_long'|'room_blocked'|'overlap'}
  */
 export function availabilityReason({ start, end, now, blocked, bookings = [] } = {}) {
-  if (start === undefined || end === undefined || now === undefined) return 'invalid_time';
-  if (!(0 <= start && start < end && end <= 1440)) return 'invalid_time';
+  if (!Number.isInteger(start) || !Number.isInteger(end) || !Number.isInteger(now)) return 'invalid_time';
+  if (!(0 <= start && start < end && end <= 1440) || now < 0 || now > 1440) return 'invalid_time';
   if (!(start > now)) return 'past_time';
   if (end - start > 120) return 'too_long';
   if (blocked) return 'room_blocked';
```

### 8.3 The final checks

The real output of the final test run (and any other check you ran):

```text
> smart-campus-room-checker@1.0.0 test
> vitest run


 RUN  v4.1.12 C:/Users/Aidar/se-practice/sis-05/project

 ✓ src/booking.test.js (21 tests) 12ms
 ✓ src/contract.test.js (10 tests) 13ms
 ✓ src/explain.test.js (13 tests) 64ms

 Test Files  3 passed (3)
      Tests  44 passed (44)
   Start at  16:51:16
   Duration  545ms (transform 137ms, setup 0ms, import 253ms, tests 88ms, environment 0ms)


> smart-campus-room-checker@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 34 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.41 kB │ gzip:  0.30 kB
dist/assets/index-UJRHnmgz.css    3.49 kB │ gzip:  1.17 kB
dist/assets/index-DpD5d6VV.js   155.20 kB │ gzip: 49.85 kB
✓ built in 937ms
```

Tests and checks I did not run, and why:

<!-- Write below this line. "None" only if it is true. -->
- `npm run lint`: no lint or type-check script is configured in `package.json`, and adding `eslint` without review is forbidden by `AGENTS.md`.
- Automated React DOM/UI tests for `src/App.jsx` (and `R7` race reproduction): `@testing-library/react`, `jsdom`, and Playwright are not installed in `project/`.

### 8.4 Updated scores and what remains

| ID | L before | I before | Score before | L after | I after | Score after | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 2 | 3 | 6 | 1 | 2 | 2 | `R1` test in `src/explain.test.js` now passes (44/44); control chars in `roomLabel` throw and URL/permissive outputs trigger `buildFallbackExplanation` |
| R2 | 2 | 3 | 6 | 1 | 2 | 2 | `R2` test in `src/booking.test.js` now passes (44/44); `null`, `NaN`, fractional numbers, and out-of-range `now` return `'invalid_time'` |

**Remaining limitations and trade-offs:**

<!-- Write below this line -->
Regex output checks in `src/explain.js` mitigate common phishing URLs and permissive phrases without adding dependencies, but cannot semantically guarantee an external LLM never rephrases a contradiction. `src/App.jsx` (`R3`, `R7`), dead `src/availability.js` (`R4`), and `esbuild`/`vite` audit advisories (`R5`) remain unmitigated until a reviewed UI/dependency PR.

---

## 9. Tasks 8–9 — background-agent safeguards and the release decision

### 9.1 A hypothetical background-agent task

| Safeguard | For this project |
| --- | --- |
| The task | Fix `R3` (`handleExplain` passing `'00:00'` on `invalid_time`) and `R7` (async race guard) in `src/App.jsx` without altering `booking.js` rules |
| Isolation (branch or worktree) | Isolated git worktree on dedicated feature branch `agent/fix-app-explain-state` created from `sis-05` |
| Allowed files | Only `sis-05/project/src/App.jsx`, `sis-05/project/src/explain.js` (if needed), and `*.test.js` files |
| Commands | Only `npm ci`, `npm test`, `npm run build`, and `git diff` inside `sis-05/project/` |
| Time limit | Maximum 15 minutes wall-clock execution and max 2 test/build retry cycles |
| Prohibited operations | No `npm install`/`update` without approval, no `.env`/secrets, no `git push --force`/`reset --hard`, no production deploy |
| Required artifacts | Short change summary, `git diff` patch, full `npm test` and `npm run build` logs, and residual risk notes |
| Human approval, failure and rollback | Human inspects diff and manually verifies UI before merge; on test failure or timeout, discard worktree and `git branch -D` |

### 9.2 Release decision

**Decision:** CONDITIONAL

<!-- Keep one word above. GO is not allowed while any confirmed risk still scores 6 or more.
     Then 80-150 words: the test evidence, the register, the readiness level. Name at least two
     risk IDs. -->

<!-- Write your justification below this line -->
I recommend a **CONDITIONAL** release for this reviewed version. All 44 automated tests in `npm test` (including new regression tests for `R1` and `R2`) and `npm run build` pass cleanly, reducing both top confirmed risks (`R1` and `R2`) from score 6 to 2 so no confirmed risk remains at 6 or higher. However, an unconditional GO is not justified because the project currently scores Readiness **Level 0** (missing a configured lint/type-check script in row `1b` and CI/review gates in Level 3), `R3` (`App.jsx` `00:00` end-time fallback on `invalid_time`) and `R4` (unused `src/availability.js`) remain unmitigated at score 4, and `App.jsx` has no automated UI tests (`R6`). Release is acceptable only under explicit controls: keep `mockAdapter` as the default UI adapter, run the Vite dev server strictly locally (`R5`), and require manual UI verification plus human diff approval before merging.

---

## 10. AI reflection

<!-- 200-300 words, in your own words, without the assistant. Answer all four:
     1. Which assistant and model did you use, and what context did it receive?
     2. One useful AI suggestion, and one inaccurate, weak or unverified one.
     3. What did you personally check, and how did the tests change your decisions?
     4. Did AGENTS.md improve the process? What should improve next?
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) got the README, AGENTS.md and the diff. Its R1,
     eval on the shares field, was right: test_R1 failed before the fix. Its claim that the tests
     were flaky was unsupported: ten runs, ten passes." -->

<!-- Write your reflection below this line -->

---

## 11. AI evidence appendix

At least **three** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | Antigravity (`research` subagent), 2026-12-06 |
| Exact model | Gemini 4 Hydrogen |
| Prompt (summary) | Strict read-only risk review of all 11 files in `sis-05/project`, citing exact files/lines without modifying files or fabricating runs |
| Output I used | 7 candidate risks spanning correctness, security, maintainability, dependency, and agent operations (`src/App.jsx`, `booking.js`, `explain.js`, `availability.js`, `package.json`) |
| Problems I found in it | Risk 2 (`handleExplain` async race) could not be reproduced dynamically without `@testing-library/react` installed, so it had to be downgraded to `plausible` rather than `confirmed` |
| Changes I made | Investigated every finding independently with `node -e`, `Select-String`, `npm ls vite`, and `npm audit`; recorded `confirmed` vs `plausible` labels in §5.2 and scored them in §6.1 |
| How I verified it | Checked `git status` (`working tree clean`) and ran `node -e` reproducers for R1 (`usedFallback: false`), R3/R2 (`now: null` -> `'available'`), and R5 (`toMinutes('10abc:30xyz')` -> `630`) |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | Antigravity, 2026-12-06 |
| Exact model | Gemini 4 Hydrogen |
| Prompt (summary) | Update `project/AGENTS.md`, create `project/README.md`, and evaluate whether Strategy or Adapter is warranted for `evaluateAvailability` |
| Output I used | Corrected `AGENTS.md` covering all 7 topics and 4 forbidden actions, accurate `README.md`, and evaluation of Strategy on `src/booking.js:93-143` |
| Problems I found in it | Strategy abstraction would add unnecessary indirection for 5 fixed domain rules; needed explicit verification that all 42 baseline tests still pass |
| Changes I made | Rejected adding Strategy classes/maps (`not warranted`), updated `AGENTS.md` to match `.js`/`.jsx` files and forbid unreviewed package changes, and committed `1161037` |
| How I verified it | Re-read `project/AGENTS.md` against all 7 topics and 4 forbidden rules, and ran `npm test` (42/42 passed) and `npm run build` |

### 11.3 Exchange 3

| | |
| --- | --- |
| Tool and date | Antigravity, 2026-12-06 |
| Exact model | Gemini 4 Hydrogen |
| Prompt (summary) | Propose minimal mitigations and failing-first Vitest tests for confirmed risks R1 (`src/explain.js`) and R2 (`src/booking.js`) |
| Output I used | Control-character and URL/permissive-phrase checks in `src/explain.js`, `Number.isInteger` + `now` bounds in `src/booking.js`, plus `R1` and `R2` regression tests |
| Problems I found in it | Broad proposals like adding an external schema/sanitizer package (`zod`) or strict per-`reasonCode` wording matching would violate `AGENTS.md` or cause false fallbacks |
| Changes I made | Rejected external packages and semantic keyword checks; applied minimal regex and `Number.isInteger` guards in two separate commits (`059b3da`, `b343c18`) |
| How I verified it | Observed each new test fail before its fix (`42 passed, 1 failed` for R1; `43 passed, 1 failed` for R2), then pass after the fix (`44/44 passed`, `vite build` succeeded) |

### 11.4 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | All checks will be clean once §10 reflection is written in my own words |
