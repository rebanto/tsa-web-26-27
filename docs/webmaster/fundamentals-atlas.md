# Fundamentals course atlas

Implemented at the team lead's request from the approved branching-atlas and focused-branch design concepts (options 5 and 6).

## Curriculum structure

The atlas has seven curriculum branches and 53 separate course outlines. (It had 54 until 2026-11-26, when the planned "Confidence & correctness" outline was removed: calibration was retired on 2026-11-25, and F11 Accuracy & error types already teaches the error-type and cutoff ideas under Evaluation.) Each parent is its own introductory course; its children are more specific courses. The map is a learning structure, not a strict taxonomy of AI methods or an enforced prerequisite order.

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
- **Progress.** The map itself is unchanged there; see the winding route below for what replaced the module map.
- **Without JavaScript** the map renders in its opened state as static HTML, search is hidden and the lesson list in `<noscript>` remains.

## Winding route · 2026-11-26

Team lead's ask: take the idea of a course-path screen from a learning app (a winding path, practice after each lesson, clear done/next state, a progress bar, jump to where you are), not its look. The course map above is unchanged.

- **What it is.** `LearningPath.tsx` now draws the eleven labs as a route: each lab, then a practice stop when the lab has puzzles in `src/core/puzzles/catalog.ts`. The route is built by `learningRoute()` in `src/core/learning-route.ts`, a pure, tested helper that takes any number of lessons and puzzles. It is drawn by the shared `src/components/path/LearningRoute.tsx`, which Progress uses too. Aarav's lesson drawings (`LessonSketch`) stay on each lab; F7 gained one.
- **Practice stops.** A practice stop links to its lesson's easiest unsolved puzzle (or the first puzzle once all are solved); there is no filtered puzzle list to link to. It shows "n of m puzzles solved" and is done when every puzzle has been solved once (a right answer on any attempt, the same rule as the puzzle stats' Solved count). Practice earns nothing new: XP, rating and lesson completion are unchanged.
- **Where you are.** One stop at most is "next": the first unfinished lesson in the learner's plan, unless its predecessor in that plan is complete and has unfinished practice. Finishing the next lesson moves on. Skipped practice stays "In progress" or "Not started". Once the course is finished, the first unfinished practice stop is next. Fundamentals and Progress use the same course-wide next stop. On Fundamentals, the next stop has a filled button when it is on the route and a text link above the map when it is in another section.
- **States in text and shape.** Done: a filled node with ✓ and "Done". Next: an accent node with a second ring, "Next", and the action. Not started: a plain node with its number and "Not started". Lessons are circles; practice stops are smaller rounded squares with a stacked-boards mark. The joining line is decorative SVG (aria-hidden): solid ink up to where you are, dashed after. Forced colors keep the line and mark the next node with Highlight.
- **Layouts.** On phones, nodes weave inside a narrow lane with labels aligned to their right. Each stop is a whole-row link at least 44px tall. From 45rem the weave widens and each lab shows its drawing. From 64rem every row of four reads left to right, with the connector returning through the space between rows. Visual order, DOM order and Tab order follow the same sequence.
- **Head.** Labs complete with a thin meter, practice puzzles solved, and "Jump to where you are" once the current stop is the fourth or later. The jump is an in-page anchor in the head, never a floating button, so it covers nothing and works without JavaScript; with JavaScript it centers the stop (smoothly unless reduced motion is on) and moves focus to it.
- **Progress page.** The module map is replaced by "Your route": one route across the course (so one "next" stop), drawn as three parts (Fundamentals, Tools & Techniques, Ethics) stacked on phones and side by side from 64rem, numbered within each part. The resume card at the top follows the same next stop and has the jump link. The "Hide lesson titles" switch went with the module map.
- **Without JavaScript** the route renders in its empty-progress state as static links.

## Progress boundary

The site’s saved events and labeled sample profile supply completion. The path counts only published lessons. Opening an outline or moving through the map earns no XP or completion.

The global header, Home learning path, lesson routes, scoring and other two section indexes retain their existing behavior. There are no new dependencies or shipped generated image assets.

## Validation

Model tests cover the learning route (`tests/learning-route.test.ts`: practice stops, next-stop rules, any number of lessons, layout helpers), catalog reachability, published lesson order and progress, deep search, the nested branch tree, branch counts, the featured branch and the rendered map. Browser checks cover the open map above the path, the keyboard path (search → branches → open a branch → its courses → details → Esc returns focus), search into a planned course, saved progress on the map, `#map-<branch>` links, the phone inline tree and bottom sheet, opening F1, no JavaScript, and layout at 360px, 390px and 1440px.

Run `node tests/course-atlas.browser.mjs` against Astro preview. Set `ATLAS_PREVIEW_URL` to the preview URL and `ATLAS_PLAYWRIGHT_DIR` to a scratch directory with `playwright-core` installed. Set `ATLAS_CHROME` to the installed browser path. Optional `ATLAS_SCREENSHOT_DIR` saves captures and `ATLAS_AXE_PATH` runs contrast and accessibility checks against the atlas.

Physical-phone testing, Firefox testing of this change, student playtesting and teammate review of the proposed course outlines remain pending.
