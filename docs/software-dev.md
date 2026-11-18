# Software Development 2026–27

## The theme (exact wording)

> Develop a software application that improves how people learn, teach, practice, or develop new skills. Competitors should identify an educational or training challenge affecting learners of any age and design an engaging, effective, and user-centered software solution.

The three AI sections (fundamentals, practical tools, ethics) belong to the Webmaster challenge. They don't apply here. The skill and the audience are our choice.

## How it's actually judged, and what that means for us

1. **It's a live, timed show.**
   - Seven minutes of presentation plus three minutes of questions, up to three presenters, timed with a stopwatch.
   - Every team presents in the preliminary round, and the 12 semifinalists do it again.
   - **So:** the demo is the product. Script it, rehearse it, and make sure it works twice.
2. **Two or more judges sit at your table.**
   - **So:** they can use the product, not just watch it. Hand them a device. The first interaction has to work within ten seconds, with no instructions.
3. **That makes multiplayer possible.**
   - The Webmaster judge is alone. Ours aren't: there are judges and presenters at one table.
   - **So:** judges playing against presenters, live, is the strongest demo format available.
4. **There's no internet unless you bring it.**
   - No Wi-Fi is provided. A hotspot is allowed, but you need a plan that works without one. The laptop runs on battery only.
   - **So:** design offline-first:
     - A battery-powered travel router creates a local network with no internet, so the devices at the table can talk to the laptop.
     - Any AI model runs on the laptop, or the feature degrades gracefully without it.
5. **The setup is measured.**
   - It must fit in 2'×2'×2', and the coordinator's packet includes a measuring tape.
   - "Computer hardware is present" is the only go/no-go check.
   - **So:** plan the table: the laptop, the router and two tablets for the judges. Bring a spare laptop with the build on it.
6. **50 of the 160 points depend on your code.**
   - Coding Explanation (×3, 30 points): judges pick a section of the code you submitted, and you explain its purpose and how it's built. They must ask at least one question about the code.
   - Code Documentation (×2, 20 points).
   - **So:**
     - Every presenter can explain every module.
     - Write small, readable modules with real comments, and a clean README.
     - If the core of the product is an API call, there's nothing to explain.
7. **Creativity, Complexity and Technical Skill are 50 of the 100 project points.**
   - **So:** algorithms you wrote yourselves (rating systems, generators, real-time sync) score. A nicely styled app that just stores and shows data doesn't.
8. **Coding Practices (×2) names requirements, design, implementation and testing.**
   - **So:** keep evidence of each:
     - requirements gathered from real users
     - a design document
     - automated tests
     - a test report you can show
9. **The presentation has required contents:** design process, end-user applications, a demonstration, and information on the design.
   - **So:** build the seven minutes around those four headings.
10. **The deadlines vary by state.**
    - Nationally, the code is due in mid-May as a GitHub URL or PDF, along with the Resources and AI Reflection (up to 4 pages).
    - State rules differ. Washington, for example, runs a January virtual round with code and a one-page summary, and has no semifinal at state.
    - **So:** check our state's calendar now. The first deadline may be in January.
11. **AI is allowed** (we haven't read the General Rules section on it yet).
    - **So:** use AI where it's the best tool, keep the parts judges will quiz you on in your own code, and record every use in the reflection.
12. **Judges vary widely in background, and events run late and loose.**
    - **So:** assume a tired non-expert. The product should be readable in five seconds, with no setup and no jargon. Keep a three-minute version of the demo ready.

## How we were thinking wrong

- **We tried to win with a clever premise.** Premise-first ideas turn into metaphors, mascots and AI gimmicks. That is where the cringe comes from, and they're fragile in a live demo.
- **The winners we've seen look generic but complete and polished.** A judge recognizes the kind of product in five seconds, and it works. Taste is the thing they lack, so that's our edge.
- **The idea matters less than the execution.** Choose a familiar shape, a real skill and a demo the judges join, then build it deeper and better than anyone else.
- **Steelman before dropping.** Before cutting any idea, write down its strongest version. Drop it only if that version still fails.

## Taste rules

- **Name it last.** Use one plain word or phrase, with no "AI", Quest, Academy, Lab, Hub, Buddy, Genius or "-ify".
- **No visual clichés.** No mascot, robots, sparkles or purple-to-blue gradients, and not the default look of a component library.
- **Plain copy.** Keep it short and confident, with no "unlock", "empower", "journey" or "revolutionize".
- **Reward skill, not consumption.** Use ratings that move both ways, personal bests and streaks for practice.
- **Speed is design.** Everything responds instantly and works from the keyboard.
- **Screenshot test.** Would it look at home next to Lichess, Monkeytype, Linear or Desmos?

## Direction

Build a tool for practicing a skill, not an "experience". The learning products people use without being told to (Lichess and Chess.com puzzles, Monkeytype, Desmos, Wordle) share a pattern:
- a tight practice loop
- honest ratings
- a great review screen
- obsessive polish
- no story and no mascot

Then make it work for the room: the judges play against the presenters.

### Default pick: rated debugging puzzles

**Why this skill:** students increasingly start from code they didn't write (a classmate's, a tutorial's, an AI's) and have to work out what's wrong with it. Practice sites train writing code, and almost none train finding bugs.

**The product:**
- **The puzzle:** a short, real program with one bug. You click the faulty line, then choose or type the fix. A timer counts up.
- **Ratings:** players and puzzles are both rated with Glicko-2, the system Lichess uses. Puzzles that fool people climb.
- **Themes:** for example off-by-one errors, shared references to the same list, integer division, mutable default arguments, a wrong base case, a name hidden by a local variable, and steps running in the wrong order.
- **Review:** the failing test, the fix, and a heat map of where everyone else clicked.
- **Daily puzzle** with a shareable result, plus streaks and a timed rush mode.
- **Generator:** give it any working function that has tests.
  - It makes small, systematic changes to the code to plant bugs. This is the same idea as mutation testing.
  - It runs the tests in a sandbox and keeps the versions that fail a test and look like a plausible mistake.
  - The result is an endless supply of puzzles, and teachers can turn their own course code into puzzle sets.
- **Races:** head-to-head over the local network, plus a class mode for a room of laptops or phones.
- **Languages:** Python first, running in the browser via Pyodide. Java next, for AP Computer Science A.

**The demo:**
- A judge and a presenter race on the same bug on two tablets.
- A judge picks a function from a list, and twenty new puzzles appear.
- Then the rating graph, the review heat map and a teacher's set.

**Code you'll explain:**
- the bug-planting rules
- running tests safely in a sandbox
- the plausibility filter
- the Glicko-2 rating math
- choosing puzzles near the player's rating
- keeping a race in sync, including correcting for clock differences between devices
- combining everyone's answers for the review

**Prior art:**
- the book *Find the Bug* (on paper, 2005)
- Code.org's debugging lessons for young children
- Daily Debug Challenge, a daily bug hunt
- research: BugSpotter found that AI-generated debugging exercises worked as well as instructor-written ones in a real class, and other studies find that automatically planted bugs resemble real student bugs

I found no site with rated puzzles backed by a generator.

**Risks:**
- **Trivial or unfair generated bugs.** Use the plausibility filter, a hand-picked starter set, and puzzle ratings to expose bad puzzles.
- **Non-programmer judges.** Use 8-line puzzles that show the wrong output, so it reads like spot-the-difference.

### If the team doesn't care about debugging

The skill matters less than whether someone on the team practices it and can tell good from bad. A skill passes if:
- someone on the team actually practices it
- a judge grasps it in five seconds
- two people can race at it
- it supports deep ratings and review
- puzzles can be generated by an algorithm

Two that pass:
- **estimation and calibration:** answers scored on a log scale, calibration curves and races
- **sight-reading** for musicians

### Overlap with Webmaster

The Webmaster direction uses the same puzzle-and-rating shape. That's fine if they stay separate products with separate code. Check the General Rules on reusing work across events.

## Open questions

- We haven't read the General Rules section on AI use or the Resources and AI Reflection form yet.
- What are our state's deadlines and format?
- Which skill does someone on the team actually practice?

---

Sources:
- [TSA Themes and Problems](https://tsaweb.org/competitions/themes-and-problems?hspage=3)
- [Washington TSA Software Development](https://www.washingtontsa.org/high-school-events/software-development)
- [Find the Bug (book)](https://oreilly.com/library/view/find-the-bug/0321223918)
- [Code.org debugging lesson](https://studio.code.org/s/coursed-2024/lessons/4)
- [Daily Debug Challenge](https://www.producthunt.com/products/daily-debug-challenge/reviews)
- [BugSpotter: automated generation of debugging exercises](https://arxiv.org/abs/2411.14303)
- [Synthetic buggy code for computing education (includes a review of mutation studies)](https://arxiv.org/abs/2411.10455)
- [Conceptual mutants (Programming Journal 2024)](https://programming-journal.org/2024/8/7/)
- the 2027–28 Software Development guide and rating form
