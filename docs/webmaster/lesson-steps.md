# Lesson steps (the guided lesson shell)

Every lesson teaches before it tests, in short steps, one idea each (team lead, 2026-11-28: "mirror Duolingo, Coursera and other course sites"). `LessonSteps` is the one shell for that. It is content-driven and works for any part.

**Shape:** goal ("By the end you can …") and hook → your steps (learn → see it → worked example → try it) → **Check** (the lesson's checks) → **Recap** (what you learned, the takeaway, up next).

With JavaScript, one step shows at a time with "Step N of M", a part-colored progress bar, Back/Next and an "All steps" list (jump back, or forward only to steps already reached). Without JavaScript every step shows in order. The page's own checks only appear after the steps that teach them.

## Components (`src/components/lesson/`)

| Component | What it is |
| --- | --- |
| `LessonSteps.astro` | The shell. Props: the experience props (`lesson`, `all`, `url`, `previous`, `next`), `goals` (1–4 short "you can" lines), `hook` (rendered HTML), `checks` (default `true`: adds the Check step with the lesson's checks; `false` when the page renders its own check step, e.g. Ethics rulings), `checkTitle`, `checkIntro`, `recap` (defaults to `goals`), `takeawayHeading`, `title`. Slots: default (your `LessonStep`s), `hook` (e.g. a `PredictChoice`), `before-check`. |
| `LessonStep.astro` | One step. Props: `title`, `kind` (`learn` · `show` · `example` · `try`), `id`, `short` (label in the step list), `gate` (Next waits for `syw:step-done` or "Skip for now"), `html` / `after` (rendered prose before / after the slot). |
| `StepDiagram.astro` | A hand-made SVG that builds up frame by frame with a plain caption per frame and its own Back / Show next. Elements with `data-frame-from="n"` appear from frame n (0-based). Draw at phone size (viewBox about 340 wide) with the `dg-*` classes in `lesson-steps.css`; it scales up at most 1.4×. One caption = a still diagram. Reaching the last frame opens a gated step. |
| `StepTry.tsx` | A practice question with instant feedback per option. A wrong pick explains the idea it misses, then lets the learner try again. Never scored or saved. A right answer dispatches `syw:step-done`. Use `client:visible`. |
| `WorkedExample.astro` | A solved example before practice: rows of `{ label, html }`, the last marked `so: true`. |

`src/core/step-cite.ts` → `pageCiter(source, file)`: one numbered sequence of `[@source-id]` notes across the lesson prose and the captions you write in the experience file. Run the slot HTML through it first, then each caption.

## Events

- `syw:step-done` (bubbling, from inside a step): opens a gated step's Next.
- `syw:reveal` (on `document`, `detail: { id }`): shows the step holding that element, synchronously. The check engine and `CaseRuling` dispatch it before focusing the takeaway.
- `syw:step-change` (on the shell root, `detail: { index, id }`).

Steps are sequential: a URL hash, `hashchange` or in-page link opens a step only once the learner has reached it (by Next, or on an earlier visit saved in `localStorage`). `syw:reveal` is the one exception, for the check engine.

`GuidedFundamentals` (F1–F23) wraps the shell for Fundamentals. Its `worked` prop puts a `WorkedExample` on the worked step and `practice` adds a "Your turn" `StepTry` after it; the `teach-visual` slot puts a diagram (e.g. a `StepDiagram`) on the first step.

Fundamentals sets `sequential` to require a prediction on gated experiment steps and to wait for every check answer before opening the recap. Checks appear one at a time and explain a wrong choice before the learner tries again. In this mode, a reveal can open the next unseen step only when it targets the finished takeaway.

## Rules

- One idea per step. Explain in a few short sentences → show it (diagram, worked example) → let the student try it → only then the Check step.
- Captions are regular text in plain words. No "Fig. N" mono labels, no pills, no colored dot bullets.
- Every fact in a caption carries its `[@source]`. Recorded model outputs only through `ProvenanceCard`.
- Check ids and answers don't change. If a check tests something no step teaches, add the teaching.

First used by T3 (`src/experiences/tools/t3-hallucination-autopsy.astro`).
