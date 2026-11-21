# WP2: Fundamentals section ("the manual")

**Milestone:** the Fundamentals section is complete and judgeable: its Manual-style index and 3 P0 lessons, each with one focused interactive running fully in the browser.
**Interview role:** Fundamentals content (how AI actually works).
**Owner:** TBD
**Rating lines:** Theme Challenges (×3), Content (×2), Graphics and Color (×2).

This is the most engineering-heavy section: three of the site's in-browser demos (ELIZA/Markov/Transformer, the classifier, the tokenizer) live here.

## Scope

### Section index: the manual
- [ ] Numbered figure list (`Fig. 1.1`, `Fig. 1.2`, …), one entry per **shipped** lesson, section completion (`done of shipped`). Reference points: Teenage Engineering manuals, Distill.pub figures.
- [ ] Holds up at `390px` and `1366×768` first; a judge sees this before any lesson.

### Lesson 1: Rules, learned & 3 eras of AI (P0) · figure `4.1`
- [ ] Sort everyday tech into **rules vs. learned** (tap-to-mark / sort composition). This also powers the **15-second 4-card warm-up** on Home (WP5 mounts it; WP2 owns the cards and their data, and finishing it ticks Fundamentals progress).
- [ ] **Three playable eras**, each tiny and real:
  - `1966 ELIZA`: ~20-line regex responder, written by us.
  - `Markov chain`: JS text generator trained on a small cited corpus.
  - `Transformer`: probability fan from recorded next-word distributions (from WP3's pipeline, with model + date).
- [ ] 2 checks with Confidence Checks.

### Lesson 2: Train & break a classifier (Break It Mode) (P0) · figure `4.2`
- [ ] Dataset of real Clickbait vs. Normal headlines (cited), two features (`ALL-CAPS` share vs. `!` count) on a 2D chart (drag-a-threshold composition).
- [ ] Our own tiny classifier (written by us, explainable in the interview); the fence redraws as points are dragged.
- [ ] **Break It Mode:** corrupt 30% of labels, drop half the data, inject noise, overfit. The learner **predicts what fails before Run**.
- [ ] 2 checks with Confidence Checks. Text/table fallback for the chart.

### Lesson 3: Tokens, next word & hallucinations (P0, section flagship) · figure `4.3`
- [ ] Real JS tokenizer (a maintained port of a production tokenizer; cite it): type anything, see tiles + IDs, live.
- [ ] **Token Tax** meter for English, Spanish, Hindi, Korean on the same passage, citing Petrov et al. (2023). Use a cited parallel text so the comparison is fair.
- [ ] Clickable recorded **next-word probability fan** showing why "sounds likely" leads to hallucinations. Needs real token probabilities: record them from a model that exposes them (for example a small open model run locally) via WP3's pipeline, labeled with model + date.
- [ ] `Connects to → Hallucination Autopsy` (WP3 Lesson 3).
- [ ] 2 checks with Confidence Checks.

### Spot the Misconception
- [ ] At least one offline "Spot the Misconception" check in the section (a classmate's almost-right 2-sentence explanation; tap the wrong assumption).

### Sources and terms
- [ ] Every source in `sources/fundamentals`. Terms (Token, Hallucination, Temperature, Context Window, Training data, Classifier, …) submitted to WP5's glossary.

### P1 (after State, by mid-May)
- [ ] Lesson 4: Context window spotlight (`4.4`): 45-token window over a short school chat; older rules slide out (`"Forgotten — outside window"`).
- [ ] Lesson 5: Temperature (`4.5`): slider over recorded distributions, bars flatten (reveal-a-split composition).

## Out of scope
- The figure compositions, check engine and chrome (WP1). The recording script itself (WP3). Home page layout (WP5).

## Provides / depends on
- **Provides:** Fundamentals lessons + index; warm-up card data for Home; terms; sources; the `Connects to` endpoint for hallucinations.
- **Depends on:** WP1 contracts (Dec 1) and compositions; WP3 recorded outputs for the Transformer fan and next-word fan (request what you need from WP3 by **Dec 4**). Until outputs land, build against a fixture file marked as sample.

## Owned paths
Fill in after stack lock. Expected: `content/fundamentals/`, `figures/fundamentals/`, `sources/fundamentals`, any Fundamentals datasets.

## Checkpoints
| Date | Done when |
| --- | --- |
| Fri Dec 4 | data requests sent to WP3 (models, prompts, logprobs needed); headline dataset + corpus chosen and cited |
| **Fri Dec 11** | **Lesson 1 shipped** on the skeleton, incl. warm-up cards; section index live |
| Fri Dec 18 | classifier + Break It Mode playable (draft) |
| Fri Jan 8 | tokenizer + Token Tax + next-word fan playable (draft) |
| **Fri Jan 15** | **all 3 P0 lessons shipped** |
| **Fri Jan 29** | content lock: prose final and reviewed |
| Apr – mid-May | P1 Lessons 4–5 |

## Definition of done
- [ ] 3 P0 lessons meet the [shipped checklist](README.md#definition-of-shipped-for-any-lesson).
- [ ] All three demos run with no network calls after page load.
- [ ] The owner can explain ELIZA, the Markov generator and the classifier line by line in the interview.
- [ ] Every recorded output shows model + date through the provenance card.
- [ ] Token Tax numbers are computed by the shipped tokenizer, not typed in.

## Human-only work
- Lesson prose (~250 words each) and check explanations.
- Choosing the corpus, headlines and Token Tax passage (agents can propose; a human picks and verifies).

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner; start ELIZA + Markov demos (no dependencies) |
