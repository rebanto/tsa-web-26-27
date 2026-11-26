# Site concept: from course to workbench

Status: **approved direction (A, the Workbench)**. Written 2026-11-25 by Claude (agent) at the team lead's request as a proposal (PR #55). The team lead approved building it, and on 2026-11-26 it was ported onto current main as PR "Workbench: Bench, Teach the Model, Teach-off and a route preview on Home", which supersedes #55. The inventory below is as checked on 2026-11-25; main has since gained 11 Fundamentals labs, puzzles for every lesson, a Details sheet and a winding learning route.

The team lead's brief: *"We don't just want one or two wows. We want the entire concept and website to be brilliant in that sense. It shouldn't feel like just a course website."*

This page proposes three whole-site directions, recommends one, ranks the signature experiences that would anchor it, and lists what the prototype on this branch changes. It builds on Aman Sreejesh's rework (#53), which already gave every lesson its own experience page: a lab bench for Fundamentals, a workshop for Tools, a casebook for Ethics. It also added 43 skill puzzles, a daily puzzle, leaderboards and Human or AI?. Nothing here throws that away.

## What already exists (checked 2026-11-25)

So nothing below duplicates work that is done or in progress:

| Already built | Where | What it covers |
| --- | --- | --- |
| Train & break a classifier | F2, `src/figures/F2ClassifierDemo.tsx` | Logistic regression on two hand-picked headline measurements; Break It mode (mislabel, drop half, noise, overfit) |
| Next-token fan | F3, `src/figures/NextTokenFan.tsx` | Token-by-token replay of recorded probabilities (Paris, the Mars hallucination) |
| Temperature | F5, `src/figures/F5TemperatureDemo.tsx` | Real softmax over recorded logits, recorded samples |
| Red-team grid | T5, `src/figures/T5RedTeam.astro` | Three system-prompt versions × four attacks, every cell a recorded reply |
| Model Detective, Evidence Desk, Prompt pairs | T2–T4 | Probes, citation checks, prompt comparisons on recordings |
| Six Ethics cases | E1–E6 | Casebook, rulings, receipt, bias explorer |
| Human or AI? | `/play/` | 10-text guessing round with crowd stats when online |
| Puzzles | `/puzzles/` | 43 puzzles in 9 families, rating, daily, leaderboards |

In flight on other branches, so this proposal stays out of its way: teaching moments and a Details sheet inside the lesson experience pages (teach-before-test), retiring calibration and shipping T5/F5, and salvaging fixes onto the rework (PR #54). No branch, PR or worktree showed another "wow" demo yet. If a teammate's demo lands, the Bench index (below) is where it goes.

## Three directions

### A. The Workbench (recommended)

**Pitch:** *Show Your Work* is a workbench where you open up real AI systems, run the experiment yourself, and write down what you found, and the site shows its own work too.

- **First 30 seconds:** Home opens on a live experiment, not a course pitch. Label four cafeteria reviews (Positive or Negative) and a real model trains in your browser as you tap. Then it reads a review it has never seen, and it often gets it wrong. One tap shows why: the word it trusts most is *pizza*, a food, not an opinion. Below that are the other experiments on the Bench, then the three sections.
- **How the parts fit:**
  - *Home* is the bench top: one experiment running, the rest laid out.
  - *Navigation* is Fundamentals / Tools & Techniques / Ethics (unchanged), plus **Bench** (every hands-on experiment and game, including Human or AI?), Puzzles and Progress.
  - *Lessons* are already experiments (labs, workshop, casebook). Each lesson end points to the Bench experiment that pushes its idea further.
  - *Progress* keeps plain completion tracking (the rubric needs it) and adds a **notebook**: one line per finished lesson saying what you found, plus your Bench results.
  - *Puzzles and Human or AI?* stay as they are. They're the "test yourself" end of the bench.
- **What judges remember:** they trained a model in ten seconds on their own judgement, and it learned the wrong thing. Then they fixed it, or beat the other judge at Teach-off. And everything on screen says where it came from.
- **What changes:** Home's first screen, a Bench index, a header link, two new experiments, lesson-end links and a notebook on Progress. Lesson internals don't change.
- **Why it wins:** it's the familiar-shape rule from [principles.md](../principles.md) ("a judge should recognize what kind of product it is within five seconds") without a clever premise. It's literally the site's name. And it uses what the rework already built (lab, workshop, casebook) instead of renaming it.

### B. The Exhibit Hall

**Pitch:** an Exploratorium-style hall of hands-on AI exhibits, one floor per section, with a map and a stamp passport.

- **First 30 seconds:** a floor plan. Tap a room and it opens into a station you operate. A passport fills with stamps.
- **How the parts fit:** sections become floors, lessons become exhibits, Progress becomes the passport, puzzles become a "quiz kiosk", and Human or AI? becomes the lobby game.
- **What judges remember:** the map and the stamps.
- **What changes:** new map navigation on every page, new stamp art, and section indexes rebuilt as floor plans.
- **Risks:** the museum metaphor is a premise (principles.md: "Premise last"), a floor plan is hard to use at 360px, and it fights the three section designs the rework just gave us.

### C. Missions

**Pitch:** an investigation world in the style of Google's AI Quests, where you're an agent and Fundamentals, Tools and Ethics are missions that unlock in order.

- **First 30 seconds:** a briefing screen, a character and the first mission.
- **How the parts fit:** lessons become missions, puzzles become side quests, Progress becomes a case file, and Human or AI? becomes a training mission.
- **What judges remember:** the story, if it lands.
- **What changes:** framing copy everywhere, a character, unlock gating, story art.
- **Risks:** a story world is exactly where principles.md says the cringe comes from. Locking lessons slows a judge who wants to jump straight to Ethics. It also needs a drawn character, which we don't have (principles.md: no generated mascots).

### Comparison

| | A. Workbench | B. Exhibit Hall | C. Missions |
| --- | --- | --- | --- |
| Recognizable in 5 s | Yes: experiments on Home | Mostly: a map | Slower: a story to read first |
| Keeps the rework's three section designs | Yes | Rebuilds the indexes | Re-skins them |
| Phone at 360px | Same layouts as today | A map is hard on a phone | Fine |
| New art needed | None | Floor plans, stamps | A character, scenes |
| Premise risk (principles.md) | Low: it's the site's name | Medium | High |
| Judge vs. judge | Teach-off | Possible | Possible |
| Size of change | Small to medium | Large | Large |

**Recommendation: A, the Workbench.** It gives the whole site one idea (open it up, run it, show your work) that every existing page already fits, it adds the two things a course site never has (a live model the visitor trains, and a game two judges can play against each other), and it can ship before State.

## Signature experiences, ranked

Each one says what a judge does in 60 seconds, why it sticks, the lesson mechanism it demonstrates, whether it can work without a live model, and its sources. The prototype builds #1 and #2.

### 1. Teach the Model (built: `/bench/teach/`)

- **60 seconds:** label eight made-up cafeteria reviews Positive or Negative. A word-counting model (binary Naive Bayes) trains after every tap, and its clue list updates live. Then it takes a six-review quiz. With honest labels it scores 2 of 6. The page shows why: its strongest clue is *pizza* (5.3× more likely in a Positive review you taught) because every pizza review in the deck happened to be positive. Add four counterexamples, or type your own review and label it, and the score climbs to 6 of 6.
- **Why it sticks:** the visitor caused the failure with correct labels. That's shortcut learning, and they find it themselves.
- **Mechanism:** learning from data (F2). It goes further than F2 because the model sees the words themselves, not two measurements we picked, and the data's topic leaks into the decision. That's the same idea as E5 (bias in the data).
- **Feasibility:** fully deterministic and in-browser, under 5 KB of model code, no recordings.
- **Sources:** Jurafsky & Martin, *Speech and Language Processing*, Appendix B (bag of words B.1, add-one smoothing and unknown words B.2, binary Naive Bayes B.4), checked against the August 19, 2026 draft PDF. Geirhos et al., "Shortcut learning in deep neural networks" (arXiv 2004.07780), for the definition of a shortcut. All reviews are labeled "Made-up example".

### 2. Teach-off (built: `/bench/teach-off/`)

- **60 seconds:** two players on one device. Each picks four of ten labeled reviews to teach their own model while the other player looks away. Both models take the same hidden eight-review test, and the higher score wins. The reveal shows each model's top clues side by side, so the loser sees why.
- **Why it sticks:** it's a real competition between two judges, decided by a real model, and winning takes understanding (pick examples that teach opinion words and don't pair a food with one label). Over all 200 valid pick sets, scores range from 3 to 8 out of 8.
- **Mechanism:** learning from data and data selection (F2, E5).
- **Feasibility:** same engine, deterministic. Two judges on two devices can also each play the solo pick and compare scores, since the test is the same everywhere.
- **Sources:** as #1.

### 3. Inside one reply (not built; no new recordings needed)

- **60 seconds:** one recorded reply ("The capital of France is" → "Paris."), shown as an exploded view: text → tokens → recorded probabilities for the next token → temperature applied to the recorded logits → the token chosen. Each station links to the lab that teaches it (F3, F5, F4).
- **Why it sticks:** it's the whole machine on one screen, a map of the Fundamentals section. It's the closest truthful thing we can make to Transformer Explainer.
- **Mechanism:** tokens, next-token probability, temperature, context window.
- **Feasibility:** uses `f3-next-token-paris` and `f5-temperature-paris`. We have no attention weights, so it must not draw attention lines. Transformer Explainer runs GPT-2 small live in the browser, which our rules rule out.
- **Sources:** existing F3/F5 sources and recordings.

### 4. Prompt Duel (needs new recordings)

- **60 seconds:** two players get the same task (for example "make the model answer in exactly three words"). Each picks one of four prompt cards. Both recorded replies are revealed and scored by a fixed rule, best of three.
- **Why it sticks:** it's Prompt Wars or Prompt Golf without a live model.
- **Mechanism:** prompting (T2) and instruction following.
- **Feasibility:** our existing recordings don't fit. The T5 grid is already a lesson, so reusing it would duplicate T5. It needs a new capture, listed below.
- **Capture needed (later, not done here):** 6 tasks × 4 prompt cards = 24 replies from `Qwen/Qwen2.5-7B-Instruct` through `npm run record`, temperature 0. Each task needs a rule a script can check (word count, required word, JSON parses, no digits), and each card is recorded once with the exact prompt shown on the card.

### 5. AI and your field (needs sourcing work)

- **60 seconds:** pick a field (medicine, art, law, trades, science). See three sourced facts about how AI is used there now, one tool a student could try, and one open question.
- **Why it sticks:** the AI+X and careers angle the team lead flagged.
- **Mechanism:** none directly. It's a bridge to Tools and Ethics.
- **Feasibility:** easy to build, slow to source. Every fact needs a registry entry checked against its source. Candidates to check: BLS Occupational Outlook Handbook pages, the Anthropic Economic Index (CC BY data), and the WEF Future of Jobs Report 2025. Don't build it until the facts are verified.

### 6. Where's your line? (wait until after State)

- **60 seconds:** five Moral Machine-style dilemmas about school AI use, then a comparison with how other visitors answered.
- **Why it sticks:** the comparison.
- **Feasibility:** the comparison needs the backend, which the team has held until after State. A local-only version overlaps with E4 (class AI policy).

## What the prototype changes

| Area | Change | Files |
| --- | --- | --- |
| Home | The first screen is a live Teach the Model mini experiment. A route preview follows: the stop before where you are, the next stop (the lesson Continue names) and the one after, with a link to the full route. Then an "On the Bench" row, with the daily puzzle beside it. Sections, puzzles and the warm-up stay. The Human or AI? teaser moves to the Bench page. | `src/pages/index.astro`, `src/components/bench/BenchHero.tsx`, `src/components/path/RoutePreview.tsx`, `src/core/route-preview.ts`, `src/styles/bench.css` |
| Navigation | The desktop header gains Bench, first of the utility links, highlighted on `/play/` too (Puzzles was highlighted there before). The phone tab bar gains a fifth tab, Bench. More still lists Human or AI?, which stays at `/play/`. | `src/components/chrome/SiteChrome.tsx`, `src/styles/chrome.css` |
| Bench | New index with Teach the Model, Teach-off, Human or AI? and the daily puzzle. | `src/pages/bench/*.astro` |
| Lesson ends | F2 and E5 end with a link to the Bench experiment that extends them. | `src/components/bench/BenchLink.astro` and one line each in `LessonEnd.astro` and `CaseClose.astro` |
| Progress | A notebook section lists each finished lesson's finding (its `takeaway.so`, as written) and your Bench results. | `src/components/progress/ProgressView.tsx`, `src/pages/progress.astro` |
| Sources | Adds Appendix B to the Jurafsky & Martin note and adds `geirhos-2020-shortcut`. | `content/sources/fundamentals.yaml` |
| Screenshots | Chrome at 360×800 and 1366×768, light mode. | `docs/webmaster/screenshots/concept/` |

Not changed: lesson content, checks, XP, scoring, puzzles, recordings and the backend. Inside lessons, only the shared lesson-end components change, with one link each.

## How the claims are kept honest

- The model on the Bench is real: [src/core/bench/teach.ts](../../src/core/bench/teach.ts) follows Appendix B's algorithm (add-one smoothing, unknown words skipped, binary counts). We also skip 28 common words, which the page lists. The textbook notes stop-word lists usually don't help on large data. We skip them because with eight examples, words like "the" would otherwise become clues.
- Every number on the Bench is computed live from the visitor's own examples. The numbers in this document (2 of 6, 6 of 6, 5.3×, scores from 3 to 8) are pinned by [tests/teach.test.ts](../../tests/teach.test.ts).
- The reviews are written by us and labeled "Made-up example" on screen. We chose made-up text so the pizza/salad pattern is under our control. A real review set would bury it.
