# 99Tech Code Challenge — Solutions

This repository contains my solutions to the 99Tech code challenge. Each problem
lives in its own folder under [`src/`](src/) and is self-contained, with code
comments and (where applicable) a dedicated `README.md` explaining the approach,
trade-offs, and assumptions.

## Solutions at a glance

| # | Problem | Category | Folder | Highlights |
|---|---------|----------|--------|-----------|
| 1 | Three ways to sum to n | Frontend | [src/problem1](src/problem1) | 3 distinct JS implementations (closed-form, iterative, functional) |
| 2 | Fancy Form | Frontend / Fullstack | [src/problem2](src/problem2) | Polished currency-swap UI — **Vite + React + TypeScript** |
| 3 | Messy React | Frontend | [src/problem3](src/problem3) | Code review (13 issues) + refactored component |
| 4 | Three ways to sum to n | Backend / Fullstack | [src/problem4](src/problem4) | 3 distinct TS implementations with complexity analysis |
| 5 | A Crude Server | Backend / Fullstack | [src/problem5](src/problem5) | CRUD REST API — **Express + TypeScript + SQLite** |
| 6 | Architecture | Backend / Fullstack | [src/problem6](src/problem6) | Live scoreboard module spec + sequence diagram |

## How to run each solution

| Problem | Command | Notes |
|---------|---------|-------|
| 1 | `node src/problem1/index.js` | Prints sanity-check output for all three implementations |
| 2 | `cd src/problem2 && npm install && npm run dev` | Opens the swap form (default http://localhost:5173) |
| 3 | — | Review write-up in [SOLUTION.md](src/problem3/SOLUTION.md); refactor in [WalletPage.tsx](src/problem3/WalletPage.tsx) |
| 4 | `cd src/problem4 && npx tsx index.ts` | Prints sanity-check output; see in-file complexity notes |
| 5 | `cd src/problem5 && npm install && npm run dev` | REST API on http://localhost:3000 — see its [README](src/problem5/README.md) |
| 6 | — | Specification in [README.md](src/problem6/README.md) (renders the Mermaid diagram on GitHub) |

> **Prerequisites:** Node.js 18+ (20+ recommended) and npm for problems 2, 4, and 5.
> Problems 2 and 5 require an `npm install` and an internet connection (problem 2
> fetches live prices and token icons; problem 5 compiles the native SQLite module).

## Repository layout

```
.
├── readme.md            # this overview
└── src/
    ├── problem1/        # sum to n (JavaScript)
    ├── problem2/        # currency swap form (Vite + React + TS)
    ├── problem3/        # React code review + refactor
    ├── problem4/        # sum to n (TypeScript)
    ├── problem5/        # CRUD server (Express + TS + SQLite)
    └── problem6/        # scoreboard module specification
```

## Notes for reviewers

- **Conventions** — TypeScript is used wherever the problem allows it, with strict
  compiler settings, clear separation of concerns, and meaningful comments that
  explain *why* rather than *what*.
- **Assumptions** are declared inline (code comments) or in each problem's README.
  For the sum-to-n problems, negative inputs are handled consistently (e.g.
  `sum_to_n(-5) === -15`) — see the in-file notes.
- **Scope discipline** — for the open-ended problems (2, 5, 6) I focused on clean,
  production-shaped code and documentation over feature breadth, in line with the
  stated time budgets.
