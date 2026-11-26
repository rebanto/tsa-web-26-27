# WP7: Playtested and content locked

**Original stage definition:** real students have used the feature-complete site, what they struggled with is fixed, and every word on the site is final: written, reviewed twice, spell-checked and sourced. After this, words don't change except to fix an error. The milestone scope below reflects the Nov 23 decision.
**Window:** Sat Nov 28 – Mon Nov 30, 2026 · **Closes:** Mon Nov 30
**Entry conditions:** WP6 closed (feature complete).
**Rating lines served:** Content (×2), Spelling and Grammar (10), Layout and Navigation (×2), and the interview (playtest stories are what turns answers into "a conversation about the topic").

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Playtest | recruit, run, record | 7.1 | |
| B. Fixes: Fundamentals | findings in F1–F3 and Home | 7.2 | |
| C. Fixes: Tools | findings in T1–T4 | 7.2 | |
| D. Fixes: Ethics + site | findings in E1–E4, Progress, pages | 7.2 | |
| E. Content lock | review, spelling, sources, philosophy re-check | 7.3 | |

## Milestones

The student playtest and its dependent tasks are **not planned (team lead decision 2026-11-23)**. The original tasks below remain as a record of the coverage this package would have provided. Content review and lock remain in scope.

### 7.1 Chapter playtest · originally Sun Nov 29
- [ ] At least 8 students who didn't build the site, at least half on phones, each alone with a short task list ("finish one lesson per section, then open Progress") and no help.
- [ ] Record what they did, where they hesitated, what they misread, and their honest one-line answer to "what is this site about?"
- [ ] Notes kept as real numbers ("5 of 9 testers…"), dated. These feed About, the interview, and any tester splits (shown only for items with ≥ 10 real testers).
- [ ] Findings filed as issues, tagged by section and severity.

### 7.2 Findings fixed · Mon Nov 30, noon
- [ ] Every high-severity finding fixed or explicitly deferred with a reason.
- [ ] Anything a tester couldn't do on a phone is fixed (phone findings are always high severity). **Not planned (team lead decision 2026-11-23)** for the student playtest.
- [ ] If testers can't say what the site is about, Home copy and section subtitles are revised and re-tested with two new people. **Not planned (team lead decision 2026-11-23)**.
- [ ] A teammate re-does the philosophy check on every lesson whose interaction changed.

### 7.3 Content lock · Mon Nov 30
- [x] Every lesson's prose, checks and takeaway final, reviewed by a second teammate, and read once aloud for a ninth-grade reading level. *2026-11-26: done by an agent. The team lead ruled that agents do this pass and no teammate review is required. All 22 shipped lessons, their experience pages and the 73 puzzles were read as a first-time ninth grader would read them. Every takeaway line is now one sentence (the contract asks for one). Explanations now say why the wrong choices fail. Jargon is defined where it first appears (Transformer, weight, log loss, k-means, vector and cosine similarity, TOEFL, GPT detector, COMPAS, negligent misrepresentation, denoising, watt-hours, dot product, standard deviation). Figure labels the prose names now match the figures (F9's starting filter, F11's Hide it and Tag it jobs). F7's takeaway is now taught on the page. Fig. 4.2b is kept as Fig. 4.2's companion ([decisions.md](../decisions.md)). The glossary's Token and Context window entries now match the lessons. Check ids and answers are unchanged. The only numbers added to the prose (F2's 2,459 posts, F7's 13 and 14 of 16) were already in each lesson's Details and tests, and every cited claim keeps its meaning and source.*
- [x] Spelling and grammar pass on every page by two readers.
  - [x] Reader 1 (2026-11-26, agent): read the visible text of all 114 built pages, the Details sheets, the island strings and the check text. Fixed 7 items, each listed in the PR. Reader 2 reads separately.
  - [x] Reader 2 (2026-11-26, agent). Independently read all 114 built pages, including Details sheets and accessibility labels, as well as React copy, puzzles, and lesson checks. Reviewed all 160 short citations.
- [x] WP7 source audit completed (2026-11-26). Reviewed 160 registry entries and checked citations across the lessons, puzzles, and figures. Updated verified dates and corrected citations and links. The Khan Academy Algebra design reference kept its previous access date because the exact page could not be verified by plain fetch.
- [ ] About gets the playtest notes (real numbers only). **Not planned (team lead decision 2026-11-23)**. *2026-11-26: About is written. It says plainly that no playtest or blind review was run and makes no claim about learning outcomes.*
- [x] ~~Final list of factual checks frozen (WP8.1 records the model's answers against exactly this list).~~ **Superseded (2026-11-26):** the model-answer recording existed only for calibration, which was retired on 2026-11-25 ([PR #57](https://github.com/rebanto/tsa-web-26-27/pull/57)). The content lock items above still apply.

## Exit test
- [ ] Zero open high-severity findings.
- [ ] Two readers found no spelling or grammar errors on any page.
- [ ] Every shipped lesson re-checked by a teammate who didn't make its final edit.

## Human-only work
- All of it, except fixing code. The playtest, the review and the writing are people's work.

## Handoff log

The last row supersedes the earlier recruiting and testing plans.

| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | recruit playtesters early (December) |
| 2026-11-23 | 7.1–7.3 | Codex (agent) | WP8 browser QA and paperwork drafts are ready for use in the playtest. | Recruit and observe students, record actual results, fix and retest, then lock the eligible confidence check list for WP8.1. |
| 2026-11-23 | 7.1–7.3 | Team lead | Student playtest and dependent tester activities are not planned (team lead decision 2026-11-23). | Continue content review and lock the eligible confidence check list for WP8.1. |
| 2026-11-26 | 7.3 | Claude (agent) | Prose, checks and takeaway pass on all 22 lessons, their experiences and the 73 puzzles. The team lead ruled that agents do it. Fig. 4.2b decision recorded. | Spelling and grammar by two readers, then source re-verification (on a separate branch). |
