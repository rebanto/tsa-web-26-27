# Completeness ledger, 2026-11-24

Every unchecked or partly done item in [WP1–WP9](work-packages/README.md), plus every [spec](spec.md) feature that isn't live yet, checked against `main` at `f5f4ce0` (after PR #44) on the night of Nov 23–24. A Claude agent wrote it at the team lead's request. Each item gets one class:

| Class | Meaning |
| --- | --- |
| **DONE** | Already true on `main`. The box is ticked in its work package with a short evidence note. |
| **AGENT** | An agent can finish it tonight. Each one links to its PR. |
| **IN FLIGHT** | Another agent or teammate already has it: F5 Temperature draft, E6 Energy & privacy draft (PR #45), T5 review (merged as a draft in PR #40), calibration re-capture (PR #43), site-wide design audit and polish (PR #42), Aarav's audits (PR #37). |
| **PEOPLE** | Needs a person: physical phones, a teammate's prose review, advisor items, badge art redraw, freeze approval, the `myGATSA` submission, or a team decision. The student playtest, blind judges and advisor items are **not planned** (team lead, 2026-11-23). |
| **LATER** | Dated after State (WP9.1, 9.3, 9.4). Not tonight's work. |

"Emulated" means headless Chrome with device emulation. It is never a physical-device result.

## Tonight's agent PRs

| PR | What | State |
| --- | --- | --- |
| [#44](https://github.com/rebanto/tsa-web-26-27/pull/44) | F2: checked Webis-Clickbait-17 (CC BY 4.0) and measured it with F2's own features. They don't separate real clickbait (69.1% held-back = always guessing "normal"), so the sample headlines stay. How this works says why. | merged |
| [#47](https://github.com/rebanto/tsa-web-26-27/pull/47) | Cheat Sheet: adds Temperature and AI disclosure (MLA and APA), the two missing spec core terms, plus Classifier, Log loss, False positive and Perplexity (text measure). Adds "Also used in" and a test. | open |
| [#48](https://github.com/rebanto/tsa-web-26-27/pull/48) | Home: drops the unmeasured "15 seconds" from the warm-up heading. | open |
| this PR | This ledger, stale checkboxes ticked with evidence, release-candidate notes, one Plan of Work Log row. | open |

## Evidence gathered tonight

- **Fallback audit** (Chrome, 360×800, `prefers-reduced-motion: reduce`, built site, every lesson plus Home, Progress, Cheat Sheet and Practice):
  - **No JavaScript.** Every lesson figure renders a real worked state, between 178 and 1,707 characters of figure text (T2 is the thinnest: the prompts render, the replies need JavaScript).
  - **With JavaScript.** No animation was running in any page. The classifier's glide reads `--duration-2`, which is 0 under reduced motion. Every chart is either HTML with printed values (Token Tax, the fan, the F4 window meter, E5's bars) or an SVG with a text or table alternative:
    - F2 chart: `role="img"`, aria-label and a "Show as table" control.
    - Progress calibration: labeled SVG plus an exact-numbers table.
    - Home detector crowd: `<desc>`.
    - Mechanism graph: `aria-hidden`, with a "Read every connection as a list" disclosure.
  - No page scrolled sideways at 360px.
- **Number audit.** Every sentence with a digit in the `<main>` of all 23 built pages was listed and traced to a recording, a registry source, a lesson or check count, or measured tokenizer output. One unmeasured number turned up: Home's "Try one in 15 seconds" (fixed in #48).
  - The Liang et al. numbers on Home and in E1 (91 essays; 18 flagged by all seven detectors; 71 by some; 2 by none; about 61% average false positives) match the paper.
- **Uptime.** `.github/workflows/uptime.yml` is on `main`.
  - Scheduled run: 2026-11-24 01:46 UTC, success. Manual run: 2026-11-23 19:14 UTC, success.
  - GitHub runs the `*/15` schedule much less often than every 15 minutes. Only one scheduled run fired in the first ~7 hours.
  - No `uptime` issue has ever been opened.
- **F2 real data.** See the `webis-clickbait-17` registry note and `scripts/f2-real-headline-check.ts`.

## WP1 Foundations

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 1.1 Guide quotes checked against the official 2027 & 2028 guide and the Georgia quick reference | PEOPLE | Advisor item, not planned (decision 2026-11-23). |
| 1.5 Plan of Work Log: everyone logging | PEOPLE | All 51 rows are agent rows. No teammate has logged a session yet. Each teammate adds their own. |
| 1.5 Recording requests; model for T2–T4/E1 | DONE | Batch 2 was captured with the pinned local Qwen2.5-7B-Instruct (WP4.4, 18 captures). Ticked. |
| Exit: all five milestones done | PEOPLE | Waits on 1.1 (not planned) and the 1.5 log. |
| Exit: a new teammate gets a draft lesson rendering in a preview in under an hour | PEOPLE | Needs a person to try it. |

## WP2 Walking skeleton

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 2.3 F1 Rules, learned & 3 eras | DONE | `status: shipped` (PR #12, Claude philosophy check). Sort, ELIZA, Markov and the recorded fan with How this works. Ticked. |
| 2.3 T1 Tool Guide & Matchmaker | DONE | Shipped (PR #12), dated primary tool sources, Matchmaker with the dial. Ticked. |
| 2.3 Five Lenses + Case Folder frame | DONE | E2 and E3 use the `case-fold` composition. Rulings record lenses, outcome and counter-argument (WP5.1). Ticked. |
| 2.3 Each passes the shipped checklist and a teammate's philosophy check | PEOPLE | Agent philosophy checks are done. A human prose read, Firefox and a physical phone remain. |
| 2.4 Uptime monitor on production, alerting the team | DONE | See uptime evidence above. Ticked. |
| Exit: teammate walks Home → … → Progress on a real phone and a Chromebook | PEOPLE | Physical devices. |

## WP3 Mechanisms

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 3.1 Real Clickbait vs. Normal headlines (cited) | DONE (decided) | #44 measured Webis-Clickbait-17 (CC BY 4.0). The features don't separate real clickbait, so the samples stay, labeled, with the measured reason in How this works. Box annotated, not ticked: the original wording no longer applies. |
| 3.1 Phone: tap a point, flip a label, keyboard and table alternatives, 2×2 Break It grid | DONE (emulated) | `.clf__chips` is a 2-column grid. Tap, keyboard and table flips came from the PR #2 review. A physical phone is still PEOPLE. Ticked with that note. |
| 3.1 Model Breaker badge | DONE | `model-breaker` in `src/core/badges.ts`. Its criterion became "both F2 checks right the first time" when the badges were built. Ticked with the note. |
| 3.2 Tiles stay above the on-screen keyboard | PEOPLE | Needs a physical phone's native keyboard. |
| 3.4 All 6 compositions: reduced-motion and text/table fallbacks; worked state before heavy code | DONE (emulated) | Fallback audit above. Ticked. |
| 3.4 Spot the Misconception check in Fundamentals | PEOPLE (decision) | It exists in T3 only. Every Fundamentals lesson already has exactly 2 checks (the spec cap), so adding one means **replacing** a check, which changes completion for saved progress and the calibration lock. Proposal: replace `f2-check-overfit` with a misconception ("The model scored 100% on its training headlines, so it understands clickbait"). The team decides; the content-lock list then changes. |
| 3.4 Keyboard-only pass of every shipped page | DONE | [QA log](qa-log-2026-11.md#course-and-keyboard): Chrome Tab/Enter on every route at 360 and 1366, 0 obscured focus stops in 1,165. F4 and E5 were walked by their reviewers. Ticked. |
| 3.4 Performance pass on a mid-range phone over throttled 4G | PEOPLE | Emulated Slow 4G and 4× CPU are done (QA log device pass, PR #41 INP numbers). A physical phone is still open. |
| Exit: every mechanism id is taught by a shipped lesson | DONE | `rules-vs-learned` F1, `learning-from-data` F2, `tokens` and `next-token-probability` F3, `context-window` F4: all shipped. Ticked. |
| Exit: all three demos playable one-handed on a real phone | PEOPLE | Physical phone. |

## WP4 Application

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 4.3 Physical-phone verification of T2 | PEOPLE | |
| 4.4 Calibration overlay dry run | DONE | 2026-11-23: 14 of 14 items parsed, 0 omitted (WP6.2, WP8.1 note). Ticked. The neutral-wording re-capture is IN FLIGHT (#43). |
| 4.4 No API key in history or bundle | IN FLIGHT | Aarav's PR #37 (`check:secrets` in CI). Not touched here. |
| Exit: every lesson matches its mobile.md row, one-handed | PEOPLE | Emulated rows pass. A physical phone remains. |

## WP5 Consequences

All boxes are ticked. The remaining work is in the handoff log: physical-phone checks of rulings, clipboard and print, plus a teammate's read of the new copy (**PEOPLE**).

## WP6 Feature complete

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 6.1 Warm-up ticks Fundamentals progress | IN FLIGHT / PEOPLE (decision) | #37 asks the team: warm-up answers use `lessonId: home-warmup`, so XP moves but the Fundamentals bar doesn't. |
| 6.1 Syllabus one-line activity sample | IN FLIGHT / PEOPLE (decision) | #37: adding it would push Ethics below the fold at 1366×768. |
| 6.1 Phone order | IN FLIGHT | #37 ticks it (checked at 360). |
| 6.3 Cheat Sheet core terms and lesson terms | AGENT | [#47](https://github.com/rebanto/tsa-web-26-27/pull/47). Box annotated with the PR. |
| 6.3 About: who we are, design process, "How this site works" | PEOPLE | About already covers real demos, no live AI, provenance, the AI-examples switch, one registry, `checked on` dates and saved progress. Missing: **who we are** (names and roles), **how we built it / design process**, and a "measured numbers only" line. Names, roles and process are the team's to write. The measured-numbers line is a later AGENT item once #43, which edits `about.astro`, merges. |
| 6.3 References: MLA/APA bibliography | PEOPLE (decision) | The page filters by section, search and usage tags, and lists every library and the paperwork slots. It doesn't print MLA or APA citations. The registry's `container` is free text ("ProPublica (May 23, 2016)", "Science 246 (4936), 1422–1449", a FLORES "cite as …" note), there are no publisher or full-date fields, and one author list is split mid-name ("Meta Platforms" / "Inc. and affiliates"). Generated MLA/APA would be wrong on many entries. The contract is frozen, so the team chooses: **(a)** add optional structured fields (`publisher`, `published` date, `volume`, `issue`, `pages`, `doi`) and generate both styles, or **(b)** add hand-checked `mla` / `apa` strings per source. Either way an agent can build the toggle in about an hour once the fields exist. |
| 6.3 404: "progress-aware Continue link" (ticked) | DONE, with note | Aman's redesign (`7865004`) replaced Continue with "Go to Home" plus the three section links. The fake answer uses wavy underlines and ✗ stamps rather than strikethroughs. The box stays ticked; the note records the change. |
| 6.4 Optional mascot | PEOPLE | Optional. Ship without it. |
| 6.4 Mechanism map audit | IN FLIGHT | #37 generates the map. Its open question, that `tokens` has no downstream lesson, no longer holds on `main`: shipped E5 declares `because: [learning-from-data, tokens]` (the Token Tax case). #37's map should show `tokens → E5` once it is rebased. |
| 6.4 Walk both spine paths on a phone and a Chromebook in under five minutes | PEOPLE | Timed by a person. |
| Exit: WP3–WP5 closed | PEOPLE | Only physical-phone items keep them open. |
| Exit: Home → warm-up → visible progress change in under 30 s | PEOPLE | A person times it. Depends on the 6.1 decision. |
| Exit: AI theme on every page; no unmeasured number | AGENT | Theme: every page, including the 404's fact-checked fake answer. Numbers: [#48](https://github.com/rebanto/tsa-web-26-27/pull/48). Ticks once #48 merges. |

## WP7 Content lock

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 7.1 Playtest, and 7.2 items that depend on testers | PEOPLE | Not planned (team lead, 2026-11-23). |
| 7.2 Philosophy re-check of every lesson whose interaction changed | PEOPLE | The guided rewrites (F1, F3, F4, T1–T4, E1–E4) got author checks. A teammate re-check is pending. |
| 7.3 Prose final, reviewed by a second teammate, read aloud | PEOPLE | |
| 7.3 Spelling and grammar by two readers | PEOPLE | `npm run spell` is green. Two human readers remain. |
| 7.3 Every claim sourced; `checked on` dates re-verified | PEOPLE | Agents verified sources (notes in the registry). Tool `checked on` dates are 2026-11-23. Re-check at the lock. |
| 7.3 Final list of factual checks frozen | PEOPLE (freeze approval) | Lock after #43 and any 3.4 decision. |
| Exit tests | PEOPLE | |

## WP8 Release

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 8.1 Final calibration overlay run | IN FLIGHT | #43 re-records with neutral confidence wording. Re-run after the 7.3 lock if prompts change. |
| 8.1 Bug fixes merged; release candidate tagged | PEOPLE (freeze approval) | Prep notes are below. |
| 8.2 Physical devices and assistive technology | PEOPLE | |
| 8.2 Blind judges; rating lines found by judges | PEOPLE | Not planned. |
| 8.2 Paperwork on References | PEOPLE | Advisor signature and permissions are not planned. The AI Reflection needs the team's rewrite of [the draft](ai-reflection-draft.md). |
| 8.3 Code freeze; URL and commit recorded | PEOPLE (freeze approval) | |
| 8.3 Submission in `myGATSA` with a confirmation screenshot | PEOPLE | |
| 8.3 Uptime confirmed; hosting and domain through the summer; renewal dates | DONE in part | The monitor runs (evidence above). Hosting is Vercel Hobby on the free `vercel.app` subdomain: nothing to pay or renew. **The one renewal is `VERCEL_TOKEN`, which expires every 90 days (CONTRIBUTING).** A teammate with access must write down its expiry date and replace it before the deadline. Without it, deploys stop. The box stays open until that date is recorded. |
| 8.3 Final check on a phone and a Chromebook after submission | PEOPLE | |
| 8.4 Interview items | PEOPLE | The [pack draft](interview-pack.md) exists. Speakers, rehearsals, mocks and dress code remain. |

## WP9 Nationals

| Item | Class | Evidence or next step |
| --- | --- | --- |
| 9.2 F5 Temperature | IN FLIGHT | F5 draft (another agent). PR #47's Temperature term is ready to list F5 under `lessons` when it ships. |
| 9.2 T5 Prompt injection | IN FLIGHT | Merged as `status: draft` in #40. Review in flight. |
| 9.2 E6 Energy & privacy receipt | IN FLIGHT | PR #45. |
| 9.2 Mixed Practice | PEOPLE | Live at `/practice/`. Needs a teammate's philosophy check and a physical-phone pass. |
| 9.2 Each P1 passes the shipped checklist | PEOPLE | F4 and E5: Firefox, a physical phone and a human prose read remain. |
| 9.1, 9.3, 9.4 | LATER | After State (Mar 2027). |

## Spec features not yet live

| Feature (spec) | Class | Note |
| --- | --- | --- |
| References in MLA/APA | PEOPLE (decision) | See WP6.3 above. |
| About: who we are, design process, playtest notes | PEOPLE | Playtest notes are not planned. |
| Spot the Misconception in Fundamentals | PEOPLE (decision) | See WP3.4. |
| F5 Temperature, T5 Prompt injection, E6 Energy & privacy (P1) | IN FLIGHT | |
| Hand-drawn badges | PEOPLE (optional) | Agent line marks are live and disclosed. A teammate may redraw them. |
| Tester splits ("62% of 23 testers…") | n/a | Only with ≥10 real testers. No playtest is planned, so none are shown. |
| Mascot | PEOPLE (optional) | |
| 404 with red fact-check strikethroughs | DONE, differently | Wavy red underlines plus "✗ Made up" stamps (Aman's redesign). |

Everything else in the spec site map is live: Home with the warm-up and sample preview; the three section indexes; 13 shipped lessons (T5 is still a draft); Progress with completion, XP, calibration (recorded-model overlay), Ethics Profile, badges, sample profile and backup/restore; the Cheat Sheet; About; References; 404; and Mixed Practice.

## Release-candidate prep notes (WP8.1–8.3)

For whoever approves the freeze. Nothing here has been done; each step needs the team lead's go-ahead.

1. **Merge order.**
   1. #37 (`check:secrets` joins CI).
   2. #43 (calibration re-capture). Its About text and model answers must land before the lock.
   3. #47 and #48.
   4. The P1 drafts that are ready (F5, T5, E6).

   Lessons that aren't ready stay `draft` and are invisible on production.
2. **Lock the check list (7.3).** After the merges, `npm run validate` prints the lesson count. The calibration recorder's freshness check (`tests/calibration-recording.test.ts`) fails if a locked prompt changed without a re-capture.
3. **Green on a clean clone:** Node 24, `npx npm@11 ci`, then `npm run ci`.
4. **Record the candidate.** In the [QA log](qa-log-2026-11.md), write the production URL, the `main` commit hash, the date and the CI run link. Tag it, e.g. `git tag -a rc-2026-11-30 <sha> -m "Release candidate"`, then `git push origin rc-2026-11-30`.
5. **Smoke production:** run the Uptime workflow by hand (Actions → Uptime → Run workflow). Open `/`, one lesson per section, `/progress/` and a missing URL (404) on a phone.
6. **Renewal dates:** write `VERCEL_TOKEN`'s expiry date into WP8.3 and set a reminder two weeks before.
7. **After submission:** nothing merges to `main` until State results. Nationals work goes on a branch (WP8.3, WP9).
