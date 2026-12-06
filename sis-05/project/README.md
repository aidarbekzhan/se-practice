# Smart Campus Room Availability Checker

A small React + Vite web application that checks whether a fictional campus room (`Room A-101`) is available for a requested time slot against fixed bookings and deterministic policy rules, and generates a short explanation using a pluggable explanation adapter with a deterministic fallback.

## Tech Stack

- **Runtime / UI:** React 18 (JavaScript / JSX)
- **Bundler:** Vite 5
- **Testing:** Vitest 4

## Setup

Prerequisites: Node.js 20+ and npm.

```bash
npm ci
```

## Commands

| Command | Description |
| --- | --- |
| `npm test` | Run the Vitest unit and contract test suites (`vitest run`) |
| `npm run build` | Build the production bundle into `dist/` (`vite build`) |
| `npm run dev` | Start the local Vite development server |
| `npm run preview` | Preview the production build locally |

Note: No `lint` or type-checking script is currently configured in `package.json`.

## Project Structure

- `index.html` — HTML shell loading `src/main.jsx`
- `src/main.jsx` — React entry point
- `src/App.jsx` — UI form, availability check trigger, and explanation display
- `src/booking.js` — Deterministic booking rules (`availabilityReason`, `canBook`, `evaluateAvailability`, `FIXED_BOOKINGS`)
- `src/validation.js` — Input parsing and boundary validation (`parseTimeHHMM`, `formatMinutesHHMM`, `validateAvailabilityInput`)
- `src/explain.js` — Explanation pipeline with timeout, output guardrails, `mockAdapter`, and `buildFallbackExplanation`
- `src/availability.js` — Legacy pure availability helper (`toMinutes`, `formatMinutes`, `checkRoomAvailability`)
- `src/index.css` — Application styling
- `src/booking.test.js`, `src/contract.test.js`, `src/explain.test.js` — Vitest test suites
