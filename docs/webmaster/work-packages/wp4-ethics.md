# WP4: Ethics section ("the casebook") + Five Lenses & Ethics Profile

**Milestone:** the Ethics section is complete and judgeable: its Casebook index, 4 P0 cases each weighed through the Five Ethical Lenses, the Class AI Policy Simulator, and the logic behind the Ethics Profile.
**Interview role:** Ethics content (real cases, your call).
**Owner:** TBD
**Rating lines:** Theme Challenges (×3), Content (×2), Graphics and Color (×2).

Ethics is never graded right or wrong. Completion comes from finishing the case interactions and policy stress tests.

## Scope

### Five Ethical Lenses (shared across all cases)
- [ ] The lens set: *1. Who benefits & who bears costs? 2. Consent 3. Disclosure 4. Substitution (is AI replacing the skill being assessed?) 5. Verification.*
- [ ] Shared **Case Folder** frame on top of WP1's case-fold composition: facts in order → your call + lenses → outcome + strongest counter-argument.
- [ ] Every ruling emits a WP1 `ethics.ruling` event: lenses picked, initial call, final call after new evidence.
- [ ] **Ethics Profile selector** (`ethicsProfile(events)`): which lenses you weight most, and how often new evidence shifted your call. WP5 renders it on Progress.

### Section index: the casebook
- [ ] A docket of numbered cases (court docket / case timeline feel), **shipped** cases only, section completion.

### Lesson 1: False accusations & "Human or AI?" (P0) · figure `4.11`
- [ ] 6-excerpt **Human or AI?** specimen check with Confidence Checks, including a non-native English student essay (with permission or a cited public sample).
- [ ] Step through the Liang et al. (2023) case file, with "What changed your mind".

### Lesson 2: Fakes, consent & synthetic media (P0) · figure `4.12`
- [ ] Static recorded voice/image deepfake cues (no generation on the site; every specimen labeled and cited).
- [ ] The 2024 New Hampshire robocall case, weighed through Consent and Verification.

### Lesson 3: Who's responsible? (Air Canada) (P0) · figure `4.13`
- [ ] Case file on the 2024 Air Canada chatbot ruling, linked to the primary source.
- [ ] Make your call through the Five Lenses, then see the tribunal's actual decision.
- [ ] `Connects from ← Hallucination Autopsy` (WP3).

### Lesson 4: Write your class's AI policy (P0, co-flagship) · figure `4.14`
- [ ] Toggle 5 classroom rules (brainstorming, ESL/grammar polish, code debugging, summarizing, disclosure).
- [ ] Run **5 school-year stress tests** against the policy (ESL polish, AP CS debugging, pasting classmates' grades, false detector flag, cited generated lab report).
- [ ] Generate a copyable MLA/APA AI-disclosure line and a printable 1-page policy (print stylesheet).

### Sources and terms
- [ ] Every case links its primary sources (the ruling, the study, the reporting); all in `sources/ethics`.
- [ ] Terms (Deepfake, AI detector, Disclosure, the five lenses, …) to WP5's glossary.

### P1 (after State)
- [ ] Lesson 5: Bias in the data (`4.15`): COMPAS + automated grading / multilingual bias (`Connects from ← Tokens`). No threshold slider (cut).
- [ ] Lesson 6: Energy & privacy receipt (`4.16`): sourced estimates with ranges, text vs. image vs. video; free vs. school account retention.

## Out of scope
- Compositions, engine, store (WP1). Ethics Profile widget visuals (WP5). Recording script (WP3).

## Provides / depends on
- **Provides:** Ethics cases + index; Five Lenses data; `ethicsProfile` selector; Policy Simulator; terms; sources.
- **Depends on:** WP1 contracts (Dec 1), case-fold composition, `ethics.ruling` event; WP3 for any recorded text specimens (request by **Dec 4**).

## Owned paths
Fill in after stack lock. Expected: `content/ethics/`, `figures/ethics/`, `sources/ethics`, `core/ethics-profile` (selector only).

## Checkpoints
| Date | Done when |
| --- | --- |
| Fri Dec 4 | Case Folder frame drafted; specimen + recording requests sent; primary sources gathered for all 4 cases |
| **Fri Dec 11** | **Lesson 3 (Air Canada) shipped** as the skeleton's Ethics lesson (simplest case, proves the frame); section index live |
| Fri Dec 18 | `ethicsProfile` selector merged with tests against WP1 fixtures |
| Fri Jan 8 | Policy Simulator + Human or AI? playable (draft) |
| **Fri Jan 15** | **all 4 P0 cases shipped** |
| **Fri Jan 29** | content lock |
| Apr – mid-May | P1 Lessons 5–6 |

## Definition of done
- [ ] 4 P0 cases meet the [shipped checklist](README.md#definition-of-shipped-for-any-lesson) (rulings with lenses instead of graded checks).
- [ ] No `✓` / `✗` anywhere on an ethics ruling.
- [ ] Every case cites primary sources; every specimen's origin and permission are recorded.
- [ ] Policy prints cleanly on one page; disclosure line copies correctly in MLA and APA.
- [ ] Ethics Profile changes visibly after one case.

## Human-only work
- Case write-ups, counter-arguments, stress-test scenarios, and the policy rules' wording.
- Securing permission for any student writing used as a specimen.

## Handoff log
| Date | Who | State | Next step |
| --- | --- | --- | --- |
| 2026-11-21 | — | package written, unassigned | assign owner; gather primary sources for all 4 cases |
