# Software Development: feature spec

**Concept not confirmed:** this document develops the rated-debugging proposal. The supplied conversation also contains the discovery-based AI portal and CONNECT. [The roadmap](../roadmap.md#software-development-is-a-separate-decision) records the unresolved choice; this proposal is not evidence of team approval. Do not start Software Development implementation until that choice is recorded.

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

## The core loop (P0 — Pillar 1 of 3)

1. **Puzzle.** A short program (8 lines for beginners; about 12 on an iPad, with no scrolling or wrapping; at most 25 on a laptop), a one-line description of what it should do, and one failing example: input, expected output, actual output. A timer counts up.
2. **Find.** Tap a line to select it, then tap again to commit. Blank lines and comments can't be selected. Every puzzle schema supports `valid_lines` (so if fixing line 5 *or* line 6 genuinely solves the bug, neither gets unfairly penalized). The first committed line is what gets rated; you can keep trying afterwards to learn.
3. **Fix.** Beginners pick from two to four candidate edits (auto-generated from operator templates for simple operator/boundary bugs, hand-authored for structural bugs like aliasing or mutable defaults, all checked by us). Advanced players edit the line directly. Either way, the fix is graded by running hidden tests, so any correct fix counts, not only ours.
4. **Review.** The test receipt (every test's before-and-after status), the diff, **a live Trace Fork** (side-by-side variable snapshots up to the exact first divergence, computed live via `sys.settrace` on *every* puzzle—hand-written, generated, or a player's own fix), a 4-second **"Explain it back"** comprehension check (included on the featured demo puzzle; P1 across all puzzles), the bug's theme, and your time and rating change.

**Featured demo puzzle (non-coder-proof):** must read like plain English so even a judge who doesn't write Python can spot the bug immediately (for example, `apply_discount(price, is_member)` with an obvious `>` vs. `>=` or `+` vs. `-` mistake—never list comprehensions or slice tricks).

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

**25–30 immaculate, playtested puzzles** covering all six single-line themes (4–5 per theme), each checked by two of us. Tag a curated subset as **"Plausible AI-Style Bugs"** (bugs that look totally clean at a glance—aliasing, mutable defaults, off-by-one slices—and still pass happy-path tests). Real, idiomatic code beats rushing 60 sloppy puzzles.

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
5. isn't flagged by our tiny built-in Python `ast` checker (~40 lines catching undefined names, unused variables, and dead branches—zero external offline packages like `pyflakes` inside Pyodide)
6. isn't a duplicate of an existing puzzle once the diff is normalized

Surviving mutants are ranked by **subtlety** (`tests_passed / total_tests`—a bug passing 5 of 6 tests ranks way higher than one breaking everything). Whether a bug is *realistic* is still judged by people: the starter set sets the standard, every generated puzzle has a report button, and teachers approve puzzles before students see them.

**Sandbox & live tracer (`sys.settrace`).** **Week-1 runtime spike:** test offline Pyodide cold-start and Safari memory on our real iPads vs. running native Python in a sandboxed subprocess on our local competition laptop (instant ~2ms execution and zero iPad memory risk for the live demo, while Pyodide powers the hosted browser build). Either way, one clean ~80-line Python `sys.settrace` hook powers both:
1. **Instant timeout guard:** stops infinite loops after 10,000 executed lines in <5ms with zero worker reboots.
2. **Live Trace Fork:** records local variables per line for `buggy_fn(input)` vs. `fixed_fn(input)` and highlights the exact first divergence on *any* puzzle.
Nothing touches the network or the disk.

*(Complexity, Creativity, Coding Explanation)*

## Modes (sorted cleanly — cut bloat before Feb 12)

| Mode | What it is | Priority |
| --- | --- | --- |
| Rated Practice | Core debugging loop, endless (Pillar 1) | P0 |
| Live 1-Puzzle Sprint (Race) | Two iPads + laptop scoreboard, synced `3-2-1` countdown, 35-second cap on the plain-English featured puzzle so the live Review gets a full minute (Pillar 2) | P0 |
| Generator Inspection Screen | Live 6-operator mutation funnel + accepted/rejected examples (Pillar 3) | P0 |
| Progress Screen | Rating graph, accuracy by theme (10+ attempts), reopenable history | P1 |
| First-to-Three Race / Teacher Import | Multi-puzzle local race; paste a function + tests to generate a puzzle set | P2 (post-State) |

## Progress (P1)

- rating graph
- accuracy by theme and the weakest themes
- history of attempts, each one reopenable
- streak of days practiced

## Architecture

- **Web app** in TypeScript. Framework still to be decided; pick what the team can explain.
- **Runs fully offline.** All assets, including Pyodide, are served from the laptop. No CDN calls during the demo.
- **At the competition:** the laptop runs a small local server that serves the app and relays races over WebSockets. A **$30 pocket travel router** (e.g., GL.iNet on a USB battery bank—fits inside `2'×2'×2'`, fixed `192.168.8.1` LAN, zero cellular dependency, no iOS hotspot drops) connects the laptop and iPads.
- **Clock sync for races:** the client sends its time, the server replies with its own, and the client estimates the offset from several round trips, keeping the one with the shortest delay. Races start at an agreed server time, so both screens reveal the puzzle together.
- **Storage:** each device keeps its own progress locally. A hosted copy collects playtesters' attempts when online. The competition laptop carries a snapshot of that data for puzzle ratings.

## Code judges might pick (Coding Explanation = 30 pts, ×3)

Never bet on lenient judges at State or Nationals. Keep each of the 5 core modules **pure, clean, well-commented, and under ~150 lines** (`mutator.py`, `filter.py`, `tracer.py`, `glicko2.ts`, `clock_sync.ts`), indexed from a **"Start the Code Tour Here"** table in our dedicated repo's root `README.md`, so any presenter can walk through any module cold in 45 seconds.

*(Coding Explanation ×3, Code Documentation ×2)*

## Evidence for Coding Practices (×2)

Keep it as we go, not at the end:
- **Requirements:** survey results, notes from a conversation with a CS teacher, user stories.
- **Design:** this spec, a hand-drawn 1-page architecture diagram, and decision notes ("why Pyodide", "why Glicko-2", "why `sys.settrace`").
- **Implementation:** reviewed pull requests and a clean commit history in our dedicated SD GitHub repo.
- **Testing:** unit tests (Glicko-2 against the paper, all 6 mutation operators, the filter, the tracer), an end-to-end test of the core loop, playtest sessions with notes, and a generated test report.
- **Required TSA forms:** 1-page **Plan of Work Log** (date, task, time, initials) + advisor-signed **Student Copyright Checklist** (plus a clean printed backup binder at the table).

## Not building (cut completely before Feb 12)

- **Extra modes:** Daily mode, Rush mode, Class room host, QR Judge-vs-Judge join, "Watch One Variable" hint, and Streak calendar (keep focus 100% on the 3 core P0 pillars).
- **An AI hint chat.** It's an API call with nothing to explain, and it needs internet.
- **Accounts** beyond local browser storage.
- **Java**, until the Python version is finished.
- **A mascot that talks** or confetti. See [principles](../principles.md).

## Milestones

Working backwards from the real Georgia TSA freeze (**Feb 12, 2027, 9:00 PM** in `myGATSA`):

1. **Week 1 spike & survey (late Nov 2026):** create dedicated SD GitHub repo, lock framework/stack & working name, send **5-question student survey** to 30+ classmates/chapter members, draft the plain-English featured demo puzzle, and benchmark **offline Pyodide on a real iPad vs. native Python subprocess on the laptop**.
2. **Core loop + Glicko-2 (mid Dec 2026):** 15 starter puzzles (with `valid_lines` support), Glicko-2 tested against Glickman's paper, Copy Desk UI on iPad, live `sys.settrace` Trace Fork.
3. **Generator + Synced Sprint (mid Jan 2027):** all 25–30 starter puzzles, 6-operator generator + live inspection funnel, pocket travel router 1-puzzle synced sprint, Explain It Back. Chapter playtest.
4. **Docs, paperwork & 10 timed rehearsals (late Jan – Feb 8, 2027):** root `README.md` with hand-drawn architecture diagram & 5-file Code Tour, automated test report, 1-page Plan of Work Log, advisor-signed Copyright Checklist, 10 timed 7-minute runs + surprise code questions + router-unplug drill.
5. **Georgia TSA State Freeze: Feb 12, 2027 (9:00 PM).** (State conference: **Mar 17–20, 2027**, Athens, GA.)
6. **Nationals polish (Apr – mid-May 2027):** apply State feedback, add P1 Progress screen, freeze before mid-May Nationals deadline (Conference: **June 23–27, 2027**, Orlando, FL).
