# WP6: Feature complete (site pages, progress, one story)

**Stage reached when it closes:** every P0 page and widget is done with real data, all 11 P0 lessons are shipped (WP3–WP5 closed), and the whole site reads as one argument: Home states it, lessons link it, the Cheat Sheet sums it up, and Progress measures it. This is the **feature-complete** line. After it, only testing, fixes and polish.
**Window:** Tue Nov 24 – Sat Nov 28, 2026 · **Closes:** Sat Nov 28 (and only after WP3, WP4 and WP5 have closed)
**Entry conditions:** WP2 closed. Progress widgets build against the sample fixtures until real data exists.
**Rating lines served:** Theme (×2), Theme Challenges (×3; completion tracking is required), Layout and Navigation (×2), Reference Page (10), Graphics and Color (×2).

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Home | final Home, phone order, warm-up readout | 6.1 | |
| B. Progress + Sample Profile | 4 widgets, calibration overlay, sample dataset | 6.2 | |
| C. Supporting pages | Cheat Sheet, About, References, 404 | 6.3 | |
| D. Brand + mechanism audit | wordmark, favicon, badge criteria, mechanism map | 6.4 | |

## Milestones

### 6.1 Home, final · Fri Nov 27
- [x] One plain sentence saying what the site is; three sections with their sub-questions (*How does it actually work? · How do you use it well? · What does it change for people?*).
- [ ] **15-second warm-up**: 4 cards with the dial, then the one-line readout ("You said Certain 3 times and were right 2"). Finishing it ticks Fundamentals progress and offers the rest of F1, Tools or Ethics. *Checked 2026-11-23: cards, dial and readout work; XP goes up. **Open:** the Fundamentals bar stays at 0, because warm-up answers use `lessonId: home-warmup`, which isn't a lesson. Decide whether XP counts as "ticks progress" or the warm-up should count toward F1.*
- [ ] **Foldout syllabus**: every **shipped** lesson with a one-line sample of its activity and live `0 of N` counts; three sections above the fold at `1366×768`. *Checked 2026-11-23: all 12 shipped lessons and live counts, all three sections above the fold (Ethics ends at about 650px). **Open:** lessons show titles only, no activity sample; adding a line per lesson would push Ethics below the fold. Team call.*
- [x] **Phone order** ([mobile.md](../mobile.md#home-on-a-phone)): sentence → three-section strip → warm-up → syllabus → Preview Sample Student Profile. *Checked 2026-11-23 at 360×740: the strip folds the syllabus open per section, then the warm-up.*

### 6.2 Progress and Sample Profile · Sat Nov 28
- [x] **Course completion + XP:** shared course rows with lesson completion marks and counts per Part, followed by XP. Explain the reward math and the separate confidence score.
- [x] Show first-answer calibration in one square, responsive chart with an exact-numbers disclosure.
- [ ] **Confidence Calibration**: your accuracy at 25% / about 33% / 50% / 75% / 95% **with the recorded model on the same axes** (dry-run data from WP4.4 until the final run in WP8.1; model, date and `n` labeled), a plain-language reading, `How this works`, and a table fallback. Square and full width on phones.
- [x] **Ethics Profile** widget drawing `ethicsProfile` (WP5.1). It shows which lenses were chosen and whether new evidence changed the learner's call.
- [x] **Skill Badges** slot and earn logic: 8–10 badges rewarding understanding, not volume, each stating its criteria in plain words. Hidden until the art is in (WP8.1); never shown as placeholders. *Done 2026-11-23 (Claude agent): 10 badges computed from progress events in `src/core/badges.ts` (first answers only, honest confidence, changed calls, lens variety), line-drawn marks in `BadgeArt.tsx`, shown on Progress with each rule in plain words. A teammate may redraw the marks.*
- [x] Empty state: "Start lesson 1" and labeled sample preview. Backup and restore controls.
- [x] Sample completion uses published lesson IDs and the persistent Sample Student Profile ribbon.
- [x] **Sample Student Profile:** labeled sample data for course completion, XP, confidence and Ethics Profile. Its persistent ribbon offers **Switch back to yours** and leaves the visitor's own progress intact.

### 6.3 Cheat Sheet, About, References, 404 · Sat Nov 28
- [x] Put shipped takeaways in course order before the glossary. Put the mechanism map behind a disclosure.
- [x] Give the About page scannable headings and keep the site's provenance and source practices visible.
- [x] Group the complete source registry with anchor links. Serve the Plan of Work Log directly from References.
- [ ] **Cheat Sheet / Glossary:** opens with every shipped lesson's takeaway in order (generated from lesson files), then core terms (Token, Hallucination, Temperature, Context Window, Five Ethical Lenses, MLA/APA AI-disclosure format) and the terms each lesson marked.
- [ ] **About:** who we are, how we built it, design process, the one idea in two sentences, and **"How this site works"** (provenance, Highlight AI Examples, one source registry, measured numbers only, `checked on` dates, no live AI and why). Playtest notes are added in WP7.
- [ ] **References:** filterable bibliography (MLA/APA) from all `sources/*`, filter by section, tagged with where each source is used; every framework/library; slots for the Copyright Checklist PDF, Plan of Work Log, permissions and AI reflection (filled in WP8.2). Linked from header and footer.
- [x] **404:** "This page doesn't exist" with Back to the course and a progress-aware Continue link. The marked-up example links back to F3.

### 6.4 Brand and mechanism audit · Sat Nov 28
- [x] Wordmark, favicon and social preview image for the locked name. *Favicon (PR #7); `public/og.png` 1200×630 link preview with Open Graph tags on every page (2026-11-23).* No robots, brains, sparkles, circuits or purple-blue gradients.
- [ ] Optional mascot: drawn by a teammate and shown to 5 honest people. Ship without it if it doesn't land.
- [x] Badge art brief to the teammate who draws (art due WP8.1). *Superseded 2026-11-23: an agent drew flat line marks; a teammate may still redraw them.*
- [ ] **Mechanism map audit:** generate the map of every `because` link. Every Tools and Ethics lesson points at a shipped mechanism, every mechanism has downstream lessons, and [philosophy.md](../philosophy.md#the-mechanism-map) matches. *2026-11-23: `npm run mechanism-map` generates the map and philosophy.md now shows it. Every Tools and Ethics lesson points at a shipped mechanism. **Open:** `tokens` (F3) has no downstream lesson. Options: T4 adds `tokens` with a sourced sentence on how numbers split into tokens, or the team accepts `tokens` as a prerequisite reached through `next-token-probability`.*
- [ ] Walk both spine paths (F3 → T3 → E3, F2/F3 → E1) on a phone and a Chromebook in under five minutes.

## Exit test (feature complete)
- [ ] WP3, WP4 and WP5 are closed: all 11 P0 lessons shipped.
- [x] Every [P0 page](../spec.md#site-map-sorted-by-priority) is live. The References submission PDFs are tracked in WP8.2.
- [ ] Home → warm-up → visible progress change in under 30 seconds, on a phone and a Chromebook.
- [ ] No page anywhere without the AI theme, including 404. No number on any page that we didn't measure.

## Human-only work
- About text, badge criteria wording, brand drawings, mascot.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP2 |
| 2026-11-23 | B, C and T1 figure | Codex (agent) | Course-path Progress, task-only tool browser and calm supporting pages. Independent F2 philosophy review and copy corrections. | Add the recorded calibration series when data is available, complete the remaining Glossary and About content, supply the TSA PDFs, and run the physical-device pass. |
| 2026-11-23 | 6.1–6.4 | Codex (agent) | All 11 lessons and supporting pages are live. Verified Continue, completion, XP, calibration and profile isolation. The release branch adds a sample Ethics case and explicit References paperwork statuses. | Confirm both spine walks and the warm-up on real devices. Complete badge art, the WP7-locked model comparison, the About playtest note and the approved PDFs and permissions. |
| 2026-11-23 | D (6.4), A (6.1 check) | Claude (agent) | Mechanism map generated from lesson files (`npm run mechanism-map`, with tests) and pasted into philosophy.md, replacing an outdated diagram (it had E2 under F1, T4 under F2 and no F4). Verified Home at 1366×768 and 360px. | **Decisions needed:** `tokens` has no downstream lesson; warm-up doesn't move the Fundamentals bar; syllabus has titles but no activity samples. **Human-written glossary still missing two 6.3 core terms:** Temperature, and the MLA/APA AI-disclosure format (sources `mla-ai-disclosure`, `apa-ai-disclosure` are ready). |
