# Fundamentals course atlas

Implemented at the team lead's request from the approved branching-atlas and focused-branch design concepts (options 5 and 6).

## Curriculum structure

The atlas has seven curriculum branches and 54 separate course outlines. Each parent is its own introductory course; its children are more specific courses. The map is a learning structure, not a strict taxonomy of AI methods or an enforced prerequisite order.

The catalog lives in `src/core/course-atlas.ts`. Each course has a stable id, a parent, a learning goal and zero or more existing lesson ids. There are no generated lesson routes or invented time estimates. A course with no available lesson is labeled planned and can be inspected without pretending its content has been written.

The shipped Fundamentals lessons stay at their existing URLs:

| Course | Existing lesson |
| --- | --- |
| AI Foundations | F1 Rules, learned & 3 eras |
| Classification | F2 Train & break a classifier |
| Tokens & prediction | F3 Tokens, next word & hallucinations |
| Context windows | F4 Context window |
| Sampling & temperature | F5 Temperature |

F5 Temperature shipped on 2026-11-25. Lessons F6–F11 are being attached to their courses' `lessonIds` (k-means, neurons, embeddings, convolution, search, metrics); the map, its counts and Home's preview read `lessonIds`, so each one appears as soon as it is published, with no change to the map code. The remaining courses are outlines for future content development. Their appearance in the map does not satisfy a lesson shipping gate or certify the proposed curriculum as complete.

## Featured map · 2026-11-25

Team lead's ask: show the graph more, including the expanded view. The course map is no longer behind "Explore the full map".

- **Fundamentals.** The map sits open right under the page head, above the learning path. It shows the root and the seven branches; each branch node gives its lab count and how many of its courses are planned ("3 labs · 5 planned", or "Planned · 6 topics"), and "1 of 3 done" once the learner finishes one. Each branch button is a disclosure (`aria-expanded`) that opens the branch in place into its whole subtree, at every depth. One branch is open at a time; the map opens on the branch with the most published labs (`featuredBranch`), so the first view already shows the expanded tree.
- **Layouts.** Below a 51rem map width (phones, tablets) the tree reads vertically: rails down the left, and the open branch's courses nest inline under its node. On wider maps the seven branches fan out in a row and the open branch fans out again into columns below, with deeper courses as railed lists under each column. The open branch's courses are rendered for both layouts and the hidden copy is `display: none`, so screen readers and Tab only meet one. The open animation is a 200 ms fade that reduced motion turns off.
- **Marks.** Branch nodes keep Aarav's solid (has a lab) and dashed (outline only) boxes. Inside a branch, a solid square plus "Lab N" marks a course with a published lesson (the number matches the learning path), a dashed square marks an outline; planned rows say "Planned" to screen readers, and the legend explains both marks. Finished labs show "✓ Complete".
- **Details and search.** Choosing a course opens Aarav's details drawer (desktop) or bottom sheet (phone) with its goal, "Planned — outline only" or its lesson link, and its subtopics. Esc or Close returns focus to the course. Search covers all courses, published first, and opening a result opens its branch. The "Show planned topics" switch is gone: planned courses are always visible and always labeled.
- **Home.** `AtlasPreview.astro` adds a static seven-branch fan under the three section tiles (zero JavaScript). Each branch links to `/fundamentals/#map-<branch>`, which opens that branch on the map; "See the course map" links to `#course-map`. Counts are build-time lesson counts; progress is shown on the map itself.
- **Progress.** Unchanged. Its module map already lists every lesson with ✓, and a first-time visitor has nothing to light up; the Fundamentals map carries per-branch progress instead.
- **Without JavaScript** the map renders in its opened state as static HTML, search is hidden and the lesson list in `<noscript>` remains.

## Progress boundary

The site’s saved events and labeled sample profile supply completion. The path counts only published lessons. Opening an outline or moving through the map earns no XP or completion.

The global header, Home learning path, lesson routes, scoring and other two section indexes retain their existing behavior. There are no new dependencies or shipped generated image assets.

## Validation

Model tests cover catalog reachability, published lesson order and progress, deep search, the nested branch tree, branch counts, the featured branch and the rendered map. Browser checks cover the open map above the path, the keyboard path (search → branches → open a branch → its courses → details → Esc returns focus), search into a planned course, saved progress on the map, `#map-<branch>` links, the phone inline tree and bottom sheet, opening F1, no JavaScript, and layout at 360px, 390px and 1440px.

Run `node tests/course-atlas.browser.mjs` against Astro preview. Set `ATLAS_PREVIEW_URL` to the preview URL and `ATLAS_PLAYWRIGHT_DIR` to a scratch directory with `playwright-core` installed. Set `ATLAS_CHROME` to the installed browser path. Optional `ATLAS_SCREENSHOT_DIR` saves captures and `ATLAS_AXE_PATH` runs contrast and accessibility checks against the atlas.

Physical-phone testing, Firefox testing of this change, student playtesting and teammate review of the proposed course outlines remain pending.
