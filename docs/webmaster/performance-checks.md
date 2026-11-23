# Mobile performance automation

Prepared 2026-11-21 using Lighthouse CI 0.16.1. This checks production navigation loads at 360px in an isolated headless browser, not the user's existing browser tabs.

## Local production build

```sh
npm run build
npm run check:performance
npm run performance:summary
```

Use Node 24 and an installed Chrome/Chromium browser. If discovery fails, set `CHROME_PATH` to its executable. Lighthouse CI starts and closes a temporary static server for `dist`; no persistent dev server is required. It tests Home, Fundamentals, Tools, Ethics and Progress, three runs each.

Assertions use the median per page: LCP at most 2,500ms and CLS at most 0.1, with HTTP status failures blocking the run. Performance below 90/100, accessibility below 95/100 and TBT above 200ms warn. Do not suppress failing metrics or lower thresholds merely to get a green run. Reports go to ignored `.lighthouseci/` and `reports/lighthouse/` folders.

These [Lighthouse lab measurements](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring) are not field Core Web Vitals or proof of accessibility compliance. Navigation audits do not establish INP. [Field thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds) use the 75th percentile of real visits; the TBT diagnostic is not a measured INP value. Real-device interaction and keyboard checks remain necessary.

## Pull requests and deployed previews

`.github/workflows/deploy.yml` deploys every same-repo PR to a Vercel preview and every push to `main` to production, then audits **that live deploy** at 360px. On a PR it posts one comment with the preview link and the metrics table, and updates it on later pushes. A failed LCP/CLS/status assertion fails the check. Full HTML/JSON reports are a 14-day Actions artifact. Preview deploys have no login wall, so the audit sees the real page, not a Vercel sign-in page.

`.github/workflows/lighthouse.yml` stays for manual runs: dispatch it with a `preview_url` to audit any `*.vercel.app` deploy, or blank to audit a local production build. It also runs on GitHub deployment events from the `Preview` environment, checking out trusted default-branch audit code.

For a local audit of an existing Vercel preview, set `PREVIEW_URL` to its origin and run `npm run check:performance`. The CLI does not deploy anything.

Production currently has no shipped lessons; draft routes and the dev component page are excluded. These runs check the shell/empty states and Progress, not the tokenizer's complete loading/interaction behavior. See [verification](verification.md) and [phone/handoff checks](wp1-handoff-checklist.md).
