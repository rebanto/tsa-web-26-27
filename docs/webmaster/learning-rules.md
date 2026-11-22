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

## Saved progress compatibility

Existing version-1 events with confidence 50%, 75% or 95% remain valid. New ordinary-check events may omit confidence; new reports add 25% and one third. Export/import and profile switching retain the same format and existing event history.

XP is derived, not stored, so historical totals recalculate under the correctness rule. Completion history and reported confidence are preserved. Older app versions cannot read the newly added confidence reports or events without confidence; use the updated app to import new backups.

## Mechanism gaps and remaining choices

F3 must ship before E3 under the current link. Context windows, human-approval training, retrieval and voice/face generation still need accurately sourced teaching coverage before dependent lessons ship. Explain needed context in place until a reviewed Fundamentals home exists; do not add unverified mechanism ids or pretend a nearby mechanism explains it.

No framework, host, name, roles, deadlines, Software Development concept or optional live-model service is approved by these shared-rule changes. See the [roadmap](../roadmap.md) for scope and open decisions.
