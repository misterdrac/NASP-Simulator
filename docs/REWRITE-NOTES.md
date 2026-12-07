# Framework rewrite notes

Working notes for moving the study UI from string-HTML + imperative DOM code (`apps/web/src/app/controller.ts`, 2024 lines) to Preact. Goal: same features, same look, same saved data, faster and safer rendering.

## Decisions

- Framework: Preact 10 (3 kB, JSX, hooks). `@preact/preset-vite` for the build. No router library; the hash routes are few.
- The old controller stays in the repo until the new UI passes the same e2e suite. Switch = one `<script>` line in `apps/web/index.html`.
- DOM contract is kept (ids, classes, data attributes, aria) so `tests/e2e/*` and `site.css`/`seasons.css` keep working unchanged.
- Static shell (header, footer, confirm dialog, preference menus) stays in `index.html`; the build plugin fills the language text. Preact owns `#screen`; a small `shell.ts` syncs the navbar state.
- `packages/study-core/src/v21/*` is verbatim reference code (hash-guarded). It is NOT edited. HTML-string modules (`lecture-guide`, `veteran`, `advent` helpers, `renderField`/`readAnswer`) are mounted as islands.
- Security: all user text (typed answers, proof text, result ids, search query) renders through JSX escaping. Only course content (`problem.prompt`, `field.label`, steps, lecture guide) is trusted HTML and goes through one helper, `Html`.

## Data contract

- localStorage `nasp-vjezba-session-v2` = `AppState` (see `app/types.ts`), written by `StudyStore.persist`. Unchanged. `browser-store.ts` is reused as is.
- localStorage `nasp-palette`, `nasp-vjezba-advent-v1:*`; sessionStorage `nasp-welcomed`.
- `AppState.view`: catalog | question | summary | stats | history-detail | bank | proofs | lectures | advent.
- `AppState.kind`: problems | theory | mock | final | retry. Timed kinds: mock, final.

## Screens and behaviour

| Screen | Source function | Notes |
| --- | --- | --- |
| Welcome | `welcomeMarkup` | Once per tab session; 4 tiles click the matching navbar tab; no nav item selected; hash cleared; home button returns. |
| Ready (problems/theory) | `ready` | Filters exam + lecture (`#exam-select`, `#lecture-select`), count selects, resume card, start, cross links, per-type repeat buttons or topic list. |
| Ready (mock/retry) | `mixedReady` | Exam select, length, minutes (`#exam-minutes`, validated), retry topics from results. |
| Ready (final) | `finalReady` | Length, minutes, composition. |
| Question sheet | `questionSheet`, `questionCard` | Toolbar (overview map, timer, submit), position buttons, cards with fields, flag/skip, validation of numbers on submit, reading-position tracking on scroll, focus sets current item, clock pauses when leaving. |
| Summary | `summary`, `emptySummary` | Metrics, per-kind scores, grouped results with priority flags, answer review (theory, problems, proofs + self assessment form), result reaction island. |
| Statistics | `statistics`, `breakdown` | Filters (`#stats-exam`, `#stats-kind`), metrics, by lecture/topic tables, history with open/delete, CSV export, retry card. |
| Bank | `bank`, `showBankResults` | Accent-insensitive search (`#bank-search`), open/close all, count. |
| Proofs | `proofGuide` | Lecture filter, collapsible proofs. |
| Lectures | `lectureGuide` + `mountLectureGuide` | v21 island; P01–P06 source links removed. |
| Advent | `adventHouseMarkup` + `mountAdvent` | Island. |

## Cross-cutting behaviour

- Routes: `#predavanja`, `#banka-pitanja`, `#dokazi`, `#advent`, `#predavanja-Pxx`, practice links (`practiceAt`). `hashchange` opens the view; render rewrites the hash to match the view.
- Confirm dialog (`#confirm-dialog`): new session over an active one, submit, delete session, delete result. Returns `confirm` via form method=dialog.
- Clock: 250 ms interval; per-problem timer with target; exam countdown with overtime; `pauseDraft` when leaving the question view.
- `--site-header-height` / `--attempt-toolbar-height` CSS variables via ResizeObserver.
- Theme light/dark (`state.theme`, system fallback), palette (15), mascot in footer (moved on every render).
- Storage failure shows `#storage-note`.
- Language builds hr/en/de via `@lang/*` alias and translated study-core copies.

## Plan

1. Notes (this file).
2. Add Preact + preset, JSX config.
3. `ui/state.ts`: state, actions (port of start, finish, delete, openView, ...), `useStore` subscription.
4. Components per screen under `ui/`.
5. Build, unit, e2e. Switch `index.html` entry when green.
