# Project scope and roadmap

Reconciled 2026-11-21 against the full feature plan supplied by the user and the implementation on `wp2-walking-skeleton`. This page governs **release boundaries**. The [Webmaster spec](webmaster/spec.md) describes the first release; [learning rules](webmaster/learning-rules.md) govern its shared behavior. A roadmap item is a plan, not evidence that it exists.

## What we are building

An interactive AI learning portal for grades 9–12. Students explore working demonstrations, compare tools and evidence, and reason through ethical cases. The three required areas are Fundamentals, Practical Tools & Techniques, and Ethics. Completion tracking is part of the product from the start.

The full concept also includes puzzles, competition, projects, explanation practice, personalization, social learning and more advanced model demonstrations. **Those ideas remain in the roadmap.** Older documents saying “cut completely” described a narrower release, not a user-approved cancellation of the full concept.

The proposed name is **Show Your Work**. It remains a proposal. Framework, hosting, brand and people assignments retain their individual statuses in [decisions.md](webmaster/decisions.md).

## First release: the existing eleven-lesson baseline

This is the working implementation scope, not a claim that the team has approved every product choice. Complete it before expanding the platform:

- **Fundamentals (3):** rules/learned systems and text-generation eras; train/break a classifier; tokens, next-token probabilities and hallucinations.
- **Practical (4):** tool guide and matchmaker; prompting and study methods; hallucination/citation investigation; model detective and privacy.
- **Ethics (4):** human/AI identification and false accusations; synthetic media and consent; Air Canada accountability case; classroom AI policy.
- **Shared:** Home warm-up, three section indexes, checks, completion/XP, confidence calibration, Ethics Profile, sample profile, progress export/import, glossary, About, References and 404.
- **Delivery:** static multi-page site, no account required, browser-saved progress, small browser demos and clearly labeled recorded model outputs. The judged learning path must work for one visitor without an opponent or live model service.
- **Quality:** human-written/reviewed final lesson prose, primary-source verification, phone/keyboard/browser checks, citations and required event documentation. Exact competition deadlines and submission rules still need advisor verification.

Skill badges remain the next enhancement in the current spec. They are not a reason to delay making the three sections usable. No feature is complete merely because a route, schema or mockup exists.

## Current evidence

- `main` contains the earlier planning documents. WP1/WP2 implementation exists on other branches and still needs review/integration.
- The code includes the site shell, check engine, local event store, progress views and ELIZA/Markov demonstrations.
- F1, T1, E3 and a tokenizer-only F3 exist as **drafts**. There are no shipped lessons and no recorded model-output files. F3 does not yet teach the next-token mechanism E3 needs.
- The F1 Transformer probability display is unfinished. There is no team-trained browser Transformer yet.
- Hosting is recorded as not connected. Production availability has not been verified.
- The sample dashboard still uses development fixtures; the Ethics Profile, real badges and model comparison overlay are not complete.
- Software Development has planning documents here, not an implemented separate application.

## Next completion target and its dependency

WP2's target is a visitor finishing one lesson in each section and seeing progress update. It currently names F1, T1 and E3, but **E3 references F3's `next-token-probability` mechanism**. The validator correctly prevents E3 from shipping before F3 does.

Start the F3 work from WP3 early enough to ship before E3. Do not weaken validation or tag an unrelated mechanism to close WP2. This makes the first complete path F1 → T1 → F3 → E3, with other Fundamentals work proceeding alongside it. WP2 is still open until its actual exit test passes.

## Full concept after the baseline

These are retained feature families, grouped by what they depend on. Their order within a group remains provisional. An inspiration is a reference, not permission to copy its code, content or assets.

| Feature family from the master plan | First release coverage | Retained expansion |
| --- | --- | --- |
| AI history and core concepts | ELIZA/Markov/recorded Transformer comparison; classifier; tokenizer | Perceptrons, RNNs and other eras; deeper curriculum on generalization, uncertainty, evaluation and limitations |
| Transformer Explainer | Recorded next-token probabilities and real tokenizer | Embeddings, attention, context, temperature and inspectable generation; separately evaluate a team-trained model running in-browser |
| Neural Network Playground / Train Your Own AI | Small classifier and Break It Mode | Layers, activations, weights/biases, datasets, training metrics, model comparisons and broader training tasks |
| Prompt Engineering Academy | Prompt pairs and study techniques | Structured prompting/debugging tasks, examples, constraints, system prompts and iterative refinement |
| Model Explorer / Matchmaker | School-task tool guide and constrained scenarios | Sourced benchmarks, price/speed/context comparisons, historical charts and scenario trade-offs |
| AI + X and careers | School subjects used inside existing lessons | Interdisciplinary missions, career pathways, skills and opportunities across the listed fields |
| Build While Learning / AI Workshop | No workflow builder in the baseline | Guided projects, submissions, feedback and visual components for retrieval, tools, memory and verification |
| Multimodal / 3D laboratory | Static synthetic-media cases | Vision, audio, image/video/3D experiments; evaluate the proposed Astra workflow before depending on it |
| Reliability / Model Detective / Security | Citation investigation, limited probe deck, privacy check | Wider evaluation tasks, false positives/negatives, adversarial examples, prompt injection and defensive workflows |
| Ethical reasoning | Five Lenses, case files, disclosure and policy stress tests | Daily Dilemma, scenario chains, policy revision, additional documented cases, Moral Machine-style trade-offs, AI & Society and media literacy |
| Human or AI? | Reviewed static specimens | Conversational rounds, evidence-grounded history and aggregate statistics |
| Puzzles | Existing check types and warm-up | Short skill-specific puzzles, review/history, difficulty progression, Rush/Streak modes and ratings only where their meaning is justified |
| Arena | No multiplayer requirement in the baseline | Prompt Golf; Attack/Defend; Prediction Duel; Deceive/Detect; reconstruction; persistent prompts, bosses and Promptathons; bots, drills, ranked/unranked play; Open/Engine ratings; replays, spectators and guest Judge vs. Judge |
| Teach the Mascot | Offline misconception checks cover part of explanation practice | Genuine explanation, follow-up questions and feedback; evaluate a live model separately from the static learning path |
| Personalization and progress | Completion, XP, calibration, Ethics Profile and sample view | Extended/Focused/Weekend paths, career routes, adaptive recommendations, projects and competitive history; playful feedback tested with students |
| Social and recurring engagement | Visitors can start without registration | Friends, challenges, leaderboards, leagues, seasons, shared achievements, daily puzzle/dilemma/arena/mission and actual-usage statistics |
| Visual presentation | Shared mobile-first styles and functional figures | Animated maps, meaningful 2D/3D models, mascot/badge art and interactive charts that support the learning task |

## Conditions for expanding

Before implementing a feature, name the learning objective, evidence of success, dependencies, and a usable single-player/fallback state. Keep the first-release path working while an extension is unfinished.

- **Content extensions:** require sources, permissions, reviewed tasks and a completed underlying lesson.
- **Live models:** require provider choice, key handling, cost/abuse limits, evaluation and an outage fallback.
- **Accounts/social/multiplayer:** require persistence, identity/guest design, moderation where users can publish, and honest handling of a small player population. Never invent community statistics.
- **Ratings and adaptation:** require a definition of what is measured and enough observations to justify recommendations or rankings. XP is not a validated skill rating.
- **3D:** require a concrete learning benefit and a usable phone fallback before becoming a release dependency.

## Software Development is a separate decision

The supplied conversation includes (1) a discovery-based AI learning product and (2) **CONNECT**, using individual nonprofit stories/captures and follow-up impact to explore psychological distance. The repository later proposes (3) **rated debugging puzzles**. The available files do not establish which idea the team approved. This reconciliation **does not choose a winner or discard CONNECT**.

Before Software Development coding, record the chosen audience, educational/training problem, measurable benefit and short demonstration. If CONNECT is selected, distinguish hypotheses about donor response from measured outcomes; consent, a real nonprofit partner, capture feasibility and verified updates are prerequisites, not completed work. If debugging is selected, validate that learners need the practice and that generated puzzles are fair. The AI portal remains the Webmaster entry unless the team explicitly changes that scope.

Create a dedicated Software Development repository after that choice, before implementing that entry. Do not move or delete the existing planning documents as part of this reconciliation.

## How to choose the next task

1. Apply the [shared learning rules](webmaster/learning-rules.md); keep unresolved brand, roles and event rules visible.
2. Finish the recording pipeline, F1 Transformer display, F3 foundation and human review of F1/T1/E3.
3. Verify the complete learning/progress flow, review/integrate the implementation and connect hosting.
4. Finish the remaining eleven-lesson baseline, test with students, fix observed problems and complete documentation.
5. Select extensions using learning evidence and available capacity; keep their scope visible here.

The work-package dates are planning targets. They do not verify an external deadline or establish that a package is closed.
