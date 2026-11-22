# WP6: Feature complete (site pages, progress, one story)

**Stage reached when it closes:** every P0 page and widget is done with real data, all 11 P0 lessons are shipped (WP3–WP5 closed), and the whole site reads as one argument: Home states it, lessons link it, the Cheat Sheet sums it up, and Progress measures it. This is the **feature-complete** line. After it, only testing, fixes and polish.
**Window:** Mon Dec 14, 2026 – Fri Jan 15, 2027 · **Closes:** Fri Jan 15 (and only after WP3, WP4 and WP5 have closed)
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

### 6.1 Home, final · Fri Jan 8
- [ ] One plain sentence saying what the site is; three sections with their sub-questions (*How does it actually work? · How do you use it well? · What does it change for people?*).
- [ ] **15-second warm-up**: 4 cards with the dial, then the one-line readout ("You said Certain 3 times and were right 2"). Finishing it ticks Fundamentals progress and offers the rest of F1, Tools or Ethics.
- [ ] **Foldout syllabus**: every **shipped** lesson with a one-line sample of its activity and live `0 of N` counts; three sections above the fold at `1366×768`.
- [ ] **Phone order** ([mobile.md](../mobile.md#home-on-a-phone)): sentence → three-section strip → warm-up → syllabus → Preview Sample Student Profile.

### 6.2 Progress and Sample Profile · Fri Jan 15
- [ ] **Completion + XP** per section (`done of shipped`), with `How this works` for correctness/flat-completion rewards; explain the separate confidence score alongside calibration.
- [ ] **Confidence Calibration**: your accuracy at 25% / about 33% / 50% / 75% / 95% **with the recorded model on the same axes** (dry-run data from WP4.4 until the final run in WP8.1; model, date and `n` labeled), a plain-language reading, `How this works`, and a table fallback. Square and full width on phones.
- [ ] **Ethics Profile** widget drawing `ethicsProfile` (WP5.1). Changing your mind for a good reason reads as a strength.
- [ ] **Skill Badges** slot and earn logic: 8–10 badges rewarding understanding, not volume, each stating its criteria in plain words. Hidden until the art is in (WP8.1); never shown as placeholders.
- [ ] Empty state: "Start here" + Preview Sample Student Profile. Export/import UI.
- [ ] **Sample Student Profile**: a realistic, clearly labeled dataset covering every widget, in the `sample` profile; persistent ribbon `Viewing Sample Progress · Switch back to yours`; switching back leaves the judge's progress untouched.

### 6.3 Cheat Sheet, About, References, 404 · Fri Jan 15
- [ ] **Cheat Sheet / Glossary:** opens with every shipped lesson's takeaway in order (generated from lesson files), then core terms (Token, Hallucination, Temperature, Context Window, Five Ethical Lenses, MLA/APA AI-disclosure format) and the terms each lesson marked.
- [ ] **About:** who we are, how we built it, design process, the one idea in two sentences, and **"How this site works"** (provenance, Highlight AI Examples, one source registry, measured numbers only, `checked on` dates, no live AI and why). Playtest notes are added in WP7.
- [ ] **References:** filterable bibliography (MLA/APA) from all `sources/*`, filter by section, tagged with where each source is used; every framework/library; slots for the Copyright Checklist PDF, Plan of Work Log, permissions and AI reflection (filled in WP8.2). Linked from header and footer.
- [ ] **404:** "This page doesn't exist" + the way back, then a clearly marked confident AI answer about the missing page with fact-check strikethroughs (`← F3`).

### 6.4 Brand and mechanism audit · Fri Jan 15
- [ ] Wordmark, favicon and social preview image for the locked name. No robots, brains, sparkles, circuits or purple-blue gradients.
- [ ] Optional mascot: drawn by a teammate and shown to 5 honest people. Ship without it if it doesn't land.
- [ ] Badge art brief to the teammate who draws (art due WP8.1).
- [ ] **Mechanism map audit:** generate the map of every `because` link. Every Tools and Ethics lesson points at a shipped mechanism, every mechanism has downstream lessons, and [philosophy.md](../philosophy.md#the-mechanism-map) matches.
- [ ] Walk both spine paths (F3 → T3 → E3, F2/F3 → E1) on a phone and a Chromebook in under five minutes.

## Exit test (feature complete)
- [ ] WP3, WP4 and WP5 are closed: all 11 P0 lessons shipped.
- [ ] Every page in the [spec site map](../spec.md#site-map-sorted-by-priority) marked P0 is live with real content.
- [ ] Home → warm-up → visible progress change in under 30 seconds, on a phone and a Chromebook.
- [ ] No page anywhere without the AI theme, including 404. No number on any page that we didn't measure.

## Human-only work
- About text, badge criteria wording, brand drawings, mascot.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP2 |
