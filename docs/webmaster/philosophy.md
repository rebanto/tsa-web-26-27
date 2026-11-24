# Webmaster: the foundational philosophy

This page has two halves. **The idea** says what the site teaches and why its parts belong together. **The craft** says how it has to be made: the specific details that make a site feel made by people who cared, not generated. Both govern [spec.md](spec.md), [visual.md](visual.md), [mobile.md](mobile.md) and the [work packages](work-packages/README.md). [principles.md](../principles.md) still sets taste for both events.

The lesson-by-lesson map, the XP math and what each `How this works` panel shows are in [spec.md](spec.md#every-lesson-mapped).

## The idea

> **Every behavior has a mechanism, and you can see it.**

AI stops being magic once you understand how it works well enough to **predict what it will do**, including when it will be wrong. The site teaches the inner workings first, then uses them to explain how to use the tools well and what they change for people.

The prompt asks us to "demystify AI by providing a foundational understanding of the technology, showcasing practical tools, and teaching techniques to leverage AI effectively and ethically." We read that as a chain, not a list: **understanding comes first, and good use and good judgment build on it.**

- **Fundamentals is the foundation.** Its mechanisms (rules vs. learned behavior, learning from data, tokens, next-word probability) are the vocabulary the rest of the site uses.
- **Tools and Ethics lessons trace back to a mechanism** with a `Why it happens ←` link. Hallucinated citations follow from next-word prediction. Detectors flagging non-native writers follows from a classifier that scores how predictable text is.
- **Everything we built shows its workings.** Our own demos (ELIZA's rules, the Markov table, the classifier, the tokenizer, the XP math) have a `How this works` toggle. The real language models are recordings, labeled with model and date, and never passed off as something we explain line by line.

### Where the idea stops

- **It must not flatten the sections.** The rules require three *distinct* sections, and one idea across all three risks failing that. So the sections differ in what the learner *does* ([below](#each-feature-gets-the-interaction-its-job-needs)) and in how their pages are built ([visual.md](visual.md)). The mechanism link is one line in a lesson, never its content.
- **It doesn't decide what's right.** Consent, disclosure, whether AI replaces the skill being assessed, and who answers for a chatbot's words are questions of values and law. Ethics uses mechanisms as evidence and the Five Lenses for judgment.
- **A link has to be true, not just tagged.** Some P0 lessons depend on ideas no P0 lesson teaches: the context window (T2, T4), training on human approval (T4's sycophancy), search the model cites (T1), and models that *generate* a voice or face (E2). Until each has a home, the lesson explains it in place. Never tag a nearby mechanism id just to make a link appear ([decisions.md](decisions.md)).
- **E3 says what we don't know.** Neither the Air Canada ruling nor the airline says how its chatbot worked. F3 explains why a language model would state a policy that doesn't exist, and the ruling holds whatever the bot ran on.

## Three sections, one chain

| Section | Sub-question (subtitle) | Role | What the learner mostly does |
| --- | --- | --- | --- |
| **Fundamentals** | *How does it actually work?* | **Mechanism** | explores and experiments with working models |
| **Tools & Techniques** | *How do you use it well?* | **Application** | compares, chooses and checks real tools and real output |
| **Ethics** | *What does it change for people?* | **Consequence and judgment** | weighs real cases, then writes rules |

Read in order, the subtitles state the site's argument: **how it works → how to use it → what it changes.**

### The mechanism map

Generated from the lesson files by `npm run mechanism-map` (2026-11-23, all 12 lessons shipped). Each mechanism, the lesson that teaches it, and the lessons whose `Why it happens ←` link points back to it:

```
rules-vs-learned (F1)        ──>  T1
learning-from-data (F2)      ──>  E1, E2, E4
tokens (F3)                  ──>  (none)
next-token-probability (F3)  ──>  E1, E3, E4, T2, T3, T4
context-window (F4)          ──>  T2
```

Rerun the command after changing any lesson's `mechanisms` or `because`, and paste its output here. It fails if a mechanism isn't taught or a Tools/Ethics lesson traces back to nothing, and it warns when a mechanism has no downstream lesson. **Open (WP6.4):** `tokens` has no downstream lesson yet; see the WP6 handoff log.

**Spine walkthroughs** for judges and the interview: **F3 → T3 → E3** (how a model produces a confident falsehood → catch it claim by claim → a tribunal decides who pays), and **F2/F3 → E1** (a detector is a classifier → it flags non-native writers).

## Each feature gets the interaction its job needs

An earlier draft made every interactive run the same four beats (predict, run, see, update). That's a template, and templates are what make a site feel generated: the same shape whether or not it fits. **The shape follows the job.** Ask the learner to predict first only where being surprised is the lesson. Everywhere else, a prediction is a toll.

| Job | Features | Shape | Where a prediction belongs |
| --- | --- | --- | --- |
| **Explore** | F3 tokenizer, F1 era chats | opens already working (a sentence typed, a chat started); you change it and the result updates as you type | at most one guess where the result surprises, e.g. "which language costs the most tokens?" before Token Tax |
| **Experiment** | F2 Break It, F3 next-word fan | pick a change, commit to what you expect, run it, see why | **always first.** This is where a confident wrong guess teaches the most |
| **Investigate** | T3 Hallucination Autopsy, T4 Model Detective, E2 fakes | the evidence sits beside the claim; you stamp, probe or mark; the verdict comes last | the stamp *is* the call. No separate prediction step |
| **Compare and choose** | T1 Tool Guide + Matchmaker, T2 prompt pairs | filter and compare side by side; then a few real scenarios | only the Matchmaker scenarios ask. A spec sheet never quizzes you |
| **Judge** | E1 Human or AI?, E3 Air Canada | make your call, then the case unfolds in order: facts, ruling, strongest counter-argument | your call, which is never graded right or wrong |
| **Build** | E4 Class AI Policy | set the rules, run the stress tests, take something away (the disclosure line, the printed policy) | none. The stress tests do the checking |

Shared across all of them: the mechanism link, the takeaway card (**How it works** / **So**), the provenance card, the check bar and the dial component when a check uses it. **Same parts, different shapes.** That is also what makes the sections distinct without changing fonts or colors.

### The confidence dial goes where confidence is the lesson

Use the dial where being confidently wrong is the point:
- the Home warm-up
- Human or AI?
- the Hallucination Autopsy stamps
- Matchmaker
- Spot the Misconception

On a recall check at the end of a lesson it's one more tap with nothing to teach. The contracts now require `predict` only for experiments and the dial only on checks marked `confidence: true`. Confidence affects calibration, never XP. See [learning-rules.md](learning-rules.md) for reports, rewards and compatibility.

## The craft: details that make it feel made

Judges will have seen plenty of AI-generated sites, and **an AI-literacy site that looks generated argues against itself.** Generated UI is the average of everything a model was trained on. It copies what other interfaces look like, but not why each part is there. As Kole Jain puts it, "if you don't have an opinion, AI will give you one." Each rule below is applied to a named place on our site. The sources are listed at the end.

### 1. Every element needs a reason, not a precedent

Before adding something because other course sites have it, ask: why would someone open this? What do they want next? What are we leaving out?

- **No streaks, daily goals, level-up pop-ups, leaderboards or "Welcome! Here's how it works" slides in the first-release baseline.** Each one is a habit borrowed from other learning sites, with no reason to exist for a judge who visits once.
- **The running head (`Ethics · Case 2 of 4`) earns its place:** the judge is alone and needs to know where they are. The progress meter earns its place because completion tracking is required. Both stay small.
- **Leaving things out is the work.** One lesson, one figure. A second idea becomes a second lesson or gets cut.

### 2. The site carries the complexity, not the learner

Complexity can't be removed, only moved (Tesler's law). Either the system carries it or the learner does.

- **No onboarding modal.** The Home warm-up *is* the onboarding: four taps that teach rules vs. learned by doing it, and that count toward real progress. Good onboarding builds the thing instead of explaining it.
- **Every figure opens in a worked state.** The tokenizer already has a sentence in it, the classifier is already trained and the fan is already drawn. The learner changes something rather than facing a blank box.
- **Progress saves itself on every answer.** There's no Save button. Moving to another device takes one copy (with a `Copied` confirmation) and one paste. Before an import replaces anything, it says what it will replace.

### 3. Answers come to you

Wikipedia barely needs a menu: almost every noun is a link, and hovering shows a preview without leaving the page. Lessons should work the same way.

- **Glossary terms link from the lesson text with a preview.** It's a popover on desktop and a bottom sheet on a phone, showing the one-line definition and where the term is taught. Opening the Cheat Sheet is never required.
- **`Why it happens ←` previews before it navigates.** The preview shows the mechanism's **How it works** line, which is usually all you need. A preview carries only what you'd want from where you are, not the whole lesson.
- **Margin sources show author, year and the exact claim they support.** The References page is for browsing, not for checking one claim.
- **Lessons link to each other wherever one mentions another's idea**, not only through the section index.

### 4. Show instead of tell

When something isn't clear, the instinct is to explain it harder: another label, another tooltip, another sentence. That makes the screen harder to read in order to make it easier to understand. Use things that register at a glance.

- **The figure carries the explanation.** The ~250 words set it up. If a paragraph describes what the figure already shows, cut the paragraph.
- **Visuals over sentences:**
  - Token tiles *are* the tokenization.
  - Token Tax is four bars, not four numbers in a sentence.
  - Claims get stamped ✓ ✗ ~ in place.
  - The Air Canada case is a timeline.
- **Tool facts are chips with icons** (cost, whether it trains on your chats, account needed), not paragraphs.

### 5. Emphasis is the difference from neighbors

Nothing is emphasized on its own. It stands out because what's around it is quieter. Defaults are gray.

- **The one accent color is spent on what the learner is touching now:**
  - the selected token tile
  - the chosen word in the fan
  - the points that flipped after Break It
  - the current step
- **In the tool matrix, ordinary values stay quiet.** Only facts that should change your choice ("uses your chats for training") get a status color, always with its shape.
- **Nothing is green or red until you've answered.**
- If everything on a screen is bold, nothing is.

### 6. Edges and alignment, not boxes

Interfaces look "weirdly perfect" when every element sits on an edge. Boxes inside boxes, borders on borders and three stacked corner radii are what generated layouts look like.

- **The lesson page has one text column.** Margin notes, the figure and the check bar line up to its edges. A figure sits in the column, not in a card inside a card.
- **No card inside a card.** Where nesting can't be avoided, the inner radius is the outer radius minus the padding.
- **Alignment:** numbers right-aligned with tabular figures (tool prices, token counts, XP), text left-aligned, and centering only for the few things nobody reads closely.
- **Long content is grouped, not padded.** For example, Model Detective's probes are grouped by kind instead of spaced out in one long list.

### 7. The data decides the form

- **The shape comes from the data:**
  - The Air Canada case happened in order, so it's a timeline.
  - Tools get compared, so the guide is a table (cards on phones).
  - The fan is a probability distribution, so it's ranked bars.
- **Every chart has labeled axes, gridlines, units and its `n`.** Lines are straight between points, never smoothed (a smoothed curve invents values in between), and bars start at zero.
- **The calibration chart says when there's too little data** instead of drawing noise.

### 8. Every action gets a response, and every state is designed

Generated UI only shows the happy path. A finished product is mostly the parts you only see sometimes.

- **Every control has default, hover, pressed, focus and disabled states.**
  - Buttons act on release, so sliding off cancels.
  - Toggles, tabs and the dial act on press.
- **Every screen has its empty and failure states written:**
  - Progress before any answers: what will fill it, plus the Sample Profile.
  - Storage blocked: "progress can't be saved in this browser," and the session still works.
  - Too few answers for calibration.
  - A figure whose script failed to load still shows its worked state.
- **Answers reveal instantly.** Everything is local, so nothing gets a spinner.
- **Undo beats "Are you sure?"** Resetting progress or importing a code happens immediately with an `Undo` toast, and the previous progress is kept until the next reset. Nothing on the site is irreversible enough to need a confirmation modal.
- **Icon-only controls get a label or a tooltip,** and tooltips open on tap on phones.

### 9. Motion explains or confirms, nothing else

[principles.md](../principles.md) sets the rule. Here it is applied:

- **The classifier's fence glides from its old position to its new one.** The motion *is* the update rule.
- **Token tiles split along their merges.** The fan's bars grow from zero, which shows they're probabilities.
- **Stamps and `Copied` confirmations are short and eased,** never linear. Nothing loops for attention, scroll is never hijacked, and reduced motion gets the end state.

### 10. One system, decided once

A design system isn't a pile of components. It's a decision you stick to.

- **Lessons supply data, not new widgets.** The same check bar, dial, provenance card, takeaway card and mechanism link appear in every lesson.
- **Fixed basics:** one spacing scale, one radius scale, one icon set at one stroke weight, and icons sized to the text's line height.
- **Surprise gets budgeted.** Each section's flagship gets one, and the 404 gets to be fun. Everything else stays plain.

### 11. Copy says what happens and how it helps

- **Buttons name the action** ("Stamp claim," "Run with broken labels"), never "Submit" or "Continue" when something more specific fits.
- **The takeaway's So line says what changes for you,** not what the lesson covered.
- The copy rules in [principles.md](../principles.md) apply everywhere.

## The site shows its own workings

| What we teach | How the site does it to itself |
| --- | --- |
| Every behavior has a mechanism | `How this works` on every demo we built, and on the scoring |
| Know what came from a machine | Recorded AI output always uses the provenance card (model + date; prompt and edits on expand). The **Highlight AI Examples** switch outlines all of it. Lesson prose is written by students. |
| Check claims against sources | Margin sources on every claim. The References page is generated from the same registry. |
| Don't trust numbers you can't check | No number we didn't measure. Every chart shows its `n`. Tester splits only with ≥ 10 real testers. |
| Facts go stale | `checked on` dates on every tool fact |
| Plausible text can be false | The 404 page |

**About** says this in plain words, plus the fact that the site runs no live AI, and why.

**Gamification** follows the same ideas:
- **XP** rewards first-answer correctness and Ethics completion. Confidence uses a separate log score and accuracy buckets; it never changes XP ([learning-rules.md](learning-rules.md)).
- **Calibration** puts your answers next to a recorded model's.
- **Badges** reward understanding, not volume, and state their criteria.

## How the philosophy is enforced

1. **In code** (the build fails without it):
   - Every lesson has a takeaway.
   - Tools and Ethics lessons declare `because`, pointing at a mechanism a shipped lesson teaches.
   - Recorded output renders only through the provenance card, and in-browser demos have `How this works`.
   - XP comes only from the scoring function.
   - Every figure declares its interaction shape. Experiments require `predict`; confidence checks opt in to the dial. Ordinary checks may omit it ([learning-rules.md](learning-rules.md)).
2. **In review:** the philosophy test in the [PR template](../../.github/pull_request_template.md) asks:
   - what mechanism the change serves
   - what the learner does, and why that shape fits the job
   - which states were designed
   - what was left out
3. **At the gate:** a lesson flips to `shipped` only after **a teammate who didn't write it** reads it against this page. The code checks tags. The reviewer checks that the link is true, that the shape fits the job, and the craft list above. Any reviewer can block, with a written reason.

This page is a hypothesis until students use the site. If the first playtest shows something here isn't working, change this page first, then the contracts.

## The name

The working name should come from the idea, plainly (no "AI", Quest, Academy, Lab or Hub; see [principles.md](../principles.md)). The current proposal is in [decisions.md](decisions.md). Judge any candidate by whether a ninth grader would say it out loud without wincing.

## Sources

Site sources are in the registry (`content/sources/`), which generates the References page. The craft rules draw on these videos by Kole Jain:

- [Why everyone can tell you're a vibe coder](https://www.youtube.com/watch?v=NHOCPS1G1xw): reasons over precedents, Tesler's law, onboarding that builds instead of explaining, Wikipedia-style links and previews
- [Why the best software must LIE to you](https://www.youtube.com/watch?v=S8DcTJm8pYM): undo instead of confirmation modals, buttons that act on release
- [The secret behind weirdly perfect UI designs](https://www.youtube.com/watch?v=neE6wOuBIP8): edges, grouping, showing instead of telling, emphasis by contrast with neighbors
- [The 3 dashboard UI flaws that give away you've NEVER built one](https://www.youtube.com/watch?v=Ksx9C2-3yMo): the data driving the form, progressive disclosure, the UI you can't see
- [Stop Making Pretty UIs. Think Like a Product Designer](https://www.youtube.com/watch?v=ADaQuZS04Rc): designed states, flows, a design system as a decision
- [7 UI/UX mistakes that SCREAM you're a beginner](https://www.youtube.com/watch?v=AH_ugxmLeUM): consistent components, honest charts
- [The Formula Behind Truly Captivating UI Sections](https://www.youtube.com/watch?v=tNMAFjzapOk): motion that supports clarity
