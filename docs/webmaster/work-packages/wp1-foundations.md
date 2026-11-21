# WP1: Foundations

**Stage reached when it closes:** every Week-1 decision is made, the repo builds and deploys itself, the shared contracts (including the philosophy fields) are frozen as code, the design tokens exist at 360px, and every lesson has its research started. From here, many lanes can work at once without stepping on each other.
**Window:** Mon Nov 23 – Tue Dec 1, 2026 · **Closes:** Tue Dec 1
**Entry conditions:** none.
**Rating lines served:** indirectly all of them. Directly Function and Compatibility (10), and the 20% rules traps (no site builders, citations from day one).

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Decisions & research | name, people roles, rule verification, research list, Plan of Work Log | 1.1, 1.5 | |
| B. Stack, repo & CI | framework, host, scaffold, deploys, CI checks, PR template live | 1.2 | |
| C. Contracts | types, schema, validation, stubs, fixtures, CONTRIBUTING | 1.3 | |
| D. Design tokens | color, type, spacing, controls at 360px; component page | 1.4 | |

## Milestones

### 1.1 Decisions locked · Fri Nov 27
- [ ] **Working name** from the idea, plainly ([philosophy.md §The name](../philosophy.md#the-name); [principles.md](../../principles.md) naming rules).
- [ ] **Framework/stack** chosen from lane B's one-page rationale (static output, multi-page real code, no CMS or site builder, explainable in the interview).
- [ ] **People roles** assigned: three content owners, platform reviewer, philosophy steward, research & paperwork lead ([README](README.md#people-roles-separate-from-packages)).
- [ ] Guide quotes verified against the advisor's official **2026–27** High School Webmaster PDF + Georgia SLC Quick Reference Guide (`myGATSA`): upload rules, deadline time, team size.
- [ ] Domain decision: buy one (paid through the summer) or use the host's subdomain.
- [ ] Flat XP value for Ethics steps (the factual formula is fixed).

**Done when:** each decision is written into the relevant doc with the date.

### 1.2 Repo builds and deploys · Fri Nov 27
- [ ] Scaffold in the chosen stack; pinned dependencies; lockfile committed.
- [ ] Host that never sleeps. Production deploys on merge to `main`, preview deploys on every PR.
- [ ] CI runs: type check, lint, spellcheck, content validation, link + image checker (fails the build), and the per-page JS budget (start ≤ 150 KB compressed initial load, excluding a figure's lazy chunk; tune after this milestone) ([mobile.md](../mobile.md#performance-on-a-phone)).
- [ ] Lighthouse mobile run on every preview, reported in the PR (Core Web Vitals "good": LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1).
- [ ] The [PR template](../../../.github/pull_request_template.md) is in use.

**Done when:** a trivial PR gets a preview URL and all checks; merging it deploys production.

### 1.3 Contracts frozen · Tue Dec 1
- [ ] Every item in [Shared contracts](README.md#shared-contracts-defined-in-wp1-frozen-dec-1) as types + JSON schema + validation.
- [ ] **Philosophy enforcement in code** ([philosophy.md](../philosophy.md#1-in-code-the-shared-contracts-the-build-fails-without-it)). The build fails when:
  - a lesson is missing `takeaway` or `predict`
  - a shipped Tools or Ethics lesson has no `because` pointing at a shipped mechanism
  - a factual check has no confidence dial
  - an in-browser demo has no `How this works` panel
  - model output is rendered outside the provenance card (lint rule)
  - XP is awarded anywhere except the scoring function
- [ ] Each failure is proven with a deliberately broken fixture in the test suite.
- [ ] Stub components for every composition, check type and shared lesson piece, so lessons can mount real data immediately.
- [ ] Sample fixtures (labeled as sample) covering every progress event type.
- [ ] Empty source registry files (`sources/fundamentals`, `tools`, `ethics`, `site`) and the glossary data file.
- [ ] `CONTRIBUTING`: how to add a lesson, a check type, a source, a term, a recorded output.

**Done when:** a sample lesson file with every field renders through stubs, and removing any philosophy field fails CI.

### 1.4 Design tokens at 360px · Tue Dec 1
- [ ] **Base styles are the 360px phone styles**; min-width breakpoints only ([mobile.md](../mobile.md#target-screens)).
- [ ] Warm paper-and-ink base, one main accent, status colors always paired with `✓` / `✗` / `~`, no gradients, WCAG AA verified.
- [ ] One text face for headings and body; mono only for code, model output, token IDs, data labels. Fonts subset and cited.
- [ ] Controls: buttons, toggles, sliders, segmented choices; targets ≥ 44px with ≥ 8px spacing; inputs ≥ 16px text; designed focus rings; motion rules with `prefers-reduced-motion` fallbacks.
- [ ] A dev-only component page (not linked from the judged site) showing every token and control at 360px and `1366×768`.

**Done when:** the component page passes an AA contrast check and looks right on a real phone.

### 1.5 Research list started · Tue Dec 1
- [ ] Plan of Work Log started (date, task, time, initials) and everyone logging.
- [ ] For every P0 lesson: primary sources named, datasets and corpora chosen (headlines for F2, Token Tax parallel text for F3, Markov corpus for F1), and specimen permissions identified (E1 student essay, E2 media).
- [ ] Recording requests drafted for WP2.2: which models, which prompts, which outputs need `logprobs`.
- [ ] Each source entered in the registry as it's chosen.

**Done when:** every P0 lesson has at least its primary sources in the registry.

## Exit test
- [ ] All five milestones done.
- [ ] A new teammate can follow `CONTRIBUTING` and get a draft lesson rendering in a preview deploy in under an hour.

## Human-only work
- The name, the stack rationale (the platform reviewer must be able to defend it in the interview), role assignments, rule verification with the advisor.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | claim lanes; start 1.1 and 1.2 |
