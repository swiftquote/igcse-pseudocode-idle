# CLAUDE.md — Cambridge IGCSE Pseudocode IDLE & 15-Marker Exam Lab

## Project Overview
An interactive, 100% client-side **Cambridge IGCSE Computer Science (0478 / 0984) Pseudocode IDLE & Challenge Platform** built with **React 19**, **Vite 6**, **Tailwind CSS v4**, and **Lucide React**.

It includes:
- **Core Curriculum (21 Challenges):** Interactive lessons covering variables, arithmetic (`DIV`/`MOD`), selection (`IF`/`CASE`), iteration (`FOR`/`WHILE`/`REPEAT`), strings, 1D/2D 1-based arrays, and procedures/functions.
- **Paper 2: 15-Marker Exam Lab (22 Authentic Past-Paper Scenarios):** Full 15-mark coding problems (2023–2026) with pre-set exam data directly at the top of `starterCode`, a two-layer hybrid **AO2 (0–9) / AO3 (0–6) Band Grader**, examiner report card, and Teacher Progress Dashboard.
- **Step-by-Step Debugger & Trace Table:** Generator-based AST interpreter with live line highlighting, `INPUT` pause/resume, variable/array inspection, and trace-table recording.
- **Deployment:** Configured for GitHub Pages (`origin` → `https://swiftquote.github.io/igcse-pseudocode-idle/`) and standalone offline export (`npm run build:singlefile`).

## Directory Structure
- `src/engine/` — Custom Cambridge 0478/0984 pseudocode engine & automated verification:
  - `lexer.js`, `parser.js`, `interpreter.js`, `testRunner.js`, `fifteenMarkerGrader.js`, `verifyEngine.mjs`
- `src/data/` — Curriculum & past-paper datasets:
  - `challenges.js` (21 core challenges)
  - `fifteenMarkers.js`, `fifteenMarkersPart1.js` (#1–#11), `fifteenMarkersPart2.js` (#12–#22)
- `src/components/` — UI components:
  - `TopBar.jsx`, `CurriculumSidebar.jsx`, `FifteenMarkerSidebar.jsx`, `PseudocodeEditor.jsx`, `ExecutionPanel.jsx`, `ExaminerReportCard.jsx`, `TeacherDashboard.jsx`
- `src/utils/` — Shared UI/formatting helpers
- `src/App.jsx`, `src/main.jsx`, `src/index.css` — App shell, state, and styling

## Required Verification Commands
Run **both** commands after every edit and ensure they pass with exit code `0`:

```bash
npm run test:engine
npm run build
```

- `npm run test:engine` runs `node src/engine/verifyEngine.mjs`, validating all **21/21 Core Challenges**, all **22/22 Past-Paper 15-Markers** (66 behavioral scenarios at `15/15`, starter `0/15`, AO3 no-comment cap `<= 2/6`), and Cambridge 0478/0984 strict syntax/runtime edge cases.
- `npm run build` verifies the Vite production bundle compiles cleanly into `dist/`.
- `npm run dev` starts the local Vite dev server.
- `npm run build:singlefile` builds a single self-contained offline HTML file (`igcse-pseudocode-idle.html`).

## Protected Files (Do Not Alter During UI/UX Refactors)
Treat the following directories as **protected** when making UI, styling, layout, or UX changes:
- **`src/engine/*`** — Do **not** alter Cambridge 0478/0984 lexer/parser rules (UPPERCASE keywords, 1-based indexing, `<-` assignment), interpreter execution semantics, graceful setup re-declaration handling, or the AO2/AO3 grading formulas and band caps.
- **`src/data/*`** — Do **not** alter the 21 core challenges or the 22 authentic past-paper 15-marker scenarios (numbering `1–22`, `paperRef` codes, `starterCode`, `modelSolution`, `testScenarios`, or the `// --- Pre-set Exam Data (Do Not Delete) ---` / `// --- Write Your Solution Below ---` delimiter used by `fifteenMarkerGrader.js`).

If a task explicitly requires modifying engine logic or curriculum data, preserve backward compatibility with all existing tests and confirm `npm run test:engine` passes 100%.
