# Webmaster: visual directions

**Draft. This is a divergent list, and nothing here is decided.** The aim is to collect many options and narrow them down on paper. No code or mockups until the spec and these directions are settled. After that, a proper component system comes first, and screens are built from it.

Each idea is marked:
- **Try:** strong, and worth carrying into the component system
- **Maybe:** good but costly or risky
- **Drop:** written down so we remember why it's out

Every lesson figure names the lesson it belongs to. A figure with no lesson is a Maybe until one claims it.

Why this matters more here than in SD: 80 of the 150 website points (Theme, Content, Layout and Navigation, Graphics and Color) are about how the site reads and looks, and the top Graphics score wants "interactive elements [that] effectively engage the user". The judge is alone, so the visuals do the explaining.

## 1. The big idea: one system, three registers

The rubric wants three *distinct* sections. Make "distinct" visible. The difference is **what the learner does** in each section and **how each section is structured**. Type and color stay the same everywhere.

The three registers are **roles**, not looks:

| Section | Register | What the learner does | Index page shape | Flagship | References |
| --- | --- | --- | --- | --- | --- |
| Fundamentals | **the manual** | inspects how something works | a list of numbered figures ("Fig. 1.1", "Fig. 1.2", …) | token tiles | Teenage Engineering manuals, Distill.pub figures |
| Tools & Techniques | **the workbench** | compares and operates | a comparison table | the claim-by-claim fact-check | nutrition labels, spec sheets |
| Ethics | **the casebook** | weighs evidence | a docket of numbered cases | what changed your mind | court dockets, case timelines |

**Shared:** everything else, meaning the grid, type family, controls, answer-reveal pattern, progress chrome and navigation. Three separate widget vocabularies would mean maintaining three sites.

**Type: the same everywhere.** One text face for headings and body on every page, in every section. Mono is used only where the content calls for it (code, recorded model outputs, token IDs, data labels), and it means the same thing in every section. Fonts follow the kind of content, never the section. Switching faces by section (for example a serif heading in Ethics and a sans heading elsewhere) would make it read as three sites stitched together, even within one superfamily.

**Color: one accent for the whole site,** on a neutral paper-and-ink base, with right and wrong shown by shape as well as color (✓ and ✗), and no gradients. A per-section color would be a second way of switching identity by section, and the structure already tells the sections apart.

**Distinct by structure:** the index page shape and numbering in the table above. It costs no extra art. The index shape owns each index page, and the isometric trail (2a) is secondary on it, since the trail is the one thing that looks the same in all three sections.

**Proving it:** the registers have to hold up on the three **section index pages** first, since a judge sees those before any lesson.

**Verdict: Try.**

## 1b. The figure grammar

Every P0 figure is an instance of one of six shared compositions, so the component system builds six things and lessons supply data:

| Composition | What it does | Used by |
| --- | --- | --- |
| **reveal a split** | guess, then see the real distribution | 4b next word, 4c temperature, 4d draw-it |
| **matched pair** | two things side by side, difference highlighted | 4i prompts, Studying with AI, tool comparisons |
| **tap to mark** | mark parts of a text, or tap items to sort them into bins | 4a tokens (guessing splits), 4j fact-check, 4k redaction, 0 "Sort it" (two bins) |
| **drag a threshold** | move points or a line and watch the result change | 4e decision boundary (drag examples, the line redraws), 4o threshold tool |
| **case fold** | facts revealed in order, then the outcome | 4m case folders, 4n what changed your mind |
| **annotated specimen** | a thing with labeled parts and a numbered caption, no interaction needed | 4h tool spec sheets, 4l prompt anatomy, Fundamentals figure captions |

**One flagship per section** gets custom work beyond its composition: token tiles (Fundamentals), the claim-by-claim fact-check (Tools), and what changed your mind (Ethics). Everything else stays plain.

**Correctness marks (✓ ✗) are for factual checks only.** Ethics rulings get evidence and outcomes as feedback, never right or wrong. Ethics completion and rating come from its factual checks (for example "what did the court actually decide?"), not from rulings.

## 2. The course map

### 2a. Isometric trail (your idea)
- Each lesson in a section is a low slab in isometric projection, connected along a path.
- **Encoding: completion only, labeled.** A slab is drawn as an outline (not started), half-filled (started) or solid (complete), and each slab carries its lesson title. The list view is the index page's own list, table or docket, not a separate list.
- **Drawn from data, not by hand:** slabs are generated from the lesson list with isometric math in SVG, so adding a lesson needs no new art.
- **Where it lives (decided): inside each section index page,** as that section's own trail of 4–7 slabs, not one big map of every lesson. The home page uses the foldout syllabus (2d).
- **Mobile:** designed at 390px first like the rest of the index page, as a vertical column of slabs.
- **Verdict: Try**, with the encoding above.
- **Dropped from the first draft: slab height as mastery.** The data model doesn't support it (completion is tracked per lesson, but skill is rated per section, and each lesson has only a few puzzles). Height in perspective is also hard to compare, and taller slabs hide shorter ones. Badges placed as objects on the terrain go with it.

### 2b. Transit map
- Three lines with lessons as stations, Beck or Vignelli style. A few **real** interchanges show where lessons connect across sections, such as Tokens ↔ Bias in the data, and Why models make things up ↔ Checking the output.
- An interchange must not read as a prerequisite. Every lesson stays one click away.
- **Verdict: Maybe, as a figure, not as navigation.** Its only homes (the about page and a printed poster) are themselves P1 or Maybe. It and the concept deck (2c) do the same job, so at most one survives.

### 2c. Concept deck
- Every concept as a tile (Tokens, Embeddings, Temperature, Bias), grouped by section and filled in as you learn it. The tile grid from the periodic-table idea, without the chemistry framing.
- Shows the breadth of the curriculum on one screen, and works as a second view on the progress page.
- **Verdict: Maybe.**

### 2d. Foldout syllabus
- Three labeled columns: every lesson, a one-line sample of its activity, and completion by section. On a phone they stack in the same order.
- It's the plainest option and the easiest to read. The trail has to beat it to earn its place.
- **Verdict: Try, decided as the home page navigation.**

### Dropped
- **Tech tree:** gating content hurts a judge who wants to jump around.
- **The map is a neural network:** drifts toward the glowing-brain cliché, and the analogy is loose.
- **Fog of war:** a judge's first view would be mostly fog.
- **Bookshelf:** static, and only fits a fully editorial direction.

## 3. Page layouts

### Home
- **The desk (Try):** the first screen gets a judge from "what is this?" to doing something.
  - one sentence saying what the site is
  - the starter lesson, below
  - **the foldout syllabus (2d) as the three-section block:** three columns, every lesson with a one-line sample of its activity and its completion, plus a count out of the full section ("1 of 7"). On a phone the columns stack in the same order. It continues below the first screen; it doesn't have to fit in one viewport.
  - the **starter lesson**: "What counts as AI", the first Fundamentals lesson, in its normal form. It completes after its normal checks are passed, like every lesson, and that visibly updates the Fundamentals count. 90 seconds is the playtest target, not a promise. It's the same lesson and the same progress record whether it's started from the home page or from Fundamentals.
  - a link to the clearly labeled sample profile (P1; the link appears once it exists)
  - References in the header
- **The starter lesson replaces the "three-minute tour" link.** Finishing it is the tour: completion changes, and you're handed the other two sections. This keeps the completion rule consistent with the spec, where completion comes from passing a lesson's checks, not from the daily puzzle.
- **Dropped:** the full-screen map as the home page, the daily "front page" edition (a judge visits once), and the single-puzzle minimal home (it hides the sections).

### Every page
- **A running head** under the header: `Ethics · Case 3 of 6 · 3 checks` (the lesson's check count). The judge always knows where they are. A time estimate is added only once playtest timings exist, since unmeasured numbers break [principles](../principles.md). **Try.** It's the cheapest Layout and Navigation point available.
- **Header progress:** three section names with plain counts, always out of the section's full lesson count ("1 of 7", not "1 of 4 P0 lessons"). Section ratings appear on the progress page, not as header sparklines.
- **Mobile first for the two most-seen pages:** the home page and the section index pages are designed at 390px wide first, since Function and Compatibility scores mobile.

### Lesson
- **Steps on one scrolling page:** learners go step by step, future steps are visible and dimmed (not locked), and a judge can scroll ahead. **Try.**
- **Scrollytelling** with a sticky figure, for the longer explainers. **Maybe.**
- **Margin notes for sources** (Tufte-style), so "well researched" shows at a glance. **Try.**
- **A static poster frame for every interactive figure:** before anyone touches it, the figure shows a meaningful finished state, so a judge who clicks nothing still sees it working. It uses a worked example, never the answer to the active check or the outcome of the current case. **Try.**
- **Glossary hovers:** **Maybe.**
- **Mobile:** plain stacked order (text, then figure, then checks). No sliding sheet.

### Progress page (P0, the page that most literally answers "visually track completion")
- **Top:** your own progress first, from empty: completion by section as counts and bars, then XP.
- **Then:**
  - section ratings with their history
  - weakest themes
  - badges
  - one sentence on what to do next
- **Empty state:** a first-time visitor sees a clear "nothing yet, start here" with the starter lesson, plus the link to the sample profile once it exists (P1). Never a page of zeros.
- **The sample profile** has its own entry point and a persistent "sample data" label.

### References
- A real bibliography. Every source is tagged with where it's used, can be filtered by section, and is linked from the margin notes. Tool comparisons carry a "checked on" date, because the site freezes in May. **Try.**

### 404
- Leads with "This page doesn't exist" and the way back. Below that, a short, clearly marked example: a confident AI-style answer about the missing page, with fact-check marks showing it's made up. **Try,** as polish after the working pages. It doesn't replace the link checker.

## 4. Representations inside lessons

Each figure names its lesson. **P0** marks figures for the P0 lessons in [spec.md](spec.md).

### Fundamentals (the manual)

**0. Sort it.** *Lesson: What counts as AI. P0, and the starter lesson.* Tap to sort everyday things (a spam filter, a calculator, autocomplete, a thermostat) into "follows rules someone wrote" and "learned from examples". Tap-to-mark composition. **Try.**

**a. Tokens as tiles.** *Lesson: Tokens. P0.* Type anything and see it split into tiles with their IDs. Then the same sentence in several languages (checked translations), with tile counts side by side, labeled with the tokenizer used: "for these sentences and this tokenizer". Links to Ethics (Petrov et al., 2023). **Try. The flagship for this section.**

**b. Next word as a branching fan.** *Lesson: Predicting the next word. P0.* Possible next words fan out, each branch as thick as its recorded probability. Click a branch to extend the sentence. **Try.**

**c. Temperature as a reshaping distribution.** *Lesson: Randomness (P1).* Bars of ranked next-word probabilities that flatten as the temperature slider rises, with a few sampled draws falling into the bars. Changed from the first draft's Galton board, whose peg geometry teaches the wrong mechanism. **Try.**

**d. "You draw it" predictions.** *Lesson: Tokens (guess the token counts by language before the reveal).* Draw your guess, then see the real bars drawn over it (NYT, "You Draw It"). **Maybe.** Tapping a guess does the same job more cheaply.

**e. Decision boundary as a fence.** *Lesson: Learning from examples. P0.* Drag examples into two piles and watch the separating line redraw, then drag a point until the classifier gets it wrong. Our own classifier code. **Try.**

**f. Meaning map.** *Lesson: Meaning as distance.* Precomputed embeddings shown in 2D, with a note that 2D projections distort. **Maybe.**

**g. A tiny model you can see all of.** *Lesson: Predicting the next word (an extension).* A small character-level model we write and train ourselves, with weights shipped as a small file, running in the page and labeled as a toy. It demystifies by showing everything, and every line can be explained in the interview. **Maybe (wild).** Strong, but a real engineering project.

**No lesson yet (Maybe until one claims them):** the scale scroll ("if one book were one pixel"), attention lines, and the denoising scrubber.

### Tools & Techniques (the workbench)

**h. Tool spec sheets.** *Lesson: The tool guide. P0.* Every tool gets the same label (what it's for at school, cost, whether it cites sources, what it keeps, age limits), with a "checked on" date and one recorded example. **Try.**

**i. Prompt before and after.** *Lesson: Prompts that work. P0.* Two or three matched pairs: a weak prompt and an improved one, each with several recorded outputs, and the observable difference highlighted (for example, whether the output followed the requested format). Changed from the first draft's 16-way mixing desk: 16 recordings are cheap to store but expensive to curate, and one sample per setting makes random variation look like an effect. The full mixing desk stays a **Maybe** for later. **Try.**

**j. Claim-by-claim fact-check.** *Lesson: Checking the output. P0.* Every claim in an AI answer is underlined. Check each one against a source and it gets a proofreader's mark (✓, ✗ or "unsupported"). **Try. The flagship for this section.**

**k. Redact before you send.** *Lesson: What not to paste (P1).* Tap to select the parts of a message that shouldn't be sent, then preview exactly what would go out. The review shows what was missed. **Try.**

**l. Prompt anatomy.** *Lesson: Prompts that work.* Brackets in the margin label each part of a good prompt. **Try,** as a static figure.

**l2. Summary versus quiz.** *Lesson: Studying with AI, not instead of it. P0.* A matched pair: "summarize this" and "quiz me on this", each with recorded outputs, and the student picks which one helps them learn. Reuses the matched-pair composition. **Try.**

**Maybe:** the card catalog (fake citation among real ones) and the snap-together citation builder.

### Ethics (the casebook)

**m. Case folders.** *Every case lesson. The shared frame is P0; each case keeps its lesson's priority in the spec.* A summary sheet, facts revealed in order, documents with redactions you uncover, and the real outcome last. **Try,** as the shared frame.

**n. What changed your mind.** *Lessons: False accusations, Where's the line at school.* After each new fact, rate the case and pick which evidence mattered. The payoff shows your earlier and later reasons side by side. Other testers' lines are **not** shown on the public page, because they'd read like an answer key. **Try. The flagship for this section.**

**o. The threshold tool.** *Lesson: Bias in the data.* Two groups of people as dots and a threshold you drag. Each fairness criterion is named, the counts behind each rate are shown, and the claim stays limited to what the displayed data shows: on this data, these two criteria can't both be equal. After Google's "Attacking discrimination with smarter machine learning". **Try,** if the team can explain it plainly in the interview. If not, it's cut, and the case folder carries the lesson.

**p. Policy consequences.** *Lesson: Write your class's AI policy (P1).* Your rules are run against a fixed set of cases, and each case shows what your rule allows and who it affects. No green "pass", because a contested judgment shouldn't look settled. **Try.**

## 5. Gamification and progress visuals

- **Completion:** plain counts and bars by section, in the header and on the progress page. **P0.**
- **Section ratings** with a history line, on the progress page. **Try.**
- **Badges:** flat, drawn, on a simple grid, with how each was earned written under it. **Try**, drawn by a teammate. Flip animations are deferred.
- **Confidence betting:** before some answers, set how sure you are, and the progress page shows a calibration chart. It pairs with the lesson on models being confidently wrong. **Maybe (P1).** Deep, but not needed for the first release.
- **Streak calendar,** GitHub-style. **Maybe.**
- **Answer reveal:** for factual checks, the right answer, why, and the source. For Ethics rulings, what actually happened and the strongest argument against your ruling, with no right or wrong. Tester answer splits appear on factual checks only (on rulings they'd read like an answer key), and only after at least 10 answers, labeled with the count and the date (see [spec.md](spec.md)). **Try.**
- **Bots named after AI history:** **Maybe.** Putting "400" next to ELIZA suggests ELIZA's real skill is being rated, which is false. If bots earn their place, label them as simulated opponents and keep the history in a history activity.

## 6. Provenance: showing what's human and what's machine

- **Every recorded model output has one consistent look:** a left rule and a visible label giving the model and the date. The label expands to show the prompt and any edits we made.
- **A visible switch** in the footer highlights the recorded model outputs on the page, and nothing else. The lesson text is ours, so the switch must never suggest otherwise.
- **A colophon page** (Maybe; course content sources are TBD later): what we wrote, what models wrote, and how we checked it, in the casebook style. It merges provenance, the AI reflection and the interview's "how did you use AI?" into one page. It only works if we're willing to be specific and truthful.

**Verdict: Try, and make the labels P0.**

## 7. Interaction patterns

- **Predict, then reveal**, everywhere.
- **Scrub numbers in text** (Tangle-style): **Maybe.**
- **One-key answers** (`1`–`4`, `Space` to continue).
- **Designed focus rings.**
- **No shake on a wrong answer.** On a factual check, show the right answer and one sentence of why.
- **Sound off.**
- **Reduced motion:** every animation has a static version, and every figure has a plain table or list behind it.
- **Command palette and shortcut sheet:** cut from the first build.

## 8. Mascot candidates

At most one, quiet, drawn by a person (see [principles](../principles.md)).

| Candidate | Verdict |
| --- | --- |
| **A token:** a small rectangular tile with feet, the same shape as the token tiles in 4a | **Try**, drawn by a teammate. If the drawing doesn't land, no mascot. |
| A desk lamp | Maybe. Pixar's lamp is too close. |
| A pencil | Maybe. |
| A robot, a brain, or an owl | Drop. |

## 9. Off-screen

- **A print stylesheet:** lessons print as clean handouts, and the transit map prints as the interview poster. **Maybe.**
- **Stickers:** P2 at most.

## Rejected outright, with the steelman

- **A full 3D WebGL world.** Steelman: the most memorable possible first screen. Fails because it loads slowly on school laptops, performs badly on phones, and judges are short on patience.
- **Circuit boards, glowing brains, blue-purple gradients.** The default AI look.
- **Terminal or hacker aesthetic.** Steelman: it feels "technical". Fails because it's a cliché and alienates ninth graders.
- **A chat box as navigation.** It needs a live model, and it's the most generic AI interface there is.
- **The site gains color as you progress.** Steelman: a beautiful metaphor for demystifying. Fails because the judge sees a mostly gray site.
- **A story world with a guide character.** A premise.
- **Slab height as mastery.** See 2a.

## Decided

On 2026-11-18:

- The foldout syllabus is the home navigation, the trail lives inside each section index, and there's one accent and one typeface treatment for the whole site.
- **A teammate can draw.** The mascot and badges are hand-drawn; the trail's slabs stay generated from data, with drawn details only where they help.
- **Course content sources: TBD later.** The colophon question waits until the content exists.

## Next steps

1. Choose which Try items are P0.
2. Turn the choices into component-system requirements:
   - tokens: type, color, spacing, motion
   - primitives
   - the six figure compositions (1b), with chart primitives underneath them (dots, bars, lines, a draggable threshold, a before-and-after pair)
   - the answer-reveal pattern
   - the table or list fallback behind every figure
   - shared pieces: running head, section progress, lesson frame, figure frame with poster state, margin note, provenance label, empty states and the 404 frame
3. Only then build the component system, and build screens from it. Prove the three section index pages before any lesson.
