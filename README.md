# NASP v1.0.1 — simulator

Static web simulator for practicing *Napredni algoritmi i strukture podataka*, built from the verified **v21**
reference (commit `2cbecbcec40e2ebb86e4e4d5a84f74f6017936d7`). The Croatian UI, all nine sections, lectures,
generators, scoring, artwork and the animated Advent house are carried over from v21.

- **Free, no backend.** It is a static site (HTML, CSS, JavaScript, WebP images) with no server, database, account
  or external API. It is published on GitHub Pages.
- **Data stays in the visitor's browser** (`localStorage`, the v21 keys `nasp-vjezba-*`): sessions, answers,
  results, self-assessments, theme and Advent ticks. Nothing is shared between devices or browsers, and clearing the
  browser data removes it. Data saved by the earlier v21 site in the same browser and origin keeps working.
- **Anyone with the link can use it.** There is no login.

## Changes from v21

| Change | Where |
|---|---|
| No mention of the professor's name: the summary-mascot caption line is removed. The caricatures stay. | `veteran.mjs` |
| The Advent house is called **"NASP Adventska kućica"** (tab and title) | `index.html`, `advent.mjs`, `views/advent-view.ts` |
| The Advent hint is labeled **"Hint"**, and the Advent image description is neutral | `advent.mjs`, `views/advent-view.ts` |
| Internal names `advent-ivan…` → `advent-lik…` (classes and two image files) | `advent.css`, `advent.mjs`, `views/advent-view.ts` |
| Footer text is centered, with the line "v1.0.1 - running since 04.12.2026." | `index.html`, `src/styles/site.css` |
| Controller ported to strict TypeScript; storage behind a small interface | `apps/web/src/app/`, `apps/web/src/storage/` |

Every change to the v21 files is recorded in `tests/fixtures/v21/name-changes.json`. A unit test reverses exactly
those edits and checks that each v21 file then matches the verified v21 hash, so nothing else was altered. The
build fails if the removed name appears anywhere in the published files.

## Layout

| Path | Contents |
|---|---|
| `packages/study-core/src/v21/` | The 23 v21 logic and view modules (generators, scoring, lectures, proofs, Advent) with `.d.mts` type declarations |
| `apps/web/index.html`, `apps/web/src/` | Page shell; controller (port of v21 `app.mjs`), browser storage, Advent view |
| `apps/web/public/` | v21 `styles.css`, `advent.css` and all 16 WebP images |
| `scripts/` | Bundle check, local static server, GitHub Pages sub-path staging |
| `tests/unit/`, `tests/e2e/` | Vitest (v21 integrity and rules), Playwright (comparison with v21, Advent, responsive layout, site checks) |
| `.github/workflows/pages.yml` | Builds, tests and publishes `build/site` to GitHub Pages on every push to `main` |
| `docs/` | The technical specification (name references removed) and the deployment guide |

## Windows commands (PowerShell)

Prerequisite: Node.js 22.12+ (verified with 24.9.0 / npm 11.6.3).

```powershell
cd "D:\.Programming\Web Projects\NASP Simulator"
npm ci
npm run dev           # http://127.0.0.1:5173 with hot reload
npm run build         # build/site + bundle check
npm run preview       # http://127.0.0.1:8090/NASP-Simulator/ (same layout as GitHub Pages)
```

| Purpose | Command |
|---|---|
| Lint + format check | `npm run lint` |
| Type-check (strict) | `npm run typecheck` |
| Unit tests | `npm test` |
| Playwright (builds, stages the sub-path, serves the v21 reference on 8091) | `npx playwright install chromium` once, then `npm run test:e2e` |
| Dependency audit | `npm run audit:prod` and `npm run audit:all` |

## Publishing on GitHub Pages

Repository: <https://github.com/misterdrac/NASP-Simulator>. The site will be at
**<https://misterdrac.github.io/NASP-Simulator/>**. Step-by-step guide: [docs/DEPLOY.md](docs/DEPLOY.md). In short:
enable Pages with source "GitHub Actions", then commit and `git push -u origin main`. The workflow
`.github/workflows/pages.yml` tests, builds and deploys on every push to `main`.

GitHub Pages limits (checked 2026-12-03): soft 100 GB/month bandwidth and 1 GB per site, and it is not meant for
commercial sites. The site is about 2 MB.

## Verified results

Run on 2026-12-04, Windows 11, Node 24.9.0, Chromium (Playwright). Working tree, not yet committed.

| Check | Result |
|---|---|
| `npm ci` | 145 packages audited, 0 vulnerabilities |
| `npm run lint`, `npm run typecheck` | clean |
| `npm test` | 61 / 61 passed: every v21 file matches the verified hash after undoing the recorded name changes; 35/30-point exam composition, comma/fraction/partial scoring, proof self-assessment, all 24 Advent answer keys |
| `npm run build` | `build/site` built; bundle check passed (no server code, credentials or removed names) |
| `npm run test:e2e` | 36 / 36 passed (incl. centered footer with the version line at 1440 and 360 px) against the site under `/NASP-Simulator/`. v21 pixel comparison of catalog, P08, bank, proofs, statistics and Advent at 1440 and 360 px in light and dark. Also: header, footer and deep links; P08 NULL leaves; Advent snow, animation pause, focus return, reduced motion, narrow layout, "Hint", and a tick that survives a reload; no width from 320 to 1920 px scrolls sideways; no page or attribute shows the removed name; no request leaves the site; a mock exam scored out of 35 with no mascot caption, saved after a reload |
| `npm run audit:prod` / `npm run audit:all` | 0 vulnerabilities / 0 vulnerabilities |

## Security notes

There is no server, account or database, so server-side attacks (SQL injection, session theft, CSRF) don't apply.
What remains is the browser side:

- **XSS.** Free text a visitor types (proof answers) is always shown as text, never as HTML. Question markup comes only
  from the site's own generators.
- **External scripts.** None are loaded.
- **Storage.** Results live in `localStorage`, which is readable by anyone with access to that browser profile.
- **Answer keys.** The answer key of a practice question is computable in the browser; this is a learning tool, not
  an exam system.
