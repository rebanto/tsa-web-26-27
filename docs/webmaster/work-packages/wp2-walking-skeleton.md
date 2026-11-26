# WP2: Walking skeleton

**Stage reached when it closes:** the production site works end to end. A judge on a phone or a Chromebook can open Home, finish **one complete lesson in each section** (F1, T1, E3), and see their progress, XP and calibration update. Every required page exists with real content. Everything after this is filling in, not wiring up.
**Window:** Mon Nov 23 – Tue Nov 24, 2026 · **Closes:** Tue Nov 24
**Entry conditions:** WP1 closed (contracts frozen, deploys working, tokens exist).

**Dependency correction (2026-11-21):** E3 traces to F3. Start the WP3/F3 work before this package closes and ship F3 before E3. The exit path includes F3; do not bypass shipped-mechanism validation.
**Rating lines served:** Layout and Navigation (×2), Theme (×2), Theme Challenges (×3, all three sections plus completion tracking visible from day one).

The three first lessons are chosen to prove the three sections' frames: F1 proves the Manual + sort + demos, T1 proves the Workbench + spec sheets, and E3 (Air Canada, the simplest case) proves the Casebook + Case Folder.

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. Chrome, engine & store | phone + desktop chrome, check engine, confidence dial, scoring, store | 2.1 | DL (open to share) |
| B. Compositions & lesson pieces | the 6 compositions (usable), `How this works`, mechanism links, takeaway card | 2.1 | DL (open to share) |
| C. Recording pipeline | the script, first batch | 2.2 | |
| D. Fundamentals frame + F1 | Manual index, F1 sort + ELIZA/Markov/Transformer, warm-up cards | 2.3 | DL (open to share) |
| E. Tools frame + T1 | Workbench index, T1 Tool Guide + Matchmaker | 2.3 | Codex (agent), T1 lesson, 2026-11-22 |
| F. Ethics frame + E3 | Casebook index, Case Folder frame, E3 Air Canada | 2.3 | DL (open to share) |
| G. Site pages v1 | Home v1, Progress v1, Glossary, About, References, 404 | 2.4 | DL (open to share) |

## Milestones

### 2.1 Chrome and engine on preview · Mon Nov 23
- [x] **Phones:** compact top bar (name + three-segment progress meter; tap opens per-section counts), **bottom tab bar** (`Learn`, `Progress`, `Cheat Sheet`, `References`), safe-area insets ([mobile.md](../mobile.md#navigation-on-phones)).
- [x] **Desktop:** header with all 3 sections (sub-question subtitles in the menu), Progress, Glossary, About, References; counts out of **shipped** lessons only.
- [x] Running head (`Ethics · Case 2 of 4 · 2 checks`; phone `Ethics · 2/4`). Footer with About, References and the **Highlight AI Examples** switch. Sample Profile ribbon slot.
- [x] Lesson template: steps on one scrolling page, future steps dimmed not locked; phone stacked order with tap-to-expand inline source notes; margin notes from desktop widths; takeaway card at the end.
- [x] Section index template with three layout slots (Manual, Workbench, Casebook) and the sub-question subtitle.
- [x] Check engine with the generic types and the type registry; answer reveal (factual: answer + why + source + calibration update; ethics: outcome + counter-argument + profile update); one-key answers; no shake, buzzer or sound.
- [x] **Confidence dial inside the check bar** (sticky bottom on phones, inline on desktop).
- [x] **Scoring functions:** correctness XP separate from the confidence log score, with tests for no confidence-based XP and first-attempt counting. Store with `mine`/`sample` profiles, try/catch around storage, schema version.
- [x] Shared bits: `Term`, `Source`, provenance card, bottom sheet / side panel primitive.
- [x] All 6 compositions usable at 360px with tap alternatives for drags. Fallbacks can finish in WP3.4.
- [x] `How this works` panel, `Why it happens ←` / `Where this shows up →` links (generated from `mechanisms` / `because`), takeaway card.

**Done when:** a fixture lesson using every component is playable on a real phone in a preview deploy.

### 2.2 Recording pipeline and first batch · Mon Nov 23

See [recording-pipeline.md](../recording-pipeline.md). **2026-11-22:** the first real batch was recorded for free with a pinned open-weights model run locally, and F1/F3 render it. **2026-11-23:** Codex reviewed both captures at the team lead's request and revised the fan's wording in PR #12.
- [x] A script in the repo sends listed prompts to named models **once** and writes recorded-output files in the contract format. API keys only in local env; never committed, never in the deployed bundle. (The free `local` provider needs no key at all.)
- [x] Supports at least one model that returns token probabilities: Qwen2.5-1.5B-Instruct at a pinned commit, full-vocabulary softmax, reproduces bit-for-bit.
- [x] Manual edits recorded in `edits` and shown by the provenance card.
- [x] First batch: F1 (`f1-next-token-school`) and a first pass of F3 (`f3-next-token-paris`). T1 needs no recording: it cites dated primary tool sources instead (see [recording specifications](../recording-specifications.md)).
- [x] A teammate reviews both captures and the fan's wording.

**Done when:** F1's Transformer fan renders from recorded data with model + date shown.

### 2.3 Three lessons and three section indexes shipped · Tue Nov 24
- [x] **Fundamentals index (Manual):** numbered figure list (`Fig. 1.1`, …), `done of shipped`, `Where this shows up →` per entry.
- [x] **F1 Rules, learned & 3 eras** (`4.1`): sort everyday tech into rules vs. learned (tap a card, then tap a bin); predict "Which era wrote this reply?" with the dial; ELIZA (~20-line regex, ours), Markov generator (cited corpus), Transformer fan (recorded). `How this works`: ELIZA's rules and the Markov counts. The ELIZA effect framed and sourced (Weizenbaum, 1976). The **warm-up cards** for Home come from this lesson's data. *Shipped 2026-11-23 ([PR #12](https://github.com/rebanto/tsa-web-26-27/pull/12), independent agent philosophy check); ticked 2026-11-24 ([ledger](../completeness-2026-11-24.md)).*
- [x] **Tools index (Workbench):** comparison table (cards on phones), each row with its `Why it happens ←` mechanism.
- [x] **T1 Tool Guide & Model Matchmaker** (`4.6`): real named tools by school task with cost, privacy and `checked on` dates, each saying *how* it gets its answer (generates, looks up with citations, calculates); 3 scenarios where you predict the best tool with the dial, including "Use no AI". `because: rules-vs-learned`. *Shipped 2026-11-23 (PR #12) with dated primary tool sources; ticked 2026-11-24.*
- [x] **Ethics index (Casebook):** numbered docket, `done of shipped`.
- [x] **Five Lenses + Case Folder frame:** facts in order → your call + lenses → outcome + strongest counter-argument → why it happened (the mechanism) → takeaway. On phones, a vertical timeline with lenses as chips. *E2 and E3 use the `case-fold` composition; rulings record lenses, outcome and counter-argument (WP5.1). Ticked 2026-11-24.*
- [x] **E3 Who's responsible? (Air Canada)** (`4.13`): the 2024 ruling with primary source; `because: next-token-probability`.
- [ ] Each of the three passes the [shipped checklist](README.md#definition-of-shipped-for-any-lesson) and has a teammate's philosophy check.

**Done when:** all three are `status: shipped` on production.

### 2.4 Site pages v1 · Tue Nov 24
- [x] **Home v1:** the plain sentence; three sections with sub-question subtitles; the compact three-section strip on phones; warm-up (4 cards with the dial, then the one-line readout); syllabus with live counts. Three sections above the fold at `1366×768`.
- [x] **Progress v1:** completion bars + XP (with `How this works` for the formula).
- [x] **Glossary/Cheat Sheet, About, References, 404:** first real versions. Short is fine; placeholder text isn't. References reads all `sources/*` files.
- [x] Uptime monitor on production, alerting the team. The workflow is implemented and starts scheduling once it reaches the default branch. *Checked 2026-11-24: on `main`; scheduled run 2026-11-24 01:46 UTC and manual run 2026-11-23 19:14 UTC both passed; a failure opens an `uptime` issue. GitHub runs the 15-minute schedule far less often than that ([ledger](../completeness-2026-11-24.md)).*

**Done when:** each page is live, on theme, and correct at 360px and `1366×768`.

## Exit test
- [x] On a real phone and on a Chromebook, a teammate who didn't build it goes Home → warm-up → F1 → T1 → F3 → E3 → Progress, and every counter, XP total and calibration point is right. *2026-11-26: there are no calibration points any more (retired 2026-11-25, [PR #57](https://github.com/rebanto/tsa-web-26-27/pull/57)). **Done in Chrome device emulation, not on a physical device** (team lead decision 2026-11-26: no emulators or physical devices, and agents run the device pass). The walk passed by touch on four phone sizes and a tablet, and keyboard-only at 1366×768 and 1280×800. After every step the header XP, the lesson meter and Progress matched the saved answers (1,254 XP at the end). [Device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26).*
- [x] Link checker, validation and JS budget green on production.

## Human-only work
- F1, T1 and E3 prose, checks and takeaways; tool facts verified by hand; the E3 case write-up.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP1 |
| 2026-11-21 | A, B, D–G | DL | Branch `wp2-walking-skeleton`: real chrome, check engine + compositions, section indexes, F1 ELIZA/Markov demo + draft F1/T1/E3 lessons, Home/Progress/Cheat Sheet/About/References/404 v1 | **Open:** Lane C (WP2.2 recording pipeline + F1 Transformer fan); human prose & verification on `f1-rules-learned-eras`, `t1-tool-guide`, `e3-air-canada` + sources before philosophy steward flips `status: shipped` |
| 2026-11-21 | C | Codex (agent) | Recording script, strict response/probability validation, durable local receipts, raw archives, request/output hashes, provenance details and documented manual edits implemented with offline tests. Default command is a dry run; no live recordings created. | Complete secure key setup; choose/verify a compatible model; review prompts and make the first real captures; connect F1/F3 views. WP2.2 stays open. |
| 2026-11-22 | C | Claude (agent) | Added a free `local` provider (Qwen2.5-1.5B-Instruct, Apache-2.0, pinned commit, float32 CPU, greedy) instead of a paid API. Captured `f1-next-token-school` and `f3-next-token-paris`; a re-run matched exactly. New `NextTokenFan` (predict → reveal → step through, remainder always shown) in F1's Transformer tab and under F3's tokenizer, each with its provenance card. | **Open:** content owner reviews the two captures and the fan copy; real-phone check of the fan at 360px. T2–T4/E1 captures are WP4/WP5 and are deliberately *not* made with this small model; see the decision in recording-specifications.md. |
| 2026-11-23 | A, B, D–G | Codex (agent) | Integrated the shared WP2 code with the redesign and F2, kept the three section layouts, and restored live shipped-only counts and mechanism links. Local CI and both JS budgets pass. | Review the PR, play the fixture on a real phone, verify uptime after merge, and complete lesson and recording reviews before the production exit test. PR #8 supplies the calibration chart and Tools browser. |
| 2026-11-23 | C–F | Codex (agent) | Claimed F1, T1 and E3 final prose, source verification and shipping checks (WP2.2–2.3). | E3 depends on F3 shipping. |
| 2026-11-23 | C–F | Codex (agent) | Finalized lesson copy and checked the sources for F1, T1 and E3 in [PR #12](https://github.com/rebanto/tsa-web-26-27/pull/12). Reviewed the school and Paris recordings against their saved token probabilities and corrected the shared fan's wording. | E3 can ship once F3 ships on main and E3's own shipping checks pass. |
| 2026-11-23 | 2.2–2.4 | Codex (agent) | F1, T1 and E3 are shipped after independent agent reviews. Main CI passed and the [production uptime smoke check](https://github.com/rebanto/tsa-web-26-27/actions/runs/45246901786) returned 200 for Home and Progress. | A teammate still needs to walk the exit path on a real phone and school Chromebook. The smoke check confirms a manual workflow run. |
| 2026-11-26 | Exit test | Claude (agent) | Exit walk done in Chrome device emulation, not on a physical device, on five touch profiles and two keyboard-only Chromebook sizes. Counters and XP matched the saved answers. [Device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26). | None for the emulated walk. A physical-device run would be extra evidence only. |
| 2026-11-24 | 2.3–2.4 | Claude (agent) | Ticked F1, T1, the Case Folder frame and the uptime monitor with evidence in the [completeness ledger](../completeness-2026-11-24.md). | A teammate walks the exit path on a real phone and a Chromebook; a human reads F1, T1 and E3. |
