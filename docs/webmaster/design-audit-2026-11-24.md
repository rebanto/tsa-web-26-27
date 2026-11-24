# Design audit, 2026-11-24

Night-before design pass on current `main` (`018edc8`). Team lead's ask: everything beautiful, easy to understand, intuitive, not cluttered, compared against industry practice, with the "vibe-coded" tells removed.

**Method.** `npm run build` + `astro preview`, then puppeteer-core driving system Chrome (Chrome only, per the team lead) at **360×800** and **1366×768**: every route full page, plus scripted states: each lesson's first step, second step and *Show all steps*; a wrong-answer reveal and *Show the answer* (F2); the Home warm-up before and after a check; Progress empty and sample; Mixed Practice start, mid-round reveal and summary. No horizontal overflow on any route at either width; no console errors outside the intentional 404. Browser emulation only: no real-phone or student testing tonight.

What changed tonight (P0, design-system level) is listed in [§5](#5-p0-fixed-tonight). Everything page-specific is in [§6](#6-p1p2-punch-list-by-area) for other agents to pick up. Before/after screenshots: [screenshots/design-pass/](screenshots/design-pass/).

## 1. Verdict in one paragraph

The redesign is already doing most things right: warm paper and ink, one accent, hairlines instead of boxes, one reading column for lessons, a real type scale and spacing scale in `tokens.css`, honest charts, no gradients, no emoji, no decorative icons, no centered-everything hero. What still reads as unfinished or "generated" is **drift between components that should be one component**: four different disclosure looks, three different section-index page heads, mono type used as decoration on some labels, keyboard hints printed on every question on desktop, a current-step accent rule that runs through the text it marks, and a course map that brings back the retired graph-paper background and an ink-filled button style nothing else uses. Fixing the drift is higher value than adding anything.

## 2. Research: what good looks like

### Principles

| Source | What it asks for | Where it bites here |
| --- | --- | --- |
| [NN/g, 10 usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | #4 consistency and standards; #8 aesthetic and minimalist design ("every extra unit of information competes with the relevant units"); #6 recognition over recall | Four disclosure styles; "Predict" said three times on lesson step 1; keyboard hints on every check |
| [Refactoring UI](https://www.refactoringui.com/) (Wathan & Schoger) and [7 practical tips for cheating at design](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886) | Hierarchy from weight and color before size; de-emphasize secondary text instead of emphasizing primary; fewer borders, use spacing/background; a constrained spacing and type scale chosen up front | Option rows and predict rows outlined in the darkest control gray; mono labels add a third "voice" |
| [Material 3 type scale](https://m3.material.io/styles/typography/type-scale-tokens) and [Apple HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography) | A small named set of roles (display/headline/title/body/label), each used for one job | Page titles range 40–50px across sibling pages; eyebrow role has three looks |
| [WCAG 2.2 what's new](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/): 2.4.11 Focus Not Obscured, 2.5.8 Target Size (24px min; the team's own rule is 44px) | Focus visible and unobscured; targets large enough | Sticky header covers element-focused checks in scroll-into-view (`scroll-margin` exists, keep it); stepper wraps on phones because every step is a 44px target |
| [WAI-ARIA APG: Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | Same pattern, same keyboard behavior, everywhere | Native `<details>` and `<dialog>` are used well; tab-like switches are toggle buttons (see §4) |

### Learning products

Patterns below come from these products' public pages and the team's earlier research (`visual.md`, `design-references.md`); they were not re-captured in a browser tonight.

- **[Brilliant](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)**: one idea and one action per screen; feedback right under the action; a quiet progress strip, not a dashboard. Our guided steps already follow this. The remaining gap is noise around the action (key hints, a second "Back to section" link, the step name repeated).
- **[Khan Academy](https://www.khanacademy.org/)**: mastery shown as a grid of small squares per skill; one primary "Start/Continue" per unit. Progress's section bars and Home's one "Start lesson 1" button match; Progress's "Next up" box floats between unrelated blocks.
- **[Duolingo](https://www.duolingo.com/)**: one big check button docked at the bottom on phones, the answer panel slides up with right/wrong color *and* text. Our check bar does this; the reveal panel is good.
- **[Codecademy](https://www.codecademy.com/)** / **[Exercism](https://exercism.org/tracks)**: a syllabus is a plain numbered list with status and one call to action; track pages share one header anatomy (title, one-line description, progress, primary action). Our three section index pages each invent their own header, which is the clearest inconsistency on the site.
- **[Distill](https://distill.pub/guide/)** and [explorable explanations](https://blog.ncase.me/explorable-explanations-4-more-design-patterns/): a figure has one caption with a number, sits in or just outside the text column, and its controls look like the page's controls. Our figures follow this; the "Enlarge figure" button floating on the right edge above each figure is the one stray element.

### Guides on the "vibe-coded" / AI-generated look

Sources: [The Fountain Institute, 7 signs a UI has been vibe coded](https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui); [UX Collective, How to de-slopify your designs](https://uxdesign.cc/how-to-de-slopify-your-designs-4c40c57c1dc9); [MindStudio, avoid vibe-coded landing pages](https://www.mindstudio.ai/blog/avoid-vibecoded-landing-pages); [Three design principles that strip the AI smell off a vibe-coded page](https://ice-ice-bear.github.io/posts/2026-04-15-vibe-coding-design/); [anti-AI-slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list.md); Kole Jain's videos already cited in [philosophy.md](philosophy.md#sources). These are practitioner opinion, not research; they agree with each other and with our philosophy.

| Tell | Status here |
| --- | --- |
| Purple/blue gradients, glassmorphism, glow | **None.** |
| Emoji or icons as decoration, icon-plus-headline feature grids | **None** on Home. Atlas branch "marks" (`AI`, `ML`, `NN`, `Aa`, `CV`, `↗`, `EV`) are decorative letter-icons; P1. |
| Everything in identical bordered cards, card in card | Mostly avoided. Remaining: option rows outlined in `--control` (the darkest line, meant for unlabeled controls); atlas branch cards and nodes; Ethics profile chips. |
| Centered-everything hero | **None.** Home is left-aligned with the warm-up beside it. |
| Too many font sizes/weights | Scale is disciplined in tokens; drift is in page titles (40/46/50px on sibling pages) and a third "voice" from mono labels. |
| Inconsistent spacing and radii | Tokens are good; drift in the atlas (its own 44px, 999px, unscaled values) and the stepper's inset. |
| Low-contrast gray text | Contrast is tested (`tests/contrast.test.ts`); `--ink-muted` passes AA. Fine. |
| Decorative badges/pills | Status pills only after answers. Fine. |
| Filler copy | Copy is concrete. One missing space on About ("record.Read"). |
| Generic, averaged anatomy (same block repeated) | The real risk here is the opposite: **the same job built three ways** (disclosures, page heads, eyebrows). |

## 3. Page-by-page

Each page: what works, what's cluttered/confusing/inconsistent. Priorities: **P0** = fixed tonight in this PR (see §5), **P1**/**P2** = listed in §6.

### Home (`/`)
- **Works.** One sentence, three parts with counts, the warm-up beside them at 1366 and directly below at 360, one filled button, then two featured stories. Matches `mobile.md`'s order. Warm-up feedback is clear (✓ Right, +100 XP, one sentence why).
- **Issues.** Warm-up's "Check answer" says "Choose how sure you are" underneath when disabled: good, keep. Two eyebrows ("The working, shown", "Why the working matters") in a different style from the rest of the site's eyebrows (P1). The detector-crowd stage is a heavy block of 91 pictograms at 360 (P2: check that it earns its height on phones). "Read the Ethics cases" link sits 8px right of the paragraph edge at 360 (P1).

### Section index pages
- **Fundamentals (`/fundamentals/`, Aarav's atlas).** Works: real search, map and list views, a keyboard-reachable tree, a clear "Open lesson" primary. Issues: the H1 says **"AI mastery"** while the nav, breadcrumb and footer say *Fundamentals* (P1, needs Aarav); 7 branches/54 course outlines of which 4 lessons exist, so the first screen is mostly "Planned" (P1, content decision); mono used for the breadcrumb, "Course / Lesson available" and "0/1 lessons complete" (**P0**); the map viewport uses the **graph-paper grid** that `tokens.css` retired (**P0**); "Map / List" switch is an **ink-filled** button style used nowhere else (**P0**); branch cards and map nodes are bordered boxes with letter icons (P1).
- **Tools (`/tools/`).** Works: a real comparison table on desktop, stacked rows on phones, dates for tool facts. Issues: page head is a sticky sidebar with a 40px title while siblings use 50px (P1); "Fig. 2.1" in mono as the row lead on phones takes a full line (P2).
- **Ethics (`/ethics/`, Aarav's index).** Works: the calmest page on the site; question-first rows, one primary, completion text. Issues: its "Five questions" disclosure uses the browser's ▶ marker, not the shared chevron (**P0**); `01`…`05` in mono is the only zero-padded numbering on the site (P2).

### Lessons (all 13)
- **Works.** Guided steps, predict-as-choice with a branch reply, one figure per lesson with a numbered caption, takeaway card, mechanism links, prev/next. Wrong answers branch ("Not quite" → Try again / Show the answer).
- **Issues, all lessons (shared components):**
  - The current check's accent rule is an `inset` box-shadow on a block with no left padding, so it **runs through the first letter of each line** and is broken into dashes by the white option rows (**P0**, `components.css`).
  - "Keys: 1–3 choose · Enter check" printed on **every** check on desktop, contrary to `visual.md` ("keyboard hints appear only while a keyboard user is inside a check") (**P0**).
  - Option rows and predict rows are outlined in `--control` (3:1, meant for controls that have no text label) instead of `--rule-strong`; every question reads as a stack of heavy boxes (**P0**, tokens' own rule).
  - The step list is inset 4px and "Show all steps" 8px from the title's left edge (**P0**); on phones a 7-step lesson wraps "7 Recap" onto a second line (**P0**).
  - Step 1 says "Predict" three times (step list label, "Step 1 of 6", heading). On phones the step list label is dropped tonight (**P0**); the kicker/heading pair stays (needed in *Show all steps*).
  - "Back to Fundamentals" link duplicates the breadcrumb and prev/next (P1).
  - "Enlarge figure" floats alone at the right edge above each figure; it belongs in the caption row (P1).
  - The check reveal's meta line ("Practice: no XP, and your Progress calibration chart stays as it was.") is set in **mono** (**P0**).
- **By part:** see §6.

### Progress (`/progress/`)
- **Works.** Real numbers with the formula under XP, honest calibration chart with `n` and a too-early message, sample ribbon, badges with criteria.
- **Issues.** Three disclosure looks on one page: "How XP is counted" (accent text), "Show as a table" (button), "Back up or move your progress" (accent heading + chevron) (**P0** for the backup title and the two `pv-details`). "Next up" is a gray box floating between the stats and *By section* (P1). Badge grid uses ~60% of the width at 1366 (P2). Ethics profile chips are bordered boxes (P2).

### Mixed Practice (`/practice/`)
- **Works.** Start → five dots → item → reveal → summary with ✗/✓ list, lesson links and a confidence table. Practice explains it earns no XP.
- **Issues.** Reveal meta in mono (**P0**, shared). Confidence table numbers in mono beside text-face labels (**P0**: tables use tabular text figures). In sample mode the header shows the sample's XP but Practice says "Nothing to practice yet" (P1, behavior: either practice the sample's answered checks or say "Practice uses your own answers").

### Cheat Sheet, References, About, 404
- **Cheat Sheet.** Works: takeaways in order, A–Z terms, print. Issues: on desktop the takeaway grid leaves the right 40% of the page empty (P2); jump links and in-section links are two rows of small accent links (P2).
- **References.** Works: filters, search, counts, "Used in". Issues: 12,500px tall at 1366; collapse each group after N rows or group by lesson (P1). Filter chips are pills (the only pills on the site besides the dial) (P2).
- **About.** Works: definition list of facts. Issues: missing space "on record.Read the recording method" (**P0**, one character).
- **404.** Works: the fake chatbot answer with ✗ stamps is the site's one budgeted surprise and it's good.

### Header, footer, nav
- **Works.** One-row desktop header with counts; phone top bar with a three-segment meter and a bottom tab bar; footer with the AI-output switch.
- **Issues.** Desktop header puts `0 XP` after a vertical divider next to the section links, so it reads as a fourth nav item (P1: move it right, beside Progress, or drop it on pages other than Progress). Footer link groups are 36px apart vertically (tap-sized) on desktop too (P2).

## 4. Component-library experiment

**Question.** Would accessible headless primitives ([React Aria Components](https://react-spectrum.adobe.com/react-aria/components.html), [Radix Primitives](https://www.radix-ui.com/primitives), [Ark UI](https://ark-ui.com/)) make the hand-rolled controls better or more consistent? A styled kit like [shadcn/ui](https://ui.shadcn.com/docs/installation) is out: it is copy-in components built on Tailwind utility classes, and the team's rule is no Tailwind and no wholesale restyle.

**What's hand-rolled today, and how weak it is.**

| Pattern | Current build | Verdict before testing |
| --- | --- | --- |
| Dialog / sheet | Native modal `<dialog>` (`Sheet.tsx`, `FigureZoom.tsx`): browser focus trap, `Esc`, inert page | Already the platform primitive. A library adds JS for the same behavior. |
| Disclosure / accordion | Native `<details>`, now one shared `.disclosure` style | Zero JS, works without JavaScript. Keep. |
| Segmented control / dial | Native radios in a `fieldset` | Correct semantics and arrow keys for free. Keep. |
| Tooltip / popover | Not used (glossary terms link to the Cheat Sheet) | Nothing to replace. |
| **Tabs** (F3 activities, Tool Guide tasks, atlas Map/List, T2 Coach/Shortcut) | Toggle buttons (`aria-pressed`) and `hidden` panels; T2 has vanilla `role="tab"` | **The one weak spot:** a control that switches panels reads as a tab set, but here it has no arrow keys or roving focus. |

**Prototype.** Branch [`t3/design-pass-headless-experiment`](https://github.com/rebanto/tsa-web-26-27/tree/t3/design-pass-headless-experiment): F3's "Split text / Compare languages / Predict a token" switch behind one interface (`src/figures/activity-tabs/`), built four ways with every panel kept mounted (typed text must survive a switch). Libraries pinned to releases at least two weeks old: `react-aria-components@1.22.1`, `@radix-ui/react-tabs@1.2.1`, `@ark-ui/react@5.40.0`. Each variant: production build, `check:budget`, axe-core 4.14 on the figure (WCAG 2.0–2.2 A/AA + best practice), and a real-keyboard script in headless Chrome after hydration (focus first trigger → `ArrowRight` → `Enter` → `End` → `Home` → `Tab`), plus a type-switch-return state check.

| Variant | F3 initial JS (150 KB budget) | Δ | axe | Arrow/Home/End | `Tab` from the list | State kept | Visual fit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Native toggles (today) | 113.6 KB | — | 0 violations | none (each button is a tab stop) | next button | yes | — |
| React Aria Components | 143.5 KB | **+29.9 KB** | 0 | yes, automatic activation | into the panel | yes | identical (takes `.button`) |
| Radix Tabs | 123.1 KB | +9.5 KB | 0 | yes (manual activation as configured: arrows move focus, `Enter` selects) | into the panel | yes | identical |
| Ark UI Tabs | 126.6 KB | +13.0 KB | 0 | yes, automatic activation | into the panel | yes | identical |

**Finding: don't adopt tonight.**

- The libraries work: all three gave correct APG tab behavior, passed axe, kept state and accepted our classes with no restyle.
- They don't change what a judge or student sees, and the current toggle-button pattern is valid ARIA (also axe-clean). The gain is arrow-key navigation for keyboard and screen-reader users on about four controls.
- Cost: React Aria leaves F3 only 6.5 KB under the budget, too close for the heaviest lesson. Radix is the cheapest at +9.5 KB per page that uses it, plus a new dependency to audit and keep current before the February freeze.
- Dialogs, disclosures, radios and the dial already use native elements, which get their accessibility from the platform with no extra JS. A library there adds code, not behavior.

**Recommendation (P1, after the competition build is stable):** give the four tab-like switches APG tab behavior with one ~40-line shared roving-tabindex helper (T2 is an `.astro` figure with vanilla JS, so a React primitive can't cover it anyway), or `@radix-ui/react-tabs` for the React ones if the team accepts +9.5 KB. Re-run `npm run check:budget` and the keyboard script after either change.

## 5. P0: fixed tonight

Shared components and tokens only. No lesson text, checks, scoring, progress events or recordings changed. Screenshots are `screenshots/design-pass/<area>-<width>-before.jpg` and `-after.jpg` (before = `main` at `37b92fa`).

| # | Change | Files | Principle | Screenshot |
| --- | --- | --- | --- | --- |
| 1 | The current check's accent rule moves into the gutter (3px, 12px left of the column) instead of an inset shadow that ran through the first letter of every line and was broken up by option rows | `src/styles/components.css` | Edges and alignment (philosophy §6) | [before](screenshots/design-pass/check-1366-before.jpg) / [after](screenshots/design-pass/check-1366-after.jpg); [360 before](screenshots/design-pass/check-360-before.jpg) / [after](screenshots/design-pass/check-360-after.jpg) |
| 2 | "Keys: 1–3 choose · Enter check" only appears while a keyboard user is inside the check, on the counter's row, so nothing shifts | `components.css` | `visual.md` "Say each thing once"; NN/g #8 | same as 1; [reveal before](screenshots/design-pass/reveal-1366-before.jpg) / [after](screenshots/design-pass/reveal-1366-after.jpg) |
| 3 | Step list lines up with the title's left edge, as does "Show all steps"; a 7-step lesson fits one row at 360 (numbers only on phones, since the step heading right below names the step) | `src/styles/guided-lesson.css` | Alignment; say each thing once | [360 before](screenshots/design-pass/lesson-top-360-before.jpg) / [after](screenshots/design-pass/lesson-top-360-after.jpg); [1366 before](screenshots/design-pass/lesson-top-1366-before.jpg) / [after](screenshots/design-pass/lesson-top-1366-after.jpg) |
| 4 | Predict choices use `--rule-strong` like option rows (they're labelled by their text); the radio keeps the `--control` ring | `guided-lesson.css` | `tokens.css` border roles; Refactoring UI "fewer borders" | same as 3 |
| 5 | One disclosure: Ethics "Five questions", atlas "How this map works", Progress "How XP is counted", Practice "How practice counts" and T1's tool details use the shared `.disclosure` chevron instead of the browser ▶ or accent text | class names only in `EthicsLearning.tsx`, `CourseAtlas.tsx`, `ProgressView.tsx`, `PracticeRound.tsx`, `ToolBrowser.tsx`; `progress.css`, `course-atlas.css`; test regex loosened in `tests/reference-features.test.ts` | Consistency (NN/g #4) | [before](screenshots/design-pass/ethics-index-360-before.jpg) / [after](screenshots/design-pass/ethics-index-360-after.jpg) |
| 6 | No decorative mono: reveal meta lines ("+100 XP", "Practice: no XP…"), counts inside sentences, Practice's confidence table and the atlas's eyebrows, node labels and course state use the text face. Mono stays for code, token IDs, recorded output and figure numbers | `LessonChecks.tsx` (class names only), `PracticeRound.tsx`, `course-atlas.css` | `visual.md`: mono only where the content calls for it | reveal and atlas pairs |
| 7 | Atlas (Aarav's structure and content unchanged): map on the shared sunk stage instead of the retired graph-paper grid; Map/List is a joined segmented switch with the accent-wash selected state instead of an ink-filled button; text-labelled boxes use `--rule-strong` on `--paper-raised` | `src/styles/course-atlas.css` | `tokens.css` (graph paper retired; accent marks the selected state); one filled button per view | [before](screenshots/design-pass/atlas-1366-before.jpg) / [after](screenshots/design-pass/atlas-1366-after.jpg) |
| 8 | About: missing space in "on record. Read the recording method" | `src/pages/about.astro` | Copy polish | — |

Verified after the changes: `npm run ci`, no horizontal overflow at 360 or 1366 on any route, no console errors, and the same scripted states as the audit.

## 6. P1/P2 punch list, by area

Each item: file → change → why (principle). Claim an item by putting your name after it in a commit.

### Home
- ~~**P1** `src/components/home/*` + `src/pages/index.astro`: make "The working, shown" and "Why the working matters" use `.eyebrow` like every other small label.~~ Checked in the home-chrome pass: both already are `.eyebrow` and render with its computed style; the accent "kickers" (`.gstep__kicker`, `.path-part__kicker`) are the ones that differ, and they're outside Home. *Consistency (NN/g #4).*
- ~~**P1** `DetectorCrowd.astro`: align "Read the Ethics cases" with the paragraph's left edge at 360.~~ Done (home-chrome pass): the link is its own full-height line after the figure, flush left, same shape as the token figure's link, and now opens the false-accusations case (E1) directly. *Edges and alignment; information scent.*
- ~~**P2** `DetectorCrowd.astro`: at 360 the 91-figure crowd is ~360px tall.~~ Done (home-chrome pass): it was already 13 per row; the key (18 / 71 / 2) now comes **before** the crowd, so the counts read first and red has a meaning before the reader scrolls through it. Kept the crowd: it is the one image on Home that makes the stakes felt. *Key before data; aesthetic and minimalist design.*
- Done (home-chrome pass): "Start lesson 1" sat at the fold at 1366×768 (half visible). The page head is now sentence → one line ("No account needed. Your progress stays in this browser.") → the one primary action and the sample link → the three sections → the warm-up. *Page-head anatomy (§7); one primary action per view.*

### Lessons, shared
- **P1** `LessonView.astro`: drop "Back to {section}" (the breadcrumb and prev/next already go there), or merge it into the prev/next row. *Say each thing once.*
- **P1** `FigureZoom.tsx` / `figure-zoom.css`: put "Enlarge figure" in the figure's caption row (right-aligned, quiet button), not floating above the stage. *One framed object per lesson; alignment.*
- **P1** `components.css` `.lesson-step[data-step="upcoming"]`: upcoming checks render muted but unchanged; consider collapsing their option rows behind the step's Continue in guided mode so the page shows one question at a time. *Brilliant/Duolingo: one action on screen.*
- **P2** `LessonView.astro` margin notes: long italic citations in a narrow column wrap to 10+ lines at 1366 (F3, E1). Show author, year, title only; the full entry is on References. *Answers come to you, briefly (philosophy §3).*

### Lessons, Part 1 Fundamentals
- **P1** F1 eras: chat inputs and era tabs: use the shared segmented control styling (`.segmented`) for era switching. *One system.*
- **P1** F2 classifier: Break It options are bordered cards inside the stage; use `.mc-option`-style rows or a radio list. *No box in a box.*
- **P1** F3 activities, T1 task filter, atlas Map/List, T2 Coach/Shortcut: give panel switches APG tab behavior with one shared roving-tabindex helper (measured options in §4).
- **P2** F4 context window: check the window meter label sizes match captions.

### Lessons, Part 2 Tools & Techniques
- **P1** T2: the Coach/Shortcut tabs are hand-rolled vanilla tabs with `role="tab"`; verify Home/End keys and that the panel is focusable. *APG tabs.*
- **P2** T3 Evidence Desk: three nested levels (stage → claim list → evidence cards) at 360; flatten the evidence cards to hairline-separated rows.

### Lessons, Part 3 Ethics
- **P1** Ethics checks: "Reveal new evidence" and "See the real outcome" are two disabled buttons stacked before anything is chosen; show only the next available action. *One primary action per view; fewer choices (Hick).*
- **P2** Lens chips: five bordered chips wrap to three rows at 360; a checklist (one per row) would scan faster.

### Progress / Practice
- **P1** `ProgressView.tsx`: move "Next up" into the page head as the one primary action (button), remove the gray box. *One primary action per view.*
- **P1** `PracticeRound.tsx`: sample-mode mismatch (see §3).
- **P2** Progress badges: three columns at ≥1200px.
- **P2** Ethics profile chips: plain list with counts right-aligned, no borders.

### Cheat Sheet / References / About / 404
- **P1** `references.astro`: 12,500px at 1366. Collapse long groups, or default the filter to the current section when arriving from a lesson.
- **P2** `cheat-sheet.astro`: widen the takeaway grid at ≥1200px or add a sticky A–Z rail in the empty right column.
- **P2** `references.astro`: filter chips → the shared segmented control.

### Header / footer / nav
- ~~**P1** `SiteChrome.tsx`: `0 XP` reads as a fourth nav item.~~ Done (home-chrome pass): XP leads the right-hand group beside Progress (where it links), set off by a hairline, and appears only once there is some, on phones too. The live accent bump is unchanged.
- Done (home-chrome pass): three axe findings in the shared header on every page: the phone meter's `aria-label` didn't contain its visible "0/14" (WCAG 2.5.3), the desktop section counts failed contrast (an `opacity: 0.85` on muted ink), and the running head sat outside any landmark. The running head is now the first thing in `<main>`, static, and a `Breadcrumb` nav on lessons.
- **P1** `CourseAtlas.tsx`: H1 "AI mastery" vs "Fundamentals" everywhere else; ask Aarav whether the H1 should be "Fundamentals" with "AI mastery map" as the lede.
- ~~**P2** Footer: tighten link spacing at ≥900px.~~ Done (home-chrome pass): 28px rows for a mouse (`pointer: fine`), 44px for touch. "References and sources" is now "References", the same name as the header and tab bar.

## 7. Design system tightening

The tokens are right. These are the rules to hold every component to; the P0 fixes apply them.

- **Type scale (roles, not sizes).** Display `--step-5` = page titles of top-level pages (Home hero excepted); `--step-4` = lesson title; `--step-3` = section heading (h2); `--step-2` = step heading / h3; `--step-1` = question prompt, lede; `--step-0` body; `--step--1` meta, captions, eyebrows; `--step--2` only for the check counter. Weights: 400 body, 600–650 labels/headings, 700 only for h1. Nothing else.
- **Mono is for data, not decoration.** Code, token IDs, recorded model output, figure numbers (`Fig. 1.3`), chart tick labels. Never eyebrows, breadcrumbs, status lines or explanatory sentences. Table numbers use the text face with `tabular-nums` (already set on `body`).
- **Spacing.** Only `--space-*`. Within a block 8–16px; between blocks 24–32px; between sections 48–64px. No raw px in component CSS (the atlas is the main offender; P1 to tokenize).
- **Radii.** `--radius-1` small marks (keys, tiles), `--radius-2` controls and rows, `--radius-3` stages and sheets, `--radius-pill` only for switches and the dial. Nested radius = outer − padding.
- **Borders vs whitespace.** `--rule` hairlines separate groups. `--rule-strong` outlines things labelled by their own text (option rows, secondary buttons, chips). `--control` only where the border *is* the control (inputs, radio rings, switches). No background grids, no offset shadows; `--shadow-float` only on floating layers.
- **Color.** Accent for links, the current/selected thing, focus, and the one filled button. Ink-filled buttons don't exist. Status colors only after an answer and always with ✓ ✗ ~.
- **One primary action per view.** `data-variant="primary"` once per screen; everything else is the default button or a text link.
- **Component anatomy, one each:** page head (eyebrow? → h1 → lede → meta/progress → one action); disclosure (chevron + label, muted → accent when open, ≥44px row); eyebrow (`.eyebrow`: sentence case, `--step--1`, 600, muted); check (counter → prompt → options → dial/actions → reveal); figure (instructions list → stage → caption with number).
