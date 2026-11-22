# Software Development 2026–27

**Concept not confirmed:** this document develops the rated-debugging proposal. The supplied conversation also contains the discovery-based AI portal and CONNECT. [The roadmap](../roadmap.md#software-development-is-a-separate-decision) records the unresolved choice; this proposal is not evidence of team approval. Do not start Software Development implementation until that choice is recorded.

- [spec.md](spec.md): what we build
- [visual.md](visual.md): Copy Desk look, tablet layout, and live demo visuals
- [presentation.md](presentation.md): the seven minutes, the code questions and the table
- [../principles.md](../principles.md): how we decide, and the taste rules

## The theme (exact wording)

> Develop a software application that improves how people learn, teach, practice, or develop new skills. Competitors should identify an educational or training challenge affecting learners of any age and design an engaging, effective, and user-centered software solution.

The three AI sections (fundamentals, practical tools, ethics) belong to the Webmaster challenge. They don't apply here. We choose the skill and the audience.

## How it's actually judged, and what that means for us

Everything below comes from the *High School Competitive Events Guide for the 2027 & 2028 National TSA Conferences* and its rating form.

1. **It's a live, timed show.**
   - Seven minutes of presentation plus three minutes of questions, up to three presenters, timed with a stopwatch.
   - Every team presents in the preliminary round, and the 12 semifinalists present again under the same rules.
   - **So:** the demo is the product. Script it, rehearse it, and make sure it works twice.
2. **Two or more judges sit at your table.**
   - **So:** they can use the product, not just watch it. The first interaction has to work within ten seconds, with no instructions.
3. **That makes multiplayer possible.**
   - The Webmaster judges score alone. Ours are at a table with the presenters.
   - Judges do pick up a device when handed one.
   - **So:** a judge racing a presenter is the centerpiece of the demo. It's still the riskiest part, so it keeps a fallback (see [presentation.md](presentation.md)).
4. **There's no internet unless you bring it.**
   - TSA provides no Wi-Fi. A hotspot is allowed, but "students should have an alternate presentation plan in case access is unavailable." The laptop runs "solely on battery power."
   - **So:** the whole product, including the race, runs offline from the laptop. Any AI either runs on the laptop or isn't needed for the demo.
5. **The setup is measured (and strict dress code applies).**
   - It must fit in `2'×2'×2'`, setup is typically 5 minutes, and the coordinator's packet includes a measuring tape.
   - "Computer hardware is present" is the only go/no-go check. Presenters wear **official TSA dress code** (royal blue TSA shirt, gray/black dress pants or skirt, black dress shoes—no jeans or sneakers; 20% penalty if wrong).
   - **So:** plan the table (laptop, **$30 pocket travel router** on a USB battery bank—way more reliable than a phone hotspot in a crowded ballroom—and two iPads on stands) plus a spare laptop with the build on it.
6. **50 of the 160 points depend on your code.**
   - Coding Explanation (×3, 30 points): judges pick a section of the code you submitted, and you explain its purpose and how it's built. They must ask at least one question about the code, and it all happens inside the three-minute question period.
   - Code Documentation (×2, 20 points): commenting, structure, formatting, readability.
   - **So:**
     - Every presenter can explain every module.
     - Write small, readable modules with real comments, and a README that maps the repo.
     - If the core of the product is an API call, there's nothing to explain.
7. **Creativity, Complexity and Technical Skill are 50 of the 100 project points.**
   - **So:** algorithms we write ourselves (rating systems, generators, real-time sync) score. A nicely styled app that just stores and shows data doesn't.
8. **Coding Practices (×2) names requirements, design, implementation and testing.**
   - **So:** keep evidence of each from now on: requirements from real users, a design document, automated tests, and a test report we can show.
9. **Nothing on the rating form scores looks.**
   - There is no graphics, layout or UI line. Polish only shows up indirectly: in Technical Skill ("software flow is constant and logical"), in Articulation, and in the judges' first impression.
   - **So:** polish is the price of entry, not the strategy. The hours go into the engine, the tests and being able to explain them. This is the opposite of Webmaster, where 80 of the 150 website points are about how the site reads and looks.
10. **The problem has to be real.**
    - The guide asks teams to "identify a societal need", and judges score "overall benefit of the work" and "how well the problem identified is solved."
    - **So:** we need evidence, without a formal class pilot (the administrative pain isn't worth it): a short survey of students we know and our TSA chapter, a conversation with a CS teacher, the published research, and notes from informal playtests. That evidence is also our requirements.
11. **The presentation has required contents:** design process, end-user applications, a demonstration, and information on the design.
    - **So:** build the seven minutes around those four headings.
12. **The paperwork and real deadlines.**
    - **Georgia TSA Pre-Conference Freeze: Feb 12, 2027 (9:00 PM)** in `myGATSA` (State conference: **Mar 17–20, 2027**, Athens, GA).
    - **National TSA Freeze: mid-May 2027** (Conference: **June 23–27, 2027**, Orlando, FL).
    - Keep a 1-page **Plan of Work Log** (date, task, time, initials), advisor-signed **Student Copyright Checklist**, and software lifecycle docs (requirements, design, test outputs, user guide)—plus a crisp printed backup binder for the table.
13. **AI is allowed**, subject to the General Rules section we haven't read yet.
    - **So:** use AI where it's the best tool, keep the parts judges will quiz us on in our own code, and log every use for the reflection as we go.
14. **Judges vary widely in background, and events run late.**
    - **So:** assume a tired non-expert. The product should be readable in five seconds, with no setup and no jargon. Keep a three-minute version of the demo ready.

## What we don't know yet

- **We haven't looked at a single past Software Development winner.** The "polished and conventional wins" idea comes from two Webmaster sites. Before we commit, find recent Nationals SD finalists (videos, repos) and check what they actually showed.
- **We haven't read the General Rules section on AI or the reflection form.**

## Direction: rated debugging puzzles

Build a tool for practicing a skill, not an "experience". The learning products people use without being told to (Lichess puzzles, Monkeytype, Desmos, Wordle) share a pattern: a tight practice loop, honest ratings, a great review screen, obsessive polish, and no story.

**Why debugging:** students increasingly start from code they didn't write (a classmate's, a tutorial's, an AI's) and have to work out what's wrong with it. Practice sites train writing code. Almost none train finding bugs.

**The product in one paragraph:** you see a short, real program and one failing example. You click the line with the bug and fix it, and the fix is checked by running tests. Players and puzzles are both rated, the way Lichess rates puzzles. A generator plants realistic bugs in any working function that has tests, so teachers can turn their own course code into puzzle sets. Two people can race on the same puzzles over a local network.

The details, priorities and the code we expect to be asked about are in [spec.md](spec.md).

**Why it fits the rating form:**
- Complexity and Technical Skill: a bug generator, a sandbox, a rating system and real-time sync, all written by us.
- Coding Explanation: each of those is a small module with a clear purpose that a judge can pick.
- Creativity: rated debugging with generated puzzles is something we haven't found anywhere.
- Benefit: survey results, the research, and what playtesters actually struggled with.

**Prior art:**
- the book *Find the Bug* (on paper, 2005)
- Code.org's debugging lessons for young children
- Daily Debug Challenge, a daily bug hunt
- research: BugSpotter found that AI-generated debugging exercises worked as well as instructor-written ones in a real class, and other studies find that automatically planted bugs resemble real student bugs

We haven't found a site with rated puzzles backed by a generator. That's a search result, not proof, so check again before saying it to judges.

**Risks:**
- **Generated bugs that are trivial or unfair.** The filter in the spec catches the mechanical problems. A report button and a hand-checked starter set catch the rest. Puzzle ratings alone won't, because an unfair puzzle just looks hard.
- **Non-programmer judges.** Use 8-line puzzles that show the expected and actual output, so it reads like spot-the-difference.
- **Ratings with few players.** There's no pilot class, so puzzle ratings start from our own difficulty estimates and move as teammates, friends and chapter members play. The demo shows how the ratings work, not population statistics, and any number we show says how many people it comes from.
- **Java.** AP CSA students are the obvious class audience, and running Java in the browser is a project of its own. Python comes first, and Java gets decided once the Python version is finished.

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

Webmaster dropped Glicko-2, Rush, Bots, and Ghost Runs in favor of Confidence Checks, so the two entries now have completely distinct mechanics as well as separate codebases. **Move Software Development into its own dedicated GitHub repository before writing code** so the submitted repo has a clean commit history and zero Webmaster files.

## Open questions

- Verify our guide quotes against the advisor's official **2027 & 2028** High School Software Development guide PDF + **Georgia SLC Quick Reference Guide** (`myGATSA`) to confirm exact Feb 12 upload format (GitHub URL vs. PDF) and printed portfolio rules.
- Watch 3–5 recent Nationals SD finalists before locking final demo polish.

---

Sources:
- [the 2027 & 2028 Software Development guide and rating form](../rules/hs-software-development-guide-2027-2028.pdf) (*High School Competitive Events Guide for the 2027 & 2028 National TSA Conferences*)
- [TSA Themes and Problems](https://tsaweb.org/competitions/themes-and-problems?hspage=3)
- [Find the Bug (book)](https://oreilly.com/library/view/find-the-bug/0321223918)
- [Code.org debugging lesson](https://studio.code.org/s/coursed-2024/lessons/4)
- [Daily Debug Challenge](https://www.producthunt.com/products/daily-debug-challenge/reviews)
- [BugSpotter: automated generation of debugging exercises](https://arxiv.org/abs/2411.14303)
- [Synthetic buggy code for computing education (includes a review of mutation studies)](https://arxiv.org/abs/2411.10455)
- [Conceptual mutants (Programming Journal 2024)](https://programming-journal.org/2024/8/7/)
