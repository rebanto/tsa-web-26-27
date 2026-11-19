# Software Development: feature spec

Draft. No name yet (it comes last, see [principles](../principles.md)).

Priorities:
- **P0:** it can't be demoed without it.
- **P1:** what makes it win.
- **P2:** only if there's time.

Each feature lists the rating-form line it earns.

## Who it's for

- **Students** in an intro CS course, AP CS Principles or AP CS A, practicing on their own or in class.
- **Teachers**, who want debugging practice built from the code they already teach.
- **Self-learners**, the same as students but with no class around them.

**The problem:** practice is almost all writing code. Debugging gets learned by accident, and students now read a lot of code they didn't write.

**How we'll know it works:** there's no formal class pilot, because the administrative pain isn't worth it. Instead, teammates, friends and chapter members play during development, and we write down where they get stuck. If there's time, a few of them take a short debugging test before and after a week of use. We report what we measure along with how many people it comes from, even if the numbers are small. *(Overall benefit, Coding Practices: requirements and testing)*

## The core loop (P0)

1. **Puzzle.** A short program (8 lines for beginners; about 12 on an iPad, with no scrolling or wrapping; at most 25 on a laptop), a one-line description of what it should do, and one failing example: input, expected output, actual output. A timer counts up.
2. **Find.** Tap a line to select it, then tap again to commit. Blank lines and comments can't be selected. The first committed line is what gets rated. You can keep trying afterwards to learn, but the result is already settled.
3. **Fix.** Beginners pick from two to four candidate edits, generated from the operators and checked by hand. Advanced players edit the line directly. Either way, the fix is graded by running hidden tests, so any correct fix counts, not only ours.
4. **Review.** The test receipt (every test's before-and-after status), the diff, one sentence on why the test failed, the bug's theme, and your time and rating change. Hand-written puzzles also show a recorded checkpoint from the reference fix.

Keyboard: `j`/`k` move between lines, `Enter` selects, `1`–`4` pick a fix, `n` goes to the next puzzle.

*(Technical Skill: flow; Creativity)*

## Ratings (P0)

- **Glicko-2** for players and puzzles. Each attempt counts as a game between the player and the puzzle: the player wins if the first committed line is the right one and the fix passes. Time is shown but not rated, as on Lichess.
- **New players** start at 1500 with high uncertainty, so the first few puzzles calibrate quickly.
- **Choosing the next puzzle:** an unseen puzzle rated near the player, leaning toward themes they miss (P1).
- **Puzzle ratings** start from our own estimates (by theme and length) and update as people play. Puzzles with too few attempts are marked provisional.
- **Tested against the paper:** Glickman's Glicko-2 paper includes a worked example (a 1500 player with RD 200 plays three games and ends at 1464.06, RD 151.52). That becomes our first unit test.

*(Complexity, Technical Skill, Coding Explanation)*

## Where puzzles come from

### Hand-written starter set (P0)

About 60 puzzles covering every theme, each checked by two of us. Real, idiomatic code, not textbook toys.

### The generator (P0 for the demo: the six single-line operators and the inspection screen with real per-filter counts; the rest P2)

**Input:** a correct Python function and its tests.

**Mutation operators**, each tied to a theme:

| Theme | Example change |
| --- | --- |
| Off-by-one | `range(n)` → `range(n - 1)`, `<` → `<=`, `i + 1` → `i` |
| Wrong operator | `//` → `/`, `and` → `or`, `==` → `is` |
| Shared reference | `b = a[:]` → `b = a`, `[[0] * n for _ in range(m)]` → `[[0] * n] * m` |
| Mutable default | `seen=None` → `seen=[]` (the `if seen is None` check then never runs) |
| Early return (P2: moves a line) | `return` moved inside the loop |
| Wrong base case | `n == 0` → `n == 1` |
| Accumulator not reset (P2: moves a line) | `total = 0` moved outside the outer loop |
| Wrong variable | two variables of the same type swapped at one use |
| Order of steps (P2: moves a line) | two adjacent dependent statements swapped |

**The filter.** A mutant becomes a puzzle only if it:
1. still parses and runs (syntax errors are the compiler's job, not a puzzle)
2. fails at least one test, so the bug is real
3. passes at least one test, so it's a subtle bug and not a broken function
4. changes one line, so "click the line" has exactly one answer
5. isn't flagged by a linter (pyflakes), because a bug a tool finds isn't worth a person's time
6. isn't a duplicate of an existing puzzle once the diff is normalized

That's all the filter promises. Whether a bug is *realistic* is judged by people: the starter set sets the standard, every generated puzzle has a report button, and teachers approve puzzles before students see them.

**Sandbox.** Code runs in Pyodide (Python compiled for the browser) inside a Web Worker. If a test takes longer than a set time (for example, a mutant with an infinite loop), the worker is terminated and a new one started. Nothing touches the network or the disk.

**Teacher import (P2).** Paste a function and its tests, get a list of candidate puzzles, approve the good ones, and share the set as a file or a code.

*(Complexity, Creativity, Coding Explanation)*

## Modes

| Mode | What it is | Priority |
| --- | --- | --- |
| Rated | the core loop, endless | P0 |
| Race | two players, the same puzzles, first to three, over the local network. Capped at 75 seconds including the countdown; at the cap, whoever solved more wins, and a tie is a tie. The first puzzle is the featured hand-written one. | P0 for the demo, P1 for users |
| Daily | one puzzle a day for everyone, with a shareable text result | P1 |
| Rush | three minutes, as many as you can, three misses and you're out | P1 |
| Class | a teacher hosts a room; students join on the same network; the teacher sees which themes the class misses | P2 |

## Progress (P1)

- rating graph
- accuracy by theme and the weakest themes
- history of attempts, each one reopenable
- streak of days practiced

## Architecture

- **Web app** in TypeScript. Framework still to be decided; pick what the team can explain.
- **Runs fully offline.** All assets, including Pyodide, are served from the laptop. No CDN calls during the demo.
- **At the competition:** the laptop runs a small local server that serves the app and relays races over WebSockets. A phone hotspot makes the network (TSA provides no Wi-Fi), and the iPads open the laptop's address.
- **Clock sync for races:** the client sends its time, the server replies with its own, and the client estimates the offset from several round trips, keeping the one with the shortest delay. Races start at an agreed server time, so both screens reveal the puzzle together.
- **Storage:** each device keeps its own progress locally. A hosted copy collects playtesters' attempts when online. The competition laptop carries a snapshot of that data for puzzle ratings.

## Code judges are likely to pick

Keep each of these small, commented at the top (what it does and why it's built this way), and tested next to the code.

| Module | What to be able to explain |
| --- | --- |
| mutation operators | how an AST change is made and mapped to a theme |
| filter | each of the six checks and why it exists |
| sandbox worker | how timeouts work and why it's safe |
| Glicko-2 | the update step, and why Glicko-2 and not Elo (it tracks uncertainty) |
| puzzle selection | how "near your rating" and "weak themes" combine |
| race clock and room | offset estimation, and what happens when a tablet drops |

*(Coding Explanation ×3, Code Documentation ×2)*

## Evidence for Coding Practices (×2)

Keep it as we go, not at the end:
- **Requirements:** survey results, notes from a conversation with a CS teacher, user stories.
- **Design:** this spec, an architecture diagram, and decision notes ("why Pyodide", "why Glicko-2").
- **Implementation:** reviewed pull requests and a readable commit history.
- **Testing:** unit tests (Glicko-2 against the paper, every mutation operator, the filter), an end-to-end test of the core loop, usability sessions with notes, and a generated test report.

## Not building

- **An AI hint chat.** It's an API call with nothing to explain, and it needs internet. AI-drafted explanations are fine if we review them and store them as data. Log them for the reflection.
- **Accounts** beyond a local profile and, later, a class code.
- **Java**, until the Python version is finished.
- **A mascot that talks.** See [principles](../principles.md).

## Milestones

Dates depend on the Georgia state conference, which we still need to look up.

1. **Core loop working:** 30 hand-written puzzles, Glicko-2 with its test, offline build. Teammates and a few friends playtest it.
2. **Generator v1, review screen, race over the local network.** Chapter members playtest it.
3. **Code documented, test report generated, survey written up.** First full timed rehearsal.
4. **Georgia state conference.**
5. **Fixes from state, then the code freeze before the mid-May national deadline.**
