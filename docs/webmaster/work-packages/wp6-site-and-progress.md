# WP6: Feature complete (site pages, progress, one story)

**Stage reached when it closes:** every P0 page and widget is done with real data, all 11 P0 lessons are shipped (WP3–WP5 closed), and the whole site reads as one argument: Home states it, lessons link it, the Cheat Sheet sums it up, and Progress measures it. This is the **feature-complete** line. After it, only testing, fixes and polish.
**Window:** Tue Nov 24 – Sat Nov 28, 2026 · **Closes:** Sat Nov 28 (and only after WP3, WP4 and WP5 have closed)
**Entry conditions:** WP2 closed. Progress widgets build against the sample fixtures until real data exists.
**Rating lines served:** Theme (×2), Theme Challenges (×3; completion tracking is required), Layout and Navigation (×2), Reference Page (10), Graphics and Color (×2).

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Home | final Home, phone order, warm-up readout | 6.1 | |
| B. Progress + Sample Profile | completion, XP, Ethics Profile, badges, sample data | 6.2 | |
| C. Supporting pages | Cheat Sheet, About, References, 404 | 6.3 | |
| D. Brand + mechanism audit | wordmark, favicon, badge criteria, mechanism map | 6.4 | |

## Milestones

### 6.1 Home, final · Fri Nov 27
- [x] Home introduces the course in the opening paragraph. **Choose a section** lists all three sections with their sub-questions and completion counts ([PR #73](https://github.com/rebanto/tsa-web-26-27/pull/73)).
- [x] **Warm-up.** The old timed version with a confidence dial was superseded by [PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53) and [PR #57](https://github.com/rebanto/tsa-web-26-27/pull/57). The current warm-up shows four cards, one at a time, and ends with “You got N of 4 right.” A correct first answer earns XP. The end offers Go to Fundamentals, See your progress and Try again. [PR #48](https://github.com/rebanto/tsa-web-26-27/pull/48) first removed the unmeasured duration. The rework brought it back and [PR #77](https://github.com/rebanto/tsa-web-26-27/pull/77) removed it again.
- [x] **Foldout syllabus superseded** by the Workbench Home ([PR #73](https://github.com/rebanto/tsa-web-26-27/pull/73)). “Your route” shows nearby stops and lesson completion ([PR #70](https://github.com/rebanto/tsa-web-26-27/pull/70), [PR #73](https://github.com/rebanto/tsa-web-26-27/pull/73)). “Choose a section” shows per-section counts, followed by the course map preview ([PR #60](https://github.com/rebanto/tsa-web-26-27/pull/60), [PR #73](https://github.com/rebanto/tsa-web-26-27/pull/73)). All three section links and their counts are in the desktop header.
- [x] **Original phone order superseded.** At 360px the order is introduction and start/sample links → Teach the Model → Your route → On the Bench → Choose a section and the course map → AI puzzles → Warm-up ([PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53), [PR #73](https://github.com/rebanto/tsa-web-26-27/pull/73)). The phone tab bar links to each course section. See [mobile.md](../mobile.md#home-on-a-phone).

### 6.2 Progress and Sample Profile · Sat Nov 28
- [x] **Course completion + XP.** Progress shows XP and completion totals above the route, which marks finished lessons and shows counts per section ([PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53), [PR #70](https://github.com/rebanto/tsa-web-26-27/pull/70)). “How XP is counted” explains 100 XP for a correct first answer and 77 XP per distinct Ethics ruling. The confidence score was retired ([PR #57](https://github.com/rebanto/tsa-web-26-27/pull/57)).
- [x] **Calibration chart and model comparison superseded.** The rework removed the chart ([PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53)), and calibration was retired on 2026-11-25 ([PR #57](https://github.com/rebanto/tsa-web-26-27/pull/57)). The captures are in the [archive](../archive/calibration-2026-11/README.md).
- [x] **Ethics Profile.** Progress shows which lenses were chosen and whether new evidence changed the learner’s call ([PR #16](https://github.com/rebanto/tsa-web-26-27/pull/16), [PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53)).
- [x] **Skill Badges.** The Progress Badges panel shows nine badges with line-drawn art and plain-language criteria. The original set landed in [PR #22](https://github.com/rebanto/tsa-web-26-27/pull/22). Calibrated Thinker was retired in [PR #57](https://github.com/rebanto/tsa-web-26-27/pull/57).
- [x] **Empty state and backup.** Empty Progress has an “Open lesson” route card and a “Sample profile” button. “Back up or move your progress” provides backup and restore controls ([PR #20](https://github.com/rebanto/tsa-web-26-27/pull/20), [PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53), [PR #70](https://github.com/rebanto/tsa-web-26-27/pull/70)).
- [x] **Sample Student Profile.** Labeled sample completion, XP and Ethics Profile use shipped lessons and separate data. The persistent ribbon says “Viewing a sample student” and offers “Back to my progress” ([PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53)). Sample confidence was retired ([PR #57](https://github.com/rebanto/tsa-web-26-27/pull/57)).

### 6.3 Cheat Sheet, About, References, 404 · Sat Nov 28
- [x] **Cheat Sheet.** The page lists takeaways from shipped lessons in course order, followed by core terms and lesson links ([PR #47](https://github.com/rebanto/tsa-web-26-27/pull/47)). “Lesson connections” opens a map generated from the lesson files ([PR #75](https://github.com/rebanto/tsa-web-26-27/pull/75)).
- [x] **About.** The page introduces the team, project, design process and how the site works. It discloses AI assistance and describes recordings, labeled examples, source notes and local progress. The student playtest and blind judging session are [out of scope](../decisions.md) ([PR #77](https://github.com/rebanto/tsa-web-26-27/pull/77)).
- [x] **References.** Search and section filters cover the source registry, with linked “Used in” tags, software and font credits, and a direct Plan of Work Log download. The rebuild uses one author–year citation format ([PR #54](https://github.com/rebanto/tsa-web-26-27/pull/54)). The Copyright Checklist, applicable permissions and AI Reflection remain tracked in WP8.2.
- [x] **404.** The page explains the missing address and offers Home and the three course sections. Its labeled, made-up chatbot reply links to F3. The rework superseded the progress-aware Continue link ([PR #26](https://github.com/rebanto/tsa-web-26-27/pull/26), [PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53)).

### 6.4 Brand and mechanism audit · Sat Nov 28
- [x] Wordmark, favicon ([PR #7](https://github.com/rebanto/tsa-web-26-27/pull/7)) and a 1200×630 social preview image ([PR #22](https://github.com/rebanto/tsa-web-26-27/pull/22)).
- [ ] Optional mascot: drawn by a teammate and shown to 5 honest people. Ship without it if it doesn't land. *2026-11-26: still open, and optional. It's human-only work (principles.md rules out generated mascots), and none has been drawn. The site ships without one.*
- [x] **Badge art brief superseded.** The badges use line marks made during [PR #22](https://github.com/rebanto/tsa-web-26-27/pull/22).
- [x] **Mechanism map audit (2026-11-26, [PR #75](https://github.com/rebanto/tsa-web-26-27/pull/75)).** The Cheat Sheet and `npm run mechanism-map` generate the same connections from lesson frontmatter. CI checks for a shipped teacher for each registered mechanism and validates every Tools and Ethics prerequisite. Temperature, k-means, neurons and weights, embeddings, convolution, and path search currently have no declared downstream lessons. [Mechanism map and link criteria](../philosophy.md#the-mechanism-map)
- [x] Walk both spine paths (F3 → T3 → E3, F2/F3 → E1) on a phone and a Chromebook in under five minutes. *2026-11-26: **done in Chrome device emulation, not on a physical device** (team lead decision 2026-11-26). Scripted interaction took 18–20 s by touch and 40–45 s keyboard-only for each path, by touch on phones and keyboard-only on the Chromebook. A person reading the lesson takes longer. [Device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26).*

## Exit test (feature complete)
- [ ] WP3, WP4 and WP5 are closed: all 11 P0 lessons shipped. *2026-11-26: all 22 lessons on main are `status: shipped`, including the 11 P0 lessons. The packages stay open only for their physical-phone and human-review items, which need people.*
- [x] Every [P0 page](../spec.md#site-map-sorted-by-priority) is included in the current build. The References submission PDFs remain tracked in WP8.2.
- [x] Home → warm-up → visible progress change in under 30 seconds, on a phone and a Chromebook. *2026-11-26: partly superseded. The Workbench Home ([PR #73](https://github.com/rebanto/tsa-web-26-27/pull/73)) opens on Teach the Model, and the warm-up is now the last block. Answering a warm-up card still records a check event and changes the header XP. The timed physical-device run is still needed (people).* *2026-11-26: **timed in Chrome device emulation, not on a physical device** (team lead decision 2026-11-26). With scripted taps or keys, the first warm-up answer showed "+100 XP" 1.6 s (touch) and 2.6–3.0 s (keyboard) after Home opened. [Device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26).*
- [x] **Theme and numbers sweep.** The built pages keep the AI theme, including the standalone course setup and the 404 chatbot example. The Home warm-up heading drops its unmeasured duration ([PR #48](https://github.com/rebanto/tsa-web-26-27/pull/48), [PR #77](https://github.com/rebanto/tsa-web-26-27/pull/77)). The timed physical-device check remains open.

## Human-only work
- Badge criteria wording, brand drawings, mascot. About was drafted with AI assistance at the team lead’s request.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP2 |
| 2026-11-23 | B, C and T1 figure | Codex (agent) | Course-path Progress, task-only tool browser and calm supporting pages. Independent F2 philosophy review and copy corrections. | Add the recorded calibration series when data is available, complete the remaining Glossary and About content, supply the TSA PDFs, and run the physical-device pass. |
| 2026-11-23 | 6.1–6.4 | Codex (agent) | All 11 lessons and supporting pages are live. Verified Continue, completion, XP, calibration and profile isolation. The release branch adds a sample Ethics case and explicit References paperwork statuses. | Confirm both spine walks and the warm-up on real devices. Complete badge art, the WP7-locked model comparison, the About playtest note and the approved PDFs and permissions. |
| 2026-11-26 | Exit test | Claude (agent) | Spine paths and Home → warm-up timed in Chrome device emulation, not on a physical device. [Device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26). | None for the emulated runs. |
| 2026-11-26 | 6.1–6.4 | Claude (agent) | About written from repo facts. Each open item reconciled against the current site (done, superseded with its PR, or still needed). The theme and numbers sweep removed the unmeasured "15-second" warm-up label. The atlas's retired "Confidence & correctness" outline was removed. | People: spine walks and the timed warm-up on real devices, the optional mascot. Team: decide whether F5–F11's mechanisms need downstream `because` links. |
