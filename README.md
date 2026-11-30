<div align="center">

<a href="https://show-your-work-tsa.vercel.app"><img src="docs/readme/hero.svg" alt="Show Your Work: make AI show its work. Fundamentals, Tools & Techniques, Ethics." width="100%"></a>

**An interactive AI-literacy course for high school students, built for the TSA High School Webmaster event, 2026–27.**

[**Open the site →**](https://show-your-work-tsa.vercel.app) &nbsp;·&nbsp; [The challenge prompt](WEBMASTER_PROMPT.md) &nbsp;·&nbsp; [Philosophy](docs/webmaster/philosophy.md) &nbsp;·&nbsp; [Decisions](docs/webmaster/decisions.md) &nbsp;·&nbsp; [Contributing](CONTRIBUTING.md)

![Astro 7](https://img.shields.io/badge/Astro-7.4-ff5d01?style=flat-square&logo=astro&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Zod contracts](https://img.shields.io/badge/content-Zod%20contracts-3e67b1?style=flat-square&logo=zod&logoColor=white)
![Vercel](https://img.shields.io/badge/hosted%20on-Vercel-000?style=flat-square&logo=vercel)
![No live AI](https://img.shields.io/badge/live%20AI%20calls-0-4ade80?style=flat-square)

</div>

<br>

<img src="docs/readme/numbers.svg" alt="56 lessons, 42 mechanisms, 261 sources, 107 puzzles, 6 labs, 7 Arena games, 0 live AI calls" width="100%">

<sub>Counts come from the live build: the Second brain map's legend (lessons, mechanisms, glossary terms, sources), the Puzzles list, the Labs and Arena indexes. Lesson files: 41 Fundamentals, 8 Tools & Techniques, 7 Ethics.</sub>

---

## Contents

- [The idea in one line](#the-idea-in-one-line)
- [A course that learns you](#a-course-that-learns-you)
- [A tour of the site](#a-tour-of-the-site)
- [The philosophy](#the-philosophy)
- [How we built it](#how-we-built-it)
- [Architecture](#architecture)
- [Run it](#run-it)
- [Where things live](#where-things-live)
- [The team](#the-team)

---

## The idea in one line

> **Every behavior has a mechanism, and you can see it.**

AI stops being magic once you understand it well enough to **predict what it will do**, including when it will be wrong. The challenge asks us to "demystify AI by providing a foundational understanding of the technology, showcasing practical tools, and teaching techniques to leverage AI effectively and ethically." We read that as a **chain, not a list**: understanding comes first, and good use and good judgment build on it.

<table>
<tr>
<th width="33%"><img src="https://img.shields.io/badge/-Fundamentals-22bdf0?style=flat-square" alt=""><br>How does it actually work?</th>
<th width="33%"><img src="https://img.shields.io/badge/-Tools%20%26%20Techniques-ffb020?style=flat-square" alt=""><br>How do you use it well?</th>
<th width="33%"><img src="https://img.shields.io/badge/-Ethics-ff5aa5?style=flat-square" alt=""><br>What does it change for people?</th>
</tr>
<tr>
<td valign="top"><b>Mechanism.</b> You explore and experiment with working models: rules vs. learned behavior, training data, tokens, next-word probability.</td>
<td valign="top"><b>Application.</b> You compare, choose and check real tools and their real output.</td>
<td valign="top"><b>Consequence and judgment.</b> You weigh real cases, then write rules.</td>
</tr>
</table>

Read in order, the three subtitles are the site's argument: **how it works → how to use it → what it changes.** Tools and Ethics lessons point back to the mechanism that explains them with a `Why it happens ←` link, so one idea can be followed through all three parts:

<img src="docs/readme/spine.svg" alt="F3 shows why a model can state a confident falsehood; T3 teaches checking a reply claim by claim; E3 is the Air Canada chatbot ruling." width="100%">

```mermaid
flowchart LR
    classDef f fill:#0b2a36,stroke:#22bdf0,color:#e6f7fd
    classDef t fill:#33270b,stroke:#ffb020,color:#fff4de
    classDef e fill:#361526,stroke:#ff5aa5,color:#ffe6f1

    F2["F2 · Train & break a classifier"]:::f
    F3["F3 · Tokens, next word & hallucinations"]:::f
    T3["T3 · Hallucination autopsy"]:::t
    E1["E1 · False accusations<br/>(AI detectors)"]:::e
    E3["E3 · Who pays for Air Canada's chatbot?"]:::e

    F3 -- "likely ≠ checked" --> T3
    T3 -- "a tribunal decides who pays" --> E3
    F2 -- "a detector is a classifier" --> E1
    F3 -- "it scores predictable text" --> E1
```

<sub>The full map is generated from lesson frontmatter: `npm run mechanism-map`. CI fails if a Tools or Ethics lesson points at a mechanism that no shipped Fundamentals lesson teaches.</sub>

---

## A course that learns you

Most course sites give everyone the same list. Ours builds a path for each student and keeps rebuilding it, and it shows its work while it does.

1. **It gets to know you.** `/start/` asks seven quick questions (grade, pathway, what you want to learn, how you use AI, math comfort, how much they want to know, pace) and runs a five-question placement check that picks each item from your answers so far. The engine turns that into **your** path: lessons from your pathway and the Ethics case closest to it move up, prerequisites come just in time, math-heavy extras stay optional unless they fit, and anything you've already shown is marked skipped.
2. **It changes as you learn.** Every answer updates a [Bayesian Knowledge Tracing](https://doi.org/10.1007/BF01099821) estimate for each mechanism. Then the planner runs again. A tagged wrong answer (*"Thinks the model remembers the whole chat"*) adds a repair stop before you move on. A weak idea gets a practice puzzle. A mastered idea you haven't seen in two days gets a review. Mastered lessons are skipped.
3. **You can see it think.** **My path** is first in the navigation: it shows this session's stops (sized by your pace), the road ahead with a reason on every stop, what the engine thinks you know and every change it made. Labs and Arena games that build on what you just learned join the path, and when an answer changes your path a notice says so right then. `/engine/` has the math, a replay of a student's week and two students' paths side by side.

```mermaid
flowchart LR
    classDef e fill:#12131b,stroke:#9599ff,color:#f1f1f6
    I["Intake + placement"]:::e --> K["Estimates per mechanism<br/>(BKT, in the browser)"]:::e
    A["Every answer"]:::e --> K
    K --> P["Planner: order, skips,<br/>repairs, practice, reviews"]:::e
    P --> R["Your path, each stop with its reason"]:::e
    P --> F["Change feed + notice"]:::e
```

It is a small, deterministic algorithm in `src/core/engine/`: no live AI, nothing leaves the browser, and it never touches XP. **Try both phases** with the green TSA demo chip in the corner of every page, or from a link: [as a new student](https://show-your-work-tsa.vercel.app/?demo=new) or [as a returning student](https://show-your-work-tsa.vercel.app/?demo=returning).

---

## A tour of the site

Every screenshot below is the live production site in a fresh, signed-out Chrome. A first visit opens as **Demo Student**, a seeded account whose history is a fixed list of answers replayed against the real lesson checks (right *and* wrong on purpose, see [`src/core/demo-progress.ts`](src/core/demo-progress.ts)). That is why the header already shows XP.

### Home: the site's first move is a working model

<img src="docs/readme/home.jpg" alt="Home page: 'Make AI show its work' with a live next-word model built from Alice's Adventures in Wonderland" width="100%">

The hero isn't an illustration. It is a tiny language model that counts word pairs in 317 words of *Alice's Adventures in Wonderland* and shows the arithmetic, `P(very | feel) = 1/1 = 1.00`, next to its pick. **No onboarding modal**: the warm-up teaches by being used.

<table>
<tr>
<td width="50%"><img src="docs/readme/lesson-steps.jpg" alt="How each lesson works: Learn, Try, Check, Remember"></td>
<td width="50%"><img src="docs/readme/profile.jpg" alt="Profile of the seeded Demo Student: 1,108 XP, Level 3, 6 of 56 lessons"></td>
</tr>
<tr>
<td><b>Every lesson has the same four parts</b>: learn it, try it, check it, keep one takeaway. The drawings are real lesson material, and the takeaway is lesson 1's own.</td>
<td><b>Progress is required by the event, so it's plain.</b> XP comes only from a right <i>first</i> answer. There are no streaks, daily goals or level-up pop-ups.</td>
</tr>
</table>

### Lessons: the shape follows the job

<table>
<tr>
<td width="50%"><img src="docs/readme/f2-break-it.jpg" alt="F2 Break It: mislabel the training data, run it 20 times, watch the fence move"></td>
<td width="50%"><img src="docs/readme/t3-evidence.jpg" alt="T3: a reference list, a link that opens, and the passage that backs the claim"></td>
</tr>
<tr>
<td><b>F2 · Experiment.</b> Mislabel the clickbait training data, <i>predict first</i>, then run it 20 times. Here it dropped in 20 of 20 runs: 33 of 56 new headlines right before, a median of 29 after. The prediction comes first because a confident wrong guess teaches the most.</td>
<td><b>T3 · Investigate.</b> What counts as evidence for "Neptune was discovered in 1846"? Not the reference list, not a link that opens. Only the passage from the people who measured it.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/readme/e3-air-canada.jpg" alt="E3: enter exhibits into the record, the chatbot's reply vs. the policy page it linked to"></td>
</tr>
<tr>
<td colspan="2"><b>E3 · Judge.</b> The Air Canada chatbot case, entered exhibit by exhibit from the tribunal's decision (2024 BCCRT 149). The chatbot's reply sits next to the policy page it linked to. You make your call before the ruling unfolds, and your call is never graded right or wrong.</td>
</tr>
</table>

### Labs: real data, worked state, nothing blank

<table>
<tr>
<td width="50%"><img src="docs/readme/lab-transformer.jpg" alt="Transformer Explorer: GPT-2 Small attention weights for 'The keys to the cabinet'"></td>
<td width="50%"><img src="docs/readme/lab-gradient.jpg" alt="Gradient landscape: 160 steps of descent down a loss surface"></td>
</tr>
<tr>
<td><b>Transformer Explorer.</b> GPT-2 Small's real attention for "The keys to the cabinet", recorded on 2026-11-27 and labeled with the model and date.</td>
<td><b>Gradient landscape.</b> Pick a learning rate and run descent. This run reached a loss of 0.029 in 160 steps. The math runs in your browser.</td>
</tr>
<tr>
<td><img src="docs/readme/lab-protein.jpg" alt="AI + Life sciences: AlphaFold prediction of p53 colored by confidence"></td>
<td><img src="docs/readme/lab-second-brain.jpg" alt="Second brain: the knowledge map with Attention selected"></td>
</tr>
<tr>
<td><b>AI + Life sciences.</b> A real AlphaFold prediction of p53 with all 393 building blocks, colored by the model's own confidence. You can see where it's sure and where it isn't.</td>
<td><b>Second brain.</b> 396 nodes and 416 links: every lesson, mechanism, glossary term and source. Search "attention" to see exactly which lessons use it.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/readme/lab-models.jpg" alt="Model Explorer: Intelligence Index vs. input price for 16 models"></td>
</tr>
<tr>
<td colspan="2"><b>Model Explorer.</b> 16 current models, plotted from an Artificial Analysis snapshot. The snapshot date and source sit under every number. The dashed frontier shows the best score you can get at each price.</td>
</tr>
</table>

### Arena: games that replay real recordings

<img src="docs/readme/arena.jpg" alt="Arena index: Judge vs. Judge, Moral Machine, and five more games drawn as line art" width="100%">

<table>
<tr>
<td width="50%"><img src="docs/readme/arena-duel.jpg" alt="Judge vs. Judge: 'My favorite school subject is ___', Math 88%, math 11%"></td>
<td width="50%"><img src="docs/readme/arena-teach-bob.jpg" alt="Teach Bob: Bob learned that 'pizza' means Positive and scored 2 of 6"></td>
</tr>
<tr>
<td><b>Judge vs. Judge.</b> Guess what a real model rated most likely. Here "Math" got 88% and lowercase "math" 11%, which shows that to the model they are two different tokens. Recorded from Qwen2.5-1.5B-Instruct.</td>
<td><b>Teach Bob.</b> We labeled all eight reviews correctly and Bob still scored 2 of 6, because every Positive review mentioned pizza and every Negative one salad. Bob learned a <i>shortcut</i>. The fix is to label counterexamples.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/readme/arena-moral-machine.jpg" alt="Moral Machine results compared with the 2018 study"></td>
</tr>
<tr>
<td colspan="2"><b>Moral Machine.</b> Ten made-up trade-offs: self-driving cars, post filters, hiring screens, a clinic inbox. There is no score. At the end your choices sit next to what Awad and colleagues found in 39.61 million decisions.</td>
</tr>
</table>

### Built phone-first

<table>
<tr>
<td width="33%"><img src="docs/readme/phone-home.jpg" alt="Home on a phone"></td>
<td width="33%"><img src="docs/readme/phone-duel.jpg" alt="Judge vs. Judge on a phone"></td>
<td width="33%"><img src="docs/readme/phone-gradient.jpg" alt="Gradient landscape on a phone"></td>
</tr>
</table>

<sub>Base styles are the 360 px phone layout. Every page is checked in Chrome at 360×800 and 1366×768 (a school Chromebook).</sub>

### Even the 404 page teaches

<img src="docs/readme/404.jpg" alt="404: what a chatbot might say about this page, with three made-up claims stamped" width="100%">

A confident, cited, plausible paragraph about a page that doesn't exist, with each claim stamped **✗ Made up**. *Plausible text can be false* is the lesson, so we put it where people land when something goes wrong.

---

## The philosophy

The full text is [`docs/webmaster/philosophy.md`](docs/webmaster/philosophy.md), and the taste rules are in [`docs/principles.md`](docs/principles.md). Here is the short version, with the decisions it forced.

### 1. An AI-literacy site that looks generated argues against itself

Judges will have seen plenty of AI-generated sites. Generated UI is the average of everything a model was trained on: it copies what other interfaces look like but not *why* each part is there. So every element on the site has to name its reason, not its precedent.

| We left out | Because |
| --- | --- |
| Streaks, daily goals, leaderboards on lessons, "Welcome! Here's how it works" slides | They're habits borrowed from other learning sites, and a judge who visits once has no use for them. |
| An onboarding modal | The Home warm-up *is* the onboarding. It teaches rules vs. learned behavior by being used. |
| A confidence dial and calibration chart | Built and shipped, then **retired** on 2026-11-25. The 2026-11-24 rework had already stopped asking learners how sure they were, and the rest went with it. Old saved answers still load. |
| Robots, glowing brains, sparkles, purple-to-blue gradients | Visual clichés ([principles.md](docs/principles.md#taste-rules)). |
| A talking mascot | "A mediocre mascot is worse than none." |
| Live AI | See [below](#why-there-is-no-live-ai). |

### 2. The shape follows the job

An early draft made every interactive run the same four beats: predict, run, see, update. **That's a template, and templates are what make a site feel generated.** Now each feature gets the interaction its job needs, and a prediction is asked for only where being surprised *is* the lesson.

```mermaid
flowchart TB
    classDef job fill:#12131b,stroke:#9599ff,color:#f1f1f6
    classDef p fill:#0d2618,stroke:#4ade80,color:#dcfce7
    classDef n fill:#12131b,stroke:#3a3b4d,color:#a4a6ba

    Q{"What is the learner's job?"}:::job
    Q --> X["Explore<br/>F3 tokenizer, F1 era chats"]:::job --> X1["Opens already working.<br/>At most one guess where it surprises"]:::n
    Q --> E["Experiment<br/>F2 Break It, next-word fan"]:::job --> E1["Predict FIRST, always.<br/>A confident wrong guess teaches most"]:::p
    Q --> I["Investigate<br/>T3 autopsy, T4 Model Detective"]:::job --> I1["Evidence beside the claim.<br/>The stamp IS the call"]:::n
    Q --> C["Compare & choose<br/>T1 tool guide, T2 prompts"]:::job --> C1["Side by side.<br/>A spec sheet never quizzes you"]:::n
    Q --> J["Judge<br/>E1, E3 cases"]:::job --> J1["Your call, then the case unfolds.<br/>Never graded right or wrong"]:::n
    Q --> B["Build<br/>E4 class AI policy"]:::job --> B1["Set rules, run stress tests,<br/>take something away"]:::n
```

**Same parts, different shapes.** Every lesson shares the takeaway card, the provenance card, the mechanism link and the check bar. What differs is what the learner *does*, and that is also what keeps the three parts distinct without giving each its own font or colors.

### 3. Where the idea stops

A philosophy that explains everything explains nothing, so we wrote down its limits:

- **It must not flatten the sections.** The rules require three *distinct* sections. The mechanism link is one line in a lesson, never its content.
- **It doesn't decide what's right.** Consent, disclosure and who answers for a chatbot's words are questions of values and law. Ethics uses mechanisms as evidence and the Five Lenses for judgment.
- **A link has to be true.** Never tag a nearby mechanism just to make a link appear. Where an idea has no Fundamentals teacher yet (sycophancy from preference feedback, cited web search, voice cloning), the lesson explains it where it's used, and [decisions.md](docs/webmaster/decisions.md) lists the gap as **Open**.
- **E3 says what we don't know.** Neither the ruling nor the airline says how the chatbot worked, and the lesson says so.

### 4. The site shows its own workings

| What we teach | How the site does it to itself |
| --- | --- |
| Every behavior has a mechanism | `How this works` on every demo we built, and on the scoring |
| Know what came from a machine | Recorded AI output **only** renders through a provenance card (model + date; prompt and edits on expand). The *Highlight AI Examples* switch outlines all of it. |
| Check claims against sources | Margin sources on claims. References is generated from the same registry. |
| Don't trust numbers you can't check | No number we didn't measure. Every chart shows its `n`. Sample data says it's sample data. |
| Facts go stale | `checked on` dates on every tool fact |
| Plausible text can be false | The 404 page |

### 5. Craft is in the details you only see sometimes

A few of the eleven craft rules, each applied to a named place:

- **The site carries the complexity, not the learner** (Tesler's law). Every figure opens in a worked state: the tokenizer already has a sentence and the classifier is already trained.
- **Answers come to you.** Glossary terms preview in place: a popover on desktop, a bottom sheet on a phone.
- **Emphasis comes from contrast with neighbors.** The one accent goes to what you're touching *now*. Nothing turns green or red until you've answered, and status colors always come with a shape (✓ ✗ ~).
- **Edges and alignment, not boxes.** One text column per lesson, no card inside a card, numbers right-aligned in tabular figures.
- **The data decides the form.** The Air Canada case happened in order, so it's a timeline. The next-word fan is a distribution, so it's ranked bars. Lines are never smoothed, because a smoothed curve invents values.
- **Motion explains or confirms, nothing else.** The classifier's fence *glides* to its new position, because the motion is the update rule.

<sub>The craft rules draw on Kole Jain's design videos. Each one is linked in <a href="docs/webmaster/philosophy.md#sources">philosophy.md § Sources</a>.</sub>

### Why there is no live AI

Everything model-generated on the site was **recorded once, offline**, and is served as data with its model, date, prompt and every edit we made. The pinned recordings let anyone inspect the prompts and edits, so a judge sees exactly what we saw. They need zero live model requests, so there is no API key, no cost and no outage on demo day. Where the site *does* compute something live (the tokenizer, the classifier, gradient descent, Teach Bob), it's a real, deterministic mechanism running in your browser, with a `How this works` toggle.

```mermaid
sequenceDiagram
    autonumber
    participant S as scripts/record-models.ts
    participant M as Model (open weights at a pinned revision, or an API)
    participant R as content/recorded/*.yaml
    participant E as scripts/edit-recording.ts
    participant P as ProvenanceCard
    Note over S: dry run by default, nothing written
    S->>M: manifest of prompts (provider, model, revision pinned)
    M-->>S: reply (and next-token distributions for F5)
    S->>R: save reply, model, date, prompt
    E->>R: an edit needs a reason, noted in the provenance
    R->>P: build time: validated by Zod
    P-->>P: renders "Recorded from <model> on <date>"
    Note over P: check-rules fails the build if recorded<br/>output renders anywhere without a ProvenanceCard
```

---

## How we built it

### Philosophy enforced in code, not just in a doc

A principle nobody checks is a wish. Each rule here is enforced at one of three gates:

<table>
<tr>
<th width="33%">1 · In code<br><sub>the build fails</sub></th>
<th width="33%">2 · In review<br><sub>the PR template asks</sub></th>
<th width="33%">3 · At the gate<br><sub>before a lesson ships</sub></th>
</tr>
<tr>
<td valign="top">

- Every lesson has a takeaway
- Tools &amp; Ethics lessons point at a mechanism a shipped lesson teaches
- Recorded output renders only through the provenance card
- XP comes only from the scoring function
- Experiments require `predict`

</td>
<td valign="top">

- What mechanism does this serve?
- What does the learner do, and why does that shape fit the job?
- Which states were designed?
- What was left out?

</td>
<td valign="top">

- A lesson flips to `shipped` only after someone who didn't write it reviews it against the philosophy
- Code checks the tags. The reviewer checks that the link is true
- Any reviewer can block, with a written reason

</td>
</tr>
</table>

`npm run ci` runs everything CI runs, in this order, and nothing merges unless it exits 0:

```mermaid
flowchart LR
    classDef s fill:#12131b,stroke:#22bdf0,color:#e6f7fd
    v["validate<br/>Zod contracts"]:::s --> r["rules<br/>philosophy checks"]:::s --> l["lint"]:::s --> t["typecheck"]:::s --> u["test<br/>67 test files"]:::s --> sp["spell"]:::s --> b["build"]:::s --> lk["links"]:::s --> bu["budget<br/>phone weight"]:::s --> se["secrets"]:::s
```

Contrast is a test too: [`tests/contrast.test.ts`](tests/contrast.test.ts) checks every text and color pair in the theme against WCAG AA.

### Decisions are written down, with their reasons and their reversals

Every non-obvious call lives in [`docs/webmaster/decisions.md`](docs/webmaster/decisions.md) with a status (Proposed, Decided, Retired, Open), the choice, **why**, and where it lives in the code. Reversals are logged the same way, not quietly deleted. A few:

| Decision | What happened |
| --- | --- |
| **Framework** | Astro 7 static output + React islands + Zod contracts: real HTML that works before scripts load, React only where a figure is interactive, content validated at build time. No CMS or site builder. |
| **Name** | *Show Your Work*: a school phrase with a double meaning, because the site shows its own workings. Tested by one rule: would a ninth grader say it out loud without wincing? |
| **Premise last** | Clever premises (a metaphor, a story world, an "AI-powered" twist) are where the cringe comes from, and they break in demos. We picked a real skill and a familiar loop, a course with checks, then made it deeper than the usual version. |
| **Calibration** | Decided on 2026-11-22, built, then **retired** on 2026-11-25 after the rework stopped asking learners how sure they were. Saved answers that carry a confidence value still load. |
| **F2's second figure** | "One lesson, one figure." We kept a static real-data chart (2,459 Webis-Clickbait-17 posts) only after writing down why it adds evidence, not a second idea. |
| **Dark only** | One theme, decided once. The contrast tests now check the theme people actually see. |
| **AI in our own process** | At the team lead's request, AI agents drafted and reviewed work, including lesson prose and source checks. A lesson's philosophy check is done by a different agent from the one that built it. Every agent contribution is logged in the [Plan of Work Log](docs/webmaster/plan-of-work-log.md) for the AI Reflection. |

### The timeline

```mermaid
timeline
    title From prompt to production
    2026-09-09 : Record the TSA Webmaster prompt
    2026-11-17 : First playbooks for both TSA entries
    2026-11-18 : Visual direction : Plans updated from team answers
    2026-11-21 : Work packages and milestones : Course designed around visible mechanisms : Site and lesson contracts scaffolded
    2026-11-22 : Stack, name and domain locked : Deploys from GitHub Actions
    2026-11-23 : Redesign ships : Model recordings captured with provenance
    2026-11-24 : F2 samples checked against real Webis headlines
    2026-11-25 : Calibration retired : Temperature and Prompt injection ship
    2026-11-26 : Independent teaching review of F1, E1, E3 : Skill practice and puzzles
    2026-11-27 : Supervised learning, vision and transformer lessons
    2026-11-28 : Guided lesson steps : Every game gets instructions that match real play
    2026-11-29 : Plainer copy : Dark theme only : Arena games get drawings
```

<sub>Every date is a commit date in <code>git log</code>. The history has 224 commits so far.</sub>

---

## Architecture

```mermaid
flowchart TB
    classDef src fill:#0b2a36,stroke:#22bdf0,color:#e6f7fd
    classDef build fill:#12131b,stroke:#9599ff,color:#f1f1f6
    classDef out fill:#0d2618,stroke:#4ade80,color:#dcfce7
    classDef br fill:#33270b,stroke:#ffb020,color:#fff4de

    subgraph Content["content/ (plain text, reviewed like code)"]
      L["lessons/*.md<br/>frontmatter: checks, because, takeaway"]:::src
      SO["sources/*.yaml<br/>one citation registry"]:::src
      G["glossary.yaml"]:::src
      RC["recorded/*.yaml<br/>model output + provenance"]:::src
      PL["play/*.yaml<br/>puzzles & games"]:::src
    end

    subgraph Build["astro build (static)"]
      Z["Zod contracts<br/>src/core/contracts"]:::build
      KG["knowledge graph<br/>src/core/knowledge-graph"]:::build
      PG["pages · lessons, labs, arena"]:::build
      IS["React 19 islands<br/>only where a figure is interactive"]:::build
    end

    subgraph Browser["In the browser"]
      ST["store.ts<br/>progress events in localStorage"]:::br
      SEL["selectors<br/>XP · badges · Ethics profile"]:::br
      DM["demo-progress.ts<br/>deterministic seeded account"]:::br
    end

    L & SO & G & RC & PL --> Z --> PG
    Z --> KG --> PG
    PG --> IS
    PG --> V["Vercel · static HTML"]:::out
    IS --> ST --> SEL
    DM -. first visit .-> ST
```

- **Static first.** Every page is real HTML that reads fine before JavaScript loads. React hydrates only the figures you touch.
- **Content is data.** Lessons, sources, recordings and puzzles are Markdown and YAML, validated by Zod at build time. A lesson that breaks its contract fails the build, not a student.
- **Progress is an event log.** Answers are stored as events, and XP, badges and the Ethics Profile are derived from them. The demo account is the same: a fixed list of choices replayed through the real grader, so its 1,108 XP is computed, not typed in.
- **No account needed to learn.** Lesson progress lives in your browser, and moving to another device takes one copy and one paste. The only online feature is the optional puzzle leaderboards, which use an anonymous Supabase session and a made-up nickname ([backend.md](docs/webmaster/backend.md)).

---

## Run it

```sh
npm install      # Node 24 + npm 11
npm run dev      # http://localhost:4321
npm run ci       # everything CI runs, in order
```

<details>
<summary><b>More scripts</b></summary>

| Command | What it does |
| --- | --- |
| `npm run validate` | Check every lesson, source, recording and puzzle against its Zod contract |
| `npm run rules` | The philosophy checks (provenance, takeaways, mechanism links, scoring) |
| `npm run mechanism-map` | Print which lesson teaches each mechanism and which lessons use it |
| `npm run record` | Record model output with provenance (needs `.env.local`, see `.env.example`) |
| `npm run record:edit` | Edit a recording and log the edit next to it |
| `npm run check:links` | Every internal and source link resolves |
| `npm run check:budget` | Page weight stays inside the phone budget |
| `npm run check:performance` | Lighthouse CI against the built site |

</details>

---

## Where things live

```text
content/            lessons (fundamentals · tools · ethics), sources, glossary, recordings, puzzles
src/
  core/             contracts (Zod), scoring, selectors, store, knowledge graph, demo account
  components/       lesson shell, checks, arena, labs, progress, chrome
  figures/          one interactive figure per lesson idea
  labs/             Model Explorer, AI + X, Careers, Transformer, Gradient, Second brain
  pages/            routes: /[section]/[lesson], /labs, /arena, /puzzles, /philosophy …
  styles/           tokens.css (the one source for color, type, space), global.css
scripts/            validate, rules, record, links, budget, secrets
tests/              67 test files, including WCAG contrast
docs/
  principles.md     how we decide, and the taste rules
  webmaster/        philosophy, spec, decisions, visual, mobile, work packages, logs
  readme/           the images on this page
```

| Read this | For |
| --- | --- |
| [philosophy.md](docs/webmaster/philosophy.md) | The idea, its limits, and the craft rules |
| [principles.md](docs/principles.md) | How we decide; taste rules for both TSA entries |
| [spec.md](docs/webmaster/spec.md) | Every lesson mapped, XP math, what each `How this works` shows |
| [decisions.md](docs/webmaster/decisions.md) | Every decision with its status and reason |
| [learning-rules.md](docs/webmaster/learning-rules.md) | Predictions, XP and saved progress |
| [lesson-steps.md](docs/webmaster/lesson-steps.md) | The guided lesson shell |
| [design-system.md](docs/webmaster/design-system.md) | Tokens and how to use them |
| [roadmap.md](docs/roadmap.md) | Concept, release boundary, current evidence |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to build, review and deploy |

---

## The team

Five students at FCS Innovation Academy.

- Rebanto Nath
- Aman Sreejesh
- Aarav Nagar
- Daivik Lakisetty
- Sreyas Sabbani

<div align="center">
<br>
<img src="public/favicon.svg" width="40" alt="">
<br>
<sub><b>Show your work.</b> It's what teachers ask for, and what we ask of AI.</sub>
</div>
