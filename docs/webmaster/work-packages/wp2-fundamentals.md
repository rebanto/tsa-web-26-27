# WP2: Fundamentals section ("the manual")

**Milestone:** the Fundamentals section is complete and judgeable: its Manual-style index and 3 P0 lessons, each with one focused interactive running fully in the browser.
**Interview role:** Fundamentals content (how AI actually works).
**Owner:** TBD
**Rating lines:** Theme Challenges (×3), Content (×2), Graphics and Color (×2).

This is the most engineering-heavy section: three of the site's in-browser demos (ELIZA/Markov/Transformer, the classifier, the tokenizer) live here.

**This is the foundation of the whole site** ([philosophy.md](../philosophy.md)). Its sub-question is *How does it actually work?* The mechanisms it teaches are the vocabulary every Tools and Ethics lesson links back to with `Why it happens ←`. A weak Fundamentals lesson weakens three others.

## Mechanisms this package owns

| Mechanism id | Taught in | Downstream (`Where this shows up →`) |
| --- | --- | --- |
| `rules-vs-learned` | F1 | T1, E2 |
| `learning-from-data` | F2 | T4, E1, E2 |
| `tokens` | F3 | T4 (arithmetic), Token Tax → E5 (P1) |
| `next-token-probability` | F3 | T2, T3, E1 (predictability), E3, 404, the XP rule on Progress |

Write each mechanism so a downstream lesson can point at it in one link, without re-explaining it.

## Scope

### Section index: the manual
- [ ] Numbered figure list (`Fig. 1.1`, `Fig. 1.2`, …), one entry per **shipped** lesson, section completion (`done of shipped`), and each entry's `Where this shows up →` list. Reference points: Teenage Engineering manuals, Distill.pub figures.
- [ ] Built at 360px first, then `1366×768`; a judge sees this before any lesson.

### Lesson 1: Rules, learned & 3 eras of AI (P0) · figure `4.1`
- [ ] Sort everyday tech into **rules vs. learned** (tap-to-mark / sort composition). This also powers the **15-second 4-card warm-up** on Home (WP5 mounts it; WP2 owns the cards and their data, and finishing it ticks Fundamentals progress).
- [ ] **Three playable eras**, each tiny and real:
  - `1966 ELIZA`: ~20-line regex responder, written by us.
  - `Markov chain`: JS text generator trained on a small cited corpus.
  - `Transformer`: probability fan from recorded next-word distributions (from WP3's pipeline, with model + date).
- [ ] **Predict:** "Which era wrote this reply?" with the dial, before chatting.
- [ ] **`How this works`:** ELIZA's actual rules (≈ 20 lines) and the Markov transition counts for the current text.
- [ ] Frame the ELIZA effect (Weizenbaum, 1976): people trusted a script that only matched patterns.
- [ ] 2 checks with Confidence Checks. Takeaway card.

### Lesson 2: Train & break a classifier (Break It Mode) (P0) · figure `4.2`
- [ ] Dataset of real Clickbait vs. Normal headlines (cited), two features (`ALL-CAPS` share vs. `!` count) on a 2D chart (drag-a-threshold composition).
- [ ] Our own tiny classifier (written by us, explainable in the interview); the fence redraws as points are dragged.
- [ ] **Break It Mode:** corrupt 30% of labels, drop half the data, inject noise, overfit. The learner **predicts what fails before Run** (with the dial).
- [ ] **`How this works`:** the update rule and current weights in plain math.
- [ ] Phone: tap a point, then tap where it goes, or use nudge buttons; Break It options as a 2×2 chip grid ([mobile.md](../mobile.md#every-p0-figure-on-a-phone)).
- [ ] 2 checks with Confidence Checks. Text/table fallback for the chart. Takeaway card.
- [ ] "Model Breaker" badge criteria: correctly predicted the outcome of every Break It option.

### Lesson 3: Tokens, next word & hallucinations (P0, section flagship) · figure `4.3`
- [ ] Real JS tokenizer (a maintained port of a production tokenizer; cite it): type anything, see tiles + IDs, live.
- [ ] **Token Tax** meter for English, Spanish, Hindi, Korean on the same passage, citing Petrov et al. (2023). Use a cited parallel text so the comparison is fair.
- [ ] Clickable recorded **next-word probability fan** showing why "sounds likely" leads to hallucinations. Needs real token probabilities: record them from a model that exposes them (for example a small open model run locally) via WP3's pipeline, labeled with model + date.
- [ ] **Predict:** token counts across the 4 languages, and the likeliest next word, both with the dial.
- [ ] **`How this works`:** the tokenizer's merge steps for the typed word; where the probabilities came from.
- [ ] **The training-loss tie-in:** one sourced sentence that next-word training rewards probability on what actually came next (log loss), with a link to Progress: *the rule that scores your XP is the rule that trained the model*.
- [ ] Load the tokenizer vocabulary lazily. Precomputed tiles for the worked example render first ([mobile.md](../mobile.md#performance-on-a-phone)). Phone: IDs behind a toggle, fan as vertical ranked bars, tiles stay visible above the on-screen keyboard.
- [ ] Downstream links generated from `mechanisms` (T2, T3, E1, E3).
- [ ] 2 checks with Confidence Checks. Takeaway card.

### Spot the Misconception
- [ ] At least one offline "Spot the Misconception" check in the section (a classmate's almost-right 2-sentence explanation; tap the wrong assumption).

### Sources and terms
- [ ] Every source in `sources/fundamentals`. Terms (Token, Hallucination, Temperature, Context Window, Training data, Classifier, …) submitted to WP5's glossary.

### P1 (after State, by mid-May)
- [ ] Lesson 4: Context window spotlight (`4.4`), **first P1 to promote** if there's slack before Feb 8 (T2 and T4 lean on it): 45-token window over a short school chat; older rules slide out (`"Forgotten — outside window"`).
- [ ] Lesson 5: Temperature (`4.5`): slider over recorded distributions, bars flatten (reveal-a-split composition).

## Out of scope
- The figure compositions, check engine and chrome (WP1). The recording script itself (WP3). Home page layout (WP5).

## Provides / depends on
- **Provides:** Fundamentals lessons + index; warm-up card data for Home; terms; sources; the `mechanisms` every Tools and Ethics lesson links back to.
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
- [ ] Every demo's `How this works` shows the real code or math the demo runs, not a simplified version.
- [ ] Every mechanism id has at least one downstream lesson linking to it once WP3/WP4 ship.
- [ ] All three demos are fully playable one-handed on a real phone.
- [ ] The owner can explain ELIZA, the Markov generator and the classifier line by line in the interview.
- [ ] Every recorded output shows model + date through the provenance card.
- [ ] Token Tax numbers are computed by the shipped tokenizer, not typed in.

## Human-only work
- Lesson prose (~250 words each), check explanations, and takeaways (drafts in [philosophy.md](../philosophy.md#every-lesson-mapped)).
- Choosing the corpus, headlines and Token Tax passage (agents can propose; a human picks and verifies).

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner; start ELIZA + Markov demos (no dependencies) |
