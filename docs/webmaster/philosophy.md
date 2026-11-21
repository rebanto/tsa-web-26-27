# Webmaster: the foundational philosophy

This page sits above [spec.md](spec.md), [visual.md](visual.md), [mobile.md](mobile.md) and the [work packages](work-packages/README.md). If a feature, page, figure or sentence doesn't serve what's written here, it doesn't ship. [principles.md](../principles.md) still governs taste. This page governs **what the site is about** and **why its parts belong together**.

## The idea

> **Every behavior has a mechanism, and you can see it.**

AI stops being magic once you understand how it works well enough to **predict what it will do**, including when it will be wrong. The site teaches the inner workings first. It then shows that everything else follows from them: how to use the tools well, and what they change for people.

The prompt asks us to "demystify AI by providing a foundational understanding of the technology, showcasing practical tools, and teaching techniques to leverage AI effectively and ethically." This philosophy reads that sentence as a chain, not a list: **understanding comes first, and good use and good judgment are built on it.**

### What that means in practice

- **Fundamentals is the foundation, not the intro.** Its mechanisms (rules vs. learned behavior, learning from data, tokens, next-word probability) are the vocabulary the rest of the site is written in.
- **Every Tools and Ethics lesson traces back to a mechanism.** Hallucinated citations aren't a quirk to memorize. They follow from next-word prediction. AI detectors flagging non-native writers isn't random. It follows from how a classifier scores how predictable text is. A visible `Why it happens ←` link on every one of those lessons points back to the Fundamentals lesson that explains it.
- **You learn a mechanism by predicting it.** Every interactive asks you to predict what the system will do before it does it. A good prediction means you understand it. A confident wrong one shows you where your mental model breaks, which is exactly where the learning is.
- **Nothing on the site is a black box.** The in-browser demos show their own workings (ELIZA's rules, the Markov table, the classifier's update, the tokenizer's merges, the XP formula), behind a consistent `How this works` toggle.

### Why this is the right spine

- It is the prompt's own priority ("foundational understanding" comes first) and the bulk of what we're building. The flagship demos are mechanism demos.
- It makes the three sections **distinct but connected**. Fundamentals explains mechanisms, Tools applies them, and Ethics traces their consequences. Theme Challenges (×3) rewards "additional related elements that enhance" and punishes "unrelated or distracting elements." Every element either explains, applies or traces a mechanism, or it's cut.
- It gives the interview a story: "we taught how it works, then showed everything else follows from it." That turns into "a conversation about the topic," because judges can ask *why* about any page and get a mechanism back.

### Why it isn't a "premise"

[principles.md](../principles.md) warns against clever premises (story worlds, metaphors, AI twists). This isn't one. There's no character, world or frame. In five seconds the site still looks like a course site: three sections, lessons, progress. The philosophy is a *teaching order and a linking rule*, and it decides what goes in.

**Steelman of the alternative** (three independent topic areas): simpler to divide and each can go its own way. It loses because the sections stop explaining each other. A student learns "AI hallucinates" in Tools as a fact to memorize, instead of as something they can now predict because they saw the next-word fan in Fundamentals.

## Three sections, one chain

The sections keep the names the prompt gives them (judges must recognize them on sight). Each gets a sub-question as its subtitle on Home, its index page and the menu.

| Section | Sub-question (subtitle) | Role in the chain |
| --- | --- | --- |
| **Fundamentals** | *How does it actually work?* | **Mechanism.** Rules vs. learned behavior; learning a boundary from data; tokens; next-word probability trained by log loss. Each mechanism is something you can run, break and predict in the browser. |
| **Tools & Techniques** | *How do you use it well?* | **Application.** Because you know how it produces answers, you know how to pick a tool, prompt it, check it, and find where it fails. |
| **Ethics** | *What does it change for people?* | **Consequence.** The same mechanisms, at the scale of real people: a detector that is a biased classifier, a voice clone learned from recordings, a chatbot that generated a plausible but false policy. Then you write the rules. |

Read in order, the subtitles state the site's argument: **how it works → how to use it → what it changes.**

## One loop, everywhere

Every interactive, from the 15-second warm-up to the policy simulator, runs the same four beats:

1. **Predict.** Say what the system will do (or, in Ethics, make your call). For factual predictions, say how sure you are on the confidence dial: `Guess 50%` · `Pretty sure 75%` · `Certain 95%`.
2. **Run it.** Work with the real thing: type into the tokenizer, break the classifier, spend the probe, stamp the claim, run the stress test.
3. **See the mechanism.** See what happened *and why*: the probability fan, the moved boundary, the source, the ruling, and the strongest counter-argument.
4. **Update.** Your calibration point moves (or your Ethics Profile shifts), and the lesson leaves a two-line takeaway: **How it works** and **So**.

### The confidence dial measures understanding

The dial is the one signature control, and it's identical everywhere a factual prediction is asked for: the warm-up, every factual check, Human or AI?, Model Matchmaker, and Spot the Misconception. It sits in the sticky check bar on phones ([mobile.md](mobile.md)).

Calibration here means **knowing how well you understand something**. Being sure and right shows understanding. Being sure and wrong shows a misconception worth fixing. Being unsure and right shows understanding you don't trust yet. That's also the skill students need with AI output, so the dial does double duty without changing the subject. Ethics rulings never use it, because they have no right answer to be sure about.

## Every lesson, mapped

Every P0 lesson must name its mechanism, its predict step, and its takeaway. Tools and Ethics lessons must link back to the mechanism. The takeaways below are **working drafts for planning only**. The section's content owner writes the shipped wording, and a second teammate reviews it.

| Lesson | Mechanism (taught, or `←` traced to) | Predict → run → see | Takeaway draft: How it works / So |
| --- | --- | --- | --- |
| Home warm-up: Rules or Learned? | rules vs. learned (previews F1) | 4 cards, each with the dial → reveal → one-line readout ("You said Certain 3 times and were right 2") | — (previews the loop) |
| **F1** Rules, learned & 3 eras | rules vs. learned; generation by rules (ELIZA), by counts (Markov), by learned probabilities (Transformer) | which era wrote this reply? → chat with each → `How this works` shows ELIZA's rules and the Markov table | Each era generates text a different way, and the newest learns its patterns from data. / Sounding fluent isn't the same as understanding (people trusted ELIZA in 1966). |
| **F2** Train & break a classifier | a model learns a boundary from labeled examples | predict where the fence moves under each Break It option → run → see the update rule | It draws whatever line best fits the examples it was given. / The data decides what it learns, mistakes included. |
| **F3** Tokens, next word & hallucinations | text → tokens; the model scores every possible next token; training rewards probability on what actually came next (log loss) | predict token counts across 4 languages and the likeliest next word → tokenizer + recorded probability fan | It picks a likely next token, one at a time. / Likely isn't the same as true, and some languages cost more tokens. |
| **T1** Tool Guide & Model Matchmaker | `← F1` how a tool gets its answer: generated vs. looked up (cited search) vs. calculated | predict the best tool per scenario + dial → spec sheets → `checked on` facts; sometimes "Use no AI" | Tools differ in *how* they produce an answer. / Pick the one whose method fits the task. |
| **T2** Prompts & studying | `← F3` output is the likely continuation of everything in the context | predict which prompt gets the more useful answer → matched pairs → Coach vs. Shortcut + recall check | What you put in shapes what's likely to come out. / Ask for help that makes you think. |
| **T3** Hallucination Autopsy | `← F3` a fake citation is a plausible pattern, not a lookup | stamp each claim ✓ ✗ ~ + dial → evidence cards → verdicts | Plausible text can describe things that don't exist. / Check every claim that matters against a source you can open. |
| **T4** Model Detective | `← F2, F3` training shapes systematic failures: training cutoff (recency), tokenization (arithmetic), training for approval (sycophancy) | name the hidden flaw + dial → spend 4 probes → reveal; redact before pasting | Failures follow from how it was built and trained. / Find how a tool fails before you rely on it. |
| **E1** False accusations & Human or AI? | `← F2, F3` a detector is a classifier that leans on how predictable the text is; simpler word choices read as more predictable (Liang et al., 2023) | Human or AI? with dial → the study, step by step → what changed your mind | Detectors measure predictability, not authorship. / A detector score isn't proof. |
| **E2** Fakes & consent | `← F1, F2` generative models learn a voice or face from recordings of it | real or fake + lenses → cue markers → the New Hampshire robocall | If it can be learned from examples, it can be imitated. / Realistic isn't real. Ask who consented. |
| **E3** Air Canada | `← F3` the chatbot generated a plausible policy that didn't exist | your call + lenses → case facts → the tribunal's ruling | The bot produced likely text, not company policy. / Whoever deploys it answers for what it says. |
| **E4** Your class's AI policy (capstone) | `← all` each stress test names the mechanism behind it | set the rules → 5 stress tests → what broke, and why | Good rules follow from how the tools work. / Say when you used AI, and for what. |
| 404 | `← F3` | a confident AI answer about the missing page → fact-check strikethroughs | — (the joke is the lesson) |

### The mechanism map

The `Why it happens ←` links form one map, and it's the clearest picture of the whole site:

```
 F1 rules vs. learned ──┬──> T1 how tools get answers ──> E2 fakes
                        │
 F2 learning from data ─┼──> T4 failure modes ───────────> E1 detectors
                        │                                    ^
 F3 tokens + next word ─┴──> T2 prompts, T3 hallucination ─┴─> E3 Air Canada
                                                          all ──> E4 policy
```

- Each Fundamentals index entry lists `Where this shows up →` its downstream lessons, so the foundation visibly holds the rest up.
- **The spine walkthrough** for judges and the interview: **F3 → T3 → E3** (how the model produces a confident falsehood → catch it claim by claim → a tribunal decides who pays). A second one: **F2/F3 → E1** (a detector is a classifier → it flags non-native writers).
- If time allows, **Context Window (F4)** is the first P1 to promote. T2 and T4 lean on it.

### Takeaways tie the site together

- Every lesson ends with the same two-line takeaway card: **How it works** (the mechanism in one sentence) and **So** (what it means for you), each with a source where it rests on one.
- The **Cheat Sheet** opens with all takeaways in order. Read top to bottom, they are the course in eleven pairs of sentences. The glossary terms follow.
- **E4 Class AI Policy** is the capstone. Its stress tests cite the mechanisms behind them. Nothing is locked, so a judge who jumps straight to E4 still gets a complete lesson.

## Nothing is a black box: `How this works`

A shared `How this works` toggle sits on every in-browser demo and on the scoring. It reveals the real mechanism, short and readable, and never a simplified fake:

- **F1:** ELIZA's actual rules (≈ 20 lines) and the Markov transition counts for the current text.
- **F2:** the classifier's update rule and current weights, in plain math.
- **F3:** the tokenizer's merge steps for the typed word, and where the recorded probabilities came from (model + date).
- **Progress:** the XP formula and the calibration math.

This is the theory made touchable. It's also the strongest "well researched" signal a judge can find without being told.

## Gamification that follows the mechanism

Completion tracking is required, and it stays plain and visible. The rest of the gamification is built on the same ideas the site teaches.

### XP is scored the way language models are trained

Factual predictions award XP by the **log score**, a proper scoring rule: the best strategy is always to report how sure you actually are.

`XP = 100 × (1 + log₂₀ p)`, where `p` is the confidence you gave to what turned out to be true.

| You said | Right | Wrong |
| --- | --- | --- |
| Guess 50% | 77 | 77 |
| Pretty sure 75% | 90 | 54 |
| Certain 95% | 98 | 0 |

- Next-word training minimizes log loss (cross-entropy): it rewards putting high probability on what actually came next. **The rule that scores you is the rule that trained the model.** F3 teaches it with a source, and Progress links back to F3. That one link turns the gamification into a Fundamentals lesson.
- Bluffing "Certain" never pays off on average. XP never goes negative. No shake, no buzzer.
- Ethics rulings, case steps and stress tests award flat completion XP and are never scored.
- The scoring function (WP2.1) implements the formula exactly. The `20` makes "Certain and wrong" land on exactly 0.

### Calibration: you vs. a model

The Confidence Calibration chart on Progress plots your accuracy at each confidence level and **overlays a recorded model's** answers to the same factual checks.

- The recording pipeline asks a named model each factual check, with the same three options, **once**, and labels the results with the model and the date.
- Whatever its calibration turns out to be, we show it, with `n` and the date. No cherry-picking.
- The learner and the machine are measured the same way, which is the mechanism idea applied to the student.

### Ethics Profile, badges

- **Ethics Profile:** which Five Lenses you weigh most, and how often new evidence changed your call. Changing your mind for a good reason reads as a strength.
- **Badges** reward understanding, not volume. For example, "Model Breaker" requires correctly predicting the outcome of every Break It option, not visiting the page. Each badge states its criteria in plain words.

## The site shows its own workings

A site that teaches how things work has to show how it works. The judge should be able to find this without being told:

| What we teach | How the site does it to itself |
| --- | --- |
| Every behavior has a mechanism | `How this works` on every demo and on the scoring |
| Know what came from a machine | Every recorded AI output uses the provenance card (model + date, prompt and edits on expand). The **Highlight AI Examples** switch outlines them all. Lesson prose is written by students. |
| Check claims against sources | Margin sources on every claim. The References page is generated from the same registry, so they can't drift apart. |
| Don't trust numbers you can't check | No number we didn't measure. Tester splits only with ≥ 10 real testers. Estimates as ranges. |
| Facts go stale | `checked on` dates on every tool fact |
| Plausible text can be false | The 404 page |

**About** carries a short "How this site works" section listing the right-hand column in plain words, plus the fact that the site runs no live AI and why.

## How the philosophy is enforced

It's enforced in three places so it doesn't depend on anyone remembering it.

### 1. In code (the shared contracts; the build fails without it)

- Every lesson file requires `takeaway: { howItWorks, so }` (human-written, optional source ids).
- Fundamentals lessons declare the `mechanisms` they teach (ids such as `rules-vs-learned`, `learning-from-data`, `tokens`, `next-token-probability`).
- Every Tools and Ethics lesson requires `because`: at least one mechanism id taught by a **shipped** Fundamentals lesson. That generates the `Why it happens ←` link, and the reverse `Where this shows up →` list on the Fundamentals side.
- Every factual check must be wrapped in the confidence dial. Every recorded output must render through the provenance card. Every in-browser demo must provide a `How this works` panel.
- XP comes only from the scoring function. No component awards XP directly.
- Section subtitles come from one source, so they match everywhere.

### 2. In review (every PR)

The [PR template](../../.github/pull_request_template.md) asks the **philosophy test** of any PR that adds or changes a lesson, figure, check or page:

1. **What mechanism** does this teach, or trace back to (`because`)?
2. **What does the learner predict** before they run it, and is the dial there if it's factual?
3. **How does the learner see the mechanism** (the reveal, `How this works`, the source)?
4. **What updates** (calibration, Ethics Profile, takeaway)?
5. **Does the site show its own workings here** (provenance, sources, measured numbers only)?
6. **Was it built at 360px first**, and does it work one-handed on a phone? ([mobile.md](mobile.md))

A "no" or "n/a" needs a reason in the PR. A feature that can't answer 1 doesn't ship. That's "every feature names its points," applied to meaning.

### 3. At the gate (flipping a lesson to `shipped`)

A named teammate is the **philosophy steward** (a people role, assigned in WP1.1). A lesson flips to `status: shipped` only after the steward reads it against this page. The check covers the loop, a mechanism link, the takeaway, the dial where it belongs, and whether the lesson reads as part of one site rather than a separate one. The steward can block, and has to say why in writing.

## What this changed in the plan

No new lessons. It connects the ones we have.

- **Home:** section subtitles are the three sub-questions; the warm-up gets the dial and a one-line readout.
- **Lessons:** each has a predict step, a mechanism link (`because`), and a two-line takeaway.
- **Fundamentals index:** each figure lists `Where this shows up →`.
- **`How this works`** toggle on every in-browser demo and on the XP and calibration math.
- **Cheat Sheet:** takeaways first, then terms.
- **E4 Class AI Policy:** the capstone, with stress tests that name their mechanisms.
- **XP:** the log score, tied to how models are trained (F3).
- **Calibration chart:** recorded model overlay (dry run in WP4.4, final run in WP8.1).
- **About:** "How this site works."
- **Spine walkthroughs:** F3 → T3 → E3, and F2/F3 → E1.
- **Enforcement:** schema fields, PR template, steward gate.
- **Mobile first:** [mobile.md](mobile.md).

## The name

The working name should come from the idea, plainly (no "AI", Quest, Academy, Lab, Hub; see [principles.md](../principles.md)). Starting points for the Week-1 decision, not a decision: *Show Your Work*, *Inner Workings*, *Open Box*. Judge each by whether a ninth grader would say it out loud without wincing.

## Sources to cite where these claims appear on the site

- Weizenbaum, J. (1976). *Computer Power and Human Reason* (the ELIZA effect). Verify the passage before quoting.
- Liang, W., et al. (2023). "GPT detectors are biased against non-native English writers." *Patterns* (detectors and perplexity).
- Petrov, A., et al. (2023). "Language Model Tokenizers Introduce Unfairness Between Languages." (Token Tax.)
- A standard reference for next-token training with cross-entropy loss (for example Jurafsky & Martin, *Speech and Language Processing*, the chapter on language models).
- Gneiting, T., & Raftery, A. (2007). "Strictly Proper Scoring Rules, Prediction, and Estimation." *JASA* (the XP rule).
- Sharma, M., et al. (2023). "Towards Understanding Sycophancy in Language Models." (T4's sycophancy flaw.)
