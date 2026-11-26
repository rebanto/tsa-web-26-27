# Puzzles

Puzzles are short, self-contained challenges at [/puzzles/](/puzzles/). The matcher recommends an unplayed challenge near the learner’s rating. The library also lets the learner choose a skill and difficulty. Submitting an answer opens a review with the submitted choices, solution, explanation, elapsed time, average of preceding attempts, rating change and teaching lesson. The first attempt establishes the time baseline.

## Catalog and evidence

[The catalog](../../src/core/puzzles/catalog.ts) is validated at build time against the [puzzle schema](../../src/core/puzzles/schema.ts). IDs identify puzzles in saved progress, and option IDs identify the learner’s answer. Keep IDs and option meanings stable. Give a substantially changed challenge a new ID. A puzzle appears only on builds that contain its teaching lesson.

Every puzzle is a skill the learner can reason through from what is on screen. None asks the learner to guess what a model will say next. Every review marks the learner’s answer on the same board, explains why the solution is right, says why each tempting wrong option is wrong where that helps, and ends with a one-line move to remember.

| Family | What the learner does | Interaction | Material |
| --- | --- | --- | --- |
| Fact check | Mark each claim Supported, Contradicted or Not in the source. | Sort | Recorded Neptune, Webb and falling-objects replies, with the checked source notes for NASA, the Voyager imaging paper, Apollo 15 and OpenStax. |
| Citation check | Find the citation or detail you can’t trace, or choose the right stamp for a dead link. | Choose, spot | Real registry citations, the Model Detective’s fictional test title, the recorded Neptune citation and the T3 link audit. |
| Prompt surgery | Cut the line that caused a bad output, rewrite the request or build the prompt in order. | Spot, order, choose | Recorded T2 algebra, coach and shortcut prompts, the T4 dated-notes probe and the T5 study-helper patches. |
| Injection hunt | Tap the hidden instruction in a document. | Spot | The T5 classmate notes, plus made-up pages and emails labeled “Made-up example”. |
| Verify it | Pick the check that settles a claim, or the probe that isolates a behavior. | Choose | Model Detective probes and recordings, the algebra substitution check, NASA’s Neptune facts. |
| Context budget | Work out what still fits in a window. | Spot, choose | The F4 sample chat, counted with cl100k_base and windowed with the F4 model. |
| Token logic | Reason through how cl100k_base splits text. | Choose, order | The pinned tokenizer, its merge trace and the Token Tax snapshots. |
| Data audit | Find the skew, the blind spot or the denominator. Compare error costs or spot a leaked input. | Choose | F2 sample headlines, E5’s published COMPAS and e-rater figures, and F11’s made-up package and repair cases. |
| Privacy triage | Cut private details from a draft, or apply a provider’s policy to a case. | Spot, choose | T4’s “leave private details out” step and the E6 privacy cards. |
| Trace the steps | Work through a model calculation or search order. | Choose, order | Small made-up inputs for the k-means, neuron, word vector, pixel filter and search operations from F6–F10. |

Token counts, window positions, headline signals and dataset answers are computed in the catalog from repo code at build time. [The puzzle tests](../../tests/puzzles.test.ts) recompute each deterministic answer independently. Recorded excerpts must be verbatim: a spot or sort puzzle that shows recorded lines fails the build if a line isn’t in the recording. Recorded material carries the shared “Recorded from … on …” attribution. Documents the site wrote are labeled “Made-up example”. Source cards restate what the site’s checker confirmed and link to the reference entry.

The F6–F11 practice stops each link back to their teaching lesson. The puzzle tests recompute their numerical and search answers using the lesson figure helpers. The scenarios label their inputs as made up and cite the registry sources for the underlying methods.

Every shipped lesson has a practice stop on the learning route. F1 and F5 practice rule tracing, word-pair counts and temperature. T1 practices choosing a tool and verifying its answer within an assignment's rules. E1–E4 practice weighing authorship evidence, checking permission and messages, examining contradictory support advice and applying classroom policy.

### Difficulty and par

Ratings place each puzzle in a band. Starter (below 1,100) needs one decision from what is visible and has a par of 60 seconds or less. Intermediate (1,100–1,449) needs two or three decisions or one short computation. Advanced (1,450 and up) combines evidence, needs a multi-step computation or turns on a fine distinction, such as unsupported versus made up. Par is the target solve time for a student who knows the lesson. The review reports whether a correct answer was under par. Ratings and pars are editorial estimates to revisit after student testing.

### Daily puzzle

The home page’s daily puzzle rotates through Starter puzzles with a single choice of up to four options, a par of 60 seconds or less, no source cards, one-line context and no recorded excerpt on the board. It changes at midnight UTC.

## Rating and matching

The starting rating is **1,000**. Puzzle difficulties follow the bands above.

For a learner rating `R` and puzzle difficulty `D`, the expected success probability is `E = 1 / (1 + 10 ** ((D - R) / 400))`. An unassisted correct answer adds `32 × (1 - E)`. A correct answer with the single hint adds `16 × (1 - E)`. An incorrect answer subtracts `32 × E`, including after a hint. Round the signed change to the nearest whole point and clamp the resulting rating to 100–3,000. The timer counts up from player readiness and places no deadline on the answer.

Only the first submitted attempt per puzzle affects rating. Every submission appears in the archive. The selector prefers unseen puzzles, takes candidates within 100 points of the closest difficulty and rotates toward less recently played types. Within that group it prefers less recently seen puzzles and then the closest rating. “Next puzzle” excludes the current puzzle.

## Local record and leaderboards

The [progress event](../../src/core/contracts/events.ts) stores the puzzle and attempt IDs, family, answer IDs (a set for spot puzzles, ordered otherwise), correctness, elapsed milliseconds, hint use, timestamp, rated status, and rating before and after. Version-1 backups include these events. The same store drives the puzzle hub, review, archive and Progress dashboard. Sample progress is read-only during play.

Attempts saved under retired families (prediction, debugging, prompt repair, hallucination spotting, model behavior) still load and appear in the archive, but the skill breakdown lists only current families. Solved counts distinct puzzles with a correct answer. Accuracy, average time and streaks use every submitted attempt. The skill breakdown shows counts as well as observed accuracy. It highlights tied highest and lowest skills only when there are different measured accuracies. The rating chart plots rated attempts in insertion order, with an exact text log.

The Local board ranks correct, unassisted solves on this device, including replays. It lists the ten fastest solves and the fastest solve for each puzzle. Both open the original review. The Friends and Global boards show online ratings or each player's best correct, unassisted solve time for the selected puzzle.

The [LeaderboardProvider interface](../../src/core/puzzles/leaderboard.ts) handles score submission, friend codes, and board reads. Reads take `"overall"` for rating or `{ puzzleId }` for solve time. Local play saves before online submission. Friends and Global show “Coming soon” when the [Supabase settings](backend.md) are unset.

## Lesson review

The old practice URL redirects to Puzzles. [Review lesson checks](/puzzles/lesson-review/) keeps the existing mixed-round rules. It offers only factual checks already answered in lessons and prioritizes missed checks. Puzzle attempts and lesson-review attempts each have their own event type. Course XP, badges and completion retain their lesson rules.
