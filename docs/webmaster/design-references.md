# 3D and interactive UI references

## Selected interaction patterns, 2026-11-22

The user asked to apply the supplied UI/feature references. This increment implements the patterns below in the existing Astro/React site; it does not copy another site's artwork, code or benchmark numbers. The older shortlist below remains research history.

| Reference pattern | Applied feature | Data and review limits |
| --- | --- | --- |
| Khan Academy mastery squares | Progress: a square for each actual check, grouped by lesson | First factual attempts; ethics rulings are separate; draft lessons labeled. |
| Artificial Analysis chart | Progress: dark calibration chart (removed in the 2026-11-24 rework), counts and exact-number table | Actual confidence events only; missing buckets stay empty; sample profile stays labeled. |
| Mechanical Watch playback | Next-token fan: play, pause, replay and position scrubber | Existing recording only; manual stepping pauses playback. |
| Teenage Engineering navigation | Section line icons beside the existing text labels | Original small drawings, decorative to assistive technology. |
| Supplied numbered-stepper/dotted-canvas screenshot | Home: a four-step working calculator example | Fixed arithmetic; no XP or invented learning results; the reference URL/creator was not supplied. |
| Supplied whole-course graph screenshot | Cheat Sheet: selectable lesson/concept map and real counts | Only visible lesson files and declared `mechanisms`/`because` links; no invented prerequisite teacher. |
| Artificial Analysis category browser | Tools section and T1 figure: task categories, search and dated tool cards | Reuses T1's existing rows, dates and source registry; no new claims about current plans. |
| Distill figure inspection | Lesson figures: enlarge/close control | Same figure state, Escape handling and keyboard focus containment; mobile alternative to hover. |

The supplied Human-or-AI pixel result and AI Quests mascot references remain mapped to their planned lesson/artwork. E1 specimens and permissions, community results and a teammate-drawn mascot are not invented to fill those spaces. The full roadmap retains those features.

Team source review, real-phone testing and student playtesting remain open. This engineering work does not ship draft lessons or close a work package.

**User review update (2026-11-21):** the first two recommendations below, Bycroft and TensorSpace, were rejected as visually weak for the intended direction. They are not approved design references. The user's benchmark is diagram-rich, visually striking interaction such as Transformer Explainer, plus the supplied GradVex/Slopalytics/Second Brain OS/AI Quests shortlist. Research should prioritize rendered visual quality and explanatory diagrams, rather than recommending a site because it happens to use 3D. Browser visual inspection was interrupted; no replacement shortlist is claimed as visually vetted. The original workbench/palette suggestion below remains a proposal, not a locked direction.

Research shortlist, 2026-11-21. Sources below were read through public pages/documentation; this is not a phone, performance or accessibility audit. These are references for interaction patterns, not adopted dependencies, copied assets or a change to first-release scope.

## Proposed umbrella: an interactive AI workbench

Keep the existing warm paper/ink interface and clear navigation. Place a few objects the student can inspect and manipulate inside it: a model, an embedding space, an experiment or an evidence specimen. Use a consistent camera, labels, selection states and controls. The learning task should explain why the third dimension is there.

## Closest to the AI subject

- [Brendan Bycroft — LLM Visualization](https://bbycroft.net/llm). Its [project source](https://github.com/bbycroft/llm-viz) describes a working tiny GPT-style model displayed in 3D. Useful reference for spatial architecture, a guided camera and linking tensors to computation. Potential later extension to F3/Transformer exploration; the present F3 tokenizer does not require a full model renderer.
- [TensorSpace Playground](https://tensorspace.org/html/playground/index.html). Interactive pretrained networks let visitors inspect layers, feature maps and connection relationships with camera controls. Useful for a later Neural Network Playground. Study the interaction; its larger examples are not our phone-performance baseline.
- [Embedding Projector](https://projector.tensorflow.org/), with [TensorFlow documentation](https://www.tensorflow.org/tensorboard/tensorboard_projector_plugin). A reference for examining high-dimensional embedding data spatially. A possible lesson task: select a word, examine neighbors and compare a projection with the underlying data. Avoid presenting distances in a projection as a complete account of model meaning.
- [Transformer Explainer](https://poloclub.github.io/transformer-explainer/). Already in the user's inspiration list. Its model flow, probability outputs and controls are useful for a coherent 2D counterpart to any later 3D model view.

## Interaction and presentation references

- [Immersive Linear Algebra](https://immersivemath.com/ila/), especially [Vectors](https://immersivemath.com/ila/ch02_vectors/ch02.html). Interactive figures sit alongside explanations. Useful for vector/embedding foundations and an “adjust it, then see what changed” layout.
- [Bartosz Ciechanowski — Bicycle](https://ciechanow.ski/bicycle/). The opening demonstration uses a slider and draggable camera. Useful reference for tightly focused, inspectable 3D explanations embedded in readable pages. The potential adaptation is a model/decision-boundary experiment, not bicycle content.
- [Lusion](https://lusion.co/) and [Lusion Labs](https://labs.lusion.co/). The studio presents 3D visual storytelling and interactive web experiences. Reference for depth and motion treatments around an optional introduction or featured experiment. Keep course navigation immediate; no full-site visual direction is adopted here.
- [Bruno Simon](https://bruno-simon.com/). An explorable portfolio with driving controls, a map and multiple input options. Reference for a future optional learning-world or challenge lobby. It is not the navigation model for the judged core lessons.
- [Distill — Feature Visualization](https://distill.pub/2017/feature-visualization/). A complementary 2D reference for explaining what neural-network units respond to with figures integrated into the explanation. Useful for keeping the material readable around larger spatial demonstrations.

## First things worth prototyping later

1. A small embedding space with a selected point, neighbors and an accessible list/table alternative.
2. A classifier experiment that exposes the decision boundary and the change made to its data.
3. A compact transformer overview with a guided view of one operation at a time.

These are proposals for future review, not added WP3 deliverables. First finish the existing learning path, keep truthful data/provenance, provide phone/keyboard alternatives, and cite any source or asset actually adopted. Asset/code reuse needs its own license check; a linked inspiration is not a reuse license.
