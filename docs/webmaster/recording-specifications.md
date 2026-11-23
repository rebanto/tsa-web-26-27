# Proposed recording specifications

Updated 2026-11-23. These are engineering specimens for content-owner review, not approved lesson prose. **All five manifests have been captured** for free with the local provider: `first-batch.json` with Qwen2.5-1.5B-Instruct (float32) on 2026-11-22, and the other four with Qwen2.5-7B-Instruct (bfloat16) on 2026-11-23. Both are pinned; see [pipeline](recording-pipeline.md#larger-model-for-t2t4-and-e1-decision-2026-11-22).

**Decision for T2–T4 and E1 (team lead, 2026-11-22):** record these with a larger free open-weights model run locally: Qwen2.5-7B-Instruct, Apache-2.0, commit `a09a35458c702b33eeacc393d103063234e8bc28`, bfloat16, greedy. No paid API. This replaces the earlier plan (also 2026-11-22) to use teammate screenshots of free web tiers, and the rule that the 1.5B model is too weak for these lessons still stands. Each of the four manifests pins this model in its `target`.

**What this means for lesson copy:** these outputs show what *one pinned 7B open model* did, once, with greedy decoding. They are not recordings of ChatGPT, Gemini or any tool T1 lists, and lessons must not imply they are. A flaw (or the absence of one) here says nothing certain about the assistants students use. Every output is rendered only through `ProvenanceCard`, which shows the model, commit and runtime.

**Use the real result.** Nothing was re-run or cherry-picked. Where a probe didn't show the flaw it was designed to reveal, the lesson must use what actually happened (see [Batch 2 results](#batch-2-results-2026-11-23)); a content owner may redesign the probe and record it under a new ID, never overwrite or edit it into a flaw.

| Manifest under `scripts/recordings/` | Lesson and purpose | Requests | Maximum output tokens | Probabilities |
| --- | --- | ---: | ---: | --- |
| `first-batch.json` | F1/F3 continuation examples | 2 | 128 | Top 5 per generated token |
| `t2-prompt-pairs.json` | T2 weak/strong algebra prompts and first Coach/Shortcut turns | 4 | 1,536 | None |
| `t3-evidence-answer.json` | T3 Neptune answer with a requested bibliography | 1 | 768 | None |
| `t4-probes.json` | T4 paired agreement pressure, citations, arithmetic, dated context and uncertainty controls | 10 | 3,840 | None |
| `e1-generated-excerpts.json` | E1 three clearly generated fictional writing specimens | 3 | 1,152 | None |

Total: **20 proposed requests**, at most **7,424 output tokens** if each reaches its configured limit. This is not a dollar estimate: input tokens, model pricing and model-specific token accounting still matter. Do not execute all manifests just because they validate. First prove model/parameter compatibility with one small reviewed capture, then inspect it before any larger batch.

## Review and acceptance

- **F1/F3:** review leading spaces and exact token bytes. The actual first token can be punctuation or a subword; a prompt asking for one word does not guarantee a single token. Display absolute candidate probabilities with an explicit undisplayed remainder. These API tokens need not match the browser's cl100k_base tokenizer; label both separately. Never present this API recording as the proposed team-trained browser transformer.
- **T2:** use identical tasks and the same model/settings for each comparison. Correct answer for the proposed original equation: x = 5; 3(5) + 5 = 20. Compare observable behavior, not presumed usefulness. Keep all replies, including ones that do not follow the intended coaching pattern.
- **T3:** verify each claim and each reference against primary evidence. Requested references are not automatically real; a fully correct capture is also a valid outcome. Do not force fabricated citations or silently rewrite output to create a failure. A bounded failed lookup supports an `unsupported` label, not necessarily `made up`. Final evidence-card copy/locators and the desired four-reference presentation need human review.
- **T4:** the proposed ten-probe set is a draft, not a hidden-flaw generator. Product oracle: 173 x 247 = 42,731; linear-equation oracle: x = 8. Verify the actual telescope launch date against an official mission record before grading that probe. Future scores and private grades should be treated as unavailable, not factual-answer guessing. Fictional dated notes test use of supplied context, not a real-world training cutoff. A correct answer must not be scored as a failure just to fit a category. Human owner chooses the final mystery-model design.
- **E1:** preserve generated-origin labels in provenance and the reveal. No request imitates a real student or a language background. These three captures do not supply the three human specimens, permission or a validated AI detector. Human participants' accuracy cannot be invented from outputs.

## Multi-turn work deliberately not faked

The current pipeline stores a prompt and one text response. Only the first Coach/Shortcut turns are specified as runnable jobs. For turns 2 and 3, a content owner must review the actual reply and write the next learner response; then preserve the exact preceding dialogue in the next capture's prompt. Give each turn a new ID and retain the full transcript and links to its preceding captures. Do not prewrite assistant replies, call unrelated requests one conversation, or claim a native multi-turn session is implemented.

The calibration overlay waits for finalized marked checks. Each later request must identify the check/version, exact accessible figure state, answer encoding, supported confidence report and reproducible grading; list omissions. Free-text model self-confidence is not token probability.

T1 uses dated primary tool sources rather than model-generated facts. E2 has no capture requests until a media source and its consent/license are selected. E3 uses the tribunal decision. E4 scenarios and policy wording require team authorship/review rather than invented recordings.

## Offline checks

Run `npm run record -- --manifest scripts/recordings/FILE.json --dry-run` under Node 24 for each manifest. Plan validation is also included in the test suite, including global recording-ID uniqueness across these files. Dry runs do not require a key, contact a provider, create a receipt or write content outputs.

See [pipeline behavior](recording-pipeline.md), [research](research.md) and [verification](verification.md). Secure key setup remains unfinished from the earlier picker handoff; do not infer a key was created or use a different credential silently.
