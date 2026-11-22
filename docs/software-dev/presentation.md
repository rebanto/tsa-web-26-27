# Software Development: presentation

**Concept not confirmed:** this document develops the rated-debugging proposal. The supplied conversation also contains the discovery-based AI portal and CONNECT. [The roadmap](../roadmap.md#software-development-is-a-separate-decision) records the unresolved choice; this proposal is not evidence of team approval. Do not start Software Development implementation until that choice is recorded.

## The format (2027 & 2028 guide)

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
| 0:00–0:55 | **Hook & Problem (hands free—don't hand over the iPad yet):** who we are, one punchy contrast (*"Every coding site trains writing code from scratch; almost none train finding bugs in code you didn't write—even though students read AI and teammate code every day"*), plus our survey numbers and CS teacher quote. | A → B | end-user applications |
| 0:55–1:40 | **Synced 1-Puzzle Sprint:** hand the judge the iPad at `0:55`. Shared `3-2-1` countdown on both iPads and the laptop scoreboard, 35-second cap on one ultra-readable 8-line featured puzzle. | A drives, C talks | demonstration |
| 1:40–2:45 | **The Payoff (Review):** live test receipt, **live `sys.settrace` Trace Fork** pinpointing the exact variable divergence, and the 4-second **"Explain it back"** comprehension check. | C | demonstration |
| 2:45–4:05 | **Generator:** a judge picks a function from a short list, and the inspection screen shows the real filter counts (`84 → 52 → 19 → 6`), subtlety ranking, one subtle accepted bug, and one rejected infinite loop (`stopped at 10,000 steps in 3 ms`). | C | information on the design |
| 4:05–5:10 | **Design process:** survey → requirements → 5 small core modules → automated tests (Glicko-2 paper test + operator/filter/tracer tests + report) → playtest metrics (fix accuracy + comprehension). | B | design process |
| 5:10–5:55 | **Who uses it:** high school students, self-learners, and CS teachers (importing homework functions + JSON/QR puzzle packs named as future work). | A | end-user applications |
| 5:55–6:30 | **Close:** one concrete thing playtesting changed and one clean closing sentence. | B | |

**If a judge won't play:** judges usually do, but don't push if one doesn't. Two presenters race each other, or one presenter solves a puzzle while narrating. Rehearse this version just as often as the main one.

**Slides:** few, and only where a picture beats the product: the evidence, the architecture diagram and what playtesting showed. Keep them in the app or on the laptop, not on a separate device.

## Code questions (30 points — ×3, biggest single score line)

Never assume judges will be lenient at State or Nationals semifinals. Prepare by architecture rather than memorizing scripts:

- Keep all 5 core modules (`mutator.py`, `filter.py`, `tracer.py`, `glicko2.ts`, `clock_sync.ts`) pure, plain, and under ~150 lines, linked from a **"Start the Code Tour Here"** table in our dedicated repo's root `README.md`.
- Keep all 5 tabs already open in the laptop editor before walking in so any presenter can walk through any file cold in 45 seconds.
- Practice 3-minute surprise code questions in every rehearsal.

## The table

- **Dress code (20% penalty if wrong):** official royal blue TSA shirt, gray/black dress pants or skirt (no jeans, leggings, cargo pockets, or shorts), black dress shoes + dark socks (no sneakers or boots).
- **Hardware:** the laptop, a **$30 pocket travel router** on a USB battery bank (`192.168.8.1`), two iPads on stands (with matte screen protectors), a spare laptop with the exact build in the bag, and a **printed backup binder** (Plan of Work Log, advisor-signed Student Copyright Checklist, architecture diagram, test report).
- **Measure it at home** with a tape. `2'×2'×2'` is tight once there are stands; setup window is typically 5 minutes.
- **Before walking in:** everything charged, the travel router on, the local server running, Pyodide preloaded, and the tablets on the start screen locked to the app (Guided Access). Table setup takes under 60 seconds.
- **Fallbacks, in order:**
  1. The router/network fails: the judge plays the featured puzzle solo on the laptop and gets the same live review.
  2. The laptop fails: switch to the spare.
  3. Everything fails: a screen recording of the full demo, on the laptop and on a phone.

## Rehearsal

- At least ten full timed runs before the **Feb 12** submission / **Mar 17–20** State conference. Record them and watch them back.
- Present to people who've never seen it (teachers, parents) and let them be the judges, including a surprise code question.
- Practice the failure drills: unplug the travel router in the middle of the sprint.
- Keep a three-minute version for events running late.
- After the preliminary round, write down every question we fumbled and fix the answers before the semifinal.

## Delivery

- Talk to the judges, not the screen. One person drives the product while another talks.
- No jargon until asked: "rated like chess puzzles" before "Glicko-2".
- Hand off by name ("[name] will show how the puzzles are made").
- No reading from notes. Every presenter answers at least one question.
