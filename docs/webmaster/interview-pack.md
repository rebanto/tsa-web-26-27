# Interview pack

**DRAFT — Adapt the wording, assign names and rehearse as a team. Replace the WP7 note with a documented finding once student testing is done.**

## Opening · about 90 seconds

We're [names] from [chapter], and our site is Show Your Work. A student can ask AI for help with homework and get a confident answer in seconds. How can they tell whether it explained the idea, guessed, or gave them a source they can use?

Our idea is that every behavior has a mechanism, and you can see it. In Fundamentals, students try a real tokenizer and predict the next token. In Tools & Techniques, they use what they learned to check a model's answer about Neptune. In Ethics, they read what happened when someone relied on an airline chatbot's answer and decide who should be responsible.

The course keeps three things separate. Completing the checks moves you forward. A correct first answer earns XP. The confidence chart shows how sure you were compared with how often you were right. The Ethics Profile records the lenses you chose and whether new evidence changed your call.

During review, we found that the wording in a next-token activity gave away the prediction, so that clue was removed. [Use a verified WP7 finding here once available.] The biggest choice we made was to let visitors inspect the same recorded model output every time. [Name], can you show how a student checks one of those citations?

## Questions to prepare

| Question | Short answer and detail to have ready |
| --- | --- |
| What connects the sections? | F3 shows the probabilities behind a continuation. T3 asks you to check a Neptune answer against evidence. E3 asks who bears responsibility when someone relies on a false policy. The tribunal decision does not identify the Air Canada bot's architecture. |
| Why are XP and calibration separate? | A correct first factual answer earns 100 XP. A wrong first answer earns zero. Confidence is reported only on designated checks, with five choices and no default. Only first answers with a report enter the log score and chart. F3 compares that math to probability training. XP tracks a different thing. |
| Why Confidence Checks and the Ethics Profile? | Two learners can have identical XP and different accuracy when they say 95%. In an Ethics ruling the profile tracks lenses and revisions, and every distinct completed ruling earns the same 77 XP. |
| Why no login, and where is progress saved? | We want a judge or student to start immediately. The browser stores an event log, and a backup code can be pasted into a clean browser. The sample profile has a label and its own history. |
| How did you decide what to teach? | Start with visible mechanisms such as rules, training from labeled data and next-token prediction. Use those to compare tool answer methods and investigate failure. E1 brings classifier behavior and the limits of detector evidence into a decision about a student. |
| How did you design the Policy simulator and Matchmaker? | Matchmaker includes a task where using no AI is the best choice. Policy lets the learner set five rules and tests them on examples such as AP CS debugging and sharing classmates' grades. Students can copy a disclosure or print the policy. |
| Why no live AI? | The pinned Qwen recordings make prompts and edits inspectable by everyone and require zero live model requests. T4 gives learners four probes from ten saved responses, so they still have to decide what evidence to collect. |
| How do you know learning or calibration improves? | We verified that the course records first answers and accuracy by confidence. That measures behavior in the course. WP7 needs the same learners to try comparable tasks before and after, and a record of where they get stuck. Bring actual results once collected. |
| Why mobile first, and how did you test? | The course runs one lesson per page and uses tap controls. We tested 320–1440 px layouts, including 360 and 390 px and a 1366×768 viewport, with keyboard navigation and axe. Report the real-phone, screen-reader and school Chromebook passes separately once completed. See the [QA log](qa-log-2026-11.md). |
| What was hardest to teach about ethics? | E1 separates results for specific English samples and detectors from a later Czech-language study. Ask what evidence a school would need before accusing a student. The score for a ruling rewards doing the reasoning. |
| What would you change with more time? | Use WP7 evidence to choose the next change. A useful question is whether learners can transfer T3's claim-by-claim verification to a new answer without the card prompts. |

## One-page design log and playtest summary

**Print this section by itself on one Letter page. Add actual playtest results before printing the competition copy.**

| When | Decision and evidence to show |
| --- | --- |
| Nov 21–22 | Separated correctness XP from calibration. A learner can earn progress without reporting confidence on ordinary checks. In Progress, open the XP formula and the exact confidence counts. |
| Nov 22 | Chose static Astro pages and recorded models. A provenance card can show the prompt, model and date without an AI service behind the page. |
| Nov 23 | Simplified Home and turned the 11 lessons into one course path. Follow a shared course row into a lesson and use **Up next**. |
| Nov 23 | Kept E2 text-only and checked what the FCC document actually established. E3 makes responsibility discussable while leaving the bot's architecture unspecified. |
| Nov 23 | Ran browser QA and checked the rating form. Bring the QA log and identify open device and paperwork work accurately. |
| WP7 pending | Record participant count and devices, what learners could do before and after, one observed point of friction, the change it prompted and the result of a retest. Obtain consent for any recorded feedback. |

For the 10-minute mock, assign a named speaker to each area in [presentation.md](presentation.md#roles) and rotate answers. Practice a handoff in the opening. The team confirms dress and laptop permission with the coordinator and brings this page in print.
