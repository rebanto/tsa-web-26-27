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
- [ ] XP rule written into the contracts. **Decided:** factual checks use `XP = 100 × (1 + log₂₀ p)` (77/77 · 90/54 · 98/0); Ethics steps get flat completion XP (pick the flat value) ([philosophy.md](../philosophy.md#xp-is-scored-the-way-language-models-are-trained)).
- [ ] Repo layout and path ownership (fill in the "owned paths" section of every WP doc).

### 2. Contracts v1 (frozen Tue Dec 1)
- [ ] Everything in [Shared contracts](README.md#shared-contracts-owned-by-wp1-frozen-dec-1), written as types + JSON schema + validation that fails the build on a bad content file.
- [ ] **Philosophy enforcement in code** ([philosophy.md §How it's enforced](../philosophy.md#1-in-code-wp1-contracts-the-build-fails-without-it)). The build fails when:
  - a lesson is missing `takeaway` or `predict`
  - a Tools or Ethics lesson has no `because` pointing at a shipped Fundamentals mechanism
  - a factual check has no confidence dial
  - an in-browser demo has no `How this works` panel
  - model output is rendered outside the provenance card (lint rule)
  - XP is awarded anywhere except the scoring function
- [ ] Stub components for every composition and check type, so section packages can mount real data immediately.
- [ ] Sample fixtures (labeled as sample) covering every progress event type.
- [ ] A short `CONTRIBUTING` page: how to add a lesson, a check type, a source, a term, a recorded output.

### 3. Build, deploy, CI
- [ ] Production deploy on every merge to `main`; preview deploy on every PR.
- [ ] Automated link and image checker on every deploy (fails the build).
- [ ] Content validation, type check, lint and spellcheck in CI.
- [ ] Uptime monitor on the production URL, alerts to the team.
- [ ] Domain (if bought) paid through the summer; documented who pays and when it renews.
- [ ] Performance budget **enforced in CI**: per-page initial JS budget (start at ≤ 150 KB compressed, excluding a figure's lazy chunk; tune after stack lock), Lighthouse mobile run on every preview against Core Web Vitals "good" (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1). No script a page doesn't use, no spinner for local data ([mobile.md](../mobile.md#performance-on-a-phone)).
- [ ] [PR template](../../../.github/pull_request_template.md) kept current (philosophy test + screenshots).

### 4. Design system (mobile first)
- [ ] **Base styles are the 360px phone styles.** Breakpoints are min-width only and only add (see [mobile.md](../mobile.md#target-screens)). No horizontal page scroll at any width down to 320.
- [ ] Tokens: warm paper-and-ink base, one main accent, status colors green/red/neutral always paired with `✓` / `✗` / `~`, spacing, radii, type scale. No gradients. WCAG AA contrast verified.
- [ ] One text face for headings and body everywhere; mono only for code, model output, token IDs and data labels. Fonts cited.
- [ ] Controls: buttons, toggles, sliders, segmented choices, tap targets ≥ 44px with ≥ 8px spacing, designed focus rings, inputs ≥ 16px text.
- [ ] Bottom sheet primitive (phones) / side panel (desktop): dismiss by button, `Esc`, outside tap; focus trapped and restored.
- [ ] Motion rules + `prefers-reduced-motion` fallbacks baked into the primitives.
- [ ] A living component page (dev only, not linked from the judged site) showing every token and component.

### 5. Shared chrome
- [ ] **Phones:** compact top bar (name + three-segment progress meter; tap opens per-section counts) and a **bottom tab bar** (`Learn`, `Progress`, `Cheat Sheet`, `References`) respecting safe-area insets ([mobile.md](../mobile.md#navigation-on-phones)).
- [ ] **Desktop:** header with all 3 sections (with sub-question subtitles in the menu), Progress, Glossary, About, References one click from anywhere; progress counts out of **shipped** lessons only.
- [ ] Running head: `Ethics · Case 2 of 4 · 2 checks` (phone: `Ethics · 2/4`).
- [ ] Footer: References, About, the **"Highlight AI Examples"** switch.
- [ ] Sample Profile ribbon slot (`Viewing Sample Progress · Switch back to yours`); WP5 supplies the data.
- [ ] Lesson page template: steps on one scrolling page, future steps dimmed not locked, phone stacked order (text → figure → checks) with tap-to-expand inline source notes, Tufte-style margin notes from desktop widths up, takeaway card at the end.
- [ ] Section index template with three layout slots (Manual, Workbench, Casebook) and the sub-question subtitle; each section package fills its own.
- [ ] Shared bits: `Term` (glossary link), `Source` (margin note), provenance card for recorded model output.
- [ ] **The philosophy components** (one each, identical everywhere):
  - **confidence dial** (`Guess 50%` · `Pretty sure 75%` · `Certain 95%`) inside the **check bar**, sticky at the bottom on phones and inline on desktop
  - **`How this works` panel**, an expandable box for a demo's real code or math
  - **mechanism links**: `Why it happens ←` (generated from `because`) and `Where this shows up →` (generated in reverse)
  - **takeaway card**: **How it works** / **So**

### 6. The six figure compositions
Built once, configured by data ([visual.md §1b](../visual.md#1b-the-figure-grammar)):
- [ ] **reveal a split** (guess, then see the distribution)
- [ ] **matched pair** (side by side, difference highlighted)
- [ ] **tap to mark** (mark spans, or tap items into bins)
- [ ] **drag a threshold** (move points/line, see result change)
- [ ] **case fold** (facts revealed in order, then outcome)
- [ ] **annotated specimen** (labeled parts, numbered caption)

Each: designed at 360px first, keyboard + touch, **a tap alternative for every drag** (tap to select, tap to place, or step buttons), `touch-action` set so figures never fight page scroll, worked starting state rendered before heavy code loads, reduced-motion fallback, text/table fallback.

### 7. Check engine and progress store
- [ ] Generic check types: multiple choice, sort into bins, tap-to-mark span, Confidence Check wrapper (`Guess 50% / Pretty Sure 75% / Certain 95%`), Spot the Misconception, ruling-with-reveal (+ lenses tag).
- [ ] Type registry so WP3/WP4 can add types without editing engine code.
- [ ] Answer reveal: right answer + one sentence why + source + calibration update (factual); outcome + counter-argument + profile update (ethics). No shake, no buzzer, sound off.
- [ ] One-key answers (`1`–`4`, `Space`/`Enter`).
- [ ] Optional tester splits that show **only** when ≥ 10 real testers answered (data hook only; WP5 supplies data if any).
- [ ] Store: `localStorage` with try/catch, `mine` + `sample` profiles, export/import code, schema version + migration.
- [ ] Scoring function (log score) with unit tests for the table values; the only source of XP.
- [ ] Selectors: completion per section (done of shipped), total XP, calibration buckets (yours, and the recorded model's from WP3's check answers).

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
| **Fri Dec 11** | skeleton live at 360px and `1366×768`: phone + desktop chrome, tokens, philosophy components, all 6 compositions usable, engine + store + scoring, philosophy validation, link checker, one lesson per section mounted |
| Fri Dec 18 | export/import, reduced-motion + text fallbacks on every composition, uptime monitor |
| Jan 4 – Feb 8 | platform support: review every PR touching shared paths, perf + a11y audit (keyboard-only pass of whole site), fix QA findings |

## Definition of done
- [ ] A new lesson can be added by writing one content file + one figure config, with zero edits to WP1 paths.
- [ ] Build fails on: broken link/image, invalid content file, type error.
- [ ] Whole site usable by keyboard only; AA contrast everywhere; reduced motion respected.
- [ ] Whole site usable one-handed on a real phone; no horizontal scroll at 320; CI performance budget green on every page.
- [ ] A lesson missing any philosophy field fails the build (tested with a deliberately broken fixture).
- [ ] Clearing `localStorage` or blocking it never breaks a page.
- [ ] Sample profile toggles on and off without changing the judge's own progress.
- [ ] Every library and font is in `sources/site` with a citation.
- [ ] Production URL monitored; renewal dates documented.

## Human-only work
- Stack rationale and architecture explanation for the interview (agents can draft, the owner must be able to defend it).

## Open questions
- Framework (Week 1).
- Flat XP value for Ethics steps (the factual formula is fixed).
- Domain: buy one or use the host's subdomain?

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner, start Week-1 decisions |
