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

## Lesson audit (2026-11-26)

`LIGHTHOUSE_SET=lessons npm run check:performance` swaps the default five routes for Home, `/bench/teach/`, F3, F9, T2 and E5. Run it from a built `dist/` through Lighthouse CI's local compressed server. `npm run performance:summary` prints each run.

The default set stays short because the deploy workflow audits it on every deploy and Actions minutes are limited.

F3's vocabulary loads when the Split station approaches the viewport. A top-of-page Lighthouse navigation measures the initial page. To time the interaction, use a fresh Chrome page with the cache disabled, 1.6 Mbit/s down, 150 ms latency and 4× CPU slowdown. Scroll to `#token-text` and time when it becomes enabled.

The independent F3 rerun used Lighthouse 13.6.0, Chrome 158 and a local Brotli-compressed production build. At 360×800, the median of three top-of-page runs transferred 684 kB with idle loading and 244 kB with loading near the viewport. Both had a median performance score of 100, LCP of about 1.35 s and CLS of 0. Median TBT fell from 14.5 ms to 0 ms. In three separate throttled runs per version, a reader who jumped to Split at 7.4 s found it already ready with idle loading and waited about 2.5 s with loading near the viewport. Readers who stayed at the top avoided the vocabulary download.

## Secret scan

`npm run check:secrets` (in `npm run ci`) scans `dist/`. `npm run check:secrets:history` scans commit messages and text patch additions across available refs. It needs a full checkout. Findings omit credential values. See [CONTRIBUTING](../../CONTRIBUTING.md) and `scripts/check-secrets.ts`. If either check reports a real key, rotate it at the provider before anything else.

## Pull requests and deployed previews

`.github/workflows/deploy.yml` deploys every same-repo PR to a Vercel preview and every push to `main` to production, then audits **that live deploy** at 360px. On a PR it posts one comment with the preview link and the metrics table, and updates it on later pushes. A failed LCP/CLS/status assertion fails the check. Full HTML/JSON reports are a 14-day Actions artifact. Preview deploys have no login wall, so the audit sees the real page, not a Vercel sign-in page.

`.github/workflows/lighthouse.yml` stays for manual runs: dispatch it with a `preview_url` to audit any `*.vercel.app` deploy, or blank to audit a local production build.

For a local audit of an existing Vercel preview, set `PREVIEW_URL` to its origin and run `npm run check:performance`. The CLI does not deploy anything.

Production currently has no shipped lessons; draft routes and the dev component page are excluded. These runs check the shell/empty states and Progress, not the tokenizer's complete loading/interaction behavior. See [verification](verification.md) and [phone/handoff checks](wp1-handoff-checklist.md).
