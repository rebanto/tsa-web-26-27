# WP3: Tools & Techniques section ("the workbench") + recorded-output pipeline

**Milestone:** the Tools & Techniques section is complete and judgeable: its Workbench index and 4 P0 lessons with real, named tools; plus the one script that records every model output the site uses.
**Interview role:** Tools & Techniques content (using AI well at school).
**Owner:** TBD
**Rating lines:** Theme Challenges (×3; "showcasing practical tools" is in the prompt), Content (×2), Graphics and Color (×2).

## Scope

### Recorded-output pipeline (site-wide, needed early)
- [ ] A script in the repo that sends a list of prompts to named models **once** and writes recorded-output files in the WP1 format (`id`, `model`, `date`, `prompt`, `output`, optional `edits`, optional `logprobs`).
- [ ] API keys only in the developer's local env, never committed, never used by the deployed site.
- [ ] Supports at least one model that returns token probabilities (WP2's next-word and Transformer fans).
- [ ] Re-running is deliberate (outputs are committed and stable); any manual edit is recorded in `edits` and shown in the provenance card.
- [ ] Intake: WP2 and WP4 file their prompt requests by **Dec 4**; first batch recorded by **Dec 11**.

### Section index: the workbench
- [ ] A comparison table: one row per **shipped** lesson, with what you operate in it; section completion (`done of shipped`). Reference points: spec sheets, nutrition labels.

### Lesson 1: Tool Guide & Model Matchmaker (P0) · figure `4.6`
- [ ] Real named tools grouped by **school task**: General Chat, Cited Search, Study-from-Your-Notes, Math Help, Image Tools.
- [ ] Filterable cost / speed / privacy specs, each with a `checked on` date and a source (tool facts change; the site freezes Feb 12).
- [ ] **Model Matchmaker:** 3 real school/club scenarios, pick the best tool, including **"Use no AI"**.
- [ ] 2 checks with Confidence Checks.

### Lesson 2: Prompts & studying with AI (P0) · figure `4.7`
- [ ] Matched before/after weak vs. strong prompt pairs (matched-pair composition), recorded outputs.
- [ ] 3-turn recorded **Coach ("quiz me with hints")** vs. **Shortcut ("write my summary")** chat on AP Bio / Algebra, ending in a 1-question recall check.
- [ ] 2 checks.

### Lesson 3: Hallucination Autopsy & Citation Sleuth (P0, section flagship) · figure `4.8`
- [ ] A recorded AI answer with underlined claims + a 4-source bibliography.
- [ ] **3 clickable evidence cards** beside it (encyclopedia excerpt, journal lookup showing a paper doesn't exist, math scratchpad).
- [ ] Stamp each claim `✓ Verified`, `✗ Made up`, or `~ Unsupported` (tap-to-mark composition, custom flagship work on top).
- [ ] `Connects from ← Tokens, next word & hallucinations` (WP2) and `Connects to → Air Canada` (WP4).
- [ ] 2 checks with Confidence Checks.

### Lesson 4: Model Detective & safe prompting (P0) · figure `4.9`
- [ ] **Probe deck** check type (registered with WP1's engine): spend 4 of 10 structured probes on a mystery flawed model to diagnose its hidden weakness (sycophancy, fake citations, arithmetic failure, recency bias). All responses recorded.
- [ ] Quick tap-to-redact privacy check (classmate names, grades, unreleased exam).
- [ ] 2 checks.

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
| Apr – mid-May | P1 Lesson 5; re-check tool facts before Nationals freeze |

## Definition of done
- [ ] 4 P0 lessons meet the [shipped checklist](README.md#definition-of-shipped-for-any-lesson).
- [ ] Every tool named on the site has cost, privacy and a `checked on` date with a source.
- [ ] No API key in the repo history or deployed bundle (checked).
- [ ] Every recorded output on the site came from the script and shows model + date.

## Human-only work
- Lesson prose and check explanations.
- Picking and verifying real tools and their facts; designing the mystery-model weaknesses and scenarios.

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner; build the recording script first (others depend on it) |
