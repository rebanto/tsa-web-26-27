# Shared learning rules

Implementation alignment, 2026-11-21. These rules resolve the contradictions identified in [decisions.md](decisions.md), following the existing [philosophy](philosophy.md#each-feature-gets-the-interaction-its-job-needs). They are testable behavior choices, not a guarantee of educational effectiveness. Point amounts and teaching effectiveness need student feedback.

## Interaction and prediction

Each figure declares its learning job with `interaction`: `explore`, `experiment`, `investigate`, `compare`, `judge` or `build`. The visual `composition` is a separate field.

- `experiment` requires a nonempty lesson `predict` prompt. Its figure must capture the prediction before running; the schema validates the prompt, while interaction testing verifies the sequence.
- Other shapes may omit `predict`. The lesson renderer must then omit the prediction block. The learner's investigation, choice or ethical judgment can be the activity itself.
- A mixed lesson declares its main shape; experiment substeps still need predictions at the relevant point. Merely filling a frontmatter field does not prove that an experiment works.
- `takeaway`, sources, real `How this works` panels and accurate mechanism links remain required as before. Tools/Ethics cannot ship while a referenced mechanism lacks a shipped Fundamentals lesson.

## Factual checks and Ethics rulings

- As of 2026-11-24, factual checks submit once the answer is complete and record correctness. The reveal gives the explanation, sources where available and XP for a correct first answer.
- Ethics rulings use lenses, real outcomes and counter-arguments. Any ruling earns the same XP on its first submission.

## Completion and XP

- Answering all checks records lesson completion, including after an incorrect factual answer.
- The first answer to a factual check earns 100 XP when correct and 0 XP when incorrect.
- Each distinct completed Ethics ruling earns 77 XP.
- Retrying a check or repeating a ruling adds zero XP.

These reward amounts are provisional product settings. Revisit them after student testing.

## Mixed Practice

The lesson-review mode at `/puzzles/lesson-review/` offers short rounds of factual checks, starting with questions the learner missed.

- A round draws from factual checks already answered in their lessons (`check.answered`). A learner with no eligible checks sees a link to the next lesson.
- Each `practice.answered` event records `round`, `lessonId`, `checkId` and `correct`. Practice answers count toward the round summary. Lesson answers are the source for factual XP, lesson completion and badges.
- **One try per item counts for the round.** A wrong multiple-choice answer still offers **Try again** or **Show the answer**. The first try in each round is recorded.
- **Which items are picked** (`pickPracticeRound` in `src/core/practice.ts`): five at most. Missed items come first, based on the first lesson answer or the latest practice try. Next come checks that were right in the lesson but have yet to be practiced, then practiced ones, longest ago first. Items with the same priority are spread across sections, then lessons. A seed breaks any remaining ties.
- The round summary shows how many answers were right and how many previously missed checks the learner got right this time.

## Calibration (retired 2026-11-25)

The 2026-11-24 rework stopped asking learners how sure they are and removed the Progress calibration chart. On 2026-11-25 the team lead retired calibration fully: lesson checks no longer have a `confidence` field, the separate confidence score and the Calibrated Thinker badge are gone, and the recorded model calibration answers were archived off the site ([recording-pipeline.md](recording-pipeline.md#calibration-checks-retired-2026-11-25)). XP, completion and the other badges never depended on confidence, so they are unchanged.

## Saved progress compatibility

Version-1 events saved with a confidence value still parse, and export, import and profile switching keep them unchanged. Nothing reads that value any more, and new answers never include it. A Calibrated Thinker badge earned from older answers no longer appears on Progress.

Practice answers (`practice.answered`) are a newer event type in the same version-1 format. Use the current app to import backups containing them. XP is derived from correctness and rulings in the event history.

## Mechanism gaps and remaining choices

F3 must ship before E3 under the current link. Context windows, human-approval training, retrieval and voice/face generation still need accurately sourced teaching coverage before dependent lessons ship. Explain needed context in place until a reviewed Fundamentals home exists; do not add unverified mechanism ids or pretend a nearby mechanism explains it.

No framework, host, name, roles, deadlines or optional live-model service is approved by these shared-rule changes. See the [roadmap](../roadmap.md) for Webmaster scope and open decisions. The [Software Development roadmap](https://github.com/sreyassabbani/tsa-sd-26-27/blob/main/docs/roadmap.md#software-development-is-a-separate-decision) tracks that entry’s concept decision.
