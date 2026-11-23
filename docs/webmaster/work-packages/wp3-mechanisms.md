# WP3: Mechanisms complete (Fundamentals)

**Stage reached when it closes:** all of Fundamentals is shipped. Every mechanism the rest of the site links back to (`rules-vs-learned`, `learning-from-data`, `tokens`, `next-token-probability`) is taught by a shipped lesson with its real workings visible. The platform is hardened: fallbacks, export/import, performance.
**Window:** Mon Nov 23 – Wed Nov 25, 2026 · **Closes:** Wed Nov 25
**Entry conditions:** WP2.1 done (engine, compositions, lesson pieces usable). Start F3 before WP2 closes so E3 can ship; this uses the existing permission for overlapping package work. Lanes A–C can start on their demos' pure logic before that; they don't depend on anything.
**Rating lines served:** Theme Challenges (×3), Content (×2), Graphics and Color (×2).

**Why this closes first among the content packages:** Fundamentals is the foundation ([philosophy.md](../philosophy.md)). Tools and Ethics lessons can't ship until the mechanisms they point to have shipped. Its sub-question is *How does it actually work?* Write each mechanism so a downstream lesson can point at it in one link without re-explaining it.

| Mechanism id | Taught in | Downstream (`Where this shows up →`) |
| --- | --- | --- |
| `rules-vs-learned` | F1 (shipped in WP2) | T1, E2 |
| `learning-from-data` | F2 | T4, E1, E2 |
| `tokens` | F3 | T4 (arithmetic), E5 (P1) |
| `next-token-probability` | F3 | T2, T3, E1, E3, 404, the separate confidence score on Progress |

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. F2 classifier | dataset, our classifier, Break It Mode | 3.1 | |
| B. F3 tokenizer + Token Tax | tokenizer, merges panel, 4-language meter | 3.2 | |
| C. F3 next-word fan | recorded probabilities, fan, training-loss tie-in | 3.3 | |
| D. Platform hardening | fallbacks, export/import, performance, a11y | 3.4 | |

## Milestones

### 3.1 F2 Train & break a classifier · Tue Nov 24 · figure `4.2`
- [ ] Real Clickbait vs. Normal headlines (cited), two features (`ALL-CAPS` share vs. `!` count) on a 2D chart (drag-a-threshold).
- [ ] Our own tiny classifier, written by us and explainable line by line; the fence redraws as points move.
- [ ] **Break It Mode:** corrupt 30% of labels, drop half the data, inject noise, overfit. The learner **predicts what fails before Run**, with the dial.
- [ ] `How this works`: the update rule and current weights in plain math.
- [ ] Phone: tap a point, then tap where it goes, or nudge buttons; Break It options as a 2×2 chip grid ([mobile.md](../mobile.md#every-p0-figure-on-a-phone)).
- [ ] 2 checks with the dial; text/table fallback for the chart; takeaway card. `mechanisms: [learning-from-data]`.
- [ ] "Model Breaker" badge criteria: correctly predicted the outcome of every Break It option.

**Done when:** shipped, with the steward's sign-off.

### 3.2 F3 part 1: tokenizer + Token Tax · Tue Nov 24 · figure `4.3`
- [x] A real JS tokenizer (a maintained port of a production tokenizer; cited): type anything, see tiles + IDs live.
- [x] **Token Tax** for English, Spanish, Hindi and Korean on one cited parallel passage (Petrov et al., 2023). Numbers computed by the shipped tokenizer, never typed in. *(FLORES-200 dev sentence 352, registry `flores-200-dev-352`; language and source review still pending.)*
- [ ] Predict the token counts with the dial before revealing. *(Built: predict which version needs the most tokens, with the dial, before the bars appear. Not per-language counts; the steward decides whether that is enough.)*
- [x] `How this works`: the merge steps for the typed word.
- [ ] Vocabulary lazy-loaded; precomputed tiles for the worked example render first. Phone: IDs behind a toggle; tiles stay visible above the on-screen keyboard. *(Lazy vocabulary, precomputed tiles and the ID toggle are done; tiles above the on-screen keyboard are untested on a real phone.)*

**Done when:** playable on a real phone with no network calls after load.

### 3.3 F3 part 2: next-word fan, and F3 shipped · Tue Nov 24 (E3 depends on it)
- [x] Recorded next-word probabilities (from the pipeline, model + date) as a clickable fan; vertical ranked bars on phones.
- [x] Predict the likeliest next word with the dial before the fan opens.
- [x] Why "likely" isn't "true": the hallucination setup that T3, E1 and E3 link back to. *(Built from the one existing recording, which is correct; it shows the recorder's real decision lines and that none of them looks anything up.)*
- [x] **Training-loss tie-in:** one sourced sentence that next-word training rewards probability on what actually came next (log loss), linking to Progress: *confidence log scoring belongs to the same mathematical family as probability training; XP is a separate correctness reward*. *(Cites `jurafsky-martin-slp`; a teammate still picks the chapter.)*
- [x] 2 checks with the dial; takeaway card. `mechanisms: [tokens, next-token-probability]`. *(Agent-drafted wording; human rewrite required.)*

**Done when:** F3 is shipped, with the steward's sign-off.

### 3.4 Platform hardening · Wed Nov 25
- [ ] All 6 compositions: reduced-motion fallback and text/table fallback; worked state renders before heavy code loads.
- [ ] Export/import progress code (store side).
- [ ] Spot the Misconception check type finished; at least one used in Fundamentals.
- [ ] Keyboard-only pass of every shipped page; focus order and screen-reader labels fixed.
- [ ] Performance pass on a mid-range phone over throttled 4G; JS budget tuned and green.

**Done when:** every composition meets [mobile.md](../mobile.md) and the a11y rules, checked on a real phone.

## Exit test
- [ ] F1, F2 and F3 are shipped. Each demo's `How this works` shows the real code or math it runs.
- [ ] Every mechanism id is taught by a shipped lesson, so downstream lessons can ship.
- [ ] All three demos are fully playable one-handed on a real phone.

## Human-only work
- F2 and F3 prose, checks and takeaways (drafts in [spec.md](../spec.md#every-lesson-mapped)); choosing the headlines and the parallel passage.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | lanes A–C can start demo logic any time |
| 2026-11-21 | B | Codex (agent) | Partial WP3.2: pinned real cl100k_base tokenizer; text tiles, IDs, raw UTF-8 bytes, reversible decoding, bounded word-merge trace, lazy vocabulary, generated worked state and draft F3 integration. | Still open: reviewed parallel-language passage and Token Tax activity; real-phone testing; human prose/check/source review; WP3.3 model recordings and next-token activity. F3 remains draft and does not yet declare next-token-probability. |
| 2026-11-22 | B, C | Claude (agent) | F3 code-complete as a draft (branch `wp3-f3-figure`): Token Tax on FLORES-200 dev sentence 352 (four languages, counted by the pinned cl100k_base, predict + dial, attribution in the figure); fan with predict + dial; "Did anything check the fact?" step that quotes the recorder's real decision lines; log-loss sentence linking to Progress; 4 checks (2 with the dial); `mechanisms: [tokens, next-token-probability]`; How this works lines tested against the real files. Still `status: draft`. | Humans: rewrite all prose, takeaway and check wording; fluent readers review the Spanish, Hindi and Korean text; verify `flores-200-dev-352`, `petrov-2023` and `jurafsky-martin-slp` (pick the chapter); test on a real phone (keyboard + tiles); the steward signs off, then flip F3 to `shipped` so E3 can ship. |
