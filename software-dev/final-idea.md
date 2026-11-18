# Proofboard: spell-check for circuits

*Software Development entry, TSA 2026–27. "Proofboard" is a working name.*

**In one line:** a camera watches a student build a circuit on a breadboard, catches wiring mistakes before the power goes on, and coaches the student to find each mistake themselves.

**Pitch:** "Every electronics class has a line at the teacher's desk. Proofboard puts a second pair of eyes on every bench."

## Why this idea

It beat the backup (the AI student, described at the end) on four counts:

- **The demo explains itself.** A judge moves one wire and the screen catches it. Any judge understands that in seconds, whatever their background.
- **You own every hard part.** The pipeline has seven stages of your own code and no API call at its core. That is where 50 of the 160 points sit: 30 for Coding Explanation and 20 for Code Documentation.
- **It uses what Axis proved.** Last season you built camera pipelines, YOLO detection and a reliable offline demo.
- **Each key claim has published support** (see Sources):
  - the problem (Booth et al.)
  - the benefit of checking each step (ElectroTutor)
  - the answer to "why not ChatGPT?" (the vision-model studies)

  I found no finished camera-based checker.

## The problem

- **Wiring is where beginners fail.** Booth et al. (CHI 2016) watched people connect a sensor to an Arduino. Most fatal faults came from incorrect circuit construction, and people often misdiagnosed them as program bugs. The authors note that software has debuggers, while physical computing has "little analogous support".
- **The teacher is the only debugger in the room.** Students wait in line, guess, or burn out parts. Confirm this with your own teacher interviews: judges ask about your design process, and interviews are the start of it.
- **Checking each step helps.** ElectroTutor (Autodesk Research, UIST 2018) added checks to each step of a physical-computing tutorial. It improved success and confidence and saved time. It only worked with scripted tutorials. Proofboard checks whatever is actually on the board.

## What exists, and the gap

| Approach | Example | Limit |
|---|---|---|
| Breadboard with built-in sensors | Toastboard (UIST 2016) | Custom hardware for every student |
| Tutorials that check each step | ElectroTutor (UIST 2018) | Only works with scripted tutorials |
| Circuit simulator | Tinkercad Circuits | Not the student's real board |
| AR placement guide | University of Kentucky AR tool, GuideLine | Shows where parts go but doesn't check them |
| Chatbot reading a photo | Any vision chatbot | Flagship vision models fail a wire-tracing test on breadboard diagrams that people find trivial |
| **Proofboard** | | Any standard breadboard and kit, a phone or webcam, fully offline |

## How a student uses it

1. **Get the assignment.** The teacher picks or draws the target circuit.
2. **Build.** The student builds under the camera, and Proofboard watches each step.
3. **Check before power.** The student taps Check, and Proofboard compares the board to the target.
4. **Get hints, not answers.** Hints escalate only when the student asks:
   - *Where:* "Something in the button branch doesn't match."
   - *What:* "Look at which way the button is turned."
   - *Exactly:* it highlights the holes and explains, "Rotated this way, the button's legs are always connected, so the LED never turns off."
5. **Predict, then power.** The student guesses (will the LED light, and what voltage across the resistor?). Proofboard shows its computed answer. Then the student powers up and measures with a multimeter, and all three numbers sit side by side.

## Features

All features run on one engine.

**Minimum version (for state):**
- Live check with the three-step hints
- Danger alerts before power: 5 V wired straight to ground, an LED with no resistor, a reversed polarized part
- Predict, then power, using the circuit solver
- The same circuit is recognized in any rows (students rarely build on the diagram's rows)

**Additions (for Nationals):**
- **Code-to-wiring check for Arduino.** For example: "Your sketch blinks pin 9, but your LED is wired to pin 10." This is the misdiagnosis Booth et al. found.
- **Build guide.** Highlights where the next part goes.
- **Bug hunt.** A partner or teacher plants one fault in a working circuit, and the student finds it. Proofboard confirms the find and times it.
- **Mistake journal.** For example: "You've rotated a button wrong three times." Each repeat comes with a short refresher.
- **Teacher view.** Shows who is stuck (replacing the line at the desk), the most common mistakes per assignment, and an assignment editor.

## How it works: the code you'll explain

| # | Stage | What it does | Method |
|---|---|---|---|
| 1 | Register | Maps every hole | Four printed corner markers give a homography: a straight-down image where each hole has known coordinates |
| 2 | Detect | Finds parts and wires | A YOLO model trained on your own photos of your kit, plus color segmentation for wires |
| 3 | Watch | Locates each new part's legs | Compares stable frames. Each insertion changes a small area, and its endpoints are where that change meets the hole grid. |
| 4 | Connect | Turns holes into circuit nodes | Union-find: each 5-hole strip and each rail starts as a node, and wires and parts merge or link them |
| 5 | Compare | Same circuit, any rows | Graph matching on part types and pin roles. A one-edit search then tries every single change (move a leg, rotate a part, add or remove a wire) and keeps the ones that make the boards match, which pinpoints the mistake. |
| 6 | Simulate | Predicts what would happen | Nodal analysis: Kirchhoff's current law at each node gives a linear system, solved by Gaussian elimination, with LEDs modeled as on/off pieces and repeated until stable |
| 7 | Teach | Turns differences into hints | Rules map each mismatch to the hint steps, the journal and the teacher view |

**Split by presenter** (each person owns code they can explain for Coding Explanation and Team Participation):
- Presenter A: vision (stages 1–3)
- Presenter B: circuits (stages 4–6)
- Presenter C: teaching, the pilot and the design process (stage 7)

**Key design bet: watch the build rather than read the finished board.** A finished board is a tangle that is hard to read. Each single insertion is easy to see. If the camera misses something, it falls back to reading the whole board and asks the student to tap-confirm anything it's unsure of.

**Constraints that make the camera work reliable:**
- fixed stand and height, with your own LED light
- a standard white 830-hole breadboard
- precut flat jumper wires in standard colors
- one kit: LEDs, three or four resistor values, buttons, a potentiometer, a light sensor and a buzzer
- resistor values read from the color bands if that proves accurate, otherwise confirmed with one tap
- LED direction read from the flat edge on the LED's rim, otherwise confirmed with one tap

**Stack:**
- Python with OpenCV, NumPy and Ultralytics YOLO, plus a local web interface
- a phone as the camera over USB, as with Axis
- everything runs on the laptop, so no internet is needed

**Testing** (the Coding Practices line):
- **Unit tests** for union-find, matching, the one-edit search and the solver. Check the solver against circuits you calculate by hand.
- **Regression suite.** A set of labeled photos, each with its true list of connections, rerun on every change.
- **Accuracy report** for each stage: hole-mapping error, detection precision and recall, and the share of boards read exactly right.
- **Requirements** written from teacher and student interviews.

**AI use** (the Reflection line):
- The only AI is the parts detector you train yourselves. Everything after it is deterministic code you can step through.
- No chatbot is involved in diagnosis.
- Document any AI coding help and what you checked.
- Run a fair test: put your labeled photos through a vision chatbot and report its accuracy beside yours. Run it rather than assuming the result.

## The demo (7 minutes)

| Time | What happens |
|---|---|
| 0:00–0:40 | Hook: a burnt LED and the Booth finding. "Who has waited in line at a teacher's desk?" |
| 0:40–1:45 | A presenter finishes a half-built circuit under the camera, and each step turns green |
| 1:45–3:00 | The judge's turn: move one wire one row, or rotate the button. The hints play out, the judge fixes it, and it turns green. |
| 3:00–3:40 | Danger: a wire from 5 V to ground triggers a red alert before power |
| 3:40–4:20 | Predict, then power: the judge's guess, then the computed value, then the multimeter reading |
| 4:20–5:00 | Code-to-wiring mismatch, the teacher view and a bug hunt |
| 5:00–6:15 | Design process, the pipeline diagram, test accuracy and pilot results |
| 6:15–7:00 | Value: any class, any standard breadboard, offline, nearly free |

**Setup within 2'×2'×2':** a laptop on battery, a phone on a small stand, an LED light panel and the kit.

**Backups:**
- your own light, in case the room is dim
- labeled photos that run without the camera
- a screen recording of the full demo

## The pilot: proving it's effective

- **Who:** an intro electronics, engineering or physics class, or new chapter members.
- **Design:** two groups build the same assignment, one with Proofboard and one without. For the second assignment, they swap.
- **Measure:**
  - time to a working circuit
  - help requests to the teacher
  - boards that work on first power-up
  - parts damaged
  - a debugging test afterward without the app (find the bug in photos). This shows the skill carries over and students aren't just leaning on the tool.

## Plan to June

| When | Milestone |
|---|---|
| Now to early December | Two-week kill test (below) |
| December | Photograph and label about 300 boards of your kit and train the detector. In parallel, build union-find, matching and the solver with unit tests from hand-written circuits (no camera needed). |
| January | End-to-end minimum version on one assignment: LED, resistor and button |
| February | Teacher interviews, first pilot, danger alerts, predict-then-power |
| Before state (check your date) | Freeze the state version a week early and rehearse with the backups |
| March to April | Code-to-wiring check, teacher view, bug hunt, second pilot |
| Mid-May | Submit the code repository and the Resources and AI Reflection |
| June | Nationals |

## Kill test: do this first

1. Build the rig: the stand, the light, and a breadboard with corner markers.
2. Record five build sessions and take 20 photos of finished boards.
3. Hand-code stages 1, 3 and 4 roughly.

**My suggested pass bar:** 18 of 20 boards read exactly right, allowing at most one tap-confirm per board.

If you miss it, switch to the backup. You lose two weeks, not the season.

## Risks

| Risk | Answer |
|---|---|
| The camera misses a wire | Watching the build, the fixed kit, tap-to-confirm, and the kill test |
| "It's a tool, not learning" | Hint steps, predict-then-power, bug hunts, and the pilot's no-app debugging test |
| Students lean on it | Hints escalate, the teacher can limit free checks per build, and the journal flags repeat mistakes |
| Bad venue lighting | Bring your own light and test under bad light |
| "Why not ChatGPT?" | The vision-model studies plus your own side-by-side test |
| Scope creep | Freeze the minimum list until the full pipeline works end to end |

## Likely judge questions

- **Why not just ask ChatGPT?** Flagship vision models fail at tracing wires on breadboard diagrams, and here is our own side-by-side test on real photos.
- **What happens when it's wrong?** It shows its confidence, asks when unsure, and logs each case for retraining.
- **Does it work on any breadboard?** Any standard size, with printed markers. The kit limits are what make it reliable.
- **Doesn't it make students lazy?** It gives hints before answers, and the pilot's no-app test measures that directly.
- **Which part is AI?** Only the detector you trained. Everything after it is code you can walk through.

## Backup: the AI student

A teachable agent that knows only what the learner teaches it:
- It takes exams generated from a teacher-checked model of the topic.
- It answers by reasoning over what it was taught.
- Every wrong answer traces back to the sentence that caused it.

Research shows students who teach an agent learn more, especially lower achievers (Chase et al. 2009).

Compared with Proofboard, its demo is safer because it needs no camera, but slower and more abstract. Switch to it if the kill test fails.

## Other ideas considered

| Idea | Why not |
|---|---|
| Phone welding trainer | Great demo, but it needs a welding instructor partner, and industry patents and a roughly $5,500 product already exist |
| Ninety-second expert (training the eye on images) | Strong evidence, but the least visual demo, and a vendor already sells it for medicine |
| Grandma's voice language course | Emotional, but crowded (TrioLingo, Hi! Langee), and audio is fragile in a noisy hall |
| Paper coding tiles read by camera | Great physical demo, but crowded (ScratchJr Blocks, Tactode) |
| Scam-call simulator for older adults | Strong story, but commercial versions exist and the core is a chatbot |
| Movement coach | Pose correction is a common student project |
| Finding the first wrong line in photographed math | Goodnotes already flags inconsistent steps |
| Perspective drawing grader | Olga and ArtWorkout already give feedback |
| Spatial skills with blocks | The Spatial Vis app covers it |

## Open questions for the team

- Who has electronics experience, and can you get a class for the pilot?
- When is your state conference, and what is its format?
- Can you get a teacher to co-design the first three assignments?

---

Sources:
- [Booth et al., Crossed Wires (CHI 2016)](https://openaccess.city.ac.uk/id/eprint/14844/12/booth-chi2016-cr.pdf)
- [ElectroTutor (UIST 2018)](https://www.research.autodesk.com/publications/electrotutor-test-driven-physical-computing-tutorials/)
- [Toastboard (UIST 2016)](https://ptolemy.berkeley.edu/projects/terraswarm/pubs/887.html)
- [CircuitSense](https://www.dgp.toronto.edu/~bryanw/pdf/circuitsense.pdf)
- [AR circuit learning (University of Kentucky)](https://scholars.uky.edu/en/publications/augmented-reality-circuit-learning/)
- [VLMs have Tunnel Vision](https://arxiv.org/abs/2507.13361)
- [PCEval](https://arxiv.org/html/2601.02404)
- [Roboflow breadboard datasets (small, so plan to label your own)](https://universe.roboflow.com/inteligenciaartificialantonio/breadboardwireinstancesegment)
- [Chase et al. 2009](https://link.springer.com/article/10.1007/s10956-009-9180-4)
- The 2027–28 Software Development guide and rating form
