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
| T4 Model Detective | `next-token-probability`: generating a convincing calculation or citation does not verify it |

## Lanes

| Lane | Work | Milestones | Claimed by |
| --- | --- | --- | --- |
| A. T3 Hallucination Autopsy (flagship) | claims, evidence cards, stamps | 4.1 | Codex (agent) |
| B. T4 Model Detective | recorded probe deck, evidence check, redaction | 4.2 | Codex (agent) |
| C. T2 Prompts & studying | prompt pairs, Coach vs. Shortcut | 4.3 | Codex (agent) |
| D. Recordings + tool facts | batch 2, calibration dry run, tool re-check | 4.4 | |

## Milestones

### 4.1 T3 Hallucination Autopsy & Citation Sleuth · Wed Nov 25 (playable) / Fri Nov 27 (shipped) · figure `4.8`
- [x] A recorded AI answer with underlined claims + a 4-source bibliography.
- [x] **3 clickable evidence cards** for this answer: NASA discovery history, the Voyager imaging paper and an audit of the four addresses.
- [x] Stamp each claim `✓ Verified`, `✗ Made up` or `~ Unsupported`. Each stamp is a prediction with the dial, and the evidence card shows the verdict.
- [x] `Why it happens ← F3`, and the spine continues to `→ E3`.
- [x] Phone: tap a claim to open a bottom sheet with the 3 cards as tabs and stamps at the bottom; desktop: side by side.
- [x] 2 checks with the dial; takeaway card.

### 4.2 T4 Model Detective & safe prompting · Fri Nov 27 · figure `4.9`
- [x] Spend 4 of 10 structured probes on saved model replies. The **probe-deck check type** registers without an engine change and asks what the evidence warrants.
- [x] Record an observation before each reply's evidence is revealed. The scored conclusion uses the dial. The findings include both documented failures, both correct pushbacks and the model's uncertainty where appropriate.
- [x] Tap-to-redact privacy check (classmate names, grades, unreleased exam).
- [x] Phone: probes as chips, sticky "probes left: 4", responses append below.
- [x] 2 checks; takeaway card.

### 4.3 T2 Prompts & studying with AI · Fri Nov 27 · figure `4.7`
- [x] Matched weak vs. strong prompts with recorded replies. Guess which reply better explains the steps before revealing them.
- [x] Compare the first recorded **Coach** and **Shortcut** replies to the same algebra problem, ending in a one-question recall check. The recording batch captured one turn per prompt.
- [x] Phone: `Weak` / `Strong` segmented toggle; Coach and Shortcut as two tabs.
- [x] 2 checks; takeaway card.
- [x] Link to shipped F3 for next-token prediction and verify the T2 sources.
- [x] Validate keyboard and touch emulation, including the saved checks and XP. See [360px](../screenshots/t2/t2-mobile-360x800.png) and [1366px](../screenshots/t2/t2-desktop-1366x768.png).
- [x] Independent agent review of T2 prose, takeaway and philosophy (Claude, November 23).
- [x] T2 touch and keyboard-viewport verification. *2026-11-26: **Chrome device emulation, not a physical device** (team lead decision 2026-11-26). T2 was played to the end by touch on four phone sizes, with the on-screen keyboard simulated while typing a prompt. [Device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26).*

### 4.4 Recordings and tool facts · Wed Nov 25
- [x] Batch 2: T2–T4 and E1 captures. E2 uses original text scenarios.
- [x] **Calibration overlay dry run:** ask a named model every factual check that exists so far, on eligible confidence checks, with the same five reports; save model check answers. The final run happens in WP8.1, after content lock. *Done 2026-11-23: 14 of 14 parsed, 0 omitted (WP6.2). The neutral-wording re-capture is in PR #43.*
- [x] Every tool on T1 re-checked; `checked on` dates and primary sources recorded in the registry.
- [x] Spot the Misconception: at least one in Tools.
- [x] Scan Git history and the production build for API keys. *2026-11-26: separate scans found zero matches requiring action in the local refs and built text assets. CI runs both checks. The only history exception is a header-only private-key test fixture, scoped to its exact fingerprint, file and full commit hash. The scan covers known credential formats and high-entropy assignments. The release build and the refs available at release time should also be checked.*

## Exit test
- [x] T1–T4 are shipped, each with a `because` link and a takeaway explaining the mechanism.
- [ ] Every lesson matches its row in [mobile.md](../mobile.md#every-p0-figure-on-a-phone) and is playable one-handed. *2026-11-26: the one-handed half is done in **Chrome device emulation, not a physical device**. T1–T5 were played to the end by touch on four phone sizes ([device pass](../qa-log-2026-11.md#device-and-screen-reader-pass-chrome-emulation-2026-11-26)). The rows in that table predate the lesson experience pages (PR #53), so nobody re-audited each lesson's layout against its row. That half stays open.*
- [x] The T2–T4 recordings came from the script and show model and date.

## Human-only work
- T2–T4 prose, checks and takeaways; designing the mystery-model flaws and the scenarios; verifying tool facts.

## Handoff log
| Date | Lane | Who | State | Next step |
| --- | --- | --- | --- | --- |
| 2026-11-21 | all | — | package written | waits on WP2 |
| 2026-11-23 | D · 4.4 | Codex (agent) | T2–T4 local captures ready for teammate review | Use the [actual probe results](../recording-specifications.md#batch-2-results-2026-11-23). The product calculation and Neptune citation supply observable flaws. Both agreement probes reject the false claim. Review T3 evidence and use the actual T2 replies before scripting any later turns. |
| 2026-11-23 | A and B · 4.1 and 4.2 | Codex (agent) | Evidence desk, probe deck, prose, checks and sources implemented in [PR #14](https://github.com/rebanto/tsa-web-26-27/pull/14) | Review the prose and takeaways and check both figures on a physical phone before shipping. The probe reveal reports the observed outcomes, including correct replies and uncertainty. |
| 2026-11-23 | C · 4.3 | Codex (agent) | T2 implemented as a draft in [PR #15](https://github.com/rebanto/tsa-web-26-27/pull/15) | Independent philosophy review, Firefox and a physical phone check. F3 must ship before T2 can ship. |
| 2026-11-23 | C · 4.3 | Codex (agent) | Integrated T2 with the course path and shipped F3 in [PR #15](https://github.com/rebanto/tsa-web-26-27/pull/15). Finalized the article, checked its sources and completed the author philosophy pass. | Arrange independent review of the prose, takeaway and philosophy, and a physical-phone check. |
| 2026-11-23 | 4.1–4.4 | Codex (agent) | T1–T4 shipped with independent agent philosophy reviews. Batch 2 produced the T2–T4 and E1 specimens. Tool facts have dated primary sources and T3 ships Spot the Misconception. | Physically test all four lessons one-handed. The model comparison still needs the WP7 locked list. |
| 2026-11-26 | D · 4.4 | Claude (agent) | Secret scan for `dist/` and every ref in git history, run and recorded above; bundle scan added to `npm run ci`. | Rotate nothing: no secret found. Re-run `npm run check:secrets:history` before the final release. |
