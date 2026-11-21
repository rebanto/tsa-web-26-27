# WP5: Site pages, progress & launch

**Milestone:** everything a judge sees outside the lessons is finished (Home, Progress, Sample Profile, Glossary, About, References, 404), the gamification is complete, and the submission is ready: QA passed, paperwork done, blind judge test run.
**Interview role:** Design and user testing + research and process (split if a sixth student competes).
**Owner:** TBD
**Rating lines:** Theme (×2), Theme Challenges (×3, completion tracking is required), Layout and Navigation (×2), Reference Page (10), Resources and AI Reflection (10), Spelling and Grammar (10), Function and Compatibility (10).

WP5 builds against WP1's sample fixtures from day one and wires in real section data as it ships.

**The WP5 owner is the philosophy steward** ([philosophy.md](../philosophy.md#3-at-the-gate-flipping-a-lesson-to-shipped)). No lesson flips to `status: shipped` without the steward reading it against the philosophy. The read checks: a prediction opens it, it has a mechanism link, a takeaway, the dial where it belongs, it's built mobile first, and it reads as part of one site. The steward can block, in writing, with a reason. WP5's own pages are where a judge first sees the idea, so they carry it most visibly.

## Scope

### Philosophy steward
- [ ] Review every lesson before it ships (target: within 2 school days of a request).
- [ ] Keep the mechanism map in [philosophy.md](../philosophy.md#the-mechanism-map) matching the shipped `because` links.
- [ ] Walk the two spine paths (F3 → T3 → E3, F2/F3 → E1) on a phone and on a Chromebook before every checkpoint.

### Home (P0)
- [ ] One plain sentence saying what the site is.
- [ ] The three sections with their sub-question subtitles (*How does it actually work? · How do you use it well? · What does it change for people?*).
- [ ] **15-second 4-card warm-up** ("Rules or Learned?") beside/above the syllabus, using WP2's card data. **Each card uses the confidence dial**, and after card 4 a one-line readout appears ("You said Certain 3 times and were right 2"). That shows the whole loop in 15 seconds. Finishing it visibly ticks Fundamentals progress and offers the rest of Lesson 1, Tools, or Ethics.
- [ ] **Foldout syllabus:** three columns, every **shipped** lesson with a one-line sample of its activity and live `0 of N` counts. Three sections never fall below the fold at `1366×768`.
- [ ] **Phone order** per [mobile.md](../mobile.md#home-on-a-phone): sentence → compact three-section strip → warm-up → syllabus → Sample Profile.
- [ ] 1-click **Preview Sample Student Profile**.

### Progress (P0, 4 widgets only)
- [ ] **Completion bars + XP** per section (`done of shipped`), with `How this works` showing the log-score formula and table, and a link back to F3 (*the rule that scores you is the rule that trained the model*).
- [ ] **Confidence Calibration chart:** accuracy vs. `50% / 75% / 95%`, **with the recorded model on the same axes** (WP3's check answers; model, date and `n` labeled), a plain-language reading, `How this works` for the math, and a table fallback. Square and full width on phones.
- [ ] **Ethics Profile:** renders WP4's `ethicsProfile` selector (lens weights + how often evidence shifted your call).
- [ ] **Skill Badges** (P1 per spec, but plan for Feb if art is ready): 8–10 hand-drawn badges ("Time Traveler", "Model Breaker", "Token Counter", "Model Detective", "Citation Sleuth", "Policy Architect", "Calibrated Thinker", "Portal Complete"); earn rules reward understanding, not volume (e.g. "Calibrated Thinker" needs a minimum number of factual answers *and* accuracy within a band of stated confidence), defined with each section owner and stated in plain words on each badge.
- [ ] Empty state: clear "Start here" + Preview Sample Profile.
- [ ] Export/import progress code UI (store logic is WP1's).

### Sample Student Profile (P0)
- [ ] A realistic, clearly labeled sample dataset covering every widget, loaded into WP1's `sample` profile.
- [ ] Persistent ribbon `Viewing Sample Progress · Switch back to yours`; switching back restores the judge's own progress untouched.

### Supporting pages (P0, all on theme)
- [ ] **Cheat Sheet / Glossary:** 1 page, owns the glossary data file. It **opens with every shipped lesson's takeaway in order** (How it works / So), generated from the lesson files: the course in eleven pairs of sentences. Then core terms (Token, Hallucination, Temperature, Context Window, Five Ethical Lenses, MLA/APA AI-disclosure format) + terms submitted by WP2–4; every lesson's `Term` links land here.
- [ ] **About:** who we are, how we built it, design process, playtest notes (real numbers only), the one idea behind the site in two sentences, and **"How this site works"** (provenance cards, Highlight AI Examples, sources from one registry, measured numbers only, `checked on` dates, no live AI and why).
- [ ] **References:** filterable bibliography (MLA/APA) built from all `sources/*` files, filter by section, tagged with where each source is used; permissions; embedded preview + download of the advisor-signed **Student Copyright Checklist** PDF; **Plan of Work Log**; every framework/library; `checked on` dates. Linked from header and footer.
- [ ] **404:** "This page doesn't exist" + the way back, then a clearly marked fake AI answer about the missing page with fact-check strikethroughs.

### Mechanism map audit
- [ ] Generate the map of every `because` link from the lesson files. Confirm every Tools and Ethics lesson points at a shipped mechanism, every mechanism has downstream lessons, and each link reads naturally. Fix drift in [philosophy.md](../philosophy.md#the-mechanism-map).

### Branding (after the working name is locked)
- [ ] Name comes from the idea, plainly (starting points in [philosophy.md](../philosophy.md#the-name); team decides in Week 1).
- [ ] Wordmark, favicon, social preview image. No robots, brains, sparkles, circuits or purple-blue gradients.
- [ ] Optional mascot (token tile character), hand-drawn by a teammate, shown to 5 honest people; ship without it if it doesn't land.

### QA and launch (leads the whole team)
- [ ] Weekly cross-check reminder; final sweep Feb 1–8 per [mobile.md](../mobile.md#testing): `320`/`360`/`390`/`768`/`1366×768`/`1440`; Chrome, Firefox, Edge, Safari incl. iOS Safari; real iPhone + mid-range Android; a one-handed pass through every P0 lesson on a phone; Core Web Vitals on a phone over throttled 4G (record the measured numbers in the QA log); keyboard-only pass; screen-reader spot check.
- [ ] Spelling and grammar pass on every page (two readers).
- [ ] Blind judge test: 2–3 teachers/parents who've never seen the site score it with the real rating form, alone and timed; findings filed as issues to the owning WP. Afterward, ask each one: "What is this site's one idea?" If they can't say something close to *you learn how it works, and the rest follows*, the philosophy isn't visible enough. Fix it before Feb 8.
- [ ] At least one blind tester judges it on a phone.
- [ ] First chapter playtest (week of Jan 18) and the notes that feed About and the interview.

### Paperwork (human-heavy, tracked here)
- [ ] Plan of Work Log compiled from everyone's entries (date, task, time, initials).
- [ ] Student Copyright Checklist signed by the advisor (1-page PDF).
- [ ] Written permission for any copyrighted material.
- [ ] Resources and AI Reflection PDF (specific and honest) on the References page.
- [ ] Submission in `myGATSA` before **Feb 12, 9:00 PM**; record the submitted URL and commit hash.
- [ ] Interview prep pack: printed 1-page design log + playtest summary; question bank from [presentation.md](../presentation.md).

### P1 (after State)
- [ ] Mixed Practice page: quick mixed checks across all sections to sharpen calibration.
- [ ] Apply State judge feedback; repeat QA + blind test before the Nationals freeze.

## Out of scope
- Store, engine, chrome components (WP1). Lesson content (WP2–4). Ethics Profile math (WP4).

## Provides / depends on
- **Provides:** all non-lesson pages; Progress; sample data; glossary data; bibliography page; QA reports; submission.
- **Depends on:** WP1 chrome, store, selectors, fixtures; WP2 warm-up cards; WP4 `ethicsProfile`; terms and sources from WP2–4; badge art from the teammate who draws.

## Owned paths
Fill in after stack lock. Expected: `pages/home`, `pages/progress`, `pages/glossary`, `pages/about`, `pages/references`, `pages/404`, `data/glossary`, `data/sample-profile`, `sources/site` (shared with WP1 for libraries), `assets/brand`, `docs/webmaster/qa/`.

## Checkpoints
| Date | Done when |
| --- | --- |
| **Fri Dec 11** | Glossary, About, References, 404 live on the skeleton (real content only; short is fine); References reads all `sources/*` files |
| Fri Dec 18 | Progress page with all widgets against fixtures |
| Fri Jan 8 | Home warm-up + syllabus with real counts; Sample Profile complete |
| **Fri Jan 15** | every page P0-complete with real section data |
| Week of Jan 18 | first chapter playtest run and findings filed |
| **Mon Feb 8** | QA sweep passed, paperwork signed, blind judge test done, badges in |
| **Fri Feb 12, 9:00 PM** | submitted |

## Definition of done
- [ ] Every rating line in [presentation.md](../presentation.md#make-every-rating-line-findable) is findable in the first five minutes by a blind tester.
- [ ] Home → warm-up → visible progress change in under 30 seconds.
- [ ] No page anywhere without the AI theme, including 404.
- [ ] Blind testers can name the site's one idea; the spine walkthroughs work in under five minutes on a phone and a Chromebook.
- [ ] Every WP5 page built at 360px first and passes the mobile QA sweep.
- [ ] References has all four required items and every source on the site.
- [ ] Zero broken links, zero typos found by two readers, works on every target browser and screen.
- [ ] No number on any page that we didn't measure.

## Human-only work
- About text, AI reflection, playtest notes, badge art, mascot drawing, advisor signature, submission.

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner; set up Plan of Work Log today |
