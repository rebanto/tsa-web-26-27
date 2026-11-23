# WP4: Application complete (Tools & Techniques)

**Stage reached when it closes:** all of Tools & Techniques is shipped (T1 from WP2, plus T2–T4). Each lesson applies a Fundamentals mechanism and links back to it. Every tool fact is sourced and dated. All recordings the site needs are in.
**Window:** Tue Nov 24 – Fri Nov 27, 2026 · **Closes:** Fri Nov 27
**Entry conditions:** WP2 closed. To *ship* a lesson, the mechanism it points to must be shipped (WP3). Building can start before that.
**Rating lines served:** Theme Challenges (×3; "showcasing practical tools" is in the prompt), Content (×2), Graphics and Color (×2).

The sub-question is *How do you use it well?* Tips without a mechanism behind them don't belong here ([philosophy.md](../philosophy.md)).

| Lesson | `because` |
| --- | --- |
| T1 Tool Guide & Matchmaker (shipped in WP2) | `rules-vs-learned`: generated vs. looked up vs. calculated |
| T2 Prompts & studying | `next-token-probability`: output is the likely continuation of the whole context |
| T3 Hallucination Autopsy | `next-token-probability`: a fake citation is a plausible pattern, not a lookup |
| T4 Model Detective | `learning-from-data`, `tokens`: training cutoff → recency, approval training → sycophancy, tokenization → arithmetic |

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. T3 Hallucination Autopsy (flagship) | claims, evidence cards, stamps | 4.1 | |
| B. T4 Model Detective | probe-deck check type, mystery model, redaction | 4.2 | |
| C. T2 Prompts & studying | prompt pairs, Coach vs. Shortcut | 4.3 | Codex (agent) |
| D. Recordings + tool facts | batch 2, calibration dry run, tool re-check | 4.4 | |

## Milestones

### 4.1 T3 Hallucination Autopsy & Citation Sleuth · Wed Nov 25 (playable) / Fri Nov 27 (shipped) · figure `4.8`
- [ ] A recorded AI answer with underlined claims + a 4-source bibliography.
- [ ] **3 clickable evidence cards** (encyclopedia excerpt, journal lookup showing a paper doesn't exist, math scratchpad).
- [ ] Stamp each claim `✓ Verified`, `✗ Made up` or `~ Unsupported`. Each stamp is a prediction with the dial, and the evidence card shows the verdict.
- [ ] `Why it happens ← F3`, and the spine continues to `→ E3`.
- [ ] Phone: tap a claim to open a bottom sheet with the 3 cards as tabs and stamps at the bottom; desktop: side by side.
- [ ] 2 checks with the dial; takeaway card.

### 4.2 T4 Model Detective & safe prompting · Fri Nov 27 · figure `4.9`
- [ ] **Probe-deck check type**, registered without editing engine code: spend 4 of 10 structured probes on a mystery flawed model (sycophancy, fake citations, arithmetic failure, recency bias). All responses recorded.
- [ ] Predict the hidden flaw with the dial before the reveal. The reveal explains each flaw's mechanism, sourced (e.g. Sharma et al., 2023 for sycophancy).
- [ ] Tap-to-redact privacy check (classmate names, grades, unreleased exam).
- [ ] Phone: probes as chips, sticky "probes left: 4", responses append below.
- [ ] 2 checks; takeaway card.

### 4.3 T2 Prompts & studying with AI · Fri Nov 27 · figure `4.7`
- [x] Matched weak vs. strong prompts with recorded replies. Guess which reply better explains the steps before revealing them.
- [x] Compare the first recorded **Coach** and **Shortcut** replies to the same algebra problem, ending in a one-question recall check. The recording batch captured one turn per prompt.
- [x] Phone: `Weak` / `Strong` segmented toggle; Coach and Shortcut as two tabs.
- [x] 2 checks; takeaway card.
- [x] Link to shipped F3 for next-token prediction and verify the T2 sources.
- [x] Validate keyboard and touch emulation, including the saved checks and XP. See [360px](../screenshots/t2/t2-mobile-360x800.png) and [1366px](../screenshots/t2/t2-desktop-1366x768.png).
- [ ] Independent prose, takeaway and philosophy review, plus physical-phone verification, before shipping.

### 4.4 Recordings and tool facts · Wed Nov 25
- [ ] Batch 2: everything T2–T4 and Ethics need (E1 excerpts if any are model-written, E2 specimens if recorded).
- [ ] **Calibration overlay dry run:** ask a named model every factual check that exists so far, on eligible confidence checks, with the same five reports; save model check answers. The final run happens in WP8.1, after content lock.
- [ ] Every tool on T1 re-checked; `checked on` dates current; sources in the registry.
- [ ] Spot the Misconception: at least one in Tools.
- [ ] No API key anywhere in the repo history or the deployed bundle (checked, not assumed).

## Exit test
- [ ] T1–T4 are shipped, each with a `because` link whose mechanism is named in its takeaway's **How it works** line.
- [ ] Every lesson matches its row in [mobile.md](../mobile.md#every-p0-figure-on-a-phone) and is playable one-handed.
- [ ] Every recorded output on the site came from the script and shows model + date.

## Human-only work
- T2–T4 prose, checks and takeaways; designing the mystery-model flaws and the scenarios; verifying tool facts.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP2 |
| 2026-11-23 | D · 4.4 | Codex (agent) | T2–T4 local captures ready for teammate review | Use the [actual probe results](../recording-specifications.md#batch-2-results-2026-11-23). The product calculation and Neptune citation supply observable flaws. Both agreement probes reject the false claim. Review T3 evidence and use the actual T2 replies before scripting any later turns. |
| 2026-11-23 | C · 4.3 | Codex (agent) | T2 implemented as a draft in [PR #15](https://github.com/rebanto/tsa-web-26-27/pull/15) | Independent philosophy review, Firefox and a physical phone check. F3 must ship before T2 can ship. |
| 2026-11-23 | C · 4.3 | Codex (agent) | Integrated T2 with the course path and shipped F3 in [PR #15](https://github.com/rebanto/tsa-web-26-27/pull/15). Finalized the article, checked its sources and completed the author philosophy pass. | Arrange independent review of the prose, takeaway and philosophy, and a physical-phone check. |
