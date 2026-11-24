# Shared learning rules

Implementation alignment, 2026-11-21. These rules resolve the contradictions identified in [decisions.md](decisions.md), following the existing [philosophy](philosophy.md#each-feature-gets-the-interaction-its-job-needs). They are testable behavior choices, not a guarantee of educational effectiveness. Point amounts and teaching effectiveness need student feedback.

## Interaction and prediction

Each figure declares its learning job with `interaction`: `explore`, `experiment`, `investigate`, `compare`, `judge` or `build`. The visual `composition` is a separate field.

- `experiment` requires a nonempty lesson `predict` prompt. Its figure must capture the prediction before running; the schema validates the prompt, while interaction testing verifies the sequence.
- Other shapes may omit `predict`. The lesson renderer must then omit the prediction block. The learner's investigation, choice or ethical judgment can be the activity itself.
- A mixed lesson declares its main shape; experiment substeps still need predictions at the relevant point. Merely filling a frontmatter field does not prove that an experiment works.
- `takeaway`, sources, real `How this works` panels and accurate mechanism links remain required as before. Tools/Ethics cannot ship while a referenced mechanism lacks a shipped Fundamentals lesson.

## Factual checks and confidence

- All factual checks record correctness. A check sets `confidence: true` only when judging confidence is part of the task. Otherwise it omits the field, the dial and the saved confidence value.
- A marked check cannot submit until the learner reports confidence; an ordinary check submits once its answer is complete. An absent confidence is never silently replaced with 50%.
- The available reports are **25%, about 33%, 50%, 75%, 95%**, with no default. A uniform guess has probability 1/4 on four options and 1/3 on three; 50% is not a universal guess. These are coarse reports about the whole submitted answer, not a claim that every task has one of those chance rates.
- Keep confidence on the Home warm-up and T1 Matchmaker. The current F1 end-of-lesson recall/sort checks omit it. Future activities should justify the dial using their learning objective.
- Ethics rulings continue to use lenses, real outcomes and counter-arguments, never correctness or a confidence score for a value judgment.

## Completion, XP and calibration are different

- **Completion:** answering all lesson checks records completion, even after a wrong factual answer. It means the activity was completed, not that understanding has been certified.
- **Factual XP:** the first answer to a check earns 100 when correct and 0 when incorrect. Confidence cannot increase, reduce or otherwise change XP. This is the simple correctness-based implementation recommended by the earlier decision register.
- **Ethics XP:** retain the existing flat 77 per distinct completed ruling, independent of the position taken. The amount remains provisional; keeping it avoids an unrelated reward rebalance.
- **Retries:** may be used for practice, but only the first answer counts toward XP and learner calibration. Repeating an Ethics ruling adds no XP.
- **Calibration:** only first factual answers with an explicitly recorded confidence populate the buckets. Ordinary checks and Ethics rulings add no calibration observations. Display the number of checks; small samples do not establish mastery.
- **Separate confidence score:** retain the existing log calculation as `scoreCalibration`, not XP: `100 × (1 + log₂₀ p)`, with `p = confidence` when right and `1 − confidence` when wrong. Progress shows its mean per bucket separately from accuracy. This scores the binary event “the selected answer was correct”; it is not a full multi-option probability distribution or an Elo rating.

The exact reward amounts are product settings. Neither 100 nor 77 has been shown to improve learning. Revisit amounts after testing; do not describe XP as demonstrated mastery.

## Mixed Practice

Decided 2026-11-23 (WP9, lane E). Mixed Practice at `/practice/` is short rounds of factual checks mixed across the course. Its job is to practice saying how sure you are, so it stays out of everything the lessons count.

- **Only checks you've answered in their lesson.** A round draws from factual checks in the lessons on this build that already have a first answer (`check.answered`). A check you haven't met stays out. Otherwise a round would show a lesson's answer before your scored first try, which would let you collect XP and an inflated calibration point later. It would also mark the check as done in its lesson. A new learner sees "Nothing to practice yet" and a link to the next lesson.
- **Ethics rulings stay out.** They have no right answer to be sure of, and repeating a ruling counts for nothing.
- **Practice answers are a separate event.** `practice.answered` (`round`, `lessonId`, `checkId`, `confidence`, `correct`) goes through the Zod event contract like every other event. It carries no XP field. XP, the Progress calibration chart, completion, badges and the answer reveal's first-answer summary read only `check.answered`, so a practice answer never earns XP, never adds a calibration point and never completes a lesson. Tests in `tests/practice.test.ts` hold this.
- **Every practice item asks how sure you are**, including checks that don't use the dial in their lesson. This applies the dial rule above: confidence judgment is the purpose of a round, and the summary uses it straight away. The lesson check itself is unchanged.
- **One try per item counts for the round.** A wrong multiple-choice answer still offers **Try again** or **Show the answer**. Only the first try in each round is recorded.
- **Which items are picked** (`pickPracticeRound` in `src/core/practice.ts`): five at most. Missed items come first: your latest answer was wrong, which means the lesson's first answer if you haven't practiced the check, or your latest practice try if you have. Next come checks that were right in the lesson but not yet practiced, then practiced ones, longest ago first. Items with the same priority are spread across sections, then lessons. A seed breaks any remaining ties.
- **Practice uses your own answers, even while you view the sample student.** Decided 2026-11-24 (design pass). Before, Practice read only your own answers but the header showed the sample's XP, so a new visitor previewing the sample saw "Nothing to practice yet" under 554 XP. Now, while the sample is shown, Practice says "Practice uses your own answers" with one button, **Switch to my answers**, which turns the sample off (the ribbon's button does the same). We didn't let a round draw from the sample's answers: the sample is something to look at, not someone to be, every practice answer is recorded into your own profile, and a round of someone else's history would put fictional misses into your practice record. Nothing about which checks are picked or what is recorded changed.
- **The practice record is separate.** The round summary shows right/answered for the round, how many checks missed in the lesson are now right, and a table of how often you were right at each confidence level, for this round and all practice. It notes that fewer than five answers at a level is too few to show a pattern. The record never appears in Progress's XP or calibration chart.

## Saved progress compatibility

Existing version-1 events with confidence 50%, 75% or 95% remain valid. New ordinary-check events may omit confidence; new reports add 25% and one third. Export/import and profile switching retain the same format and existing event history.

Practice answers (`practice.answered`) are a newer event type in the same version-1 format. An older app version drops them when it reads saved progress, and keeps every other event. It also rejects a backup code that contains them.

XP is derived, not stored, so historical totals recalculate under the correctness rule. Completion history and reported confidence are preserved. Older app versions cannot read the newly added confidence reports or events without confidence; use the updated app to import new backups.

## Mechanism gaps and remaining choices

F3 must ship before E3 under the current link. Context windows, human-approval training, retrieval and voice/face generation still need accurately sourced teaching coverage before dependent lessons ship. Explain needed context in place until a reviewed Fundamentals home exists; do not add unverified mechanism ids or pretend a nearby mechanism explains it.

No framework, host, name, roles, deadlines or optional live-model service is approved by these shared-rule changes. See the [roadmap](../roadmap.md) for Webmaster scope and open decisions. The [Software Development roadmap](https://github.com/sreyassabbani/tsa-software-dev-26/blob/main/roadmap.md#software-development-is-a-separate-decision) tracks that entry’s concept decision.
