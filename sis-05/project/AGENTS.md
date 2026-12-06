# AGENTS.md — Smart Campus Room Availability Checker

Instructions for any coding agent working in `project/`. Read this file before modifying anything, and follow it over general habits.

## Purpose

Smart Campus Room Availability Checker is a React + Vite (JavaScript/JSX) application that checks whether `Room A-101` is available for a requested time interval against fixed daily bookings (`FIXED_BOOKINGS`) and deterministic rules, and produces a guarded student-friendly explanation with deterministic fallback.

Scope: one fictional room with simulated bookings. No real data, authentication, database, or real campus timetable.

## Architecture

- `index.html`, `src/main.jsx` — Application entry shell and React root mount.
- `src/App.jsx` — Interactive form state (`now`, `roomBlocked`, `start`, `durationMinutes`), calling `evaluateAvailability` and `explainAvailability`.
- `src/validation.js` — Strict `HH:MM` parsing (`parseTimeHHMM`), formatting (`formatMinutesHHMM`), and raw input validation (`validateAvailabilityInput`).
- `src/booking.js` — Core availability engine (`availabilityReason`, `canBook`, `evaluateAvailability`, `FIXED_BOOKINGS`, `ROOM_NAME`).
- `src/explain.js` — Explanation pipeline (`explainAvailability`, `mockAdapter`, `buildFallbackExplanation`) with timeout and output validation guardrails.
- `src/availability.js` — Legacy availability module (`toMinutes`, `formatMinutes`, `checkRoomAvailability`), currently unused by `App.jsx`.
- `src/index.css` — Layout and responsive styles.
- `src/booking.test.js`, `src/contract.test.js`, `src/explain.test.js` — Vitest automated test suites.

## Setup

Requires Node.js 20+ and npm. From inside `project/`:

```bash
npm ci
```

Do not commit `node_modules/` or `.env` files.

## Safe commands

Only run commands defined in `package.json` or read-only inspection commands:

- Install pinned dependencies: `npm ci`
- Run tests: `npm test` (`vitest run`)
- Build bundle: `npm run build` (`vite build`)
- Local dev server: `npm run dev`
- Preview build: `npm run preview`
- Dependency audit (read-only): `npm audit`

Note: No `lint` or `typecheck` script exists in `package.json`; do not invent or assume one.

## Coding conventions

- Use ES modules (`.js` / `.jsx`) consistent with `"type": "module"` in `package.json`.
- Keep domain rules in `src/booking.js` and `src/validation.js` pure: never mutate `FIXED_BOOKINGS` or caller-supplied `bookings` arrays.
- Preserve deterministic rule precedence (`invalid_time` -> `past_time` -> `too_long` -> `room_blocked` -> `overlap` -> `available`).
- Keep `explainAvailability` safe by validating inputs before adapter calls and falling back to `buildFallbackExplanation` on invalid or timed-out responses.
- Keep UI state and rendering in `src/App.jsx`; do not embed business rule logic directly in JSX components.

## Test expectations

- Run `npm test` and `npm run build` after any code change; all existing and newly added tests must pass with zero skipped assertions before proposing acceptance.
- For every bug fix or risk mitigation, add a targeted regression test (e.g., named with the risk ID) that fails before the fix and passes after.
- Human review and approval are required before merging any branch or pull request into `main`.

## Forbidden actions

- **Never** commit secrets, API keys, tokens, passwords, or `.env` files into the repository.
- **Never** deploy, publish, or push to production environments.
- **Never** run destructive commands (such as `rm -rf`, `git reset --hard`, `git push --force`, or deleting repository history/data).
- **Never** add, upgrade, or remove dependencies (`npm install <pkg>`, `npm update`, `npm audit fix --force`, or editing `package.json` / `package-lock.json`) without explicit human review and approval.
- **Never** add authentication, a database, or real personal/student data to this scope.
