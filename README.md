# NASP Simulator

**Live: <https://misterdrac.github.io/NASP-Simulator/>** · [English](https://misterdrac.github.io/NASP-Simulator/en/) ·
[Deutsch](https://misterdrac.github.io/NASP-Simulator/de/) · [Changelog](CHANGELOG.md)

NASP Simulator is a free study and exam-practice site for the university course *Napredni algoritmi i strukture
podataka* (Advanced Algorithms and Data Structures). It takes you through the course material and lets you practise for
both midterms and the final exam the way they are actually written: generated problems with exact answers, theory
questions, written proofs and timed mock exams.

## What you can do

| Section | What it offers |
|---|---|
| **Lectures** (P01–P12) | Lecture notes for each topic with worked examples, formulas and interactive labs (for example red-black tree insertion and deletion with NULL leaves, skip lists, Huffman coding) |
| **Problems** | Generated problems per lecture or mixed. Each one is new: asymptotics, recurrences, dynamic programming, greedy algorithms, amortized analysis, graphs, trees, complexity. You get step-by-step solutions after you submit |
| **Theory** | Multiple-choice quizzes on the concepts behind each lecture, with explanations |
| **Mock midterm / mock final** | Timed exams (90–150 min) with the real composition and scoring: 35 points for a midterm, 30 for the final |
| **Question bank** | Every question type in one searchable list |
| **Proofs** | Written proofs with a model solution and criteria for self-assessment |
| **Statistics** | Your session history, points by lecture and topics worth repeating; download everything as a CSV file |
| **NASP Advent House** | An animated Advent calendar with one problem a day from 1 to 24 December |

Other features:

- **Three languages:** Croatian (the original), English and German, covering both the interface and all course content.
  The language button in the header keeps the section you are on.
- **Five colour themes** (Forest, Ocean, Plum, Amber, Graphite), each light or dark, picked from the theme button.
- **Responsive layout** from 320 px phones to wide desktop screens. Keyboard navigation and reduced-motion support.
- **No account, no tracking.** Sessions, answers, results, theme and palette are saved only in your browser
  (`localStorage`), so they stay on that device. Clearing the browser data removes them.

## How it works

The site is fully static: HTML, CSS, JavaScript and WebP images on GitHub Pages, with no server, database or external
API. Problems are generated in the browser from a seed, so every attempt is different and is graded exactly.
Croatian is published at the site root, English in `en/` and German in `de/`. Each language is its own build of the
same code, so all three stay in sync.

## Run it locally

Prerequisite: Node.js 22.12 or newer.

```powershell
npm ci
npm run dev                          # http://127.0.0.1:5173 (Croatian, hot reload)
$env:NASP_LANG = 'en'; npm run dev   # the same in English ('de' for German)
npm run build                        # build/site with all three languages + bundle check
npm run preview                      # http://127.0.0.1:8090/NASP-Simulator/ (same layout as GitHub Pages)
```

| Check | Command |
|---|---|
| Lint and format check | `npm run lint` |
| Type-check (strict TypeScript) | `npm run typecheck` |
| Unit tests (scoring rules, content integrity, en/de translation check) | `npm test` |
| Browser tests (visual comparison, languages, palettes, layout, Advent) | `npx playwright install chromium` once, then `npm run test:e2e` |
| Translation check for one language | `node scripts/check-translation.mjs en` (or `de`) |

## Project layout

| Path | Contents |
|---|---|
| `packages/study-core/src/v21/` | Course content and logic: problem generators, scoring, lectures, proofs, Advent (Croatian original) |
| `packages/study-core/src/i18n/en/`, `…/de/` | English and German copies of those modules: same code, translated text |
| `apps/web/` | The site: page shell, controller, browser storage, palettes, per-language UI text (`src/i18n/`) |
| `scripts/` | Per-language build, bundle check, translation check, local server, GitHub Pages staging |
| `tests/` | Vitest unit tests and Playwright browser tests |
| `.github/workflows/pages.yml` | Tests, builds and deploys to GitHub Pages on every push to `main` |
| `docs/` | Technical specification and the deployment guide ([DEPLOY.md](docs/DEPLOY.md)) |

## Publishing

Every push to `main` runs lint, type-check and the unit tests, builds the three languages, and deploys to GitHub
Pages. The build fails if the translations drift from the original structure, or if the site contains server code,
credentials or text that must not be published. Details: [docs/DEPLOY.md](docs/DEPLOY.md). Each release is described
in the [changelog](CHANGELOG.md) and on the repository's **Releases** page.

## Security notes

There is no server, account or database, so server-side attacks (SQL injection, session theft, CSRF) don't apply.
Text a visitor types is always shown as text, never as HTML; question markup comes only from the site's own
generators; no external scripts are loaded. Results in `localStorage` are readable by anyone with access to that
browser profile, and answer keys are computable in the browser: this is a learning tool, not an exam system.

## License

[MIT](LICENSE)
