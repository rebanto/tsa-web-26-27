# Lesson experiences

Each lesson can have its own page layout instead of the shared guided layout in
`src/components/lesson/LessonView.astro`. Add `src/experiences/<section>/<lesson-id>.astro`
(for example `src/experiences/tools/t3-hallucination-autopsy.astro`). The lesson route picks it up
automatically and passes the same props as `LessonView`: `lesson`, `all`, `url`, `previous`, `next`, and
the lesson prose as the default slot.

An experience must keep the lesson's checks (so XP, completion and Progress keep working), its sources
and provenance labels, and its previous/next links.
