# WP5: Site pages, progress & launch

**Milestone:** everything a judge sees outside the lessons is finished (Home, Progress, Sample Profile, Glossary, About, References, 404), the gamification is complete, and the submission is ready: QA passed, paperwork done, blind judge test run.
**Interview role:** Design and user testing + research and process (split if a sixth student competes).
**Owner:** TBD
**Rating lines:** Theme (×2), Theme Challenges (×3, completion tracking is required), Layout and Navigation (×2), Reference Page (10), Resources and AI Reflection (10), Spelling and Grammar (10), Function and Compatibility (10).

WP5 builds against WP1's sample fixtures from day one and wires in real section data as it ships.

## Scope

### Home (P0)
- [ ] One plain sentence saying what the site is.
- [ ] **15-second 4-card warm-up** ("Rules or Learned?") beside/above the syllabus, using WP2's card data; finishing it visibly ticks Fundamentals progress and offers the rest of Lesson 1, Tools, or Ethics.
- [ ] **Foldout syllabus:** three columns, every **shipped** lesson with a one-line sample of its activity and live `0 of N` counts; stacks on phones. Three sections never fall below the fold at `1366×768`.
- [ ] 1-click **Preview Sample Student Profile**.

### Progress (P0, 4 widgets only)
- [ ] **Completion bars + XP** per section (`done of shipped`).
- [ ] **Confidence Calibration chart:** accuracy vs. `50% / 75% / 95%`, with a plain-language reading and a table fallback.
- [ ] **Ethics Profile:** renders WP4's `ethicsProfile` selector (lens weights + how often evidence shifted your call).
- [ ] **Skill Badges** (P1 per spec, but plan for Feb if art is ready): 8–10 hand-drawn badges ("Time Traveler", "Model Breaker", "Token Counter", "Model Detective", "Citation Sleuth", "Policy Architect", "Calibrated Thinker", "Portal Complete"); earn rules tied to real skill, defined with each section owner.
- [ ] Empty state: clear "Start here" + Preview Sample Profile.
- [ ] Export/import progress code UI (store logic is WP1's).

### Sample Student Profile (P0)
- [ ] A realistic, clearly labeled sample dataset covering every widget, loaded into WP1's `sample` profile.
- [ ] Persistent ribbon `Viewing Sample Progress · Switch back to yours`; switching back restores the judge's own progress untouched.

### Supporting pages (P0, all on theme)
- [ ] **Cheat Sheet / Glossary:** 1 page, owns the glossary data file; core terms (Token, Hallucination, Temperature, Context Window, Five Ethical Lenses, MLA/APA AI-disclosure format) + terms submitted by WP2–4; every lesson's `Term` links land here.
- [ ] **About:** who we are, how we built it, design process, playtest notes (real numbers only).
- [ ] **References:** filterable bibliography (MLA/APA) built from all `sources/*` files, filter by section, tagged with where each source is used; permissions; embedded preview + download of the advisor-signed **Student Copyright Checklist** PDF; **Plan of Work Log**; every framework/library; `checked on` dates. Linked from header and footer.
- [ ] **404:** "This page doesn't exist" + the way back, then a clearly marked fake AI answer about the missing page with fact-check strikethroughs.

### Connected Threads audit
- [ ] A single map of every `Connects to/from` link across sections; confirm each points at a shipped lesson and reads naturally (e.g. *Hallucinations*: next-word fan → Hallucination Autopsy → Air Canada).

### Branding (after the working name is locked)
- [ ] Wordmark, favicon, social preview image. No robots, brains, sparkles, circuits or purple-blue gradients.
- [ ] Optional mascot (token tile character), hand-drawn by a teammate, shown to 5 honest people; ship without it if it doesn't land.

### QA and launch (leads the whole team)
- [ ] Weekly cross-check reminder; final sweep Feb 1–8: Chrome, Firefox, Edge, Safari; `1366×768` Chromebook; `390px` phone; keyboard-only pass; screen-reader spot check.
- [ ] Spelling and grammar pass on every page (two readers).
- [ ] Blind judge test: 2–3 teachers/parents who've never seen the site score it with the real rating form, alone and timed; findings filed as issues to the owning WP.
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
- [ ] References has all four required items and every source on the site.
- [ ] Zero broken links, zero typos found by two readers, works on every target browser and screen.
- [ ] No number on any page that we didn't measure.

## Human-only work
- About text, AI reflection, playtest notes, badge art, mascot drawing, advisor signature, submission.

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner; set up Plan of Work Log today |
