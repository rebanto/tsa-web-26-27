# Contributing

Release scope: [the full roadmap](docs/roadmap.md). Shared behavior: [learning rules](docs/webmaster/learning-rules.md).

Read these first: [docs/webmaster/philosophy.md](docs/webmaster/philosophy.md) (what every feature is for), [docs/webmaster/mobile.md](docs/webmaster/mobile.md) (360px first), and [docs/webmaster/work-packages/](docs/webmaster/work-packages/README.md) (what to work on: claim a lane).

## Setup

- **Node 24** (see `.nvmrc`) and **npm 11** (bundled with Node 24). npm 10 fails to install this project because of an npm bug, so run `npx npm@11 install` if `npm -v` says 10.
- `npm ci`, then `npm run dev` and open <http://localhost:4321>. Use `npm install` when intentionally changing dependencies and commit the updated lockfile.
- The dev-only component page is at <http://localhost:4321/dev/components/>. It shows every token, control and shared piece, plus the sample lessons rendered through the stubs. It isn't built for production.
- Draft lessons show up in `npm run dev` only. Production builds contain only `status: shipped` lessons.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | local dev server |
| `npm run validate` | every content file against the contracts and philosophy rules |
| `npm run rules` | code rules: model output only through `ProvenanceCard`, XP only from the scoring function |
| `npm run lint` | ESLint, including accessibility rules for `.astro` and `.tsx` |
| `npm run typecheck` | `astro check` |
| `npm test` | unit tests, including a broken fixture for every philosophy rule |
| `npm run spell` | spelling in site text (`content/`, `src/`) |
| `npm run build` | static build into `dist/` (also validates content) |
| `npm run check:links` | every internal link, image, script and `#fragment` in `dist/` |
| `npm run check:budget` | initial JS per page, compressed, against the mobile budget |
| `npm run check:secrets` | API-key patterns (OpenAI, Anthropic, Google, GitHub, Vercel, AWS, Supabase service role, high-entropy `key=`) in `dist/`; part of `npm run ci` |
| `npm run check:secrets:history` | the same patterns in commit messages and text patches across all available refs, including merge resolutions. Run separately before a release. CI runs it with a full checkout. History allowlist entries require type, fingerprint, exact file, full commit hash and reason. Findings omit credential values |
| `npm run check:performance` | mobile Lighthouse on an existing production build, or a specified Vercel preview |
| `npm run performance:summary` | summarize the raw Lighthouse reports; full reports are Actions artifacts |
| `npm run ci` | everything above, in CI order |

The validation workflow runs `npm run ci` on every PR and every push to `main`; the deploy workflow publishes it to Vercel and runs mobile Lighthouse on the live deploy. See [performance checks](docs/webmaster/performance-checks.md) for deployment triggers and measurement limits. Require these checks in GitHub branch protection before claiming a red check blocks merging.

## Deploys

Hosting is Vercel (project `tsa-web-26-27`, production at https://tsa-web-26-27.vercel.app). `.github/workflows/deploy.yml` deploys with the Vercel CLI, not Vercel's GitHub app:

- **A PR from this repo with the `preview` label** gets a preview deploy (add the label when you want to check it on a phone; unlabeled PRs skip it to save Actions minutes). A comment on the PR gives the preview link and its mobile Lighthouse results, and it updates on every push. Open the link on your phone. CI skips draft PRs and runs once a PR is marked ready.
- **Previews also build draft lessons** (marked "~ Draft", hidden from search engines) and the component page at `/dev/components/`, so you can check your work on a real phone. Production builds shipped lessons only.
- **Every push to `main`** deploys production.
- PRs from forks get CI but no deploy, because they can't see the token.
- **Uptime:** `.github/workflows/uptime.yml` requests `/` and `/progress/` on production every hour. If either doesn't answer 200, it opens one issue labelled `uptime` (or comments on the open one, at most hourly) and the run fails. Close the issue once the site is back. Run it by hand from the Actions tab with "Run workflow".

The workflow needs the repo secret `VERCEL_TOKEN` (a Vercel token scoped to the "Rebanto's projects" team; it expires every 90 days, so replace it in Settings → Secrets and variables → Actions) and the repo variables `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. You never need a Vercel account to open a preview. Deploy from your own machine only if the workflow is down (for example, when the month's Actions minutes run out). Use the workflow's steps from a clean checkout of main after `npm run ci` passes: `npx vercel@53.1.0 pull --yes --environment=production`, `npx vercel@53.1.0 build --prod`, delete `.git` (the Hobby plan refuses commit authors who aren't on the Vercel team), then `npx vercel@53.1.0 deploy --prebuilt --prod`. Each step needs `--token` with a token for the Vercel team.


## Where things live

| Path | What |
| --- | --- |
| `content/lessons/<section>/*.md` | lessons: YAML frontmatter (the contract) + human-written prose |
| `content/sources/*.yaml` | the source registry, one file per section plus `site.yaml` |
| `content/glossary.yaml` | Cheat Sheet terms |
| `content/recorded/outputs/*.json` | recorded model outputs (from the recording pipeline, WP2.2) |
| `content/recorded/temperature-scans/*.json` | F5's recorded next-token distributions at several temperatures |
| `src/core/contracts/` | the shared contracts as Zod schemas (frozen at WP1.3; changes need a second teammate's review) |
| `src/core/` | validation, scoring, selectors, store, content loading |
| `src/checks/` | check types: `generic.ts` plus one file per section-specific type |
| `src/components/lesson/` | shared lesson pieces: takeaway, How this works, mechanism links, provenance card, Term, Source |
| `src/components/checks/` | check engine (steps, one-key answers, answer reveals), check bar |
| `src/components/ui/` | `Sheet`: the bottom sheet (phones) / side panel (desktop) primitive |
| `src/components/compositions/` | the six figure compositions, each usable by tap alone |
| `src/styles/` | tokens, base, controls |
| `src/fixtures/` | labeled sample data for the dev page and tests. Never shown on the judged site. |
| `scripts/` | CI checks |

## Add a lesson

Create `content/lessons/<section>/<id>.md`. Start as `draft`. It flips to `shipped` only after the [shipped checklist](docs/webmaster/work-packages/README.md#definition-of-shipped-for-any-lesson) and the philosophy check by a teammate who didn't write it. Anyone can work on any lesson: claim it first (see [Nobody owns an area](docs/webmaster/work-packages/README.md#nobody-owns-an-area)) and push often.

```markdown
---
id: f2-train-and-break           # kebab-case, unique
section: fundamentals            # fundamentals | tools | ethics (must match the folder)
order: 2                         # position within the section
title: Train & break a classifier
status: draft                    # draft | shipped
predict: Which Break It option will move the fence the most?
takeaway:
  howItWorks: It draws whatever line best fits the examples it was given.   # human-written
  so: The data decides what it learns, mistakes included.                   # human-written
  sources: []
mechanisms: [learning-from-data] # Fundamentals only: what it teaches
# because: [learning-from-data]  # Tools and Ethics instead: what it traces back to
figure:
  number: "4.2"
  title: Clickbait classifier and Break It Mode
  interaction: experiment        # requires predict; other shapes may omit it
  composition: drag-a-threshold  # one of the six, or `custom` + `component:`
  demo: true                     # runs a real mechanism in the browser
  howItWorks:                    # required when demo is true: the real code or math
    summary: The classifier moves its line a little toward every point it gets wrong.
    blocks:
      - text: For each headline, it checks which side of the line it falls on.
      - code: "w = w + rate * (label - predict(x)) * x"
        lang: text
  config: {}
checks:
  - id: f2-check-noise
    type: multiple-choice
    prompt: What happens to the fence when 30% of labels are flipped?
    payload: { options: ["It barely moves", "It tilts toward the wrong labels", "It disappears"], answer: 1 }
    explanation: One sentence of why.   # human-written
    sources: []
sources: []                             # ids from content/sources/
terms: []                               # terms from content/glossary.yaml
---

The lesson prose goes here, about 250 words, written by a teammate and reviewed by a second one.
```

Validation tells you exactly which field is wrong. The philosophy rules it enforces are listed in [philosophy.md](docs/webmaster/philosophy.md#how-the-philosophy-is-enforced).

Check IDs must be unique across the entire site, including draft lessons: saved progress and first-attempt scoring use them as keys. Keep a lesson-specific prefix when adding checks.

## Add a check type

Create `src/checks/<type>.ts` that calls `registerCheckType({ type, grading, payload, description })` with a Zod schema for its payload, then add one `import "./<type>";` line to `src/checks/index.ts`. `grading: "factual"` types use the dial only on checks marked `confidence: true`; other factual checks record no confidence. `grading: "ethics"` types automatically require outcome, lenses and counter-argument, and never use the dial.

## Add a source

Add an entry to the right `content/sources/*.yaml` the day you use it. Set `verified: true` only after you've opened the source and checked every field. Web sources need `url` and `accessed`, and tool facts need `checkedOn`.

### Cite a source in lesson prose

Write `[@source-id]` straight after the claim it supports, e.g. `ELIZA used short substitution rules.[@weizenbaum-1966]`. The lesson page turns it into a numbered source note: on phones the number expands the note in place when tapped, and from 900px the note sits in the margin. An id that isn't in `content/sources/` fails the build. In `.astro` pages use `<Source id="weizenbaum-1966" n={1} />` for the same note.

## Add a glossary term

Add `{ term, short, long?, seeAlso?, lessons? }` to `content/glossary.yaml`. Term definitions are human-written.

## Add a recorded output

### F3 worked tokenizer state

The vocabulary is loaded lazily. `src/fixtures/tokenizer-worked.json` is a small, real worked state rendered before that chunk loads. Run `npm run tokenizer:example` after changing the pinned tokenizer or worked text; tests compare the fixture to the real encoder. The same script writes `src/fixtures/token-tax.json`, the Token Tax counts for the FLORES-200 sentence in `src/figures/tokenizer-passage.ts`. That text must stay byte for byte equal to the source registry entry `flores-200-dev-352`; the tests check this. Keep `TOKENIZER_VERSION` in sync with the exact dependency version. This is computed tokenizer data, not a recorded language-model response.

### Model recordings

The script, dry-run mode, record provenance, failure receipts and edit workflow are documented in [recording-pipeline.md](docs/webmaster/recording-pipeline.md). `npm run record` is offline by default. Tests use synthetic fixtures outside site content; only real captures with provenance belong in `content/recorded/`.

Recorded outputs come only from the recording pipeline (WP2.2), are recorded once, and carry `model` and `date`. Read them with `recordedOutput(id)` from `src/core/recorded.ts`, and render them with `ProvenanceCard`. `npm run rules` fails if a component uses recorded output without the card.

## Before you open a PR

- Fill in the PR template, including the philosophy test and a 360px + 1366×768 screenshot for UI changes.
- Check it in Firefox and on a real phone.
- Add a line to the [Plan of Work Log](docs/webmaster/plan-of-work-log.md).
