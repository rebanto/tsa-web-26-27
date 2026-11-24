# Puzzles

Puzzles are short, self-contained challenges at [/puzzles/](/puzzles/). The matcher recommends an unplayed challenge near the learner’s rating. The library also lets the learner choose a skill and difficulty. Submitting an answer opens a review with the submitted choices, solution, explanation, elapsed time, average of preceding attempts, rating change and teaching lesson. The first attempt establishes the time baseline.

## Catalog and evidence

[The catalog](../../src/core/puzzles/catalog.ts) is validated at build time against the [puzzle schema](../../src/core/puzzles/schema.ts). IDs identify puzzles in saved progress and option IDs identify the learner’s answer. Keep IDs and option meanings stable. Give a substantially changed challenge a new ID. A puzzle appears only on builds containing its teaching lesson.

| Skill | What the learner does | Evidence |
| --- | --- | --- |
| Prediction | Pick the most likely next token at a specific position. | The sorted top candidates and preceding tokens from the school, Paris and Mars recordings. Leading spaces and end markers use the token fan’s display rules. |
| Debugging | Find the faulty subtraction, missing verification step or tokenization error. | The arithmetic and algebra recordings and the pinned Token Tax snapshots. |
| Prompt repair | Select a verification instruction or assemble prompt lines in order. | The recorded algebra, coach and dated-note comparisons. The preview also includes the study-helper defense lesson’s recorded outcomes. |
| Hallucination spotting | Select an exact claim, inspect a citation or question a false premise. | The Neptune evidence desk, its checked sources and link audit, and the recorded Mars completion. |
| Model behavior | Select an appropriate probe or controlled comparison. | The Model Detective probe definitions and associated recordings. |

Recording data comes through the [recording loader](../../src/core/recorded.ts). Each displayed output, claim excerpt or token choice has the shared expandable “Recorded from … on …” attribution, with the prompt and edits. The footer’s outline switch includes these examples. Distractors written by the site are instructions, diagnoses or proposed repairs. Only recorded alternatives appear as model tokens. A failed source lookup leaves a claim unsupported. A contradiction requires independent evidence. A model behavior finding applies to the observed run.

## Rating and matching

The starting rating is **1,000**. The catalog assigns starting difficulties in three bands. Starter is below 1,100, Intermediate is 1,100–1,449 and Advanced starts at 1,450. These editorial estimates can be revisited after student testing.

For a learner rating `R` and puzzle difficulty `D`, the expected success probability is `E = 1 / (1 + 10 ** ((D - R) / 400))`. An unassisted correct answer adds `32 × (1 - E)`. A correct answer with the single hint adds `16 × (1 - E)`. An incorrect answer subtracts `32 × E`, including after a hint. Round the signed change to the nearest whole point and clamp the resulting rating to 100–3,000. The timer counts up from player readiness and places no deadline on the answer.

Only the first submitted attempt per puzzle affects rating. Every submission appears in the archive. The selector prefers unseen puzzles, takes candidates within 100 points of the closest difficulty and rotates toward less recently played types. Within that group it prefers less recently seen puzzles and then the closest rating. “Next puzzle” excludes the current puzzle.

## Local record and leaderboards

The [progress event](../../src/core/contracts/events.ts) stores the puzzle and attempt IDs, skill, ordered option IDs, correctness, elapsed milliseconds, hint use, timestamp, rated status, and rating before and after. Version-1 backups include these events. The same store drives the puzzle hub, review, archive and Progress dashboard. Sample progress is read-only during play.

Solved counts distinct puzzles with a correct answer. Accuracy, average time and streaks use every submitted attempt. The skill breakdown shows counts as well as observed accuracy. It highlights tied highest and lowest skills only when there are different measured accuracies. The rating chart plots rated attempts in insertion order, with an exact text log.

The Local board ranks correct, unassisted solves on this device, including replays. It lists the ten fastest solves and the fastest solve for each puzzle. Both open the original review. Friends and Global currently show their availability state.

The [LeaderboardProvider interface](../../src/core/puzzles/leaderboard.ts) takes asynchronous `submitAttempt`, `getFriends` and `getGlobal` calls. Reads take `"overall"` for rating or `{ puzzleId }` for solve time. The default adapter performs no network requests. A future authenticated adapter can report sign-in required, unavailable competition, or real ranked results. Use the stable attempt ID for idempotent submissions and verify competitive results server-side before ranking them. Local play saves before online submission.

## Lesson review

The old practice URL redirects to Puzzles. [Review lesson checks](/puzzles/lesson-review/) keeps the existing mixed-round rules. It offers only factual checks already answered in lessons and prioritizes missed checks. Puzzle attempts and lesson-review attempts each have their own event type. Course XP, badges, calibration and completion retain their lesson rules.
