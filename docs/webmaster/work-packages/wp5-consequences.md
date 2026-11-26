# WP5: Consequences complete (Ethics)

**Stage reached when it closes:** all of Ethics is shipped (E3 from WP2, plus E1, E2 and the capstone E4). Each case traces a real harm back to a Fundamentals mechanism. The Ethics Profile works.
**Window:** Tue Nov 24 – Sat Nov 28, 2026 · **Closes:** Sat Nov 28
**Entry conditions:** WP2 closed (Case Folder frame and Five Lenses exist). To *ship* a case, its mechanism must be shipped (WP3). E4 ships last, because its stress tests link to lessons across the site.
**Rating lines served:** Theme Challenges (×3), Content (×2), Graphics and Color (×2).

The sub-question is *What does it change for people?* Tracing each harm to a mechanism is what makes these *AI* ethics lessons and not generic ethics ([philosophy.md](../philosophy.md)). Ethics is never graded right or wrong. Completion comes from finishing the case interactions and stress tests.

| Case | `because` |
| --- | --- |
| E1 False accusations | `learning-from-data`, `next-token-probability`: investigate the tested 2023 detectors' failures and compare later evidence. Detector mechanisms differ; predictability is not a universal explanation. See [research](../research.md). |
| E2 Fakes & consent | `learning-from-data`: voice generators learn speech patterns from examples. Matching a reference speaker is explained in place. |
| E3 Air Canada (shipped in WP2) | `next-token-probability` |
| E4 Class AI Policy | `learning-from-data`, `next-token-probability`: the tests connect detector classification and generated text to the course. Service data handling is explained in the privacy scenario. |

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Lenses + Ethics Profile | `ethics.ruling` handling, `ethicsProfile` selector | 5.1 |  Codex (agent), 2026-11-23 |
| B. E1 Human or AI? | excerpts, case file, permissions | 5.2 |  Codex (agent), 2026-11-23 |
| C. E2 Fakes & consent | specimens, cues, robocall case | 5.3 |  Codex (agent), 2026-11-23 |
| D. E4 Class AI Policy (capstone) | rules, stress tests, disclosure line, printable policy | 5.4 |  Codex (agent), 2026-11-23 |

## Milestones

### 5.1 Five Lenses and Ethics Profile logic · Wed Nov 25
- [x] Lens set fixed: *Who benefits & who bears costs? · Consent · Disclosure · Substitution · Verification.*
- [x] Every ruling emits `ethics.ruling` (lenses picked, initial call, final call after new evidence).
- [x] `ethicsProfile(events)`: which lenses you weigh most, and how often new evidence changed your call. Unit-tested against the sample fixtures. (WP6 draws the widget.)

### 5.2 E1 False accusations & "Human or AI?" · Fri Nov 27 · figure `4.11`
- [x] 6-excerpt **Human or AI?** check with the dial, using three attributed public-domain passages and three pinned Qwen recordings.
- [x] The Liang et al. (2023) case file step by step, with "What changed your mind": distinguish its tested English samples/detectors from later Czech-language results (Al Ali et al., 2026). Explain the specific tested mechanisms and uncertainty (`← F2, F3`); do not claim all detectors use perplexity, share the same bias, or that a student's dial recreates a detector.
- [x] Phone: one excerpt per card, dial in the check bar.

### 5.3 E2 Fakes, consent & synthetic media · Fri Nov 27 · figure `4.12`
- [x] Text-only consent and verification decisions using an original fictional school-club scenario, with the real FCC case as a second example.
- [x] The 2024 New Hampshire robocall case, weighed through Consent and Verification.
- [x] Document the origins of the original scenario and FCC case paraphrase. The activity uses text only.

### 5.4 E4 Write your class's AI policy (the capstone) · Sat Nov 28 · figure `4.14`
- [x] Toggle 5 classroom rules (brainstorming, ESL/grammar polish, code debugging, summarizing, disclosure).
- [x] Run all 5 stress tests against your policy; no separate prediction toll (ESL polish, AP CS debugging, pasting classmates' grades, false detector flag, cited generated lab report).
- [x] Each result explains the relevant behavior and links to available lessons. The lab report links F3 now and adds T3 when T3 is in the build. Nothing is locked: a judge who starts here still gets a complete lesson.
- [x] Copyable MLA/APA disclosure line; printable 1-page policy (print stylesheet); copy/share on phones.
- [x] Phone: rules as stacked switches; stress tests one at a time, then a summary.

## Exit test
- [x] E1–E4 are shipped, each with a `because` link and a "why it happened" step naming the mechanism.
- [x] No `✓` / `✗` on any ruling. The Ethics Profile changes visibly after one case.
- [x] Every case cites primary sources; every specimen's origin and permission are recorded.
- [x] The lesson figures fit at 360px in Chromium touch emulation. The capstone prints on one Letter page. Physical-phone review remains open. *2026-11-26: the phone review was replaced by **Chrome device emulation, not a physical device** (team lead decision 2026-11-26). E1–E6 were played to the end by touch on four phone sizes and a tablet. The E6 receipt's dimmed lines now keep AA text contrast ([device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26)).*

## Human-only work
- Secure and retain permission privately before any future use of student writing or real-person media. The current activities use public-domain books, existing model recordings and original fictional scenarios.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP2; lane B/C can gather specimens and permissions now |
| 2026-11-23 | B · 5.2 | Codex (agent) | Three generated E1 excerpts ready for teammate review | Use the [recorded excerpts](../recording-specifications.md#e1--human-or-ai) with `ProvenanceCard` and identify their origin in the reveal. Use the public-domain book passages now attributed and verified in the Ethics registry. |
| 2026-11-23 | A–D | Codex (agent) | Implementation and author philosophy check in [PR #16](https://github.com/rebanto/tsa-web-26-27/pull/16) | Independent review and real-phone check remain. E1 uses U.S. public-domain text; the registry names each edition or transcription, exact excerpt and SHA-256. E2’s club scenario was written for this project. The FCC account is a paraphrase and contains no source audio, copied media, or third-party likeness. No permissions outstanding for the included material. |
| 2026-11-23 | 5.1–5.4 | Codex (agent) | All four Ethics lessons are live. The course QA exercised eight rulings and verified the Ethics Profile. The release branch adds a sample E3 case with one revision. | Test ruling, clipboard and print behavior on real devices and confirm excerpt and media documentation with the advisor. |
| 2026-11-23 | E1–E4 guided refresh | Codex (agent) | Guided steps and figure changes are in `t3/ethics-lesson-interactions`. Verified the figures and ruling flow in the production build with Chrome and Firefox. | Have a teammate review the new copy and test it on a physical phone. |
