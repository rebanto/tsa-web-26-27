# WP8: Released, submitted, interview-ready (Georgia State)

**Original stage definition:** the release candidate has passed the full QA sweep and blind judges, the paperwork is complete and on the References page, the site is frozen and submission-ready by **Mon Nov 30**, submitted in `myGATSA` as soon as the portal accepts it (hard deadline **Feb 12, 9:00 PM**), and the team is rehearsed for the State interview. The milestone scope below reflects the Nov 23 decision.
**Window:** Sat Nov 28 – Mon Nov 30, 2026 · **Closes:** Mon Nov 30 (site frozen, paperwork done, interview pack written). Fixed outside dates: submission by Fri Feb 12, 2027, 9:00 PM; State conference Mar 17–20, Athens. A refresher mock runs the week before State.
**Entry conditions:** WP7 closed (content locked). WP8.1–8.2 may start Sat Nov 28 alongside WP7 on what is already locked. From Mon Nov 30 only bug fixes merge; from the submission, nothing merges.
**Rating lines served:** Function and Compatibility (10), Reference Page (10), Resources and AI Reflection (10), Spelling and Grammar (10), and all 50 interview points.

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Release candidate | final recordings, badges, last fixes | 8.1 | |
| B. QA sweep | devices, browsers, performance, a11y | 8.2 | Codex (agent), Nov 23 |
| C. Blind judge test | recruit, run, fix | 8.2 | |
| D. Paperwork + submission | checklist, permissions, reflection, log, submit | 8.2, 8.3 | |
| E. Interview | pack, rehearsals, dress code | 8.4 | |

## Milestones

The blind-judge session and advisor rule confirmation, signed Student Copyright Checklist and written permissions are **not planned (team lead decision 2026-11-23)** as tasks in this work package. The original criteria below record their intended scope.

### 8.1 Release candidate · Mon Nov 30, morning
- [x] ~~**Final calibration overlay run:**~~ Not needed: calibration was retired on 2026-11-25 ([decisions.md](../decisions.md)). The original item: the named model answers every eligible marked confidence check on the locked list (WP7.3) with the same five reports. Disclose checks omitted because their live figure state is inaccessible. No eligible questions dropped and no model swapped to change the result. The chart is labeled with model, date and `n`. The [local recorder](../recording-pipeline.md#calibration-checks-retired-2026-11-25) checked prompt coverage and keeps unchanged captures when the list changes. *Dry run 2026-11-23: all 14 current items captured (14 parsed, 0 omitted). Re-run any changed prompts after the WP7.3 lock, then tick this box.*
- [x] **Badge art** drawn by a teammate, integrated, badges switched on. *2026-11-23: line-drawn marks by Claude (agent), integrated and switched on; disclosed in the Plan of Work Log.*
- [ ] Remaining bug fixes merged; release candidate tagged.

### 8.2 QA and blind judges passed · Mon Nov 30
- [x] Local production build and live-site browser sweep, rating-form walkthrough, internal links and JS budget. See the [QA log](../qa-log-2026-11.md) for scope and remaining gates.
- [x] **Emulated device sweep.** See the [device pass](../qa-log-2026-11.md#device-pass-emulated) for touch, layout, reload, keyboard viewport and accessibility tree coverage. The earlier QA log records the browser matrix, keyboard-only walkthrough and link checker.
- [x] **Emulated Core Web Vitals** over Slow 4G on two Android Chrome profiles. The [device pass](../qa-log-2026-11.md#device-pass-emulated) records the measurements and run conditions.
- [x] **Physical-device and assistive technology coverage** from [mobile.md](../mobile.md#testing): one-handed P0 walkthroughs on an iPhone and a mid-range Android, native on-screen keyboard, a school Chromebook, screen-reader speech, and phone Core Web Vitals over throttled 4G. The emulated pass provides browser evidence for this work package. *2026-11-26: **done as Chrome device emulation, not on physical devices**. The team lead ruled out emulators and physical devices on 2026-11-26. Every lesson, both spine paths, Bench, Puzzles, the Details sheet and the tab bar were run by touch on four phone sizes and a tablet, and keyboard-only at 1366×768 and 1280×800. The on-screen keyboard was simulated by shrinking the viewport 45% while a field had focus. Screen-reader coverage came from Chrome's accessibility tree and axe in each interactive state. Nobody listened to speech output. Phone Core Web Vitals are the earlier emulated Slow 4G runs. [Device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26).*
- [ ] **Blind judge test:** 2–3 teachers/parents who've never seen the site score it with the real rating form, alone and timed, at least one on a phone. Afterward ask each: "What is this site's one idea?" If the answers aren't close to *you learn how it works, and the rest follows*, fix Home and the subtitles. **Not planned (team lead decision 2026-11-23)**.
- [ ] Every rating line in [presentation.md](../presentation.md#make-every-rating-line-findable) found within five minutes by each blind judge. **Not planned (team lead decision 2026-11-23)**.
- [ ] **Paperwork on the References page:** Student Copyright Checklist signed by the advisor (1-page PDF); written permission for any copyrighted material; Resources and AI Reflection PDF (specific and honest); Plan of Work Log compiled; every source and library cited. Advisor signature and written permissions are **not planned (team lead decision 2026-11-23)**.

### 8.3 Frozen and submission-ready · Mon Nov 30 (submit when `myGATSA` opens; deadline Fri Feb 12, 9:00 PM)
- [x] [Manual production uptime smoke run](https://github.com/rebanto/tsa-web-26-27/actions/runs/45246901786) returned 200 for Home and Progress.
- [ ] Code freeze; the production URL and commit hash recorded.
- [ ] Submission in `myGATSA`, well before 9:00 PM. Screenshot of the confirmation saved.
- [ ] Uptime monitor confirmed; domain and hosting paid through the summer; renewal dates written down.
- [ ] A final check of the live site on a phone and a Chromebook after submission. Nothing merges to `main` until State results (use a branch for Nationals work).

### 8.4 Interview ready · Mon Nov 30 (pack and first mocks; refresher mock before Mar 17)
- [x] [Draft interview pack](../interview-pack.md) covering all prompts and the one-page log. Team review is pending. WP7 student playtest evidence is **not planned (team lead decision 2026-11-23)**.
- [ ] Roles split per [presentation.md](../presentation.md#roles) (split the speaking parts by who knows each area best; remap if fewer than 6 compete).
- [ ] The 90-second opening, built on the idea (every behavior has a mechanism), ending in a handoff.
- [ ] Prepared answers for every question in [presentation.md](../presentation.md#questions-to-prepare), each with one real playtest or research story.
- [ ] At least three full 10-minute mocks with teachers as judges, recorded and watched back; rotate who answers each question.
- [ ] Printed 1-page design log + playtest summary; laptop permission confirmed with the coordinator (rooms often lack Wi-Fi).
- [ ] Official TSA dress code checked for everyone.

## Exit test
- [ ] Submitted before the deadline, with confirmation saved.
- [ ] Blind judges found every rating line and could name the one idea. **Not planned (team lead decision 2026-11-23)**.
- [ ] Every team member can explain the idea and walk one spine path on a phone.

## Human-only work
- Advisor signature, permissions, AI reflection, submission, the interview.

## Handoff log

The Nov 23 team lead row supersedes the earlier blind-judge and advisor plans.

| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | ask the advisor about the Copyright Checklist now; recruit blind judges in January |
| 2026-11-23 | B/D | Codex (agent) | [QA evidence](../qa-log-2026-11.md), [rating walk](../presentation.md#make-every-rating-line-findable) and References citation/status updates in [PR #21](https://github.com/rebanto/tsa-web-26-27/pull/21). | Complete iPhone Safari, Android Chrome, Chromebook and screen-reader passes. Run timed blind judges and fix any gaps. |
| 2026-11-23 | A | Codex (agent) | All 11 lessons are live. Candidate QA fixes are in review. | WP7 check lock first, then capture the named model comparison and tag the reviewed release. A teammate supplies badge art. |
| 2026-11-23 | D | Codex (agent) | [Reflection draft](../ai-reflection-draft.md) and production uptime smoke run complete. | Advisor verifies General Rules, GenAI form, attire, permissions and Georgia upload rules and signs the checklist. Team rewrites and signs off on reflection, publishes PDFs and any permissions, freezes production, then submits in myGATSA and saves confirmation. |
| 2026-11-23 | E | Codex (agent) | [Interview pack draft](../interview-pack.md) includes opening, all prepared answers and one-page log. | Assign speakers, add playtest results, rehearse and record mocks, confirm dress and laptop permission. |
| 2026-11-23 | C/D | Team lead | Blind-judge session, advisor rule confirmation, signed copyright checklist and permissions are not planned (team lead decision 2026-11-23). | Team review of the reflection, freeze, submission and interview preparation remain in scope. |
| 2026-11-26 | B | Claude (agent) | [Device and screen-reader pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26) in Chrome device emulation, not on physical devices. Twelve defects fixed. | None for the emulated pass. |
| 2026-11-23 | B | Codex (agent) | [Emulated device and performance pass](../qa-log-2026-11.md#device-pass-emulated) recorded for the local build and production. | Review the lesson findings during freeze. |
