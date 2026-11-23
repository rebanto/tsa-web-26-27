# WP5: Consequences complete (Ethics)

**Stage reached when it closes:** all of Ethics is shipped (E3 from WP2, plus E1, E2 and the capstone E4). Each case traces a real harm back to a Fundamentals mechanism. The Ethics Profile works.
**Window:** Tue Nov 24 – Sat Nov 28, 2026 · **Closes:** Sat Nov 28
**Entry conditions:** WP2 closed (Case Folder frame and Five Lenses exist). To *ship* a case, its mechanism must be shipped (WP3). E4 ships last, because its stress tests link to lessons across the site.
**Rating lines served:** Theme Challenges (×3), Content (×2), Graphics and Color (×2).

The sub-question is *What does it change for people?* Tracing each harm to a mechanism is what makes these *AI* ethics lessons and not generic ethics ([philosophy.md](../philosophy.md)). Ethics is never graded right or wrong. Completion comes from finishing the case interactions and stress tests.

| Case | `because` |
| --- | --- |
| E1 False accusations | `learning-from-data`, `next-token-probability`: investigate the tested 2023 detectors' failures and compare later evidence. Detector mechanisms differ; predictability is not a universal explanation. See [research](../research.md). |
| E2 Fakes & consent | `rules-vs-learned`, `learning-from-data`: a voice or face model learns from recordings of a person |
| E3 Air Canada (shipped in WP2) | `next-token-probability` |
| E4 Class AI Policy | all: each stress test names the mechanism behind it |

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Lenses + Ethics Profile | `ethics.ruling` handling, `ethicsProfile` selector | 5.1 |  Codex (agent), 2026-11-23 |
| B. E1 Human or AI? | excerpts, case file, permissions | 5.2 |  Codex (agent), 2026-11-23 |
| C. E2 Fakes & consent | specimens, cues, robocall case | 5.3 |  Codex (agent), 2026-11-23 |
| D. E4 Class AI Policy (capstone) | rules, stress tests, disclosure line, printable policy | 5.4 |  Codex (agent), 2026-11-23 |

## Milestones

### 5.1 Five Lenses and Ethics Profile logic · Wed Nov 25
- [ ] Lens set fixed: *Who benefits & who bears costs? · Consent · Disclosure · Substitution · Verification.*
- [ ] Every ruling emits `ethics.ruling` (lenses picked, initial call, final call after new evidence).
- [ ] `ethicsProfile(events)`: which lenses you weigh most, and how often new evidence changed your call. Unit-tested against the sample fixtures. (WP6 draws the widget.)

### 5.2 E1 False accusations & "Human or AI?" · Fri Nov 27 · figure `4.11`
- [ ] 6-excerpt **Human or AI?** check with the dial, including a non-native English student essay (with written permission, or a cited public sample).
- [ ] The Liang et al. (2023) case file step by step, with "What changed your mind": distinguish its tested English samples/detectors from later Czech-language results (Al Ali et al., 2026). Explain the specific tested mechanisms and uncertainty (`← F2, F3`); do not claim all detectors use perplexity, share the same bias, or that a student's dial recreates a detector.
- [ ] Phone: one excerpt per card, dial in the check bar.

### 5.3 E2 Fakes, consent & synthetic media · Fri Nov 27 · figure `4.12`
- [ ] Static, labeled, cited voice/image specimens (no generation on the site) with tap-to-reveal cue markers.
- [ ] The 2024 New Hampshire robocall case, weighed through Consent and Verification.
- [ ] Origin and permission recorded for every specimen.

### 5.4 E4 Write your class's AI policy (the capstone) · Sat Nov 28 · figure `4.14`
- [ ] Toggle 5 classroom rules (brainstorming, ESL/grammar polish, code debugging, summarizing, disclosure).
- [ ] Run all 5 stress tests against your policy; no separate prediction toll (ESL polish, AP CS debugging, pasting classmates' grades, false detector flag, cited generated lab report).
- [ ] Each result names its mechanism and links the lesson that taught it (e.g. false detector flag `← E1, F2`; cited generated lab report `← T3, F3`). Nothing is locked: a judge who starts here still gets a complete lesson.
- [ ] Copyable MLA/APA disclosure line; printable 1-page policy (print stylesheet); copy/share on phones.
- [ ] Phone: rules as stacked switches; stress tests one at a time, then a summary.

## Exit test
- [ ] E1–E4 are shipped, each with a `because` link and a "why it happened" step naming the mechanism.
- [ ] No `✓` / `✗` on any ruling. The Ethics Profile changes visibly after one case.
- [ ] Every case cites primary sources; every specimen's origin and permission are recorded.
- [ ] Every case matches its row in [mobile.md](../mobile.md#every-p0-figure-on-a-phone); the policy prints on one page.

## Human-only work
- Case write-ups, counter-arguments, stress-test scenarios, policy wording, takeaways; securing permission for any student writing.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP2; lane B/C can gather specimens and permissions now |
| 2026-11-23 | B · 5.2 | Codex (agent) | Three generated E1 excerpts ready for teammate review | Use the [recorded excerpts](../recording-specifications.md#e1--human-or-ai) with `ProvenanceCard` and identify their origin in the reveal. Gather the human samples and permission separately. |
