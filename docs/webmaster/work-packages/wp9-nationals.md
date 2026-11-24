# WP9: Nationals version

**Stage reached when it closes:** State feedback is applied, the P1 lessons are shipped (each passing the same philosophy and mobile rules as P0), every fact is re-verified, the site has re-passed QA and blind judges, and it's frozen before the National deadline.
**Window:** Sun Mar 21 – mid-May 2027 · **Closes:** the National TSA freeze (mid-May; confirm the exact date). Nationals: June 23–27, Orlando.
**Entry conditions:** State conference over (Mar 20). Work happens on a branch; `main` changes only if TSA rules allow and the advisor confirms.
**Rating lines served:** all of them, with a stronger Theme Challenges (×3) from more "additional related elements."

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Feedback | State judge feedback, triage | 9.1 | |
| B. Fundamentals P1 | F4 Context window, F5 Temperature | 9.2 | F4 independently reviewed and marked shipped 2026-11-23 (Codex agent); F5 drafted 2026-11-24 (Claude agent); philosophy check passed 2026-11-24 (reviewer agent); stays `draft` until `f5-check-order` has a calibration capture |
| C. Tools P1 | T5 Prompt injection | 9.2 | T5 drafted 2026-11-23 (Claude agent); philosophy check passed 2026-11-24 (reviewer agent); stays `draft` until `t5-check-why` has a calibration capture |
| D. Ethics P1 | E5 Bias in the data, E6 Energy & privacy receipt | 9.2 | E5 drafted 2026-11-23 (Claude agent); independently reviewed and marked shipped 2026-11-23 (reviewer agent). E6 drafted 2026-11-24 (Claude agent); independently reviewed and marked shipped 2026-11-24 (reviewer agent) |
| E. Practice + re-verify | Mixed Practice page, facts, recordings | 9.2, 9.3 | Mixed Practice built 2026-11-23 (Claude agent) |
| F. Release | QA, blind test, freeze, interview refresh | 9.4 | |

## Milestones

### 9.1 State feedback triaged · Fri Mar 26
- [ ] Every comment from State judges (rating sheets, interview) recorded and turned into issues.
- [ ] Decide which P1 lessons fit before the freeze, in this order: F4 (T2 and T4 lean on it), E5, T5, F5, E6, Mixed Practice.

### 9.2 P1 lessons shipped · mid-April to early May
- [x] **F4 Context window spotlight** (`4.4`): predict what fits in 45 tokens, compare with 90, and restate the original rule to bring it back into view. Drafted by Claude and independently reviewed by Codex. T2 links to F4 via `context-window`, and the Context window glossary entry points to both lessons.
- [ ] **F5 Temperature** (`4.5`): a slider over recorded distributions; the bars flatten. *Drafted 2026-11-24 by Claude (agent) as `f5-temperature`, with the new `temperature` mechanism. Three prompts were recorded with the pinned Qwen2.5-1.5B-Instruct (float32) through a new temperature-scan capture: one forward pass each, exact chances at 0.2, 0.5, 0.7, 1 and 1.5 over the whole vocabulary with the exact remainder, the greedy reply and five seeded draws at 0.2 and 1 ([recording-pipeline.md](../recording-pipeline.md#f5-temperature-scans-2026-11-24)). The slider snaps to recorded rows; the browser computes no probabilities. Attached to the atlas's Sampling & temperature course. Independent philosophy check passed 2026-11-24 (Claude reviewer agent, PR #46): every source re-fetched and matched, the three scans matched to their raw responses and completed receipts (one capture each), Chrome at 360×800 and 1366×768. The reviewer made four wording fixes (see the Plan of Work Log). Still `draft`: `f5-check-order` is a confidence check, so shipping needs its one-item calibration capture (`npm run record -- --calibration --execute`; at least 17 GB free RAM and no other model process; the review machine had 14.8 GB free). Flip `status: shipped` after that, and update the `status` line in `tests/temperature-scan.test.ts`. Still pending: a real-phone pass of its [mobile.md](../mobile.md) row and a human read of the prose and the Temperature glossary entry. Future `because: [temperature]` candidates (not edited): T2 (why a regenerated reply differs), T3 (re-asking can change a hallucinated detail), T4 (why the probes were recorded greedy so they repeat), E4 (an AI reply can't be reproduced later without a copy).*
- [ ] **T5 Prompt injection & AI defense** (`4.10`): recorded injection cases; patch a leaky system prompt without breaking normal help. `because: next-token-probability, context-window`. Drafted by Claude (`status: draft`): a patch bench with three system-prompt versions × four test messages (normal, two direct injections, one indirect injection in pasted notes), all 12 replies captured once with the pinned local Qwen2.5-7B-Instruct ([manifest](../../../scripts/recordings/t5-injection-cases.json)). Independent philosophy check passed 2026-11-24 (Claude reviewer agent, PR #40): sources re-fetched, recordings matched to raw responses and receipts, Chrome at 320/360/390/1366. Still `draft`: `t5-check-why` is a confidence check, so shipping needs its one-item calibration capture (`npm run record -- --calibration --execute`, about 15 GB free RAM, nothing else heavy running). After that, flip `status: shipped`. A physical-phone pass is also pending.
- [x] **E5 Bias in the data** (`4.15`): COMPAS and automated grading / multilingual bias. `because: learning-from-data, tokens` (the Token Tax). No threshold slider. Drafted 2026-11-23 by Claude (agent) as `e5-bias-data`: three case files built from published aggregates only (ProPublica's COMPAS counts read ProPublica's and Northpointe's way, with Chouldechova's re-arrest rates and the impossibility result; ETS's e-rater vs. human score gaps, Ramineni & Williamson 2018, Table 6; F3's Token Tax counts) and two rulings with all five lenses. *Independently reviewed 2026-11-23 by a reviewer agent that didn't draft it: re-checked every source note against the fetched source, corrected four overstatements (Chouldechova's result is about both error rates together; ETS's "adverse impact" wording; "suggested" not "concluded"; Northpointe is "the company behind COMPAS"), walked it at 320, 360, 390 and 1366×768 in Chrome, then marked it shipped. Still pending: Firefox, a real phone, and a human teammate's read of the prose (about 280 words with the what-to-try list).*
- [x] **E6 Energy & privacy receipt** (`4.16`): sourced estimates with ranges, text vs. image vs. video; free vs. school account retention. *Drafted 2026-11-24 by Claude (agent) as `e6-energy-privacy-receipt`, `because: next-token-probability, learning-from-data`. Energy: five published estimates on one log scale, each saying what it measured: Luccioni et al. (2024) Table 2 for small open text models (10 new tokens) and open image models, Google's own median Gemini text prompt (0.10–0.24 Wh, labeled as the company's unverified claim), Delavande et al. (2025) for seven open video models (0.14 to over 415 Wh), and a phone charge for scale. Only units change; the How this works panel shows the arithmetic and a test repeats it. Data: Gemini (personal vs. Gemini for Education) and ChatGPT (Free vs. Edu), four facts each, from the providers' pages as read on 2026-11-24, saying so where a page is silent. Two rulings (club slide images; which account for a personal essay). Left out: IEA's data-centre totals and streaming-video estimate (iea.org refused automated access, so they couldn't be checked) and Microsoft Copilot (its consumer training section now covers only the older app). Walked in Chrome at 360×800 and 1366×768: no horizontal overflow, 44px touch targets, arrow keys move between choices, no console errors, and the worked state renders without JavaScript ([screenshots](../screenshots/e6-receipt/)). Independently reviewed 2026-11-24 by a reviewer agent that didn't draft it (PR #45): re-downloaded all three papers and the Google post and matched every number, re-opened all five policy pages the same day, and walked it in Chrome at 360×800 and 1366×768. Fixes: the personal Gemini card now says feedback can still be used for training with the setting off and that some chats are reviewed whatever your settings; the Edu card no longer drops “by default”; “one lab GPU” became “one cloud GPU” / “one dedicated GPU”; the video step now says “typically” dozens of denoising steps; the test checks the 415.1 Wh sum. Marked shipped. Still pending: Firefox, a real phone, a teammate's read of the prose, and a policy recheck before each release, because these pages change often.*
- [ ] **Mixed Practice**: quick mixed checks across sections to sharpen calibration. *Built 2026-11-23 by Claude (agent) at `/practice/`. A round has up to five factual checks the learner has already answered in their lesson, missed ones first, spread across Fundamentals and Tools. Ethics rulings stay out because they have no right answer. Every item asks for confidence, and the summary compares it to accuracy for the round and for all practice. Answers record `practice.answered`: no XP, no Progress calibration point, no lesson completion. The rules are in [learning-rules.md](../learning-rules.md#mixed-practice). It is linked from Progress and from the end of the last lesson, not from the header. To close: a teammate's philosophy check and a real-phone pass of its [mobile.md](../mobile.md) row.*
- [ ] Each one passes the [shipped checklist](README.md#definition-of-shipped-for-any-lesson), including a teammate's philosophy check and its [mobile.md](../mobile.md) phone layout (write the row first).

E5 follow-up (Codex agent, 2026-11-23). Rechecked the sources and walked the revised lesson in Chrome and Firefox at 320px, 360px, 390px and 1366×768. Both rulings saved progress and awarded 154 XP. A physical-phone pass and a student read of the prose remain open.

### 9.3 Re-verified · early May
- [ ] Every tool fact re-checked; `checked on` dates current.
- [ ] Calibration overlay re-run on the new full check list.
- [ ] Cheat Sheet, mechanism map and References updated automatically; checked by hand.

### 9.4 Nationals freeze · mid-May
- [ ] Content lock, playtest-style check with 3+ new students, QA sweep, and blind judge test, as in WP7 and WP8.
- [ ] Paperwork updated (Plan of Work Log, new sources, permissions, reflection).
- [ ] Submitted and frozen before the National deadline; uptime and domain through June.
- [ ] Interview refreshed with the new lessons and State feedback stories; mocks repeated.

## Exit test
- [ ] Submitted before the National deadline.
- [ ] Every P1 lesson shipped meets the same bar as P0. Anything not finished stays `draft` and invisible.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | starts after State |
| 2026-11-23 | E | Claude (agent) | Mixed Practice built (`/practice/`, `practice.answered` event, tests) | teammate philosophy check, real-phone pass |
| 2026-11-23 | C | Claude (agent) | T5 drafted, recordings captured | independent philosophy check, phone pass |
| 2026-11-24 | C | Claude (reviewer agent) | T5 philosophy check passed; two copy fixes in the figure | calibration capture for `t5-check-why`, then `status: shipped`; phone pass |
| 2026-11-24 | D | Claude (agent) | E6 Energy & privacy receipt drafted (`status: draft`) | independent philosophy check (Codex), policy recheck, real-phone pass |
| 2026-11-24 | D | Claude (reviewer agent) | E6 philosophy check passed; four copy fixes; policy lines rechecked; `status: shipped` | real-phone pass, teammate's read of the prose, policy recheck before release |
