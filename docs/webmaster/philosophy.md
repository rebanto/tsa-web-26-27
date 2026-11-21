# Webmaster: the foundational philosophy

This page says **what the site is about** and **why its parts belong together**. [spec.md](spec.md), [visual.md](visual.md), [mobile.md](mobile.md) and the [work packages](work-packages/README.md) build on it, and [principles.md](../principles.md) still governs taste. A lesson, figure or check that doesn't serve the idea below gets cut. The pages the rules require (References, the copyright checklist, the Plan of Work Log) ship regardless.

This page stays short on purpose. The lesson-by-lesson map and draft takeaways, the XP math and what each `How this works` panel shows are in [spec.md](spec.md#every-lesson-mapped).

## The idea

> **Every behavior has a mechanism, and you can see it.**

AI stops being magic once you understand how it works well enough to **predict what it will do**, including when it will be wrong. The site teaches the inner workings first, then uses them to explain how to use the tools well and what they change for people.

The prompt asks us to "demystify AI by providing a foundational understanding of the technology, showcasing practical tools, and teaching techniques to leverage AI effectively and ethically." We read that sentence as a chain, not a list: **understanding comes first, and good use and good judgment build on it.**

### What that means in practice

- **Fundamentals is the foundation, not the intro.** Its mechanisms (rules vs. learned behavior, learning from data, tokens, next-word probability) are the vocabulary the rest of the site is written in.
- **Tools and Ethics lessons trace back to a mechanism.** Hallucinated citations follow from next-word prediction. AI detectors flagging non-native writers follows from a classifier that scores how predictable text is. A `Why it happens ←` link on each of those lessons points back to the lesson that explains it.
- **You learn a mechanism by predicting it.** Every interactive asks you to predict before it runs. A confident wrong prediction shows where your mental model breaks, which is where the learning is.
- **Everything we built shows its workings.** Our own demos (ELIZA's rules, the Markov table, the classifier, the tokenizer, the XP math) each have a `How this works` toggle. The real language models are different: we can't open them, so their outputs are always labeled as recordings (model and date), never passed off as something we explain line by line.

### Why this spine

- It's the prompt's own priority ("foundational understanding" comes first), and the flagship demos are mechanism demos.
- It fits Theme Challenges (×3), which rewards "additional related elements that enhance" and punishes "unrelated or distracting elements." Every element explains, applies or traces a mechanism.
- It gives the interview a story. Judges can ask *why* about any page and get a mechanism back.

**The real risk is "distinct."** The rules require three *distinct* sections, and the [README](README.md#how-its-actually-judged-and-what-that-means-for-us) warns that one gimmick stretched across all three fails that. This is one idea across three sections, so each section has to earn "distinct" on its own:

- Each has its own question, its own kind of content and its own index layout ([visual.md](visual.md)).
- Tools is about real, named tools and how to choose and check them. Ethics is about people, cases and decisions. Neither is more Fundamentals.
- The mechanism link is one line in a lesson, not its content. A Tools or Ethics lesson must still work for someone who never follows it.

**Where the idea stops.** Mechanisms explain what AI does and how it fails. They don't decide what's right. Consent, disclosure, whether AI replaces the skill being assessed, and who answers for a chatbot's words are questions of values and law. Ethics uses mechanisms as evidence and the Five Lenses for judgment. Never write that the mechanism tells us what to do.

### Why it isn't a "premise"

[principles.md](../principles.md) warns against clever premises (story worlds, metaphors, AI twists). This isn't one. There's no character, world or frame, and in five seconds the site still looks like a course site: three sections, lessons, progress. The philosophy is a teaching order and a linking rule.

## Three sections, one chain

The sections keep the prompt's names so judges recognize them on sight. Each gets a sub-question as its subtitle on Home, its index page and the menu.

| Section | Sub-question (subtitle) | Role |
| --- | --- | --- |
| **Fundamentals** | *How does it actually work?* | **Mechanism.** Rules vs. learned behavior, learning a boundary from data, tokens, next-word probability. Each is something you can run, break and predict in the browser. |
| **Tools & Techniques** | *How do you use it well?* | **Application.** Real tools, and how to pick, prompt and check them and find where each fails, grounded in how it produces an answer. |
| **Ethics** | *What does it change for people?* | **Consequence and judgment.** Real cases where the mechanisms reached people: a detector that is a biased classifier, a cloned voice, a chatbot that stated a policy that didn't exist. You weigh each with the Five Lenses, then write the rules. |

Read in order, the subtitles state the site's argument: **how it works → how to use it → what it changes.**

## One loop, everywhere

Every interactive runs the same four beats:

1. **Predict.** Say what the system will do and, for a factual prediction, how sure you are on the confidence dial. In Ethics this beat is **make your call**, because there's no right answer to predict.
2. **Run it.** Work with the real thing: type into the tokenizer, break the classifier, spend the probe, stamp the claim, run the stress test.
3. **See the mechanism.** See what happened *and why*: the probability fan, the moved boundary, the source, the ruling, the strongest counter-argument.
4. **Update.** Your calibration moves (or your Ethics Profile does), and the lesson leaves a two-line takeaway: **How it works** and **So**.

In Ethics, changing your call counts as a strength only when you can say what changed it. Agreeing with the tribunal isn't the goal.

### The confidence dial measures understanding

The dial is the one signature control, identical everywhere a factual prediction is asked for. Calibration here means **knowing how well you understand something**. Sure and right shows understanding. Sure and wrong shows a misconception worth fixing. Unsure and right shows understanding you don't trust yet. That's the same skill students need with AI output. Ethics rulings never use the dial.

The dial only means something if "I don't know" is an honest choice. On a check with three or more answers, a blind guess is right less than half the time, so even the lowest setting (50%) overstates it. That's open in [decisions.md](decisions.md), together with how much XP a guess earns.

## The mechanism map

The `Why it happens ←` links form one map, and it's the clearest picture of the whole site:

```
 F1 rules vs. learned ──┬──> T1 how tools get answers ──> E2 fakes
                        │
 F2 learning from data ─┼──> T4 failure modes ───────────> E1 detectors
                        │                                    ^
 F3 tokens + next word ─┴──> T2 prompts, T3 hallucination ─┴─> E3 Air Canada
                                                          all ──> E4 policy
```

- Each Fundamentals index entry lists `Where this shows up →`, so the foundation visibly holds the rest up.
- **Spine walkthroughs** for judges and the interview: **F3 → T3 → E3** (how a model produces a confident falsehood → catch it claim by claim → a tribunal decides who pays), and **F2/F3 → E1** (a detector is a classifier → it flags non-native writers).
- **E3 says what we don't know.** Neither the Air Canada ruling nor the airline says how its chatbot worked, and the lesson says so. F3 explains why a language model would state a policy that doesn't exist. The ruling holds whatever the bot ran on.

### A link has to be true, not just tagged

The build checks that every `because` names a mechanism that a shipped Fundamentals lesson teaches. It can't check that the mechanism actually explains the behavior. That's the steward's job (see the gate, below). Some P0 lessons depend on mechanisms that no P0 Fundamentals lesson teaches:

| Lesson | Depends on | Taught at P0? |
| --- | --- | --- |
| T2, T4 | the context window | no: F4 is P1 (first to promote) |
| T4 (sycophancy) | training on human approval, after next-word training | no |
| T1 ("looked up" tools) | search results the model reads and cites | no |
| E2 | models that *generate* a voice or face (F2's model only sorts) | no |

Until each has a home, the lesson explains it in place in a sentence or two and links to the nearest real mechanism. Never tag a nearby id just to make a link appear. The options are in [decisions.md](decisions.md).

## The site shows its own workings

| What we teach | How the site does it to itself |
| --- | --- |
| Every behavior has a mechanism | `How this works` on every demo we built, and on the scoring |
| Know what came from a machine | Recorded AI output always uses the provenance card (model + date; prompt and edits on expand). The **Highlight AI Examples** switch outlines all of it. Lesson prose is written by students. |
| Check claims against sources | Margin sources on every claim. The References page is generated from the same registry, so they can't drift apart. |
| Don't trust numbers you can't check | No number we didn't measure. Every chart shows its `n`. Tester splits only with ≥ 10 real testers. Estimates as ranges. |
| Facts go stale | `checked on` dates on every tool fact |
| Plausible text can be false | The 404 page |

**About** carries a short "How this site works" section listing the right-hand column in plain words, plus the fact that the site runs no live AI, and why.

### Gamification follows the same ideas

- **XP comes from a log score**, the same family of rule as next-word training: it rewards putting high probability on what turned out to be true. Say "the same family," not "the rule that trained the model." Chat models are also trained on human approval, which is where T4's sycophancy comes from. The formula and its open questions are in [spec.md](spec.md#xp-and-calibration-math).
- **The calibration chart** puts your answers next to a recorded model's answers to the same checks, labeled with model, date and `n`. A real visitor answers only a handful of checks, so the chart says when there's too little data instead of drawing noise.
- **Badges** reward understanding, not volume, and state their criteria in plain words.

## How the philosophy is enforced

1. **In code** (the build fails without it):
   - Every lesson has `predict` and `takeaway: { howItWorks, so }`.
   - Fundamentals lessons declare the `mechanisms` they teach. Tools and Ethics lessons declare `because`, pointing at a mechanism a shipped lesson teaches, which generates the links in both directions.
   - Factual checks use the dial, recorded output renders only through the provenance card, and in-browser demos have `How this works`.
   - XP comes only from the scoring function, and section subtitles come from one source.
2. **In review:** the philosophy test in the [PR template](../../.github/pull_request_template.md). A feature that can't name the mechanism it teaches or traces to doesn't ship.
3. **At the gate:** a lesson flips to `shipped` only after the **philosophy steward** (a people role, assigned in WP1.1) reads it against this page. The code checks the tags. The steward checks that each link is true, the loop is there, and the lesson reads as part of one site. The steward can block, with a written reason.

This page is a hypothesis until students use the site. If the first playtest shows the loop or the dial isn't working, change this page first, then the contracts.

## The name

The working name should come from the idea, plainly (no "AI", Quest, Academy, Lab or Hub; see [principles.md](../principles.md)). The current proposal is in [decisions.md](decisions.md). Judge any candidate by whether a ninth grader would say it out loud without wincing.

## Sources

Every source behind a claim on this page is in the registry (`content/sources/`), which also generates the References page. What each lesson still needs is in [research.md](research.md).
