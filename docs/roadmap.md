# Project scope and roadmap

Reconciled 2026-11-21 against the full feature plan supplied by the user and the implementation on `wp2-walking-skeleton`. Current evidence and the next target were updated 2026-11-27. This page governs **release boundaries**. The [Webmaster spec](webmaster/spec.md) describes the first release; [learning rules](webmaster/learning-rules.md) govern its shared behavior. A roadmap item is a plan, not evidence that it exists.

## What we are building

An interactive AI learning portal for grades 9–12. Students explore working demonstrations, compare tools and evidence, and reason through ethical cases. The three required areas are Fundamentals, Practical Tools & Techniques, and Ethics. Completion tracking is part of the product from the start.

The full concept also includes puzzles, competition, projects, explanation practice, personalization, social learning and more advanced model demonstrations. **Those ideas remain in the roadmap.** Older documents saying “cut completely” described a narrower release, not a user-approved cancellation of the full concept.

The proposed name is **Show Your Work**. It remains a proposal. Framework, hosting, brand and people assignments retain their individual statuses in [decisions.md](webmaster/decisions.md).

## First release: the existing eleven-lesson baseline

This is the working implementation scope, not a claim that the team has approved every product choice. Complete it before expanding the platform:

- **Fundamentals (3):** rules/learned systems and text-generation eras; train/break a classifier; tokens, next-token probabilities and hallucinations.
- **Practical (4):** tool guide and matchmaker; prompting and study methods; hallucination/citation investigation; model detective and privacy.
- **Ethics (4):** human/AI identification and false accusations; synthetic media and consent; Air Canada accountability case; classroom AI policy.
- **Shared:** Home warm-up, three section indexes, checks, completion/XP, Ethics Profile, sample profile, progress export/import, glossary, About, References and 404.
- **Delivery:** static multi-page site, no account required, browser-saved progress, small browser demos and clearly labeled recorded model outputs. The judged learning path must work for one visitor without an opponent or live model service.
- **Quality:** human-written/reviewed final lesson prose, primary-source verification, phone/keyboard/browser checks, citations and required event documentation. Exact competition deadlines and submission rules still need advisor verification.

Skill badges remain the next enhancement in the current spec. They are not a reason to delay making the three sections usable. No feature is complete merely because a route, schema or mockup exists.

## Current evidence

Checked 2026-11-27 against `main` at `8a066d2` (after PR #98). The [completeness ledger (2026-11-27)](webmaster/completeness-2026-11-27.md) has the item-by-item evidence.

- **Lessons.** `npm run validate` reports 56 lessons, all `status: shipped`: 41 Fundamentals (F1–F42 without F24, which PR #86 left unused when it placed F1 in the Rules & learned behavior course), 8 Tools (T1–T8) and 7 Ethics (E1–E7). The eleven-lesson baseline above is complete, and so are the P1 lessons F4, F5, T5, E5 and E6.
- **Shared content.** 212 registry sources, 37 glossary terms and 36 recorded model items. The recordings come from pinned local models, with no live model calls on the site.
- **Puzzles.** The catalog has 107 puzzles of 10 types. `/puzzles/` adds a daily puzzle, lesson review (Mixed Practice; the old `/practice/` address redirects to `/puzzles/`), stats and leaderboards.
- **Other pages.** Home with the warm-up, the three section indexes, Bench (Teach the Model and Teach-off), Play (Human or AI?), Progress (completion, XP, Ethics Profile, badges, a sample profile, backup and restore, and the browser-local Demo Student), Cheat Sheet, About, References, Get started, Our philosophy (`/philosophy/`), TSA paperwork (`/tsa/`) and 404.
- **Retired or superseded.** Calibration and confidence reports were retired on 2026-11-25. The foldout syllabus and the old timed warm-up were superseded by the Workbench Home.
- **Checks.** Agents ran the content lock on 2026-11-26, covering 22 lessons and 73 puzzles. The 34 lessons and 34 puzzles added on 2026-11-27 each had an independent agent philosophy check, but the two-reader spelling pass and the source audit predate them. PRs #95 and #96 then shortened the prose of every lesson. Device checks are Chrome emulation only (team lead decision 2026-11-26). No teammate has read the prose, and no playtest or blind judging has been run (not planned, 2026-11-23).
- **Hosting.** Vercel Hobby, at https://tsa-web-26-27.vercel.app. **GitHub Actions has not run on this repo since about 2026-11-26 01:12 UTC.** Every job fails before starting: "recent account payments have failed or your spending limit needs to be increased". So CI, Deploy to Vercel and Uptime are not running. The last deploy by Actions was `34dad2d` (2026-11-25), and the last successful Uptime run was 2026-11-25 23:25 UTC. Production was updated outside Actions at about 21:59 UTC on 2026-11-27 and matches `main` up to #95 (`22bb3d4`). It doesn't have #98: `/philosophy/` and `/tsa/` return 404 on production.
- **Local CI.** `npm run ci` on `8a066d2` with Node 24 exits 0: 690 tests pass, and the build has 184 pages within the link, JS-budget and secret checks.
- **Open PRs.** #99 Labs, #100 My profile, #101 UI layout polish, #102 Retheme. All four are mergeable, but none has CI.
- The [Software Development roadmap](https://github.com/sreyassabbani/tsa-sd-26-27/blob/main/docs/roadmap.md#software-development-is-a-separate-decision) tracks that entry's concept decision.

## Next completion target

The next target is a **frozen release candidate (WP8.1 and WP8.3, planned for Mon Nov 30)**. That means production serving a recorded `main` commit that passes `npm run ci`, with the paperwork in place. The order:

1. **Get deploys running again without spending money.** The repo owner picks one of the free options in the [ledger](webmaster/completeness-2026-11-27.md#actions-are-not-running). Until then, anything merged to `main` is not live, and no PR gets a preview or CI result.
2. **Run `npm run ci` locally before every merge** while Actions is down. The team lead decides which of #99–#102 go in before the freeze. Merge #102, the retheme, last or alone, because it touches the shared tokens the others use.
3. **Re-run the content lock on what changed after 2026-11-26:** two spelling and grammar readers and a source spot-check over all 56 lessons and 107 puzzles.
4. **Freeze.** Record the production URL and commit hash, tag the release candidate, write down `VERCEL_TOKEN`'s expiry date, and finish the paperwork: the Copyright Checklist with the advisor, and the team's version of the AI Reflection.

Submission in `myGATSA` (deadline Fri Feb 12, 2027, 9:00 PM) follows the freeze.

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
| Personalization and progress | Completion, XP, Ethics Profile and sample view (calibration retired 2026-11-25) | Extended/Focused/Weekend paths, career routes, adaptive recommendations, projects and competitive history; playful feedback tested with students |
| Social and recurring engagement | Visitors can start without registration | Friends, challenges, leaderboards, leagues, seasons, shared achievements, daily puzzle/dilemma/arena/mission and actual-usage statistics |
| Visual presentation | Shared mobile-first styles and functional figures | Animated maps, meaningful 2D/3D models, mascot/badge art and interactive charts that support the learning task |

## Conditions for expanding

Before implementing a feature, name the learning objective, evidence of success, dependencies, and a usable single-player/fallback state. Keep the first-release path working while an extension is unfinished.

- **Content extensions:** require sources, permissions, reviewed tasks and a completed underlying lesson.
- **Live models:** require provider choice, key handling, cost/abuse limits, evaluation and an outage fallback.
- **Accounts/social/multiplayer:** require persistence, identity/guest design, moderation where users can publish, and honest handling of a small player population. Never invent community statistics.
- **Ratings and adaptation:** require a definition of what is measured and enough observations to justify recommendations or rankings. XP is not a validated skill rating.
- **3D:** require a concrete learning benefit and a usable phone fallback before becoming a release dependency.

## How to choose the next task

1. Apply the [shared learning rules](webmaster/learning-rules.md); keep unresolved brand, roles and event rules visible.
2. Finish the recording pipeline, F1 Transformer display, F3 foundation and human review of F1/T1/E3.
3. Verify the complete learning/progress flow, review/integrate the implementation and connect hosting.
4. Finish the remaining eleven-lesson baseline, test with students, fix observed problems and complete documentation.
5. Select extensions using learning evidence and available capacity; keep their scope visible here.

The work-package dates are planning targets. They do not verify an external deadline or establish that a package is closed.
