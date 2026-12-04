# Publishing NASP on GitHub Pages

Repository: <https://github.com/misterdrac/NASP-Simulator> (public, default branch `main`).
Site address after the first deployment: **<https://misterdrac.github.io/NASP-Simulator/>**

## Already prepared locally

- The local repository uses the **SHA-256** object format, like the GitHub repository. Git cannot push between SHA-1
  and SHA-256 repositories, so the local one was re-created in that format before the first commit.
- `origin` points to `https://github.com/misterdrac/NASP-Simulator.git`, and local `main` sits on top of GitHub's
  "Initial commit". The MIT `LICENSE` from GitHub is kept; the generated `README.md` is replaced by the project README.
- `.github/workflows/pages.yml` runs on every push to `main`: `npm ci`, lint, type-check, unit tests, then
  `npm run build` (which also fails if server code, credentials or the removed name appear in the site). It uploads
  `build/site` and deploys it to Pages. `build/site` holds three builds: Croatian at the root, English in `en/` and
  German in `de/` (<https://misterdrac.github.io/NASP-Simulator/en/>, <https://misterdrac.github.io/NASP-Simulator/de/>).

## One-time steps

Run these in PowerShell from the project folder.

1. **Turn on Pages with GitHub Actions as the source.** Do this before the first push, so the first workflow run can
   deploy. Either use GitHub → repository → **Settings → Pages → Build and deployment → Source: GitHub Actions**, or
   run:

   ```powershell
   gh api -X POST repos/misterdrac/NASP-Simulator/pages -f build_type=workflow
   ```

2. **Check, then commit** (your commit format: one line `<TICKET-KEY>: short description`):

   ```powershell
   npm ci
   npm run lint
   npm run typecheck
   npm test
   npm run test:e2e      # optional locally; needs `npx playwright install chromium` once
   git add -A
   git commit -m "v1.0.2"
   ```

3. **Push:**

   ```powershell
   git push -u origin main
   ```

   This is a normal fast-forward on top of "Initial commit"; no force push is needed.

4. **Watch the deployment:** GitHub → **Actions → Deploy to GitHub Pages**, or:

   ```powershell
   gh run watch
   ```

   When both jobs (`build`, `deploy`) are green, the site is live at the address above.

## Later updates

Commit and push to `main`; the workflow tests, builds and redeploys automatically. A manual run is also possible from
**Actions → Deploy to GitHub Pages → Run workflow**.

## If something fails

| Symptom | Fix |
|---|---|
| `deploy` job: "Pages site not found" / `configure-pages` error | Pages is not enabled with source "GitHub Actions" (step 1). Enable it, then **Re-run all jobs**. |
| `build` job fails at lint, type-check or tests | Run the same command locally (`npm run lint`, `npm run typecheck`, `npm test`), fix, push again. |
| `build` job fails at the bundle check | The message names the file and the forbidden text (for example the removed name, or Croatian text in the en/de build); remove it and push again. |
| `build` job fails at the translation unit test | Run `node scripts/check-translation.mjs en` (or `de`); it lists each module whose structure, answers or option order no longer match v21. |
| `git push` rejected: "object format mismatch" | The local repository is not SHA-256. Check with `git rev-parse --show-object-format`; it must print `sha256`. |
| Checkout or deploy action errors mentioning SHA-256 | SHA-256 repositories are newer on GitHub; this setup has not run on GitHub yet. Report the log; the fallback is a new SHA-1 repository (create it without a README, then push). |

The workflow checks out with plain `git` (SHA-256 repository) and uses `actions/setup-node@v4`, `actions/configure-pages@v5`,
`actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4`. If GitHub flags any of them as outdated, raise the
major version in `.github/workflows/pages.yml`.
