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
| A. F2 classifier | dataset, our classifier, Break It Mode | 3.1 | Aman (with Claude agent): classifier + Break It started, branch `f2-classifier-demo` |
| B. F3 tokenizer + Token Tax | tokenizer, merges panel, 4-language meter | 3.2 | |
| C. F3 next-word fan | recorded probabilities, fan, training-loss tie-in | 3.3 | |
| D. Platform hardening | fallbacks, export/import, performance, a11y | 3.4 | |

## Milestones

### 3.1 F2 Train & break a classifier · Tue Nov 24 · figure `4.2`
- [ ] Real Clickbait vs. Normal headlines (cited), two text measurements (`ALL-CAPS` share and `!` count) on a 2D chart. *Decided with evidence 2026-11-24 ([PR #44](https://github.com/rebanto/tsa-web-26-27/pull/44)): Webis-Clickbait-17 is CC BY 4.0, but on its 2,459 posts these two measurements don't separate clickbait (69.1% held back, the same as always guessing "normal"). F2 keeps its labeled sample headlines and says why in How this works. Left unticked because the original wording no longer applies.*
- [x] Our own tiny classifier, explainable line by line. The fence redraws when the learner flips a label or adds a headline.
- [x] **Break It Mode:** mislabel clickbait as normal, drop half the data, inject noise, overfit. The learner **predicts the most frequent accuracy outcome before Run**, then compares 20 draws and held-back log loss.
- [x] `How this works`: the update rule and current weights in plain math.
- [x] Phone: tap a point, choose a headline if several share the spot, and flip its label. Keyboard and table controls offer the same action. Break It options use a 2×2 chip grid ([mobile.md](../mobile.md#every-p0-figure-on-a-phone)). *Emulated 2026-11-24: `.clf__chips` is a two-column grid; tap, keyboard and table flips came from the PR #2 review. Physical phone still open.*
- [x] 2 checks, with the dial on the wrong-label check; text/table fallback for the chart; takeaway card. `mechanisms: [learning-from-data]`.
- [x] "Model Breaker" badge criteria: correctly predicted the outcome of every Break It option. *Built 2026-11-23 as `model-breaker` in `src/core/badges.ts` with a different criterion: both F2 checks right the first time.*

**Done when:** shipped, with a teammate's philosophy check.

**Design decision, PR #2**

Flipping a label is the primary chart interaction. The headline and its position stay fixed, so the moving fence shows what the label taught the model. To change training inputs, type and label a new headline. Break It's Add noise option deliberately shifts measurements as an experiment.

### 3.2 F3 part 1: tokenizer + Token Tax · Tue Nov 24 · figure `4.3`
- [x] A real JS tokenizer (a maintained port of a production tokenizer; cited): type anything, see tiles + IDs live.
- [x] **Token Tax** for English, Spanish, Hindi and Korean on one cited parallel passage (Petrov et al., 2023). Numbers computed by the shipped tokenizer, never typed in. *(FLORES-200 dev sentence 352, registry `flores-200-dev-352`; official archive, exact texts and rights checked by Codex.)*
- [x] Predict which version needs the most tokens with the dial before revealing all four measured counts.
- [x] `How this works`: the merge steps for the typed word.
- [x] Vocabulary lazy-loaded; precomputed tiles for the worked example render first. Phone: IDs behind a toggle; tiles stay visible above the on-screen keyboard. *Measured 2026-11-26 in Chrome with Slow 4G (1.6 Mbit/s, 150 ms) and 4× CPU slowdown, 5 cold loads: the worked tiles are in the HTML and painted at a median 0.90 s; the 361 KB (brotli) vocabulary is a dynamic import outside the JS budget. Before, it started loading only when the figure scrolled into view and the field stayed disabled for a median 2.7 s after arrival. Now F3's two tokenizer islands hydrate at idle, so the field is usable at a median 4.1 s after navigation whether or not the reader has scrolled yet: 0 s of waiting for a reader who arrives later (3 runs, arriving at 7.4 s). Someone who scrolls straight there still waits about 2.7 s, and sees "Loading the tokenizer…" in the token-count line, which keeps its height. Cost: about 360 KB more transferred on F3 at idle. Emulated keyboard at 360×800 (the viewport shrunk to 480 px with the field focused): the field and first tile both stay above the tab bar. A physical phone and its real on-screen keyboard are still open.*

**Design decision, PR #9:** A single guess asks learners to notice that one tokenizer can use very different numbers of pieces for translations of the same sentence. Four numeric guesses would ask for precision before students have seen how the tokenizer splits any of the translations. The four measured bars and tiles show the size and cause of the difference after one prediction and one confidence choice.

**Done when:** playable on a real phone with no network calls after load.

### 3.3 F3 part 2: next-word fan, and F3 shipped · Tue Nov 24 (E3 depends on it)
- [x] Recorded next-word probabilities (from the pipeline, model + date) as a clickable fan; vertical ranked bars on phones.
- [x] Predict the likeliest next word with the dial before the fan opens.
- [x] Why "likely" isn't "true": the hallucination setup that T3, E1 and E3 link back to. *(Compares the Paris recording with a single false-premise Mars recording. Both use the same fixed recorder loop.)*
- [x] **Training-loss tie-in:** one sourced sentence that next-word training rewards probability on what actually came next (log loss), linking to Progress: *confidence log scoring belongs to the same mathematical family as probability training; XP is a separate correctness reward*. *(Cites Jurafsky and Martin chapter 7, sections 7.6–7.7.)*
- [x] 2 lesson checks with the dial after independent review, figure predictions, and a takeaway card. `mechanisms: [tokens, next-token-probability]`. Codex finalized the wording at the team lead’s request and logged it for the AI Reflection.

**Done when:** F3 is shipped, with a teammate's philosophy check.

### 3.4 Platform hardening · Wed Nov 25
- [x] All 6 compositions: reduced-motion fallback and text/table fallback; worked state renders before heavy code loads. *Chrome audit 2026-11-24 (emulated, 360px, reduced motion): every lesson figure renders a worked state without JavaScript, no animation runs under reduced motion, and every chart prints its values or has a table, aria-label or list alternative ([ledger](../completeness-2026-11-24.md)).*
- [x] Export/import progress code (store side).
- [ ] Spot the Misconception check type finished; at least one used in Fundamentals.
- [x] Keyboard-only pass of every shipped page; focus order and screen-reader labels fixed. *[QA log](../qa-log-2026-11.md#course-and-keyboard): Tab and Enter on every route at 360 and 1366, 0 obscured focus stops in 1,165; F4 and E5 walked by their reviewers.*
- [x] Performance pass on a mid-range phone over throttled 4G; JS budget tuned and green. *2026-11-26, `LIGHTHOUSE_SET=lessons npm run check:performance` (Lighthouse mobile, 360×800, simulated Slow 4G and 4× CPU, median of 3 against a local production build) on Home, /bench/teach/, F3, F9, T2 and E5. Every page scored 100 before and after (LCP 0.9–1.4 s, TBT 0–15 ms, CLS 0), so Lighthouse found no regression to fix; the figures are in this PR's description and [performance-checks.md](../performance-checks.md#lesson-audit-2026-11-26). The one real wait was the tokenizer vocabulary (above). The largest page's JS is 121.8 KB of the 150 KB budget (Home). Lab emulation, not a physical phone.*

**Done when:** every composition meets [mobile.md](../mobile.md) and the a11y rules, checked on a real phone.

## Exit test
- [x] F1, F2 and F3 are shipped. Each lesson's `How this works` shows the mechanism or the code behind its figure.
- [x] Every mechanism id is taught by a shipped lesson, so downstream lessons can ship. *`rules-vs-learned` F1, `learning-from-data` F2, `tokens` and `next-token-probability` F3, `context-window` F4: all shipped (checked 2026-11-24).*
- [ ] All three demos are fully playable one-handed on a real phone.

## Human-only work
- F2 and F3 prose, checks and takeaways (drafts in [spec.md](../spec.md#every-lesson-mapped)); choosing the headlines and the parallel passage.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | lanes A–C can start demo logic any time |
| 2026-11-21 | B | Codex (agent) | Partial WP3.2: pinned real cl100k_base tokenizer; text tiles, IDs, raw UTF-8 bytes, reversible decoding, bounded word-merge trace, lazy vocabulary, generated worked state and draft F3 integration. | Still open: reviewed parallel-language passage and Token Tax activity; real-phone testing; human prose/check/source review; WP3.3 model recordings and next-token activity. F3 remains draft and does not yet declare next-token-probability. |
| 2026-11-22 | A | Aman, Claude (agent) | Partial WP3.1 on branch `f2-classifier-demo`: our own logistic regression (`src/figures/classifier.ts`) learning from two measurements counted from each headline (ALL-CAPS share, `!` count); chart with the fence and shaded sides; Break It Mode (mislabel 30%, drop half, add noise, overfit) with a prediction before each run, before/after scores on held-back headlines and a numbered random draw; flip a label by hand; try your own headline; live weights and update rule; table fallback; 22 tests. Audited by a second agent (Codex); its findings were fixed except dragging dots. Draft lesson `f2-train-and-break` with 2 checks. Uses **sample headlines written for the draft**, labeled as sample in the figure. | Still open: clear and cite a real headline subset (Webis-Clickbait-17 license unverified) and swap it in for the samples; human lesson prose, takeaways and check review; textbook chapter citation; real-phone test; steward sign-off; the Model Breaker badge. **Team decision needed:** the milestone says the learner drags points, but each dot's position is measured from its headline's text, so moving it would make dot and text disagree. This draft offers flip-a-label and type-your-own-headline instead; decide whether to add dragging anyway. On the sample data, mislabeling usually lowers the score on new headlines while drop half, noise and overfit usually don't. The result text reports what actually happened in each run, so recheck the explanations once real data is in. |
| 2026-11-22 | A | Codex (agent) | PR #2 review fixes: 56 held-back sample headlines, 20 numbered draws per prediction, accuracy frequencies and median log loss, tap and keyboard label flips, training additions, and accessible table and announcement updates. The draft still uses sample data. | Before shipping: clear and cite real data, rerun the outcome checks on it, review the prose and checks, pick the textbook chapter, test on a phone, and get steward sign-off. |
| 2026-11-22 | B, C | Claude (agent) | F3 code-complete as a draft (branch `wp3-f3-figure`): Token Tax on FLORES-200 dev sentence 352 (four languages, counted by the pinned cl100k_base, predict + dial, attribution in the figure); fan with predict + dial; "Did anything check the fact?" step that quotes the recorder's real decision lines; log-loss sentence linking to Progress; 4 checks (2 with the dial); `mechanisms: [tokens, next-token-probability]`; How this works lines tested against the real files. Still `status: draft`. | Humans: rewrite all prose, takeaway and check wording; fluent readers review the Spanish, Hindi and Korean text; verify `flores-200-dev-352`, `petrov-2023` and `jurafsky-martin-slp` (pick the chapter); test on a real phone (keyboard + tiles); the steward signs off, then flip F3 to `shipped` so E3 can ship. |
| 2026-11-23 | B, C | Codex (agent) | Claimed F3 final prose, source checks, one false-premise recording and Chromium preview QA for PR #9 at the team lead's request. | F3 remains draft for independent philosophy review. |
| 2026-11-23 | B, C | Codex (agent) | [PR #9](https://github.com/rebanto/tsa-web-26-27/pull/9): final copy logged for AI Reflection, official FLORES row and F3 sources checked, one unedited Mars recording compared with Paris, and both Vercel Chromium walkthroughs passed. npm 11 CI and the preview budget are green. [360×800](../screenshots/f3/f3-mobile-360x800.png) and [1366×768](../screenshots/f3/f3-desktop-1366x768.png) evidence. | F3 stays draft for an independent philosophy review. Firefox, physical phone and its native keyboard remain to be checked. |
| 2026-11-23 | 3.2, 3.3 | Codex + Claude (agents) | Independent philosophy check passed after fixes (predictions gate every reveal; two recall checks cut). F3 `status: shipped`. Physical-phone check waived by the team lead; emulation only. | E3 can now ship. |
| 2026-11-23 | 3.1 | Claude (agent) | Final F2 prose and takeaway written. Decision: keep our own clearly labeled sample headlines rather than license Webis-Clickbait-17 (honest, no license risk, same mechanism). Needs an independent philosophy check before merge. | Reviewer checks and merges. |
| 2026-11-23 | 3.1–3.4 | Codex (agent) | F1–F3 shipped, with F2's labeled sample headlines, F3's sourced parallel passage, and tested browser backup and restore. | Check tap targets and the tokenizer above the native keyboard on iPhone and Android, and test over throttled 4G. Badge art remains pending. |
| 2026-11-24 | 3.1, 3.4 | Claude (agent) | Measured Webis-Clickbait-17 with F2's features ([PR #44](https://github.com/rebanto/tsa-web-26-27/pull/44)): no separation, so the sample stays with the reason in How this works. Chrome fallback audit of every figure; ticked the composition, keyboard, Model Breaker and mechanism boxes ([completeness ledger](../completeness-2026-11-24.md)). | **Team decision:** Spot the Misconception in Fundamentals means replacing one of a lesson's two checks (proposal in the ledger). Physical-phone checks of the tokenizer keyboard and one-handed play remain. |
| 2026-11-26 | 3.2, 3.4 | Claude (agent) | Lighthouse mobile pass on six routes (all 100, before and after); F3's vocabulary now prefetches at idle; audited every `client:load` island's position at 360 and 1366 and changed none (see PR). | Physical-phone checks of the tokenizer keyboard, throttled-4G feel and one-handed play remain. |
