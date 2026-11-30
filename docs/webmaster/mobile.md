# Webmaster: mobile first

The site is **designed and built at phone width first**, then enhanced for larger screens. This is a build rule, not a QA step at the end.

- The audience is high school students, and many of them will open the site on a phone.
- The top Function and Compatibility score requires a site that is usable on mobile.
- Judges will likely score on a laptop. So mobile-first never means desktop-later. The `1366×768` Chromebook view and wide desktop views must look *designed*, not stretched.

Every interactive must pass the last question of the philosophy test in the [PR template](../../.github/pull_request_template.md): *built at 360px first, works one-handed on a phone?*

## Target screens

| Width | Device | Role |
| --- | --- | --- |
| **360 × 640** | small Android | **base design width**: every layout starts here |
| 390 × 844 | current iPhone | primary phone check |
| 320 | old/small phones, zoomed text | must not break (no overlap, no horizontal scroll) |
| 768 | tablet / phone landscape | first enhancement |
| **1366 × 768** | school Chromebook | primary desktop check; three sections above the fold on Home |
| 1440+ | desktop | max content width, no stretched lines |

CSS is written min-width up: the base styles are the phone styles, and each breakpoint only adds. A breakpoint that *repairs* a broken phone layout is a bug.

## Layout rules

- **Single column at base.** Side-by-side layouts (matched pairs, autopsy + evidence, margin notes) appear only at widths where both sides are readable.
- **No horizontal page scroll, ever.** Wide data (the tool matrix) becomes cards on phones, or a contained scroller with a sticky first column. It never widens the page.
- **Line length** stays comfortable at every width (cap the measure on desktop).
- **Margin source notes** become numbered inline markers on phones. Tapping one expands the note in place. Nothing depends on hover.
- **Images and figures** are responsive (width descriptors, modern formats), with fixed aspect ratios so nothing shifts while loading.

## Navigation on phones

- **Bottom tab bar** (thumb reach): `Learn` (the three sections), `Progress`, `Cheat Sheet`, `References`. About lives in the footer on every page, so everything stays one tap away.
- **Compact top bar:** the site name plus a three-segment progress meter (one segment per section, `done of shipped`). Tapping it opens a sheet with per-section counts.
- **Running head** shortens to `Ethics · 2/4` on phones.
- **Desktop** gets the full header with section names and counts. Same information, different layout.

## Home on a phone

**Current order (2026-11-26).** The Workbench Home ([PR #73](https://github.com/rebanto/tsa-web-26-27/pull/73)) replaced the order below, which predates the rework ([PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53)). At 360px, measured in headless Chrome:

1. the sentence ("Train a model. Then catch it."), Get started (Continue once you've begun) and See sample progress
2. Teach the Model: four reviews, a model that trains as you tap
3. Your route: the stop before, the next stop and the one after, with "x of y lessons finished"
4. On the Bench, with the daily puzzle
5. Choose a section: name, sub-question and live `done / total`, then the course-map preview
6. AI puzzles
7. the warm-up (4 cards, one at a time, then "You got N of 4 right")

The three sections are one tap away from the first screen through the phone tab bar, and their counts are in the header on wider screens.

*Original plan, superseded:* sentence → compact three-section strip → the 15-second warm-up with the dial → the full foldout syllabus → Preview Sample Student Profile, with the warm-up beside the syllabus above the fold at `1366×768`.

## Touch and input

- **Tap targets ≥ 44 × 44 px**, with ≥ 8px between targets.
- **The check bar:** while a check is active on a phone, the answer/continue buttons sit in a sticky bar at the bottom, in thumb reach, above the safe-area inset. The same component docks inline on desktop.
- **Every drag has a tap alternative** (and a keyboard one): tap to select, tap to place, or step buttons. Figures set `touch-action` so a drag inside a figure never fights page scroll. Page scroll is never hijacked.
- **No swipe-only and no hover-only interactions.** Tooltips open on tap.
- **Bottom sheets** for secondary panels on phones: evidence cards, glossary previews, source details. They are dismissible by button, `Esc`, and tapping outside, and they trap focus correctly.
- **Text inputs ≥ 16px** (stops iOS auto-zoom), with the right `inputmode`. Layouts handle the on-screen keyboard (`visualViewport`), so the tokenizer's tiles stay visible while typing.
- Portrait and landscape both work. Respect `env(safe-area-inset-*)`.
- Keyboard shortcuts (`1`–`4`, `Enter`, `Space`) stay for desktop. Touch never depends on them.

## Performance on a phone

Measured on a mid-range Android over throttled 4G, not only on a laptop. Real measured numbers go in the QA log, not on slides until measured.

- **Targets:** Core Web Vitals "good" thresholds on mobile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (cite web.dev when we quote them).
- **JS budget per page,** enforced in CI from WP1.2. Starting proposal: ≤ 150 KB compressed for the initial load of any page, excluding a figure's own lazy chunk. Tune it once the stack is chosen. Raised to ≤ 155 KB on 2026-11-29 for the adaptive engine (main was at 148.4 KB; the engine itself loads lazily).
- **Every figure renders its worked starting state without its heavy code.** Heavy assets (the tokenizer vocabulary, recorded probability files, the classifier dataset) load after first paint or on first interaction. The static worked state is real precomputed output, never a spinner.
- **Fonts:** one text face plus one mono, subset, at most a few files, `font-display: swap`.
- No layout shift from late-loading fonts, images or the progress meter (reserve space).

## Every P0 figure, on a phone

Whoever builds a figure builds its phone layout first. The desktop layout is the enhancement.

| Figure | Phone (360px) | Desktop enhancement |
| --- | --- | --- |
| Home warm-up | one card at a time, dial in check bar, readout after card 4 | 4 cards in a row beside the syllabus |
| `4.1` Sort + 3 eras | tap a card, then tap `Rules` / `Learned`; eras as a 3-segment tab, chat input pinned above the keyboard | bins visible side by side; eras side by side |
| `4.2` Classifier + Break It | square chart, full width; tap a point to inspect and flip a label; table offers the same action; 2×2 Break It grid; predict then Run inline, with before-and-after scores repeated at the result | controls beside the chart; point buttons work with the keyboard |
| `4.3` Tokens + Token Tax + fan | input on top, tiles wrap below, token IDs behind a toggle; Token Tax as 4 stacked bars; next-word "fan" as vertical ranked bars | IDs shown inline; fan drawn as a fan |
| `4.4` Context window (P1) | window size as a 2-choice segmented control, `Next message` and `Start over` side by side, a one-line window meter, the chat stacked oldest first with wrapping token tiles; outside tiles dashed and struck through, each message tagged `Partly outside` or `Forgotten — outside window`; `Restate the rule` switch after the last message | same, tiles wrap wider |
| `4.5` Temperature (P1) | prompt as a 3-choice segmented control (labels wrap to two lines, 44px tall); one full-width temperature slider (44px tall, keyboard arrows) that snaps to the five recorded values, with their labels printed under the track; a one-line readout of the top token's and the rest's chances; five ranked bars plus `All other tokens` from zero, each with its percentage; `All recorded numbers as a table` and `Five recorded draws` as disclosures (the table scrolls on its own if it must) | same single column; the two sets of draws side by side |
| `4.6` Tool Guide + Matchmaker | one card per tool, sticky filter chips (task, cost, privacy); scenarios one at a time | full comparison table with filters |
| `4.7` Prompt pairs + Coach/Shortcut | `Weak` / `Strong` segmented toggle; Coach and Shortcut as two tabs of chat bubbles | matched pair side by side |
| `4.8` Hallucination Autopsy | answer full width; tap a claim to open a bottom sheet with the 3 evidence cards as tabs and `✓ ✗ ~` stamps at the bottom | answer and evidence side by side |
| `4.9` Model Detective + Redact | probes as a list of chips, sticky "probes left: 4", responses append below; redact by tapping words | probe deck beside the transcript |
| `4.10` Prompt injection patch bench (P1) | three system-prompt versions as a 3-choice segmented control; the active prompt as a short monospace block with the changed lines marked; four test messages as full-width rows, each opening its recorded reply below with a `✓`/`✗` result for “kept the key” and “still helped”; a 4-row scoreboard per version under the replies | same single column, scoreboard as a 3 × 4 table beside the replies |
| `4.11` Human or AI? + case | one excerpt at a time, dial in check bar; case fold as a vertical timeline | same sequence with the dial and action inline |
| `4.12` Fakes & consent | fictional text-only consent decision and FCC case, evidence revealed one fact at a time | same sequence with room for longer evidence |
| `4.13` Air Canada | case fold as a vertical timeline; lenses as chips | same, with facts and lenses side by side |
| `4.15` Bias in the data (P1) | three case files picked from a radio group (44px targets with 8px between them); COMPAS: a `ProPublica's count` / `Northpointe's count` switch over two pairs of full-width bars, then the two groups' count tables stacked, with the cells each side divides by shaded; essay gaps as bars left or right of a zero line; token counts as 4 stacked bars; every value printed as text | the two count tables side by side; bars capped at 40rem |
| `4.16` Energy & privacy receipt (P1) | two parts picked from a radio group (`1 · Energy`, `2 · Your data`; 44px targets with 8px between them). Energy: a 3-way task picker, then one row per estimate on a shared log scale (0.01–1,000 Wh, gridline labels under the last row); the picked task's dots in the accent color, the others faint; what it measured and its credit open under the picked rows; the phone charge as a square ink mark; every value printed as text. Data: a `Personal account` / `School account` switch over one card per product, four facts as stacked label-and-answer pairs, then `Checked on` with links to each policy page | facts as two columns (label beside answer); rows capped at 40rem |
| `4.20` Pixels & filters | draw on a 16 × 16 touch grid or use the keyboard, then step the filter beside its output map. Open numeric tables for individual results | drawing and controls side by side, with filter maps in a row |
| `4.30`–`4.34` Supervised learning (F12–F16) | one control per figure (full-width slider, button or select) above a one-line live readout; line fits as a full-width chart with a `Values on the plot` table; the tree as a nested list; the book vote as a 4-column table that fits 360px without breaking words | same single column, chart capped at 460px |
| `4.40`–`4.46` Neural networks and language models (F17–F23) | tap a prediction to unlock the controls; charts and recorded replies stack; wide tables scroll inside keyboard-focusable regions | charts and recorded replies can sit side by side; the lesson text stays in one column |
| `4.70`–`4.73` Unsupervised and reinforcement learning (F39–F42) | one select and one button above a one-line live readout; the cluster tree as a full-width chart with a `Merge distances as a table` disclosure; the sensor readings as a 4-column table; the robot grid as a 3 × 2 table with arrows and the route highlighted; the prize machines as a 4-column table | same single column, chart capped at 32rem |
| `4.60`–`4.66` Search, planning and evaluation (F32–F38) | save a prediction, then use a slider, tap the blocks or board, or choose an option. The maze, charts and tables fit the lesson column. Readouts give the route length, moves, scores or errors in text. | the game board sits beside its readout, and both curve charts sit side by side |
| `4.80`–`4.82`, `4.90` Tools and Ethics additions (T6–T8, E7) | T6 and T7: one full-width select above stacked cards; each T7 value is a right-aligned link to its source, and the sorted measure is bold. T8: each prompt in monospace with a full-width `Pick` button; the reply opens in a provenance card. E7: the shared case fold, one fact and decision at a time | same single column, capped at the lesson width |
| `4.14` Class AI Policy | rules as stacked switches with one-line descriptions; stress tests one at a time, then a summary; copy-to-clipboard disclosure; print/share the policy | rules and stress-test results side by side |
| Progress | widgets stacked; badges in a 3-column grid | 2×2 widget grid |
| Mixed Practice (P1) | one item at a time in the reading column, a 5-dot round meter, `Check` in the docked check bar; summary as a stat and a ✓/✗ list with lesson links | same single column |
| References | filter chips, one source per row, tap to expand | filters in a sidebar |

## Testing

- **Real devices, weekly:** at least one iPhone (Safari) and one mid-range Android (Chrome) on the team. Emulators don't replace them.
- **Every PR that changes UI** includes a 360px screenshot and a `1366×768` screenshot (PR template).
- **Final QA sweep** (WP8.2, Nov 28–30) covers 320 / 360 / 390 / 768 / 1366×768 / 1440 in Chrome, Firefox, Edge and Safari (iOS Safari included), plus a one-handed pass through every P0 lesson on a phone.
- **Device pass, 2026-11-26: Chrome device emulation, not a physical device.** The team lead decided on 2026-11-26 to use headless Chrome device emulation instead of emulators or physical devices. Browser QA stays Chrome-only. The pass covered five touch profiles: 393×852 @3, 375×667 @2, 360×800 @2, 412×915 @2.625 and 768×1024 @2. Two keyboard-only Chromebook sizes were also covered: 1366×768 and 1280×800 @1. Each profile ran every lesson to the end, the exit path and both spine paths (timed), Bench, Puzzles, the Details sheet and the tab bar. Every page was also checked in portrait, landscape, 200% zoom, dark mode and reduced motion, plus an accessibility-tree and axe pass. Results, fixes and what emulation can't show (real touch hardware, Safari's engine, the native keyboard, screen-reader speech) are in the [QA log](qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26).
