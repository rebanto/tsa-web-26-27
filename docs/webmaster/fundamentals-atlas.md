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

## Map behavior · 2026-11-24

- The learning path starts at AI Foundations and follows the four published lessons in order. The first unfinished lesson gets the Start lesson button. Later lessons stay available, and completed lessons can be revisited.
- Explore the full map opens the AI Foundations branch with that course highlighted. Each view shows one level of subtopics with curved connectors. All branches returns to the seven top-level courses, and the arrows and parent links move through the hierarchy.
- Search matches course titles, goals and ancestor names. Choosing a result takes you to its branch and opens its details. Details open in a compact desktop drawer or phone bottom sheet and close with Esc or the close button.
- Solid blue outlines identify published courses, which link to their lessons. Dashed courses are labeled **Planned — outline only** in their details. The route reads vertically on phones.

## Progress boundary

The site’s saved events and labeled sample profile supply completion. The path counts only published lessons. Opening an outline or moving through the map earns no XP or completion.

The global header, Home learning path, lesson routes, scoring and other two section indexes retain their existing behavior. There are no new dependencies or shipped generated image assets.

## Validation

Model tests cover catalog reachability, published lesson order and progress, deep search, and the default selection. Browser checks cover keyboard selection and focus return, drilling into subtopics, search, sample progress, planned states, opening F1, and layout at 360px and 390px.

Run `node tests/course-atlas.browser.mjs` against Astro preview. Set `ATLAS_PREVIEW_URL` to the preview URL and `ATLAS_PLAYWRIGHT_DIR` to a scratch directory with `playwright-core` installed. Set `ATLAS_CHROME` to the installed browser path. Optional `ATLAS_SCREENSHOT_DIR` saves captures and `ATLAS_AXE_PATH` runs contrast and accessibility checks against the atlas.

Physical-phone testing, Firefox testing of this change, student playtesting and teammate review of the proposed course outlines remain pending.
