# Webmaster research preparation (WP1.5)

Updated 2026-11-22. **New:** an agent link-and-metadata check of every source; see [source-check-2026-11-22.md](source-check-2026-11-22.md). It fixed E3's primary-source link (it opened a different case) and recorded that NotebookLM is now Gemini Notebook (July 16, 2026). The recording model for F1/F3 is registered as `qwen25-1-5b-instruct`.

Every first-release lesson now has named primary-source candidates in the registry. This closes the blank-source-list gap, not human source verification, specimen clearance, lesson authorship or WP1. Agent checks mean the indicated page/abstract was opened; `verified: false` remains until a teammate checks every field and the specific lesson claim.

| Lesson | Primary registry IDs | Material and next step |
| --- | --- | --- |
| F1 Rules, learned & three eras | `weizenbaum-1966`, `weizenbaum-1976`, `carroll-1865` | Alice opening already supplies the Markov corpus. Confirm exact edition/excerpt and citation; team writes everyday-tech sort examples. Do not describe ELIZA as machine learning. |
| F2 Train & break a classifier | `webis-clickbait-17` | Candidate real annotated posts; source page reviewed, download/license not confirmed. Verify rights, screen age suitability, keep record IDs and document how graded labels become binary. Split by source/time where possible; avoid duplicate train/test examples. Do not copy linked articles or images. |
| F3 Tokens, next word & hallucinations | `openai-tiktoken`, `gpt-tokenizer`, `petrov-2023`, `flores-200` | Tokenizer implemented. Propose one aligned FLORES-200 dev row in English, Spanish, Hindi and Korean. Record revision, row, exact text, attribution and license; human language review before shipping. Use one pinned tokenizer and show counts, not a universal language ranking. |
| T1 Tool Guide & Matchmaker | existing `tool-*-2026`, `openai-data-controls`, `wolfram-algebra-examples` | **NotebookLM was renamed Gemini Notebook on July 16, 2026**; the lesson now uses the new name. The `tool-*` entries point at help-center home pages, which don't verify any specific claim. Specific primary controls/examples added. Still check each exact product name, age/account access, school rules, cost/limits and plan-specific privacy. Existing generic homepage citations do not verify all card claims. Do not invent numeric limits. |
| T2 Prompts & studying | `openstax-elementary-algebra-2e`, `unesco-student-ai-framework-2024` | Propose a team-written linear-equation task: solve and verify 3x + 5 = 20. Coach/Shortcut and weak/strong pairs use the same task. One recall check is not proof of learning improvement. AP Biology remains a later option. |
| T3 Hallucination Autopsy | `truthfulqa`, `nasa-neptune-facts`, `nasa-voyager-2`, `openstax-elementary-algebra-2e`, `nist-genai-profile-2024` | Propose Neptune as a low-stakes fact-checking topic. Evidence cards: primary fact/mission sources, bounded bibliography lookup, and a scratchpad. An unsuccessful search means unsupported, not proof a paper does not exist. Do not manufacture a model failure to satisfy the lesson. |
| T4 Model Detective | `sharma-2023`, `truthfulqa`, `nist-genai-profile-2024`, `openstax-elementary-algebra-2e` | Ten proposed probes in [recording specifications](recording-specifications.md). Human owner still designs the mystery/flaw logic. A prompt is not evidence a model has a flaw; retain counterexamples and correct answers. Use fictional privacy examples only. |
| E1 False accusations & Human or AI? | `liang-2023`, `al-ali-2026` | Compare the English 2023 findings with the later Czech study's different setting/results. Do not teach that all detectors use perplexity or are always biased. Six excerpts still need clear origins and permission; never infer a person's language background. |
| E2 Fakes & consent | `fcc-lingo-2024`, `nist-genai-profile-2024` | Official decree located; direct fetch blocked, so full-text review remains open. Reference the event without copying its impersonation audio. Voice/image activities need licensed specimens or consenting volunteers and clear labels. No specimen selected yet. |
| E3 Air Canada | `moffatt-v-air-canada-2024` | Link corrected 2026-11-22. Agent read the decision PDF and confirmed the parties, date, tribunal member and the para. 44 amounts. A teammate still checks each paragraph the lesson relies on. No model-generated replacement evidence. |
| E4 Class AI Policy | `unesco-student-ai-framework-2024`, `nist-genai-profile-2024`, `liang-2023`, `al-ali-2026` | Team writes five stress tests for the planned topics. Present policy trade-offs as reasoning, not a universal legal/school rule. Teammate checks school-specific claims and disclosure format. |
| Progress overlay (retired 2026-11-25) | `gneiting-raftery-2007` | Proper scoring concerned the separate confidence measure, not XP. Calibration, including the model comparison, was retired on 2026-11-25. |

## Permissions before importing material

- **F2:** dataset page found; redistribution permission unresolved. Keep candidate status until the archive/license is inspected. A dataset license may not cover every linked article/image.
- **F3:** the original [FLORES license listing](https://github.com/facebookresearch/flores#licenses) identifies FLORES-200 as CC BY-SA 4.0. Preserve attribution and applicable ShareAlike terms for the excerpt/adaptation; do not silently apply that license to unrelated project code.
- **T2:** the current [OpenStax preface](https://openstax.org/books/elementary-algebra-2e/pages/preface) lists CC BY-NC-SA 4.0. Prefer original exercises; do not assume a general CC BY license for copied text.
- **E1:** a published study does not grant permission to republish its underlying student essays. Record rightsholder consent, approved excerpt, public-display permission and whether edits are allowed; follow school/guardian requirements for minors. Keep signed forms privately, not in Git.
- **E2:** record the rightsholder, exact asset, allowed transformations, attribution and publication scope. Voice consent must cover any cloning; no third-party impersonation is authorized by this plan.
- For imported excerpts/assets, retain the source URL, revision/date, exact locator, checksum, rights evidence, modifications and teammate review. Link external works while rights remain unresolved.

## Review queue

1. A teammate verifies specific passages, metadata and permissions; agent notes are narrower than sign-off.
2. Choose and clear the F2 subset and F3 aligned row; avoid importing whole corpora unnecessarily.
3. Collect E1/E2 permissions or select suitable openly licensed substitutes.
4. Review the two F1/F3 captures (free local model, recorded 2026-11-22). Model choice for T2–T4/E1 remains open; see [recording specifications](recording-specifications.md).
5. Log student sessions when they happen. Agent activity is separate from student authorship/testing.

No student writing, media specimen, dataset subset or external illustration was imported by this research pass. First-release scope and lesson prose are unchanged.
