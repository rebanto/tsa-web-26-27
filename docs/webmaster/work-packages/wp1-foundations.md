# WP1: Foundations

**Stage reached when it closes:** every Week-1 decision is made, the repo builds and deploys itself, the shared contracts (including the philosophy fields) are frozen as code, the design tokens exist at 360px, and every lesson has its research started. From here, many lanes can work at once without stepping on each other.
**Window:** Sun Nov 22 – Mon Nov 23, 2026 · **Closes:** Mon Nov 23
**Entry conditions:** none.
**Rating lines served:** indirectly all of them. Directly Function and Compatibility (10), and the 20% rules traps (no site builders, citations from day one).

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Decisions & research | name, people roles, rule verification, research list, Plan of Work Log | 1.1, 1.5 | 1.1 decided 2026-11-22 (Rebanto); 1.5 open to claim |
| B. Stack, repo & CI | framework, host, scaffold, deploys, CI checks, PR template live | 1.2 | done 2026-11-22 (Claude agent, PR #3) |
| C. Contracts | types, schema, validation, stubs, fixtures, CONTRIBUTING | 1.3 | done |
| D. Design tokens | color, type, spacing, controls at 360px; component page | 1.4 | done; redesign merged (PR #4); a later design pass is open to claim |

## Milestones

### 1.1 Decisions locked · Sun Nov 22
- [x] **Working name** from the idea, plainly ([philosophy.md §The name](../philosophy.md#the-name); [principles.md](../../principles.md) naming rules). *Show Your Work*, decided 2026-11-22.
- [x] **Framework/stack** chosen from lane B's one-page rationale (static output, multi-page real code, no CMS or site builder, explainable in the interview). Astro 7 + React 19 islands + TypeScript + Zod, decided 2026-11-22.
- [x] **People roles:** decided 2026-11-22 that there are none. Anyone claims any work ([README](README.md#nobody-owns-an-area)).
- [ ] Guide quotes verified against the advisor's official **2027 & 2028** High School Webmaster guide PDF + Georgia SLC Quick Reference Guide (`myGATSA`): upload rules, deadline time, team size. *Deferred (with the advisor); not blocking the build.*
- [x] Domain decision: free Vercel subdomain (https://tsa-web-26-27.vercel.app), decided 2026-11-22.
- [x] Review provisional reward amounts; keep confidence separate from XP ([shared rules](../learning-rules.md)). Kept 100 / 0 and 77; revisit after the WP7 playtest.

**Done when:** each decision is written into the relevant doc with the date.

### 1.2 Repo builds and deploys · Sun Nov 22
- [x] Scaffold in the chosen stack; pinned dependencies; lockfile committed.
- [x] Host that never sleeps. Production deploys on merge to `main`, preview deploys on every PR. Vercel via the CLI in `.github/workflows/deploy.yml` ([CONTRIBUTING](../../../CONTRIBUTING.md#deploys)); first preview on PR #3.
- [x] CI runs: type check, lint, spellcheck, content validation, link + image checker (fails the build), and the per-page JS budget (start ≤ 150 KB compressed initial load, excluding a figure's lazy chunk; tune after this milestone) ([mobile.md](../mobile.md#performance-on-a-phone)).
- [x] Lighthouse mobile run on every preview, reported in the PR (Core Web Vitals "good": LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1). One PR comment with the preview link and the table; PR #3 scored 97–100 on every page. INP needs a real-phone check (lab runs can't measure it).
- [x] The [PR template](../../../.github/pull_request_template.md) is in use.

**Done when:** a trivial PR gets a preview URL and all checks; merging it deploys production.

### 1.3 Contracts frozen · Mon Nov 23
- [x] Every item in [Shared contracts](README.md#shared-contracts-defined-in-wp1-frozen-nov-23) as types + JSON schema + validation.
- [x] **Philosophy enforcement in code** ([philosophy.md](../philosophy.md#how-the-philosophy-is-enforced)). The build fails when:
  - a lesson is missing `takeaway`, its interaction shape, or an experiment's `predict`
  - a shipped Tools or Ethics lesson has no `because` pointing at a shipped mechanism
  - a marked confidence check cannot submit without reported confidence (UI test; ordinary checks omit the dial)
  - an in-browser demo has no `How this works` panel
  - model output is rendered outside the provenance card (lint rule)
  - XP is awarded anywhere except the scoring function
- [x] Each failure is proven with a deliberately broken fixture in the test suite.
- [x] Stub components for every composition, check type and shared lesson piece, so lessons can mount real data immediately.
- [x] Sample fixtures (labeled as sample) covering every progress event type.
- [x] Empty source registry files (`sources/fundamentals`, `tools`, `ethics`, `site`) and the glossary data file.
- [x] `CONTRIBUTING`: how to add a lesson, a check type, a source, a term, a recorded output.

**Done when:** a sample lesson file with every field renders through stubs, and removing any philosophy field fails CI.

### 1.4 Design tokens at 360px · Mon Nov 23 (further design pass: later, open to claim)
- [x] **Base styles are the 360px phone styles**; min-width breakpoints only ([mobile.md](../mobile.md#target-screens)).
- [x] Warm paper-and-ink base, one main accent, status colors always paired with `✓` / `✗` / `~`, no gradients, WCAG AA verified.
- [x] One text face for headings and body; mono only for code, model output, token IDs, data labels. Fonts subset and cited.
- [x] Controls: buttons, toggles, sliders, segmented choices; targets ≥ 44px with ≥ 8px spacing; inputs ≥ 16px text; designed focus rings; motion rules with `prefers-reduced-motion` fallbacks.
- [x] A dev-only component page (not linked from the judged site) showing every token and control at 360px and `1366×768`. Also built on every PR preview at `/dev/components/`, so it can be checked on a phone; never on production.
- [x] Checked on a real phone (2026-11-22, Rebanto: fine; revisit after the design pass). The redesign (PR #4) set the current look; a later design pass is open to anyone.

**Done when:** the component page passes an AA contrast check and looks right on a real phone.

### 1.5 Research list started · Mon Nov 23
- [ ] Plan of Work Log started (date, task, time, initials) and everyone logging. *Started; so far only agent rows. Each teammate adds their own sessions.*
- [x] For every P0 lesson: primary sources named, datasets and corpora chosen (headlines for F2, Token Tax parallel text for F3, Markov corpus for F1), and specimen permissions identified (E1 student essay, E2 media). Candidates chosen (F1 Alice, F2 Webis-Clickbait-17, F3 one FLORES-200 row); clearing their licenses and permissions is tracked in WP3–WP5 and [research](../research.md).
- [x] Recording requests drafted for WP2.2: which models, which prompts, which outputs need `logprobs`. **Prompts/probabilities prepared:** five proposed manifests pass offline dry runs; review criteria and multi-turn gaps documented in [recording specifications](../recording-specifications.md). Model chosen 2026-11-22 for probability captures (free local Qwen2.5-1.5B-Instruct); F1/F3 captured. Model for T2–T4/E1 still open: it needs a stronger, likely paid, model. *Done 2026-11-23: batch 2 (18 T2–T4 and E1 captures) used the pinned local Qwen2.5-7B-Instruct at no cost (WP4.4). Ticked 2026-11-24 by Claude (agent), [ledger](../completeness-2026-11-24.md).*
- [x] Named primary-source candidates entered for all first-release lessons, with narrower agent review notes. Human verification, final dataset/excerpt selection and permissions remain open; see [research](../research.md).
- [x] Agent link-and-metadata check of all 41 sources (2026-11-22): fixed a Moffatt link that opened the wrong case, the NotebookLM → Gemini Notebook rename, invented tool-page titles and five incomplete citations. See [source check](../source-check-2026-11-22.md). Human claim-level review remains.

**Done when:** every P0 lesson has at least its primary sources in the registry.

## Exit test
- [ ] All five milestones done.
- [ ] A new teammate can follow `CONTRIBUTING` and get a draft lesson rendering in a preview deploy in under an hour. (Possible since 2026-11-22: previews build drafts with a "~ Draft" notice.)

## Human-only work

Prepared procedures and blank evidence fields: [WP1 handoff checklist](../wp1-handoff-checklist.md). Mobile automation and hosted-event verification: [performance checks](../performance-checks.md). These do not substitute for a person/device/advisor pass.
- The name, the stack rationale (whoever presents engineering must be able to defend it in the interview), rule verification with the advisor.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | claim lanes; start 1.1 and 1.2 |
| 2026-11-21 | B, C, D | Claude (agent) | Branch `wp1-foundations`: Astro 7 + React 19 scaffold, pinned deps, CI workflow (validate, rules, lint, typecheck, tests, spell, build, links, JS budget), all contracts as Zod schemas with philosophy validation + 64 tests (a broken fixture per rule), stubs for every composition / check type / lesson piece, store + scoring + selectors, tokens + controls + dev component page, CONTRIBUTING. All checks green locally. | **Open:** connect Vercel (production + PR previews) and add Lighthouse mobile on previews (1.2); team sign-off on [decisions.md](../decisions.md) (1.1); check the component page on a real phone (1.4); verify the seeded sources and fill [research.md](../research.md) (1.5); start the [Plan of Work Log](../plan-of-work-log.md). |
| 2026-11-22 | A | Claude (agent) | Source check of all 41 registry entries ([source-check-2026-11-22.md](../source-check-2026-11-22.md)); 4 problems fixed, `verified` left false. Reviewed PR #1: fixed cross-tab progress loss, silent wipe of a damaged save, and completion judged on the sample profile. | **Open:** teammates check lesson claims against sources; recheck Project Gutenberg (503 all day); dated help articles for every T1 tool fact; hosting decision (1.2). |
| 2026-11-22 | A, B, D | Claude (agent) | Decisions recorded (stack, name, roles, domain, rewards; the look is open for a design pass). Vercel connected: project `tsa-web-26-27`, deploys from GitHub Actions with the CLI (production on `main`, previews + a Lighthouse comment on PRs); previews now build drafts and `/dev/components/`. Schedule compressed: WP1–WP8 finish Mon Nov 30. | **Open:** real-phone check of `/dev/components/` (1.4); Sreyas's design pass (Tue Nov 24); everyone logs sessions in the Plan of Work Log (1.5); recording model for T2–T4/E1 (1.5); rule check with the advisor (1.1, deferred); exit test by a teammate. |
