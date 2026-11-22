# Software Development: visual directions

**Concept not confirmed:** this document develops the rated-debugging proposal. The supplied conversation also contains the discovery-based AI portal and CONNECT. [The roadmap](../roadmap.md#software-development-is-a-separate-decision) records the unresolved choice; this proposal is not evidence of team approval. Do not start Software Development implementation until that choice is recorded.

**Draft. This is a divergent list, and nothing here is decided.** The aim is to collect many options and narrow them down on paper. No code or mockups until the spec and these directions are settled. After that, a proper component system comes first, and screens are built from it.

Each idea is marked:
- **Try:** strong, and worth carrying into the component system
- **Maybe:** good but costly or risky
- **Drop:** written down so we remember why it's out

**What visuals are for in this event:** nothing on the rating form scores looks (see [README](README.md)). Visuals earn points indirectly. They make the demo readable in five seconds for a non-programmer judge, they make Complexity *visible* (a judge can't score an algorithm they can't see), and they make "software flow is constant and logical" (Technical Skill) obvious. Every idea below should do one of those.

## 0. The physical setting

This is unlike designing for a website:
- **Judges hold tablets at arm's length** in a conference room under fluorescent light. Code needs to be large (around 20px on a tablet) with high contrast.
- **Light theme for the demo.** Glossy screens show reflections worst on dark backgrounds. A paper tint alone won't fix glare, though, so test the actual tablets at the intended angle and brightness under fluorescent light, and consider matte screen protectors. Set `color-scheme: light` explicitly, so a tablet in system dark mode doesn't tint the controls.
- **Fingers, not mice.** Whole lines are tap targets (at least 44px tall).
- **Three screens at three distances:**
  - **the tablets**, at arm's length, for the players
  - **the laptop scoreboard**, about 6 feet away, for whoever isn't playing: its own scale, with big numerals, two lanes and no body text
  - **the laptop editor**, for code questions: the source files already open in tabs
- **The screen sets the puzzle length.** Demo and tablet puzzles fit without scrolling or wrapping. Twelve 44px rows alone take 528px, so about 12 lines is the working limit on an iPad. The exact line count and maximum line length (indentation included, never wrapping) get measured on the real iPads later; it isn't urgent. The spec's 25-line limit applies to laptop and desktop use.

## 1. Art direction

### 1a. The copy desk (red pen, refined)
- Code sits on a warm off-white page, and you correct it the way a copy editor corrects a proof: a mark around the line, the correction beside it.
- **Why the copy desk rather than an exam:** "a teacher marking an essay" means being graded. A copy editor is someone *doing* the correcting, which matches a self-directed practice tool where the tests are the judge. Proofreader's marks (a caret for insert or change, a strike for delete) are a real visual vocabulary that nobody else will use. Only marks that map to an action in the product are used.
- **Rules:**
  - Red only ever appears as a mark, never as a fill or as interface chrome. The product is about wrong code, so red everywhere would stop meaning "you marked this".
  - Selecting a line and being wrong look different by **shape**, not only color: a neutral outline while selecting, a mark once committed, and a different mark for the correct line.
  - Text stays typed (mono for code, sans for the interface). Only the marks are drawn. No handwriting fonts.
- **Verdict: Try.** This is the leading direction.

### 1b. Field guide, only as the generator's taxonomy
- Bug themes as "species", but **only if the species are exactly the generator's mutation operators** (six single-line operators first; the three that move a line are P2 in the spec). Then the field guide *is* the generator's taxonomy: progress shows "4 of 6 met", and the interface teaches the algorithm.
- Start as a plain grid of theme names with accuracy per theme. A theme shows accuracy only after 10 attempts; before that it shows the count. Drawings come later; a teammate draws them.
- **Verdict: Maybe.** Clear theme labels deliver most of the value now. The illustrated cabinet is the SD entry's biggest art cost.

### 1c. A beautiful editor (dark)
- Safe and credible, but glare is worst on dark at a table.
- **Verdict: Maybe,** as an optional theme for real use, never for the demo.

### 1d. Arcade
- **Drop as a style.** For the race, change the *tempo* instead: the clock appears, the type tightens, and the palette cools one step.

## 2. The puzzle screen

**Layout (tablet, landscape): two columns, no scrolling.**
- **Left:** the code, large, with generous line spacing and a wide line-number gutter.
- **Right, top to bottom:**
  - the failing case as the headline, in plain language: "For [10, 2], expected 12, got 15." A non-programmer can see *that* something is wrong before reading code.
  - under it, the pytest identifier in small mono (`test_total_ignores_discounts`), which shows it's a real test
  - the description of what the function should do
  - after a line is committed, two to four candidate fixes
- **A count-up timer,** thin and quiet, in the corner.

**Marking a line: two-tap commit.**
- The first tap selects a line (a neutral outline). A second tap on the same line, or a "This line" button, commits it, and the mark draws on in about 200ms.
- Blank lines and comments can't be selected.
- **Why:** with one-tap commit, a judge's stray tap loses the puzzle in front of everyone. Steelman for one tap: Lichess commits on the first move, and that's what makes rated puzzles honest. Counter: Lichess players are practiced, and judges aren't. Rated mode can keep one-tap as a setting.
- **A wrong commit** ends the *rated* attempt, but the player still gets to see and try the fix. No shake, no buzzer.

**After a correct fix: the test receipt.**
- The old line is struck through and the new one written in.
- Next to it: the input, the expected output, the original output and the repaired output.
- The test list shows every test's real before-and-after status, including tests that already passed, flipping the failing ones from ✗ to ✓ one at a time.
- If the player's fix differs from ours, the recorded checkpoint is labeled "reference fix".
- The wording is "passes all puzzle tests", not "correct", because tests don't prove a fix works for every input.

## 3. Fixing

**P0: the same interaction for every bug.** Two to four candidate edits, each written out in full, all chosen with the same tap. Advanced players can type on the laptop.

**Where candidates come from:** operator templates generate distractors automatically for simple operator/boundary bugs, while structural bugs (aliasing, mutable defaults, variable swaps) store 2–3 tight hand-authored distractors in JSON. Every distractor is checked by hand across the 25–30 starter puzzles.

**Maybe, later: gestures by bug type**, such as scrubbing a number for off-by-one, tapping an operator to cycle it, or dragging a line to reorder steps.
- **Generated puzzles only.** The mutation already defines what's editable, so the gesture comes free. Hand-written puzzles would each need an extra interaction schema.
- **Each needs a tap alternative,** per WCAG 2.2's rule on dragging movements (2.5.7).
- **Each has to beat candidate edits in a test** with someone who hasn't seen it.
- **Dropped:** dragging a `return` out of a loop. It can touch more than one line, which breaks the one-line rule, and an indentation-sensitive drag is worse than typing.

## 4. The review screen

**Where it's shown:** on the same tablet, in the same layout. The checkpoint panel takes the place of the fix column, so there's one layout to design, not two.

**a. Live Trace Fork (Try, P0).** The best teaching visual in the file—now **computed live on every puzzle** (hand-written, generated, or a player's custom fix) via the exact same `sys.settrace` hook that kills infinite loops in <5ms. Zero hardcoded traces.
- captures local variable values on each line for `buggy_fn(failing_input)` vs. `fixed_fn(failing_input)`
- aligns both executions and highlights the **exact first line and variable where they disagree** (for example: `"the buggy loop stops before the last item; the fixed loop visits it"`)
- traces capped to a few steps around the divergence, plus a 10,000-step hard limit
- Pyodide preloaded during setup (and benchmarked on actual iPads in Milestone 1), so no judge ever watches it start
- a full trace scrubber can wait

**b. Explain it back (Try, P1 — included on the featured demo puzzle).** After a solve, pick *why* the fix worked from three concise one-line explanations. It takes four seconds, kills the *"students are just guessing"* objection, and gives a second honest number (understanding, next to fix accuracy) for "how do you know students get better?"

**d. Rating move.** The number ticks to its new value. Provisional ratings (few attempts) are labeled as provisional.

## 5. Race

- **In the live demo: a 1-puzzle 35-second synced sprint** on the featured 8-line puzzle (the app still keeps First-to-Three for real students). Capped at 35 seconds including the countdown so non-programmer judges aren't overwhelmed and the Review screen gets a full minute (`1:40–2:45`).
- **The featured puzzle** is written in plain English (e.g., `apply_discount(price, is_member)` with an obvious `>` vs. `>=` or `+` vs. `-` mistake—zero slice tricks) so even a non-coder judge can spot it. If nobody finishes by the cap, the review runs the original and the reference fix live and shows the real test receipt and live Trace Fork, both labeled `"Reference fix"`.
- **The laptop scoreboard:** two big lanes, with clear solve status and elapsed time.
- **The countdown:** one shared `3-2-1` on both tablets and the laptop at the start, proving clock sync immediately.
- **The clock offset** (for example `"offset 12 ms"`) appears in the presenter overlay (section 7), ready for the question "how do you keep them in sync?". It doesn't belong on the scoreboard.
- **Fallback:** if the pocket router fails, the judge plays the same featured puzzle solo on the laptop and gets the same live review. No second race layout to build.
- **The review is the payoff, not the race.** A judge may ask whether racing rewards speed over understanding. The script uses the 35-second sprint as the hook and spends a full minute on the live Trace Fork + Explain It Back.
- **Cut before Feb 12:** First-to-Three mode, post-race replay timeline, QR Judge-vs-Judge join, and live opponent cursors.

## 6. Making the generator visible

The generator is our Complexity and Creativity points, and it's invisible unless we show it.

- **The inspection screen (P0):** the judge picks a real Python function from a short list, and the screen shows the real count after each filter check (for example `84 → 52 → 19 → 6`, measured, never invented, in the filter's actual order), ranked by **subtlety** (`tests_passed / total_tests`), then:
  - **one top-ranked accepted mutation** with its failing edge-case test
  - **one rejected mutation** stamped with why it was thrown out (e.g., `"Stopped at 10,000 steps in 3 ms"` or `"Caught by AST check"`)
- **Motion:** about two seconds for the counts to land and the stamps to appear (fast because `sys.settrace` stops infinite loops in <5ms with no worker reboot), then the screen holds still so a judge can ask about it.
- **The timed-out mutant is not a separate beat.** It's one of the rejections, stamped `"stopped at 10,000 steps (3 ms)"`.
- **The six-operator generator and this screen are required for the demo.** Teacher import is P2, mentioned in the script as future work.

## 7. Presenter overlay

A **presenter tool, not a product feature.** On the laptop it's a key (`D`), and on a tablet it's a long-press on the logo, never a three-finger tap (some tablets intercept that). Judges never see it unless we open it.
- after an attempt: the rating math (expected score, change in rating and uncertainty)
- during a race: the clock offset and round-trip time
- during a run: sandbox timings

Rehearse the rating panel as a 15-second answer to "why not Elo?". The source file stays open on the laptop for the full walkthrough. **Try.**

## 8. Progress

- **Rating graph,** Lichess-style, with provisional ratings labeled.
- **Theme grid:** the mutation themes, with accuracy per theme once there are 10 attempts (see 1b).
- **Puzzle history:** a list, each entry reopenable.
- **Streak calendar:** **Maybe.**
- **Teacher view:** students × themes, shaded by accuracy. P2.
- **Cut from the demo script:** the progress page. It's real, but seven minutes don't have room for it.

## 9. Mascot

**The bug:** one small beetle, hand-drawn by a teammate.
- **Where:** the logo, the favicon, empty states, loading, the 404 page.
- **No reaction to mistakes.** The first draft's "smug when you miss" is cut: aimed at a judge who just fumbled, it's the moment they'd remember.
- Never squashed.
- **Dropped: the crawling hint.** On a 12-line puzzle, "crawls toward the region" is nearly the answer, and most tablet puzzles don't need a hint.

## 10. Type and color

- **Code:** a mono with clear `0O`, `1lI` and `rn`/`m` distinctions at large sizes (JetBrains Mono, IBM Plex Mono or Commit Mono).
- **Interface:** one sans from the same family if possible.
- **Color:** paper, ink, red only for marks, and one green for passing tests. Pass and fail always come with ✓ and ✗ shapes.
- **Grayscale check:** print the puzzle screen in grayscale. Anything that stops being clear is depending on color alone.

## 11. The repo is a visual too

Code Documentation (×2) is scored from the repo, so its first screen is a designed artifact:
- a hand-drawn architecture diagram
- a screenshot of the trace fork
- the test report
- a short code tour pointing to the main modules

**Try.** It's the highest-value drawing in the event.

## 12. Off-screen

- **The table:** tablets in matching stands, the laptop angled toward the judges, cables hidden.
- **The tablet's start screen:** the judge's first impression. The product name, the mascot if we have one, and one big "Start" button. Locked to the app with Guided Access.
- **A printed specimen card** of an easy puzzle: **Drop for now.** It competes with handing a judge the tablet at 0:20. Pick one, and the tablet wins.
- **Stickers:** Maybe, understated.

## Rejected outright / cut before Feb 12

- **Green-on-black "hacker" style.** Steelman: it says "code". Fails because it's a cliché and hard to read under conference lighting.
- **Squashing bugs.** Steelman: satisfying. Fails because it's juvenile.
- **Confetti on solve.** The tests turning green is the reward.
- **Free typing on tablets as the main fix input.** Steelman: closest to real debugging. Fails because it's slow on glass, and a judge will fumble it.
- **A mascot reaction to mistakes.** See 9.
- **Cut clutter before Feb 12:** Daily mode, Rush mode, QR Judge-vs-Judge join, Field Guide species illustrations, Streak calendar, "Pick the missing test", "Watch 1 variable" hint, "Bug DNA" tags, and stickers.

## Decided

- **Drawing (2026-11-18):** a teammate can draw, so the optional beetle (subject to 5-stranger check) and the architecture diagram are hand-drawn.
- **Devices (2026-11-18 / finalized 2026-11-19):** iPads networked over a **$30 pocket travel router** (USB battery bank powered, fixed `192.168.8.1` LAN—fits inside `2'×2'×2'` and avoids ballroom 2.4 GHz congestion and iOS hotspot drops). Solo-on-laptop fallback covers any network failure.
- **Week-1 runtime check:** benchmark offline Pyodide on real iPads vs. native Python subprocess on the competition laptop before building the full sandbox.
- **Screen fit:** about 12 lines on an iPad in landscape (`Home Screen` web app hides Safari toolbars).

## Next steps (start Milestone 1)

1. Split Software Development into its own dedicated GitHub repo, lock working name + stack, send the 5-question student survey, and run the Week-1 iPad runtime spike.
2. Build component tokens sized for three viewing distances + the Copy Desk puzzle screen, line marks (`valid_lines`-safe), test receipt, live Trace Fork, generator funnel, and sprint scoreboard.
3. Prove the 3 core P0 pillars before touching any P1/P2 extras.
