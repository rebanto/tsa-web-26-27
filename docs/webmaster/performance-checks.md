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

`.github/workflows/lighthouse.yml` runs a local production-build audit for PRs and pushes to main. It uploads full HTML/JSON reports as a 14-day Actions artifact and writes the metrics to the run summary. The normal validation workflow remains separate. A workflow definition added locally is not evidence of a successful GitHub run.

Once hosting Git integration is connected, successful GitHub deployment events with environment `Preview` trigger an audit of the actual deployment. That path checks out trusted default-branch audit code, uses a read-only GitHub token and accepts only an HTTPS `*.vercel.app` origin. No API key or paid Lighthouse service is needed. There are no automatic PR comments or public report-storage uploads.

The environment name/event delivery and public accessibility must be confirmed on the first real deployment. If the host does not emit the expected event, dispatch the workflow manually with its `preview_url` input and reconcile integration before closing WP1. Authentication walls must not be mistaken for the app; do not call a login-page audit a pass. Arbitrary custom domains are intentionally outside the current preview configuration.

For a local audit of an existing Vercel preview, set `PREVIEW_URL` to its origin and run `npm run check:performance`. The CLI does not deploy anything. Deployment-preview results are pending until an actual target is connected.

Production currently has no shipped lessons; draft routes and the dev component page are excluded. These runs check the shell/empty states and Progress, not the tokenizer's complete loading/interaction behavior. See [verification](verification.md) and [phone/handoff checks](wp1-handoff-checklist.md).
