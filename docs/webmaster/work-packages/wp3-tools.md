# WP3: Tools & Techniques section ("the workbench") + recorded-output pipeline

**Milestone:** the Tools & Techniques section is complete and judgeable: its Workbench index and 4 P0 lessons with real, named tools; plus the one script that records every model output the site uses.
**Interview role:** Tools & Techniques content (using AI well at school).
**Owner:** TBD
**Rating lines:** Theme Challenges (×3; "showcasing practical tools" is in the prompt), Content (×2), Graphics and Color (×2).

**Philosophy ([philosophy.md](../philosophy.md)):** the sub-question is *How do you use it well?* Every lesson here **applies a Fundamentals mechanism** and links back to it with `because` / `Why it happens ←`. Tips without a mechanism behind them don't belong here.

| Lesson | `because` (mechanism) |
| --- | --- |
| T1 Tool Guide & Matchmaker | `rules-vs-learned`: tools differ in *how* they get an answer (generated vs. looked up vs. calculated) |
| T2 Prompts & studying | `next-token-probability`: output is the likely continuation of the whole context |
| T3 Hallucination Autopsy | `next-token-probability`: a fake citation is a plausible pattern, not a lookup |
| T4 Model Detective | `learning-from-data`, `tokens`: failures follow from training (cutoff → recency, approval training → sycophancy, tokenization → arithmetic) |

## Scope

### Recorded-output pipeline (site-wide, needed early)
- [ ] A script in the repo that sends a list of prompts to named models **once** and writes recorded-output files in the WP1 format (`id`, `model`, `date`, `prompt`, `output`, optional `edits`, optional `logprobs`).
- [ ] API keys only in the developer's local env, never committed, never used by the deployed site.
- [ ] Supports at least one model that returns token probabilities (WP2's next-word and Transformer fans).
- [ ] Re-running is deliberate (outputs are committed and stable); any manual edit is recorded in `edits` and shown in the provenance card.
- [ ] Intake: WP2 and WP4 file their prompt requests by **Dec 4**; first batch recorded by **Dec 11**.
- [ ] **Calibration overlay batch:** ask a named model every factual check on the site, with the same three confidence options, and save `{ checkId, model, date, answer, confidence }`. Dry run in January; final run **Feb 1–3**, after content lock, so it matches the shipped checks. Run every check; never drop questions or swap models to change the result.

### Section index: the workbench
- [ ] A comparison table: one row per **shipped** lesson, with what you operate in it and its `Why it happens ←` mechanism; section completion (`done of shipped`). Reference points: spec sheets, nutrition labels. Phone: rows become cards; no horizontal page scroll.

### Lesson 1: Tool Guide & Model Matchmaker (P0) · figure `4.6`
- [ ] Real named tools grouped by **school task**: General Chat, Cited Search, Study-from-Your-Notes, Math Help, Image Tools.
- [ ] Filterable cost / speed / privacy specs, each with a `checked on` date and a source (tool facts change; the site freezes Feb 12).
- [ ] **Model Matchmaker:** 3 real school/club scenarios, **predict** the best tool with the dial, including **"Use no AI"**.
- [ ] Each tool's spec sheet says *how* it gets its answer (generates, looks up with citations, calculates).
- [ ] Phone: one card per tool with sticky filter chips; desktop: full comparison table.
- [ ] 2 checks with Confidence Checks. Takeaway card.

### Lesson 2: Prompts & studying with AI (P0) · figure `4.7`
- [ ] Matched before/after weak vs. strong prompt pairs (matched-pair composition), recorded outputs.
- [ ] 3-turn recorded **Coach ("quiz me with hints")** vs. **Shortcut ("write my summary")** chat on AP Bio / Algebra, ending in a 1-question recall check.
- [ ] **Predict** which prompt gets the more useful answer before seeing it.
- [ ] Phone: `Weak` / `Strong` segmented toggle; Coach and Shortcut as two tabs.
- [ ] 2 checks. Takeaway card.

### Lesson 3: Hallucination Autopsy & Citation Sleuth (P0, section flagship) · figure `4.8`
- [ ] A recorded AI answer with underlined claims + a 4-source bibliography.
- [ ] **3 clickable evidence cards** beside it (encyclopedia excerpt, journal lookup showing a paper doesn't exist, math scratchpad).
- [ ] Stamp each claim `✓ Verified`, `✗ Made up`, or `~ Unsupported` (tap-to-mark composition, custom flagship work on top).
- [ ] `Why it happens ← F3` (generated from `because`), and the spine continues `→ E3 Air Canada` (WP4).
- [ ] Each stamp is a prediction with the dial; the evidence card then shows the verdict.
- [ ] Phone: tap a claim to open a bottom sheet with the 3 evidence cards as tabs and `✓ ✗ ~` stamps at the bottom; desktop: side by side.
- [ ] 2 checks with Confidence Checks. Takeaway card.

### Lesson 4: Model Detective & safe prompting (P0) · figure `4.9`
- [ ] **Probe deck** check type (registered with WP1's engine): spend 4 of 10 structured probes on a mystery flawed model to diagnose its hidden weakness (sycophancy, fake citations, arithmetic failure, recency bias). All responses recorded.
- [ ] Quick tap-to-redact privacy check (classmate names, grades, unreleased exam).
- [ ] **Predict** the hidden flaw with the dial before the reveal. The reveal explains the mechanism behind each flaw, sourced (e.g. Sharma et al., 2023 for sycophancy).
- [ ] Phone: probes as chips, sticky "probes left: 4", responses append below.
- [ ] 2 checks. Takeaway card.

### Spot the Misconception, sources, terms
- [ ] At least one Spot the Misconception check in the section.
- [ ] Every source in `sources/tools`; terms (Prompt, System prompt, Citation, Sycophancy, …) to WP5's glossary.

### P1 (after State)
- [ ] Lesson 5: Prompt injection & AI defense (`4.10`): recorded injection cases; patch a leaky system prompt without breaking normal student help.

## Out of scope
- Compositions, engine, provenance card (WP1). Glossary page (WP5).

## Provides / depends on
- **Provides:** Tools lessons + index; **recorded outputs for the whole site**; the probe-deck check type; terms; sources.
- **Depends on:** WP1 contracts (Dec 1) and compositions; prompt requests from WP2 and WP4.

## Owned paths
Fill in after stack lock. Expected: `content/tools/`, `figures/tools/`, `sources/tools`, `scripts/record-outputs`, `data/recorded/`.

## Checkpoints
| Date | Done when |
| --- | --- |
| Fri Dec 4 | recording script runs; prompt requests from WP2/WP4 collected; tool list drafted |
| **Fri Dec 11** | **Lesson 1 shipped** on the skeleton; first batch of recorded outputs merged; section index live |
| Fri Dec 18 | Hallucination Autopsy playable (draft) |
| Fri Jan 8 | Model Detective probe deck + prompts lesson playable (draft) |
| **Fri Jan 15** | **all 4 P0 lessons shipped** |
| **Fri Jan 29** | content lock; every tool fact re-checked and `checked on` dates updated |
| **Wed Feb 3** | final calibration overlay batch recorded and merged |
| Apr – mid-May | P1 Lesson 5; re-check tool facts before Nationals freeze |

## Definition of done
- [ ] 4 P0 lessons meet the [shipped checklist](README.md#definition-of-shipped-for-any-lesson).
- [ ] Every tool named on the site has cost, privacy and a `checked on` date with a source.
- [ ] No API key in the repo history or deployed bundle (checked).
- [ ] Every recorded output on the site came from the script and shows model + date.
- [ ] Every lesson has a `because` link, and its takeaway's **How it works** line names that mechanism.
- [ ] Calibration overlay data covers 100% of shipped factual checks, recorded after content lock.
- [ ] Every lesson matches its row in [mobile.md](../mobile.md#every-p0-figure-on-a-phone) and is playable one-handed.

## Human-only work
- Lesson prose and check explanations.
- Picking and verifying real tools and their facts; designing the mystery-model weaknesses and scenarios.

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner; build the recording script first (others depend on it) |
