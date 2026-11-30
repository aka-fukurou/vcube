# Publishing the DSM (GitHub Pages)

The Design System Manual is a static site built from `apps/dsm`. A GitHub Actions workflow (`.github/workflows/dsm.yml`) validates it on every pull request and publishes it when changes land on `main`.

**Expected URL:** `https://aka-fukurou.github.io/vcube/` (shown in the workflow run's `github-pages` environment once deployed).

## What the workflow does

| Event | Runs | Deploys |
| --- | --- | --- |
| Pull request (any branch) | `npm ci`, `npm test`, `npm run build`, browser suite (`npm run verify`) on the production build | No |
| Push to `main`, or "Run workflow" | the same, then packages `apps/dsm/dist` | Yes, after the build job passes |

- **Only generated files are published.** The Pages artifact is `apps/dsm/dist` (`index.html`, `assets/`, `favicon.svg`). Source, tokens and docs never leave the repository.
- **A failed build leaves the last deployment live.** The deploy job needs the build job, so tests, typecheck, build or browser checks failing means nothing is replaced.
- **One deployment at a time**, and a deployment that is publishing is never cancelled.
- Verification screenshots from each run are attached to it as an artifact (7 days).

## Base path and links

`apps/dsm/vite.config.ts` uses `base: './'`, so every asset, font and the favicon resolves relative to wherever `index.html` is served, including `/vcube/`. The manual uses hash routes (`/#/foundations/colors`), so every section has its own URL that survives a refresh on a static host, with no 404 fallback needed. The suite is run against the production build served under a `/vcube/` subpath.

## One-time setup (repository settings)

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. Settings → Environments → `github-pages` (created on first deploy): the default rule allows deployments from `main` only. Leave it.
3. Merge to `main`, or run the workflow manually from the Actions tab (after the workflow file is on `main`).

## Private repository note

GitHub Pages from a **private** repository needs a paid plan (Pro, Team or Enterprise). On those plans the published site is **public on the internet** unless the organization uses Enterprise Cloud private Pages. The DSM sets `noindex`, which stops search engines, but anyone with the URL can open it. If that is not acceptable, or the plan doesn't include private-repo Pages, publish the built site from a separate public repository (`aka-fukurou/vcube-dsm`) instead:

- Only the contents of `apps/dsm/dist` would go there; the source stays here.
- The same build and checks run in this repository; a deploy step would push `dist` to that repository (needs a deploy key or token stored as a secret here).
- Not set up. It needs the owner's approval before the repository is created.

## Local equivalents

```bash
npm run build && npm run preview     # http://localhost:4173/
npm run verify                       # browser suite against the preview
```
