# Webmaster: visual directions

**Draft. This is a divergent list, and nothing here is decided.** The aim is to collect many options and narrow them down on paper. No code or mockups until the spec and these directions are settled. After that, a proper component system comes first, and screens are built from it.

Each idea is marked:
- **Try:** strong, and worth carrying into the component system
- **Maybe:** good but costly or risky
- **Drop:** written down so we remember why it's out

Every lesson figure names the lesson it belongs to. A figure with no lesson is a Maybe until one claims it.

**Governing docs:** [philosophy.md](philosophy.md) decides what every figure is *for* (the mechanism it shows and the job it does) and the craft rules it follows, and [mobile.md](mobile.md) decides how it's laid out (360px first, per-figure phone layouts). Where this page and those disagree, they win.

Why this matters more here than in SD: 80 of the 150 website points (Theme, Content, Layout and Navigation, Graphics and Color) are about how the site reads and looks, and the top Graphics score wants "interactive elements [that] effectively engage the user". The judge is alone, so the visuals do the explaining.

## 1. The big idea: one system, three registers

The rubric wants three *distinct* sections. Make "distinct" visible. The difference is **what the learner does** in each section and **how each section is structured**. Type and color stay the same everywhere.

The three registers are **roles**, not looks:

| Section | Register | What the learner does | Index page shape | Flagship | References |
| --- | --- | --- | --- | --- | --- |
| Fundamentals (*How does it actually work?*) | **the manual** | inspects how something works | a list of numbered figures ("Fig. 1.1", "Fig. 1.2", …) | token tiles | Teenage Engineering manuals, Distill.pub figures |
| Tools & Techniques (*How do you use it well?*) | **the workbench** | compares and operates | a comparison table | the claim-by-claim fact-check | nutrition labels, spec sheets |
| Ethics (*What does it change for people?*) | **the casebook** | weighs evidence | a plain list of learning questions with saved completion | what changed your mind | court dockets, case timelines |

**Shared:** everything else, meaning the grid, type family, controls, answer-reveal pattern, progress chrome and navigation. Three separate widget vocabularies would mean maintaining three sites.

**Type: the same everywhere.** One text face for headings and body on every page, in every section. Mono is used only where the content calls for it (code, recorded model outputs, token IDs, data labels), and it means the same thing in every section. Fonts follow the kind of content, never the section. Switching faces by section (for example a serif heading in Ethics and a sans heading elsewhere) would make it read as three sites stitched together, even within one superfamily.

**Color: one main accent plus clear status colors,** on a paper-and-ink base warmed by one highlighter yellow (never cold, sterile monochrome; palette since 2026-11-27: Studio White & Highlighter / Pitch Black & Canary, see the last section), with right/wrong/unsupported always paired with shapes (`✓`, `✗`, `~`) and no gradients. Different sections never switch accent colors—structure tells them apart.

**Distinct by structure:** the index page shape and numbering in the table above. Each section index owns its native layout completely (Manual figures, Workbench table, Casebook docket)—no identical isometric trail pasted across all three.

**Connected by mechanism:** the registers make the sections look distinct; the `Why it happens ←` / `Where this shows up →` links make them read as one argument. Both link styles are one shared component, identical in every section.

**Proving it:** the registers have to hold up on the three **section index pages** first, since a judge sees those before any lesson, at `360px` first and then `1366×768`.

**Verdict: Try.**

## 1b. The figure grammar

Every P0 figure is an instance of one of six shared compositions, so the component system builds six things and lessons supply data:

| Composition | What it does | Used by |
| --- | --- | --- |
| **reveal a split** | guess, then see the real distribution | `4.3` next-word fan, `4.5` temperature (P1) |
| **matched pair** | two things side by side, difference highlighted | `4.7` prompts & Coach vs. Shortcut, `4.6` tool comparisons |
| **tap to mark** | mark parts of a text, or tap items to sort them into bins | `4.1` Sort it, `4.3` tokens, `4.8` Hallucination Autopsy, `4.9` redaction |
| **drag a threshold** | move points or a line and watch the result change | `4.2` Clickbait classifier + Break It Mode |
| **case fold** | facts revealed in order, then the outcome | `4.11` False accusations, `4.12` Fakes & consent, `4.13` Air Canada, `4.14` Class AI Policy |
| **annotated specimen** | a thing with labeled parts and a numbered caption, no interaction needed | `4.6` tool spec sheets, `4.16` energy & privacy receipt (P1), Fundamentals figure captions |

**One flagship per section** gets custom work beyond its composition: token tiles + token tax (Fundamentals), the claim-by-claim Hallucination Autopsy (Tools), and the Class AI Policy Simulator / what changed your mind (Ethics). Everything else stays plain.

**Shared pieces every lesson uses:** the check bar (sticky on phones), the `How this works` panel on in-browser demos, the `Why it happens ←` link, and the two-line takeaway card (**How it works** / **So**). Each is one component, the same everywhere.

**Correctness marks (`✓` `✗`) are for factual checks only.** Ethics rulings get evidence and outcomes as feedback, never right or wrong. Ethics completion comes from finishing the case interactions and policy stress tests—never from an Elo trivia rating.

## 2. Navigation & site shape (sorted)

- **Home page (`Foldout syllabus` + 15s warm-up — P0):** Three labeled columns showing every shipped lesson, a one-line sample of its activity, and section completion (`0 of N`), paired with a compact 15-second 4-card warm-up ("Rules or Learned?") right beside/above it. Plainest option, scannable in 5 seconds, stacks cleanly on phones (`360px` first) and school Chromebooks (`1366×768`).
- **Section index pages (P0):** Each section commits 100% to its native layout—Manual figure list (Fundamentals), Workbench comparison matrix (Tools), Casebook docket (Ethics).
- **1-page Student Cheat Sheet / Glossary (P0):** Clean quick reference of key terms + MLA/APA disclosure rules linked straight from every lesson.
- **Cut completely:** Isometric slab trail (`2a`), Transit map (`2b`), Concept Deck (`2c`), Tech tree, Neural-network map, Fog of war, Bookshelf.

## 3. Page layouts

### Home
- **The desk (Try):** the first screen gets a judge from "what is this?" to trying something *without* pushing the three sections below the fold:
  - one plain sentence saying what the site is
  - a **15-second 4-card warm-up** ("Rules or Learned?") right beside/above the syllabus—completing those 4 taps visibly ticks Fundamentals progress and links straight into the rest of Lesson 1, Tools, or Ethics
  - **the foldout syllabus as the three-section block:** three columns, every shipped lesson with a one-line sample of its activity and live completion count (`0 of N` shipped lessons). On a phone the columns stack cleanly.
  - a 1-click button to preview the **Sample Student Profile (P0)**
  - References, About, and Progress in the header
- **Dropped:** putting a full multi-step lesson inline on Home (buries the 3 sections on phones and laptops), a full-screen map home, or a daily "front page" edition.

### Every page
- **A running head** under the header: `Ethics · Case 2 of 4 · 2 checks` (always out of shipped lessons). The judge always knows where they are. **P0.**
- **Header progress:** three section names with plain counts out of each section's **shipped, playable** lesson count—never unbuilt placeholders.
- **Mobile first:** design at `360px` first, then enhance up to `1366×768` Chromebooks and desktop. Phones get a bottom tab bar and a compact progress meter ([mobile.md](mobile.md#navigation-on-phones)).

### Lesson (max ~250 words · 1 interactive · 2 checks · ~2 minutes)
- **Steps on one scrolling page:** future steps are visible and lightly dimmed (never locked), so a judge can skim ahead.
- **Margin / inline footnotes for sources** (Tufte-style), so "well researched" shows at a glance.
- **Worked starting state:** every interactive figure shows a meaningful worked example before anyone clicks (never spoiling the active check).
- **Mobile:** plain stacked order (text, then figure, then checks); margin notes become tap-to-expand inline notes; the check bar is sticky at the bottom.
- **Ends with the takeaway card** (**How it works** / **So**).

### Progress page (P0 — 4 clean widgets only, zero clutter)
- **Widget 1:** Section completion bars (`done of shipped`) + XP.
- **Widget 2:** ~~**Confidence Calibration chart**~~ (accuracy vs. 25% / about 33% / 50% / 75% / 95% confidence calls, with a recorded model on the same axes). Removed in the 2026-11-24 rework; calibration retired 2026-11-25.
- **Widget 3:** **Ethics Profile** (which of the Five Ethical Lenses you weight most + how often new evidence shifted your call).
- **Widget 4:** Hand-drawn **Skill Badges** (8–10 real skill badges, P1).
- **Empty state:** a clear "Start here" CTA plus a 1-click **"Preview Sample Student Profile"** button (P0) with a persistent `Viewing Sample Progress · Switch back to yours` top ribbon.

### Cheat Sheet / Glossary (P0)
- Opens with every lesson's takeaway in order, then a clean reference of core terms (*Token, Hallucination, Temperature, Context Window, Five Ethical Lenses, MLA/APA AI disclosure format*) linked directly from every lesson.

### References
- A real bibliography (MLA/APA). Every source is tagged with where it's used, can be filtered by section, and is linked from the margin notes. Tool comparisons carry a `"checked on"` date, because the site freezes in Feb/May. Embeds + links direct downloads for the advisor-signed **Student Copyright Checklist PDF** and **Plan of Work Log**. **Try.**

### 404
- Leads with "This page doesn't exist" and the way back. Below that, a short, clearly marked example: a confident AI-style answer about the missing page, with fact-check marks showing it's made up. **Try,** as polish after the working pages. It doesn't replace the link checker.

## 4. Lesson interactives (sorted cleanly: P0 first, P1 second, graveyard cut)

Each P0 lesson has **exactly one** focused interactive (no double-stuffed pages).

### Fundamentals (the manual)

- **P0 · `4.1` Sort it + 3 Playable Eras.** *Lesson 1.* Sort everyday tech into rules vs. learned, then try 3 tiny live demos (`1966 ELIZA` regex → `Markov Chain` JS → `Transformer` probability fan). *(Perceptron merged into `4.2` so we don't build the same math twice.)*
- **P0 · `4.2` Clickbait Classifier + Break It Mode (GradVex-inspired).** *Lesson 2.* Drag real Clickbait vs. Normal headlines (`ALL-CAPS` vs. `!`) and watch our classifier fence redraw—then toggle **Break It Mode** (corrupt 30% of labels, drop half the data, inject noise, or overfit) and predict what fails before hitting Run.
- **P0 · `4.3` Tokens + Token Tax + Next-Word Fan (Flagship).** *Lesson 3.* Live JS tokenizer showing tiles + IDs, a 4-language **Token Tax** meter (English, Spanish, Hindi, Korean; Petrov et al., 2023), and a clickable recorded next-word probability fan showing why "sounds likely" creates hallucinations.
- **P1 · `4.4` Context Window Spotlight.** *Lesson 4.* Live 45-token window over a short school chat showing old instructions slide out of memory.
- **P1 · `4.5` Temperature Distribution.** *Lesson 5.* Ranked probability bars flattening as temperature rises.

### Tools & Techniques (the workbench)

- **P0 · `4.6` Tool Spec Matrix + Model Matchmaker.** *Lesson 1.* Real named tools grouped by school task with filterable cost/speed/privacy specs and `"checked on"` dates, paired with 3 realistic school Matchmaker scenarios (including `"Use no AI"`).
- **P0 · `4.7` Prompt Pairs + Coach vs. Shortcut.** *Lesson 2.* Matched before/after prompt pairs and a 3-turn recorded Coach (`"quiz me with hints"`) vs. Shortcut (`"write my summary"`) comparison on AP Bio / Algebra + 1-question recall check.
- **P0 · `4.8` Hallucination Autopsy + Citation Sleuth (Flagship).** *Lesson 3.* Underlined claims in a recorded AI answer + a 4-source bibliography beside **3 clickable evidence cards** (encyclopedia excerpt, journal lookup showing a paper doesn't exist, math scratchpad). Stamp each `✓ Verified`, `✗ Made up`, or `~ Unsupported`.
- **P0 · `4.9` Model Detective + Privacy Redact.** *Lesson 4.* Spend 4 of 10 structured probes on a mystery flawed model (recorded outputs) to diagnose its hidden weakness (sycophancy, fake citations, arithmetic failure, recency bias), plus a quick tap-to-redact privacy check.
- **P1 · `4.10` Prompt Injection Defense.** *Lesson 5.* Offline recorded injection cases where students patch a leaky system prompt.

### Ethics (the casebook)

Every case uses the shared **Case Folder** frame + **Five Ethical Lenses** tags (*Who benefits/bears costs, Consent, Disclosure, Substitution, Verification*).

- **P0 · `4.11` "Human or AI?" Opener + What Changed Your Mind.** *Lesson 1 (False accusations).* 6 curated writing excerpts (including a non-native English student essay!) with Confidence Checks, followed by Liang et al. (2023) step by step showing how your reasons shift.
- **P0 · `4.12` Fakes, Consent & Synthetic Media.** *Lesson 2 (Promoted to P0 for 2026–27 relevance).* Static recorded voice/image deepfake cues + 2024 New Hampshire robocall case weighed through Consent & Verification.
- **P0 · `4.13` Who's Responsible? Case Folder.** *Lesson 3.* 2024 Air Canada chatbot ruling (`Why it happens ← F3`).
- **P0 · `4.14` Write Your Class's AI Policy (Co-Flagship).** *Lesson 4.* Toggle 5 real classroom rules, run **5 school-year stress tests** (ESL polish, AP CS debugging, pasting classmates' grades, false detector flag, cited generated lab report), and generate a copyable MLA/APA disclosure blurb + printable 1-page policy.
- **P1 · `4.15` Bias in the Data.** *Lesson 5.* COMPAS + automated grading / multilingual bias (`Why it happens ← F3 Tokens`). *(COMPAS mathematical threshold slider cut permanently.)*
- **P1 · `4.16` Energy & Privacy Receipt.** *Lesson 6.* Sourced estimates (with ranges) comparing text vs. image prompts vs. streaming video + free vs. school data retention.

## 5. Gamification and progress visuals (4 clean widgets)

- **Completion + XP (P0):** plain counts and bars by section in the header and Progress.
- ~~**Confidence Calibration chart (P0):**~~ pick 25% / about 33% / 50% / 75% / 95% on marked confidence checks; Progress plots accuracy vs. confidence. Retired 2026-11-25 ([decisions.md](decisions.md)).
- **Ethics Profile (P0):** shows which of the **Five Ethical Lenses** you emphasize most and how often new evidence shifted your call.
- **Skill Badges (P1):** 8–10 flat, hand-drawn badges ("Time Traveler", "Model Breaker", "Token Counter", "Model Detective", "Citation Sleuth", "Policy Architect", "Calibrated Thinker", "Portal Complete"). **Shipped 2026-11-23** as ten line-drawn marks (one ring, one pictogram, ink and the accent; muted until earned): Time Traveler, Model Breaker, Token Counter, Matchmaker, Citation Sleuth, Model Detective, Calibrated Thinker, Open Mind, Policy Architect, Course Complete. Calibrated Thinker was retired with calibration on 2026-11-25, leaving nine. Rules live in `src/core/badges.ts`. Model Breaker uses F2's two checks, because Break It predictions aren't saved as progress events.
- **Spot the Misconception (P0/P1):** offline Feynman check at the end of key lessons (tap the wrong assumption in a classmate's 2-sentence explanation).
- **Answer reveal (P0):** factual checks show right answer + one sentence of why + source; Ethics shows real outcome + strongest counter-argument + Ethics Profile update. Optional tester splits show only after ≥10 real testers.

## 6. Provenance: showing what's human and what's machine

- **Every recorded model output has one consistent look:** a left rule and a visible label giving the model and the date. The label expands to show the prompt and any edits we made.
- **A visible switch** in the footer labeled **"Highlight AI Examples"** outlines every recorded AI output on the page—never called "Human vs. Machine" so judges always know our lesson prose is 100% student-written. **P0.**

## 7. Interaction patterns

- **The shape follows the job:** explore, experiment, investigate, compare, judge or build. Predict first only where the surprise teaches ([philosophy.md](philosophy.md#each-feature-gets-the-interaction-its-job-needs)).
- **One-key answers** (`1`–`4`, `Space`/`Enter` to continue) on desktop; on touch, ≥ 44px targets and a tap alternative for every drag ([mobile.md](mobile.md#touch-and-input)).
- **Designed focus rings** and **WCAG AA contrast**.
- **No shake or buzzers on wrong answers.**
- **Sound off.**
- **Reduced motion:** static fallbacks for every animation and plain text/table fallbacks behind interactive charts.

## 8. Mascot

At most one quiet mascot, hand-drawn by a teammate (see [principles](../principles.md)). Candidate: a tiny rectangular **token tile** character. Show the drawing to 5 honest students—if it looks cheesy or clip-arty, **ship with crisp geometric icons and no mascot.** Never a robot, glowing brain, or owl.

## 9. Cut permanently (out of scope)

**2026-11-24 scope update.** The team lead restored the onboarding commitment quiz, competition, leagues, friends, and spectator features to scope. The product landing page and learning-plan setup replace the Home layouts proposed in sections 2 and 3 above.

- Full 3D WebGL worlds, glowing brains, purple-blue gradients, hacker/terminal aesthetics, chat-box navigation, "site gains color as you progress", and story worlds with talking guides.
- From the 22-page brainstorm (`TSA Web + SD 2026.pdf`): live "Teach the Mascot" bot, 11-subject AI + X tree, visual n8n workflow builder, and 3D/video/image generation lab.
- Cut clutter from earlier drafts: Isometric slab trail, Transit map, Concept Deck, Shareable Readiness Card, You Draw It, Meaning Map, tiny character transformer, scale scroll, attention lines, denoising scrubber, COMPAS threshold slider, colophon page, scrub numbers, and stickers.

## Decided

On 2026-11-18 / finalized 2026-11-19:

- **11 tight P0 lessons (3 · 4 · 4)**, 1 focused interactive each, ~250 words max, plus a 1-page Glossary/Cheat Sheet and 4 clean widgets on Progress.
- Home uses the foldout syllabus + 15-second 4-card warm-up; each section index owns its native register cleanly.
- Paper-and-ink base, one main accent (highlighter yellow since 2026-11-27) + clear `✓`/`✗`/`~` status colors, one typeface family + mono for code/AI outputs.
- **A teammate can draw.** Hand-drawn badges and optional mascot (subject to the 5-stranger quality test).

## Next steps (start Milestone 1)

1. Lock working name, framework/stack, JSON lesson schema, and section owners.
2. Build component tokens + the 6 shared compositions + shared chrome (header, running head, provenance card, footer switch, empty/sample states).
3. Prove the 3 section index pages at `360px` (phone, first) and `1366×768` (Chromebook) before building all 11 P0 lessons.

## Calm layout rules (2026-11-23)

The site had grown crowded: heavy ink borders and offset shadows on everything, boxes inside boxes, repeated labels, and too many blocks on Home. These rules keep it calm. They follow what well-made reference and learning sites do: one reading column, generous space, hairlines instead of boxes, and one obvious action.

- **One job per block.** Home is hero with a live progress preview → three course tiles → puzzles → warm-up (updated 2026-11-24).
- **Hairlines, not heavy boxes.** Containers use `1px solid var(--rule)`. `--control` is for things you can press or type in. No offset "pressed" shadows anywhere.
- **One filled button per view.** Primary actions use `data-variant="primary"`. Everything else is the quiet default button or a text link.
- **No box inside a box inside a sheet.** The lesson figure is the one framed object on a lesson page; parts inside it are separated by space or a hairline.
- **Say each thing once.** The header's running head names the section and lesson; the figure has one caption with one number (`Fig. section.order`); no "You are here" or key hints on screen (keyboard hints appear only while a keyboard user is inside a check; the current check carries `aria-current="step"`).
- **Header is one row.** The three sections (with counts), Progress and Cheat Sheet. About and References live in the footer; sub-questions are tooltips and appear on the section pages.
- **One component per job** (2026-11-24): one disclosure (`.disclosure`), one eyebrow (`.eyebrow`), mono only for data, `--control` borders only where the border is the control. Full rules and the open punch list: [design-audit-2026-11-24.md](design-audit-2026-11-24.md#7-design-system-tightening).

## One course path (2026-11-23)

The site is one course, not a set of pages. Every lesson has a place on a single numbered path: **Part 1 Fundamentals** (how it works) → **Part 2 Tools & Techniques** (using it well) → **Part 3 Ethics** (what it changes). The order comes from `coursePath()` in `src/core/lesson-numbers.ts`.

- **One lesson row, everywhere** (`src/components/path/CoursePath.astro`): status marker (number, or ✓ when done) · title · one line of description · arrow. The whole row is the link. Home shows all three parts; each section page shows its own part. This replaces the three separate section-index layouts (manual, workbench, casebook), which made the site feel like three different products.
- **Every lesson says where it is** ("Lesson 4 of 11 · Part 2: Tools & Techniques" in the running head) and **ends with one "Up next" link** to the next lesson on the path; the last lesson points to Progress.
- **Home's main button follows the learner.** Get started opens the learning-plan setup. Continue opens the next unfinished lesson once the learner has a plan (updated 2026-11-24).
- Design constraints used: one dominant element per component (visual hierarchy), group by proximity and hairlines rather than boxes (Gestalt), one primary action per view and fewer choices at each step (Hick's law), large whole-row targets (Fitts's law), and the same pattern for the same job everywhere (consistency).

## Guided lessons (2026-11-23)

Team lead feedback: lessons read as a wall of text, then one big dashboard, then a quiz. Course sites that teach by doing, such as [Brilliant](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/), put one idea and one action on screen at a time and give feedback while the reasoning is fresh. [Explorable explanations](https://blog.ncase.me/explorable-explanations-4-more-design-patterns/) let the learner rebuild the idea themselves. [Branching scenarios](https://www.td.org/content/atd-blog/branching-scenarios-5-principles-for-building-decision-making-skills) make every choice lead somewhere.

- **One step at a time.** A lesson is a short run of steps: Predict, two to four prose steps, Check yourself, Recap. Each step is a heading, two or three short paragraphs at most, and one action. A **Continue** button opens the next step. The step list at the top jumps anywhere, and **Show all steps** opens the whole lesson, so nothing is locked for a judge. Without JavaScript every step shows.
- **Authors mark steps** in the Markdown with `<!-- step: Heading -->`, and place the figure with `<!-- figure -->`. Instructions go right above the figure as a numbered list of what to try, not paragraphs. Explanation goes in a later step, after the learner has tried it.
- **Predict is a choice.** `predictChoices` turns the opening question into two to four tap targets. Each choice branches to its own one-line reply that sends the learner to the test, without giving the result away. Never graded. The recap repeats the guess and asks if the figure agreed.
- **Wrong answers branch.** A wrong multiple-choice answer shows "Not quite" with **Try again** or **Show the answer**. The answer and why stay hidden until one of them. Only the first answer earns XP.
- **Motion marks progress, quietly.** A small pop on the right answer, the reveal sliding in, XP rising. A wrong pick only fades in its ✗ mark: still no shake or buzzer. All of it is off under `prefers-reduced-motion`.
- **Recap ends in a choice:** the takeaway, then "Where to next?" with Up next first and the mechanism links as other paths.

## Lesson routes and stepper (2026-11-24)

Tools and Ethics share numbered lesson tiles with a hook question, a small drawing of the activity, and saved progress. The meter counts published lessons, and the first unfinished lesson already started takes priority for the single primary action. Each tile keeps check counts, verification dates, and links to supporting lessons in Details.

Guided lessons show one stage or check at a time. The segmented stepper names each step on desktop and uses numbers on phones. Show all steps restores the full reading view, which also works without JavaScript and in print. Answer feedback counts up earned XP when motion is enabled. The recap uses saved first answers and rulings to show the result and leads to the next lesson.

## 2026-11-24 · Site backgrounds

The page shell uses light and dark linework. Waves mark Home, a branching network marks Fundamentals, prompt brackets mark Tools, and speech bubbles mark Ethics. Puzzles uses stacked boards, while individual puzzles and lesson review use a path of checkpoints. Other pages use ruled notebook lines (circuit traces were removed: 6.4 bans circuits). The lines are painted only in the side margins beside the page column, never behind text, so phones show none. The lines settle into place on load. Reduced motion keeps them still, and forced colors hides the decoration.

## 2026-11-26 · Learning route

At the team lead's request, the Fundamentals learning path and the Progress module map became one winding route with a practice stop after each lesson that has puzzles. Hairline nodes sit on paper, with ✓ for done and a second ring in the accent color for the next stop. The connector is solid up to the current stop and dashed after it. On phones the nodes weave in a narrow lane with labels in one column. On wide screens the Fundamentals rows read left to right, and the connector returns between rows. [Fundamentals atlas](fundamentals-atlas.md#winding-route--2026-11-26)

## 2026-11-27 · Retheme: Studio White & Highlighter / Pitch Black & Canary

The site now takes the palette of the team's Jarvis app, so it reads calm rather than like an "AI product". Light is white paper, slate ink (`#0F172A`) and highlighter yellow (`#FDE047`). Dark is pitch black (`#050505`) with pure canary (`#FFE135`). Yellow fills always carry dark ink. Accent text and lines use `#785A00` in light so they pass WCAG AA. Chart series get their own quiet ink blue so figures don't all turn yellow. The Home graph-paper lattice, radial glow, traveling tokens and decorative status dots are gone: flat surfaces, hairlines and quiet shadows only. The site backgrounds described on 2026-11-24 are no longer in the code. Fonts are unchanged (Atkinson Hyperlegible). Tokens and rules: [design-system.md](design-system.md#color).
