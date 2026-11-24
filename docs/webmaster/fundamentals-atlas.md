# Fundamentals course atlas

Implemented at the team lead's request from the approved branching-atlas and focused-branch design concepts (options 5 and 6).

## Curriculum structure

The atlas has seven curriculum branches and 54 separate course outlines. Each parent is its own introductory course; its children are more specific courses. The map is a learning structure, not a strict taxonomy of AI methods or an enforced prerequisite order.

The catalog lives in `src/core/course-atlas.ts`. Each course has a stable id, a parent, a learning goal and zero or more existing lesson ids. There are no generated lesson routes or invented time estimates. A course with no available lesson is labeled planned and can be inspected without pretending its content has been written.

The four current Fundamentals lessons remain at their existing URLs:

| Course | Existing lesson |
| --- | --- |
| AI Foundations | F1 Rules, learned & 3 eras |
| Classification | F2 Train & break a classifier |
| Tokens & prediction | F3 Tokens, next word & hallucinations |
| Context windows | F4 Context window |

These are the four published lessons available now. The draft F5 Temperature lesson is attached to **Sampling & temperature** (2026-11-24). Drafts are only on dev and preview builds, so production shows that course as planned until F5 ships. The remaining 50 courses are outlines for future content development. Their appearance in the map does not satisfy a lesson shipping gate or certify the proposed curriculum as complete.

## Map behavior

- The overview keeps all seven branches visible; a focused subtree makes deeper courses readable.
- Curved connections, expand/collapse handles, course selection, breadcrumbs and full-map navigation show the hierarchy.
- Search includes course titles, learning goals and ancestor names. Selecting a result opens its parent branch and highlights the course.
- Zoom, Fit map, native scrolling, mouse dragging and the clickable minimap provide navigation. The native list is an alternative to canvas interaction.
- At phone widths the initial view uses a compact branch selector and nested course list. Map mode remains available. Selecting a course brings its details into view.
- Published lessons open directly. Planned courses show an outline and related courses without a dead Open action.

## Progress boundary

The same saved event store and labeled sample profile used by the rest of the site supply completion. Only published lessons are counted. Course completion counts its own linked lessons; branch completion can include descendants. Opening an outline or moving around the map emits no progress events and earns no XP. Completion is not described as a validated mastery measurement.

The global header, Home learning path, lesson routes, scoring and other two section indexes retain their existing behavior. There are no new dependencies or shipped generated image assets.

## Validation

Model tests cover catalog reachability and uniqueness, coverage of every existing Fundamentals lesson, course versus branch completion, exclusion of drafts and planned courses, deep search, collapsed branches, connector endpoints and non-overlapping layout. Browser checks exercise expansion, search, empty search, zoom/pan, minimap synchronization, branch navigation, sample progress, opening an existing lesson and the 360px list/map views.

Physical-phone testing, Firefox testing of this change, student playtesting and teammate review of the proposed course outlines remain pending.

Local CI passed with 279 tests in 25 files, zero Astro diagnostics, spelling, 21 built pages, internal links and initial JavaScript budgets. Fundamentals loads 106.9 KB of compressed initial JavaScript against the 150 KB budget. The existing lazy-tokenizer chunk advisory remains.

Three local mobile Lighthouse runs on the production Fundamentals route passed the configured assertions: performance 97/96/99, LCP 979/985/996 ms, CLS 0 in all runs, and TBT 182/231/144 ms (median 182 ms). These are local navigation lab results, not field or physical-device results.

Production-build Chromium checks also confirmed keyboard expansion, root-first node tab order, deep search and planned states. No error-level browser console entries were recorded. The sample profile shows two of four published lessons completed; exploring from an empty profile leaves saved progress empty.

Actual production-build captures: [desktop focused subtree](screenshots/course-atlas/desktop-focus.png) (1440 × 1200 CSS viewport, scrolled) and [phone course details in map mode](screenshots/course-atlas/phone-course.png) (360 × 1000 CSS viewport, scrolled). Default phone list mode and optional map mode were also checked at 360 × 800 with no page-width overflow.
