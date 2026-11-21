# WP1: Platform & design system

**Milestone:** the site exists, deploys itself, looks like one product, and every other package can mount lessons, checks and figures into it without touching WP1 code.
**Interview role:** Engineering (architecture, performance, accessibility).
**Owner:** TBD
**Rating lines:** Function and Compatibility (10), Layout and Navigation (×2), Graphics and Color (×2), and everything else indirectly.

WP1 is the critical path for the first two weeks, then becomes the team's platform maintainer and reviewer.

## Scope

### 1. Week-1 decisions this package drives (with the team)
- [ ] Framework/stack recommendation with a one-page rationale (static output, multi-page real code, no CMS or site builder, explainable in the interview). Team signs off.
- [ ] Host that never sleeps; pinned dependencies; lockfile committed.
- [ ] XP rule (how many XP per check, per lesson, per case) written into the contracts.
- [ ] Repo layout and path ownership (fill in the "owned paths" section of every WP doc).

### 2. Contracts v1 (frozen Tue Dec 1)
- [ ] Everything in [Shared contracts](README.md#shared-contracts-owned-by-wp1-frozen-dec-1), written as types + JSON schema + validation that fails the build on a bad content file.
- [ ] Stub components for every composition and check type, so section packages can mount real data immediately.
- [ ] Sample fixtures (labeled as sample) covering every progress event type.
- [ ] A short `CONTRIBUTING` page: how to add a lesson, a check type, a source, a term, a recorded output.

### 3. Build, deploy, CI
- [ ] Production deploy on every merge to `main`; preview deploy on every PR.
- [ ] Automated link and image checker on every deploy (fails the build).
- [ ] Content validation, type check, lint and spellcheck in CI.
- [ ] Uptime monitor on the production URL, alerts to the team.
- [ ] Domain (if bought) paid through the summer; documented who pays and when it renews.
- [ ] Performance budget: first page fast on school Wi-Fi, no script a page doesn't use, no spinner for local data.

### 4. Design system
- [ ] Tokens: warm paper-and-ink base, one main accent, status colors green/red/neutral always paired with `✓` / `✗` / `~`, spacing, radii, type scale. No gradients. WCAG AA contrast verified.
- [ ] One text face for headings and body everywhere; mono only for code, model output, token IDs and data labels. Fonts cited.
- [ ] Controls: buttons, toggles, sliders, segmented choices, tap targets ≥ 44px, designed focus rings.
- [ ] Motion rules + `prefers-reduced-motion` fallbacks baked into the primitives.
- [ ] A living component page (dev only, not linked from the judged site) showing every token and component.

### 5. Shared chrome
- [ ] Header: all 3 sections, Progress, Glossary, About, References one click from anywhere; header progress counts out of **shipped** lessons only.
- [ ] Running head: `Ethics · Case 2 of 4 · 2 checks`.
- [ ] Footer: References, About, the **"Highlight AI Examples"** switch.
- [ ] Sample Profile ribbon slot (`Viewing Sample Progress · Switch back to yours`); WP5 supplies the data.
- [ ] Lesson page template: steps on one scrolling page, future steps dimmed not locked, Tufte-style margin source notes, mobile stacked order (text → figure → checks).
- [ ] Section index template with three layout slots (Manual, Workbench, Casebook); each section package fills its own.
- [ ] Shared bits: `Term` (glossary link), `Source` (margin note), `ConnectsTo` / `ConnectsFrom`, provenance card for recorded model output.

### 6. The six figure compositions
Built once, configured by data ([visual.md §1b](../visual.md#1b-the-figure-grammar)):
- [ ] **reveal a split** (guess, then see the distribution)
- [ ] **matched pair** (side by side, difference highlighted)
- [ ] **tap to mark** (mark spans, or tap items into bins)
- [ ] **drag a threshold** (move points/line, see result change)
- [ ] **case fold** (facts revealed in order, then outcome)
- [ ] **annotated specimen** (labeled parts, numbered caption)

Each: keyboard + touch, worked starting state, reduced-motion fallback, text/table fallback.

### 7. Check engine and progress store
- [ ] Generic check types: multiple choice, sort into bins, tap-to-mark span, Confidence Check wrapper (`Guess 50% / Pretty Sure 75% / Certain 95%`), Spot the Misconception, ruling-with-reveal (+ lenses tag).
- [ ] Type registry so WP3/WP4 can add types without editing engine code.
- [ ] Answer reveal: right answer + one sentence why + source + calibration update (factual); outcome + counter-argument + profile update (ethics). No shake, no buzzer, sound off.
- [ ] One-key answers (`1`–`4`, `Space`/`Enter`).
- [ ] Optional tester splits that show **only** when ≥ 10 real testers answered (data hook only; WP5 supplies data if any).
- [ ] Store: `localStorage` with try/catch, `mine` + `sample` profiles, export/import code, schema version + migration.
- [ ] Selectors: completion per section (done of shipped), total XP, calibration buckets.

## Out of scope (belongs elsewhere)
- Any lesson content or section-specific interactive (WP2–WP4).
- Probe-deck check type (WP3), Ethics Profile selector (WP4).
- Progress page widgets, Home, Glossary/References/About/404 page content (WP5).

## Provides / depends on
- **Provides:** all contracts, chrome, compositions, check engine, store, CI, deploy.
- **Depends on:** team sign-off on stack and name (Week 1). Glossary/sources data formats agreed with WP5.

## Owned paths
Fill in after stack lock. Expected: app shell, `core/` (engine, store, contracts), `components/` (design system, chrome, compositions), CI config, deploy config.

## Checkpoints
| Date | Done when |
| --- | --- |
| Fri Nov 27 | stack recommendation signed off; repo scaffold builds |
| **Tue Dec 1** | contracts v1 frozen; stubs + fixtures merged; preview deploys working |
| **Fri Dec 11** | skeleton live: chrome, tokens, all 6 compositions usable, engine + store, link checker, one lesson per section mounted |
| Fri Dec 18 | export/import, reduced-motion + text fallbacks on every composition, uptime monitor |
| Jan 4 – Feb 8 | platform support: review every PR touching shared paths, perf + a11y audit (keyboard-only pass of whole site), fix QA findings |

## Definition of done
- [ ] A new lesson can be added by writing one content file + one figure config, with zero edits to WP1 paths.
- [ ] Build fails on: broken link/image, invalid content file, type error.
- [ ] Whole site usable by keyboard only; AA contrast everywhere; reduced motion respected.
- [ ] Clearing `localStorage` or blocking it never breaks a page.
- [ ] Sample profile toggles on and off without changing the judge's own progress.
- [ ] Every library and font is in `sources/site` with a citation.
- [ ] Production URL monitored; renewal dates documented.

## Human-only work
- Stack rationale and architecture explanation for the interview (agents can draft, the owner must be able to defend it).

## Open questions
- Framework (Week 1).
- XP values.
- Domain: buy one or use the host's subdomain?

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner, start Week-1 decisions |
