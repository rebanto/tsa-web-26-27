# Ethics landing: content before interface

The team lead asked for less information and fewer decorative elements, then requested an Opus 5.5 / Sol 6.1 committee to compare layouts and publish the result.

| Direction | Committee assessment | Decision |
| --- | --- | --- |
| Plain question-first list | Opus preferred its clear learning outcomes and low cognitive load. Titles alone would not explain why the lessons matter. | Use explicit student-facing questions and outcomes. |
| Compact learning path | Sol preferred one Start/Continue action and genuine saved completion. Opus warned against implying prerequisites or adding connectors. | Use four independent linked rows, without connectors or locks. |
| Featured scenario plus topics | Both preferred keeping the reasoning inside the existing lessons. A featured scenario would duplicate content and push other topics down. | Do not add a scenario to the index. |

The selected layout combines the first two: one reading column, four questions, one primary action, completion labels, and a closed disclosure explaining the existing five ethical lenses. It preserves existing lesson URLs, checks, sources, rulings and progress events. It replaces the index's case-docket styling; the case activities remain in the lessons.

## Coverage

| Student learning priority | Existing activity |
| --- | --- |
| AI help versus replacing assessed work | E4: write a class policy and test five school situations. |
| Verification and uncertainty | E1: detector evidence; E2: verify messages; E3: chatbot advice versus policy; E4: lab-report evidence. |
| Privacy and consent | E2: voice reuse and permission; E4: classmates' grades; E6 (draft): what personal and school accounts keep and train on. |
| Fairness and accusations | E1: independent evidence and fair review; E4: false detector flag. |
| Accountability and disclosure | E3: responsibility for incorrect automated advice; E4: disclose assistance. |
| Environmental cost | E6 (draft): sourced energy estimates for a text answer, an image and a short video, each saying what it measured. |

Navigation copy lives in `src/core/ethics-learning.ts`. It summarizes existing lessons and does not add assessed content or change lesson status. Only published lessons contribute to the index count. Opening the page, expanding questions, answering one check or making one ruling does not complete a lesson.

This supports the required ethical-use section and visible learning progress. It does not by itself establish competition readiness; the project's separate rules, documentation and human review gates still apply.

## Validation

- Sol authored and tested the pure learning-state helper independently of the page component.
- Initial full CI passed: 289 tests, content/rules, lint, typecheck, spelling, build, internal links and initial JavaScript budget.
- Opus 5.5 independently approved commit `0b55cc6` after checking the four real lesson files and ClassPolicy figure. Its suggested resume-target, verification-link, wording and heading fixes were applied. Continue now prioritizes a started unfinished lesson; a regression test covers starting E3 first.
- Final full CI passed 290 tests. After removing obsolete index metadata, lint, typecheck, production build, internal links and JavaScript budget were rechecked.
- Chromium checks at 360px and 1366px: no horizontal overflow; keyboard disclosure; all five lens questions; viewing/expanding writes no progress; unfinished E3 resumes; all-complete state offers the policy review; sample profile remains labeled without overwriting personal events.
- Completed both E1 rulings through the existing UI. Returning to Ethics showed 1/4 complete and Continue linked E2. Progress reported one changed call out of two rulings and Verification 2. No console errors were reported.
- With JavaScript disabled, all four lesson links and the native disclosure worked; E1 opened successfully.
- Saved screenshots: [phone](screenshots/ethics-learning/phone.png), [desktop](screenshots/ethics-learning/desktop.png). These are browser emulations, not physical-device or student-learning evidence.
- Hosted checks and production verification are release gates; do not infer their results from local CI.
