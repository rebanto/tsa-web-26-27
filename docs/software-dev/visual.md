# Software Development: visual directions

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

**Where candidates come from:** the generator's operators applied to the buggy line produce the wrong options, which we then check by hand. Writing about 200 distractors by hand for the starter set isn't realistic.

**Maybe, later: gestures by bug type**, such as scrubbing a number for off-by-one, tapping an operator to cycle it, or dragging a line to reorder steps.
- **Generated puzzles only.** The mutation already defines what's editable, so the gesture comes free. Hand-written puzzles would each need an extra interaction schema.
- **Each needs a tap alternative,** per WCAG 2.2's rule on dragging movements (2.5.7).
- **Each has to beat candidate edits in a test** with someone who hasn't seen it.
- **Dropped:** dragging a `return` out of a loop. It can touch more than one line, which breaks the one-line rule, and an indentation-sensitive drag is worse than typing.

## 4. The review screen

**Where it's shown:** on the same tablet, in the same layout. The checkpoint panel takes the place of the fix column, so there's one layout to design, not two.

**a. Trace fork (Try).** The best teaching visual in the file, scoped down from the first draft. **Hand-written puzzles only:** each needs an authored checkpoint, and generated puzzles don't have one. For the demo puzzles, the traces are recorded ahead of time rather than computed live.
- one failing input, and one meaningful checkpoint shown for both versions, with the failing test highlighted
  - for example: "the buggy loop stops before the last item; the fixed loop visits it"
- labeled "first difference" only when the two traces really line up to that point (branches, repeated lines and changed loop counts can make raw traces hard to align)
- traces capped to a few steps around the difference, plus a hard step limit
- Pyodide preloaded during setup, so no judge ever watches it start (the test receipt still runs live)
- a full trace scrubber can wait

**b. Explain it back (Maybe).** After a solve, pick *why* the fix worked from three one-line explanations. It takes four seconds and turns "I found it" into "I understand it". It also gives a second honest number (understanding, next to accuracy) for "how do you know students get better?"

**d. Rating move.** The number ticks to its new value. Provisional ratings (few attempts) are labeled as provisional.

## 5. Race

- **First to three,** on approachable puzzles, with a hard cutoff of about 75 seconds that includes the countdown. At the cutoff, whoever solved more wins, and a tie is a tie. The race must end by about 2:20 in the script so the review keeps its time.
- **The first race puzzle is the featured puzzle:** hand-written, with its recorded checkpoint. If nobody solves it, the review runs the original and the reference fix and shows that receipt and checkpoint, both labeled "Reference fix".
- **The laptop scoreboard:** two big lanes, each puzzle a box that fills when solved.
- **The countdown:** one shared 3-2-1 on both tablets and the laptop at the start. Repeating it before every puzzle would cost demo seconds the review needs.
- **The clock offset** (for example "offset 12 ms") appears in the presenter overlay (section 7), ready for the question "how do you keep them in sync?". It doesn't belong on the scoreboard.
- **Fallback:** if the network fails, the judge plays the same featured puzzle solo on the laptop and gets the same review. No second race layout to build.
- **The review is the payoff, not the race.** A judge may ask whether racing rewards speed over understanding. The script uses the race as the setup and spends its time on the review.
- **Kept in the app, cut from the script:** the post-race replay timeline.
- **Dropped:** live opponent cursors.

## 6. Making the generator visible

The generator is our Complexity and Creativity points, and it's invisible unless we show it.

- **The inspection screen (Try):** the original function, the real count after each filter check that can remove a candidate (for example `140 → 61 → 23 → 9 → 6`, measured, never invented, in the filter's actual order), then:
  - **one accepted mutation** with its failing test
  - **one rejected mutation** with the check that rejected it
- **Motion:** about two seconds for the counts to land and the stamps to appear, then the screen holds still so a judge can ask about it.
- **The timed-out mutant is not a separate beat.** It's one of the rejections, stamped "stopped after 2 s".
- **The six-operator generator and this screen are required for the demo.** Teacher import and its operator switches are P2, mentioned in the script as future work.
- **"Pick the missing test" (wild, Maybe):** the judge chooses one of three inputs, and a mutant the current tests miss goes from rejected to accepted. Only if it's real generator output and fits the time box.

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
- a code tour pointing to the modules judges are likely to pick

**Try.** It's the highest-value drawing in the event.

## 12. Off-screen

- **The table:** tablets in matching stands, the laptop angled toward the judges, cables hidden.
- **The tablet's start screen:** the judge's first impression. The product name, the mascot if we have one, and one big "Start" button. Locked to the app with Guided Access.
- **A printed specimen card** of an easy puzzle: **Drop for now.** It competes with handing a judge the tablet at 0:20. Pick one, and the tablet wins.
- **Stickers:** Maybe, understated.

## Rejected outright, with the steelman

- **Green-on-black "hacker" style.** Steelman: it says "code". Fails because it's a cliché and hard to read under conference lighting.
- **Squashing bugs.** Steelman: satisfying. Fails because it's juvenile.
- **Confetti on solve.** The tests turning green is the reward.
- **Free typing on tablets as the main fix input.** Steelman: closest to real debugging. Fails because it's slow on glass, and a judge will fumble it.
- **A mascot reaction to mistakes.** See 9.

## Decided

- **Drawing (2026-11-18):** a teammate can draw, so the beetle, any species drawings and the architecture diagram are hand-drawn.
- **Devices (2026-11-18):** iPads, probably our own, networked by a phone hotspot (the guide says TSA provides no Wi-Fi and allows a hotspot). The team is confident the hotspot works; the solo-on-laptop fallback still covers a failure.
- **Screen fit is not urgent.** About 12 lines on an iPad is a fine working limit. Measure the exact viewport once the iPads are in hand, not before. Opening the app from the Home Screen hides Safari's toolbars and gains height.

## Next steps

1. Choose which Try items are P0.
2. Turn the choices into component-system requirements: tokens sized for three viewing distances, the code view, the line marks (select, commit, correct), the failing-case headline, the test receipt, the candidate-fix list, the checkpoint panel, the funnel counts, the race lane and the start screen.
3. Only then build the component system, and build screens from it.
