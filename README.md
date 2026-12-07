# NASP Simulator

Live: https://misterdrac.github.io/NASP-Simulator/ (also `/en/` and `/de/`)

A study and exam-practice site for the university course Napredni algoritmi i strukture podataka (Advanced Algorithms
and Data Structures). It has lecture notes, generated problems with exact answers, theory quizzes, written proofs,
timed mock midterms and a mock final, and statistics of your results.

It is for students of the course who want to practise the way the exams are written. There is no account and no
server: sessions and results stay in your browser. The interface and all content are available in Croatian, English
and German.

## Tech stack

- TypeScript, Preact, Vite, plain CSS
- Static site, built once per language, hosted on GitHub Pages
- Vitest for unit tests, Playwright for browser tests
- ESLint and Prettier

## Run

Node.js 22.12 or newer.

```
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Set `NASP_LANG` to `en` or `de` for another language.

Other commands: `npm run build`, `npm run preview`, `npm run lint`, `npm run typecheck`, `npm test`,
`npm run test:e2e`.

Release notes are in [CHANGELOG.md](CHANGELOG.md). License: [MIT](LICENSE).
