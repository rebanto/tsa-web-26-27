# Software Development: presentation

## The format (2027–28 guide)

- Up to 7 minutes of presentation and 3 minutes of questions, timed with a stopwatch.
- Up to three presenters, and two or more judges.
- Judges must ask at least one question about the code we submitted.
- Required contents: design process, end-user applications, a demonstration, and information on the design.
- We bring all the hardware. The laptop runs on battery only, there's no Wi-Fi, and the setup has to fit in 2'×2'×2'.
- The 12 semifinalists do it all again.

## What the judges score at the table

They fill in the whole rating form there, not only the presentation half, so the seven minutes have to show evidence for the project lines too.

| Line | Points | Where we earn it |
| --- | --- | --- |
| Creativity | 20 | the generator and the race |
| Software Coding Practices | 20 | one minute on requirements, design and testing, with real artifacts |
| Complexity | 20 | the generator and the sandbox, shown working live |
| Technical Skill | 10 | the product flowing without a hitch |
| Code Documentation | 20 | the repo; say where the code tour starts |
| Resources and AI Reflection | 10 | submitted beforehand; one sentence in the talk on how we used AI |
| Organization and Knowledge | 10 | everyone knows everything |
| Articulation | 10 | a clear story, no jargon |
| Team Participation | 10 | three speakers, real handoffs, everyone answers questions |
| Coding Explanation | 30 | the three-minute question period |

## The seven minutes (draft)

The script runs 6:30, leaving 30 seconds for overruns.

| Time | What happens | Who | Required heading |
| --- | --- | --- | --- |
| 0:00–0:20 | One sentence on who we are and what this is. Hand a judge the tablet: "Find the bug." | A | |
| 0:20–1:05 | The problem, with our evidence: survey numbers, a teacher quote. | B | end-user applications |
| 1:05–3:00 | **Race:** a judge against a presenter, first to three, starting with the featured puzzle. The countdown starts at 1:05 and the race is capped at 75 seconds including it; at the cap, whoever solved more wins. By 2:20, the review of the featured puzzle: the test receipt and the trace checkpoint. | A drives, C talks | demonstration |
| 3:00–4:15 | **Generator:** a judge picks a function from a list, and the inspection screen shows the real count after each filter check, one accepted bug with its failing test, and one rejected bug with the check that rejected it. | C | information on the design |
| 4:15–5:15 | **Design process:** survey → requirements → architecture → tests (with the count and the report) → playtesting. | B | design process |
| 5:15–6:00 | **Who uses it:** students, teachers, self-learners. Teachers importing their own code is named as future work. | A | end-user applications |
| 6:00–6:30 | **Close:** one thing playtesting showed us and one sentence on what's next. | B | |

**If a judge won't play:** judges usually do, but don't push if one doesn't. Two presenters race each other, or one presenter solves a puzzle while narrating. Rehearse this version just as often as the main one.

**Slides:** few, and only where a picture beats the product: the evidence, the architecture diagram and what playtesting showed. Keep them in the app or on the laptop, not on a separate device.

## Code questions (30 points)

This is the heaviest line on the form, and it happens in three minutes.

- **Every presenter can explain every module** listed in the [spec](spec.md#code-judges-are-likely-to-pick).
- **The answer shape:** what it does → why it's built this way → how we tested it → what we'd change. About 60 seconds.
- **Have the code ready to show:** the editor open on the laptop, the key files already in tabs, and a code tour at the top of the README so a judge reading the repo knows where to look.
- **Drill weekly:** one teammate opens a random file from the repo and says "walk me through this." Rotate who answers.
- **Prepare for these:**
  - Why Glicko-2 and not Elo?
  - How do you stop a generated bug from running forever?
  - How do you know a generated bug is realistic?
  - How did you use AI, and which parts did you write yourselves?
  - How do you know students actually get better?
  - What was the hardest bug *you* hit while building this?
  - What would you do with another month?

## The table

- **Hardware:** the laptop, a phone hotspot (TSA provides no Wi-Fi), two iPads on stands, and a spare laptop with the build in the bag.
- **Measure it at home** with a tape. 2'×2'×2' is small once there are stands.
- **Before walking in:** everything charged, the hotspot on, the server running, the tablets on the start screen and locked to the app (Guided Access or kiosk mode). Setup at the table should take under a minute.
- **Fallbacks, in order:**
  1. The network fails: the judge plays the featured puzzle solo on the laptop and gets the same review.
  2. The laptop fails: switch to the spare.
  3. Everything fails: a screen recording of the full demo, on the laptop and on a phone.

## Rehearsal

- At least ten full timed runs before the state conference. Record them and watch them back.
- Present to people who've never seen it (teachers, parents) and let them be the judges, including the code question.
- Practice the failure drills: turn off the hotspot in the middle of the race.
- Keep a three-minute version for events running late.
- After the preliminary round, write down every question we fumbled and fix the answers before the semifinal.

## Delivery

- Talk to the judges, not the screen. One person drives the product while another talks.
- No jargon until asked: "rated like chess puzzles" before "Glicko-2".
- Hand off by name ("[name] will show how the puzzles are made").
- No reading from notes. Every presenter answers at least one question.
