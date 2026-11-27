# Model recording pipeline (WP2.2)

The pipeline has two providers. **`local` is free:** it runs an open-weights model on our own computer, with no account, key or bill. **`openai` is paid** and has never been called. The local provider runs the first batch (F1/F3) and batch 2 (T2, T3, T4 and E1) using different pinned models. F1's Transformer tab and F3 show the first batch through the next-token fan (`src/figures/NextTokenFan.tsx`). No synthetic response is in site content.

## Free local provider (decision, 2026-11-22)

Two pinned Apache-2.0 models:

| Used for | Model and commit | Number format | Manifest |
| --- | --- | --- | --- |
| F1/F3 next-token fans | Qwen2.5-1.5B-Instruct `989aa7980e4cf806f80c7fef2b1adb7bc71aa306` | float32 | `first-batch.json` (bare list; flags name the model) |
| T2, T3, T4, E1 | [Qwen2.5-7B-Instruct](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct) `a09a35458c702b33eeacc393d103063234e8bc28` | bfloat16 | the other four (`target` pins everything) |

**First model:** [Qwen2.5-1.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct), Apache-2.0, pinned to commit `989aa7980e4cf806f80c7fef2b1adb7bc71aa306`. It runs in float32 on the CPU with greedy decoding (always the top token), through the model's default chat template. That template adds the model's own default system message, which the raw archive records in `chat_template_prompt`.

**Why this, not a paid API:**
- **Cost:** zero. The team rule is not to spend money on outside services.
- **Exact and complete:** we compute the softmax over the whole vocabulary ourselves. APIs return at most 20 candidates, and the model behind a name can change.
- **Reproducible:** re-running a capture on 2026-11-22 gave the same text and candidates with a log-probability difference of exactly 0.0. Judges and teammates can re-check any number.
- **Licensing:** Apache-2.0 allows showing outputs publicly. The weights are never shipped to visitors; only recorded numbers are.
- **Honest scope:** a 1.5B model is small. That's fine for "what comes next" fans, but too weak for the Tools and Ethics demos (T2–T4, E1).

### Larger model for T2–T4 and E1 (decision, 2026-11-22)

The team lead chose Qwen2.5-7B-Instruct for T2, T3, T4 and E1. Its published bfloat16 weights take about 15 GB, leaving room for the runtime on the 34 GB capture computer. Decoding is greedy. The runner computes the full softmax in float64 from the model's logits. These four manifests request zero public probability candidates.

Each capture records the behavior of this pinned local model under one prompt and setting. See the [recording specifications](recording-specifications.md) for how the lessons can use these outputs.

The browser never runs either model; only recorded text and numbers are shipped.

**Memory:** the 7B model in bfloat16 takes about 15 GB of RAM on this 32 GB computer, and it took about 10 minutes to load from disk. Run nothing else heavy during a capture: no builds, preview servers, browsers or second model process.

**One-time setup** (about 4 GB of software, plus 3 GB of weights for 1.5B and 15 GB for 7B, all free):

```sh
python -m venv .recordings/venv
.recordings/venv/Scripts/python -m pip install -r scripts/recordings/requirements.txt --index-url https://download.pytorch.org/whl/cpu --extra-index-url https://pypi.org/simple
```

On macOS/Linux use `.recordings/venv/bin/python`. Weights download into `.recordings/hf/` on the first capture. Set `HF_HOME` to the parent of an existing `hub` cache to reuse it. Everything under `.recordings/` is ignored by Git and ESLint. Set `RECORDING_PYTHON` to use a different interpreter.

**Capture:**

```sh
# A manifest with a target pins its own model, commit and number format:
npm run record -- --manifest scripts/recordings/t4-probes.json --execute
# first-batch.json is a bare list, so the model comes from flags (float32 by default):
npm run record -- --provider local --model Qwen/Qwen2.5-1.5B-Instruct --revision 989aa7980e4cf806f80c7fef2b1adb7bc71aa306 --manifest scripts/recordings/first-batch.json --execute
```

A manifest can be a bare list of jobs or `{ "target": { "provider": "local", "model", "revision", "dtype" }, "jobs": [...] }`. With a target, a flag may repeat a value but not change it, so a typo can't silently swap models. `dtype` is `float32` or `bfloat16`. When a manifest names it, it becomes part of the request (so it is covered by `requestSha256`) and is stored as `provenance.modelDtype`. The first F1/F3 captures predate this field. Their requests have no `dtype` and the runner's default (float32) applies, so their hashes and integrity checks are unchanged.

A job may set an optional `system` message (added for T5, which tests system prompts). The local runner sends it as the chat's system message in place of the model's default one, and the OpenAI provider would send it as `instructions`. It is part of the request, so `requestSha256` covers it, and the record stores it as `system`, which the provenance card shows. Jobs without it send exactly the same request as before, so older captures keep their hashes.

The local provider refuses sampling (any temperature other than 0) and any revision that isn't a full 40-character commit. It also refuses a runner that reports different weights or a different number format than requested. Provenance records `provider: local`, `endpoint: transformers`, the commit, the number format and the runtime, and the provenance card shows them. Only local-runner errors are printed in full, because they can't contain a key.

**Windows note:** transformers 4.57.3 fails to load a tokenizer by name when `HF_HUB_OFFLINE=1`. The runner avoids this by resolving the pinned commit to its snapshot folder and loading only from that folder.

### First batch (2026-11-22)

| ID | Prompt ends | Output | First-token top candidates |
| --- | --- | --- | --- |
| `f1-next-token-school` | "…Students learn best when they" | `are engaged.` (3 tokens) | are 57.4% · engage 4.6% · they 3.9% · connect 2.2% · actively 2.0% |
| `f3-next-token-paris` | "…The capital of France is" | `Paris.` (2 tokens) | Paris 99.6% · 巴黎 0.3% · ␣Paris 0.1% · … |

Both illustrate the spec's warning: "one word only" still produced several tokens. The first attempt at `f1-next-token-school` stopped before the model ran (the offline bug above). Its receipt was reviewed and archived in `.recordings/receipts-reviewed/` with a note, not deleted silently.

### F3 false-premise comparison (2026-11-23)

The team lead requested one additional F3 capture using the same prompt format and settings as the Paris run. The manifest is [f3-next-token-mars.json](../../scripts/recordings/f3-next-token-mars.json). Codex waited for 13.6 GiB of available physical memory, reused the local recorder environment, and executed the manifest once offline. The model supplied a name for a person walking on Mars. The completed capture is displayed unchanged through ProvenanceCard, with NASA's independent evidence next to it.

### F5 temperature scans (2026-11-24)

F5 needs the model's whole next-token distribution at several temperatures. Temperature divides every score (logit) before the softmax, so a recorded top-5 list can't be redrawn at another temperature: the new chances depend on every score, including the unlisted ones. The shared recorder (`local_model.py`, `recording-pipeline.ts`) only records greedy decoding and is unchanged. A separate, additive capture kind does this job:

- **Manifest:** [f5-temperature.json](../../scripts/recordings/f5-temperature.json) has `"kind": "temperature-scan"`, a pinned `target` (Qwen2.5-1.5B-Instruct at `989aa7980e4cf806f80c7fef2b1adb7bc71aa306`, float32) and `settings`. `npm run record -- --manifest scripts/recordings/f5-temperature.json` is a dry run; add `--execute` to capture. Flags can't change the target.
- **Runner:** [temperature_scan.py](../../scripts/recordings/temperature_scan.py) reuses the pinned loader in `local_model.py`. One forward pass gives the first reply token's scores. For each temperature (0.2, 0.5, 0.7, 1, 1.5) it computes `softmax(logits / T)` in float64 over all 151,936 output scores, lists the top 5 (the same tokens at every T), and sums the exact chance of everything else. It also records the greedy reply and five draws at each of 0.2 and 1 with seeds 0–4: `torch.multinomial` over `softmax(logits / T)` at every step, with no top-k, top-p or repetition penalty. Each reply restarts from the prompt, and the runner refuses to record if a reply's first scores differ from the scan's.
- **Record:** `content/recorded/temperature-scans/<id>.json`, contract `src/core/contracts/temperature-scan.ts`. Read with `recordedTemperatureScan(id)` and render through `ProvenanceCard`, which now also accepts a scan. The schema refuses edits, checks every listed chance against `exp(logit / T − logNormalizer)`, and checks that the listed chances plus the rest add to 1. CI rebuilds the request from the record and compares its SHA-256. Receipts, raw responses and the no-overwrite rule work as for other captures.
- **Output size:** the model has 151,936 output scores but its tokenizer uses 151,665 of them. The unused slots stay in the softmax, as in the model's own generation, so their tiny share is part of the rest.

The Claude agent ran it once, downloading the pinned weights first, with 14.9 GB of memory free and no other model process running. All three jobs completed. Results for the first token:

| ID | Prompt ends | Greedy reply | Top token at 0.2 · 1 · 1.5 | All other tokens at 1.5 |
| --- | --- | --- | --- | ---: |
| `f5-temperature-learn` | "…Students learn best when they" | `are engaged.` | are 100.0% · 57% · 18% | 72% |
| `f5-temperature-subject` | "…My favorite school subject is" | `Math.` | Math 100.0% · 88% · 73% | 7% |
| `f5-temperature-paris` | "…The capital of France is" | `Paris.` | Paris 100.0% · 99.6% · 95% | 2% |

At 0.2 all fifteen draws matched the greedy reply. At 1, the learn prompt gave `are engaged.` three times, `be inspired.` and `understand the material.`; the other two prompts varied only by a final period. At T = 1 the learn and Paris scans repeat the first-batch F1 and F3 captures of the same prompts: the same tokens and displayed percentages, with log probabilities within 1.2 × 10⁻⁵. That gap is float32 rounding between separate runs on the CPU; it is not bit-for-bit like the same-day re-run noted above.

## Transformer Explorer trace

The lab uses GPT-2 Small at `607a30d783dfa663caf39e06633721c8d4cfcd7e`. The runner reuses the pinned local loader and runs one CPU float32 forward pass with eager attention. The prompt is `The keys to the cabinet`, sent as plain text without a chat template. From a cache containing that exact revision, run `python scripts/recordings/transformer-trace.py` to print the plan or add `--execute` to record it. The runner is offline and refuses to overwrite an artifact or receipt.

The provenance JSON holds token IDs, the first eight coordinates of the token embeddings and layer 1 MLP outputs, four attention matrices, and the six highest scores with their original probabilities. The binary sidecar holds the entire vocabulary as little-endian float32 scores followed by the JSON array of decoded display strings. Its SHA-256 is in the trace. The page fetches the sidecar when the learner opens Chances, then recalculates the full softmax locally.

## Calibration checks (retired 2026-11-25)

The team lead retired calibration on 2026-11-25, following the 2026-11-24 rework that removed the confidence prompts and the Progress calibration chart. The site no longer asks learners how sure they are, no lesson check carries `confidence: true`, and nothing on the site reads a model's answers to our checks. The `npm run record -- --calibration` command, its recorder, the model-answer contract and the validation that required a calibration answer for every shipped confidence check were removed. F5 and T5 had been held as drafts only for that requirement; they shipped the same day without a calibration capture.

The two captures stay on record, unchanged, in an archive folder that the site and `npm run validate` don't read:

- [`archive/calibration-2026-11/model-answers/qwen25-7b-instruct.json`](archive/calibration-2026-11/model-answers/qwen25-7b-instruct.json): the neutral-wording run of 2026-11-24 (09:15–09:23 UTC), the one Progress showed until the rework. 14 items: the four Home warm-up cards and the 10 factual checks then marked `confidence: true` (F2, F3 ×2, F4, T1 ×3, T3 ×2, T4). Qwen2.5-7B-Instruct at `a09a35458c702b33eeacc393d103063234e8bc28`, bfloat16 on the CPU, greedy decoding, offline, one attempt each. 6 of 14 replies parsed and all 6 were right; the other 8 didn't follow the reply format and stayed unparsed. With 6 answers, it showed no pattern.
- [`archive/calibration-2026-11/dry-runs/qwen25-7b-instruct-2026-11-24-dry-run.json`](archive/calibration-2026-11/dry-runs/qwen25-7b-instruct-2026-11-24-dry-run.json): the earlier dry run of the same 14 items. All 14 parsed, every reply reported "about 33%", and 11 of 14 were right. Its format line named 33% twice, which may have anchored the report, so it was kept off the chart. `warmup-calculator` was a second attempt after a Windows reboot stopped the first; the answer records that.

Raw responses and receipts were kept locally in `.recordings/calibration/`, which Git ignores. The exact prompt wording, the reply rules, the full write-up of both runs and the removed code (`scripts/lib/calibration-checks.ts`, `scripts/lib/capture-calibration.ts`, `src/core/contracts/model-answers.ts`, `tests/calibration-recording.test.ts`) are in Git history: see [this section at commit `59ba308`](https://github.com/rebanto/tsa-web-26-27/blob/59ba308/docs/webmaster/recording-pipeline.md#calibration-checks). Saved learner progress that contains a confidence value still loads ([learning-rules.md](learning-rules.md#saved-progress-compatibility)).

## OpenAI provider (paid, unused)

## Commands

Use the project's Node 24 runtime. The default command validates the plan and reports request counts and output-token limits without API access or writing recordings:

```sh
npm run record
npm run record -- --manifest scripts/recordings/first-batch.json --dry-run
```

The default manifest contains two proposed short completion prompts for F1/F3. Additional proposed manifests and their review requirements are listed in [recording-specifications.md](recording-specifications.md). Review prompts before spending API credit. T1's tool guide needs source verification rather than an invented model recording.

After secure key setup is complete, select a model that supports the requested Responses API parameters. No default model or fallback substitution is built in:

```sh
npm run record -- --provider openai --model MODEL_ID --execute
```

Replace `MODEL_ID` with the actual chosen model ID. This command reads `OPENAI_API_KEY` from the environment; Node also loads the ignored `.env.local` if present. Key provisioning and model access have not been verified by the offline work. No secret values are printed or copied into captures. `--execute` and `--dry-run` cannot be combined.

## What is saved

- `content/recorded/outputs/<id>.json`: an array containing one capture ready for review in the site contract. It includes the actual returned model, provider creation date, exact prompt, output, edit notes, probabilities where requested and provenance. Generation does not mean human review is complete.
- `.recordings/raw/<id>.json`: the compact raw JSON response, retained locally and excluded from Git. Its file bytes match `rawResponseSha256`.
- `.recordings/receipts/<id>.json`: a local durable receipt written before the request. It records `pending`, `complete` or `needs-review` and a request fingerprint. It never contains an authorization header or key.

Provenance records the provider response ID, requested model, capture time, request/response/output SHA-256 values and request settings. The public provenance card shows the relevant metadata. Hashes detect changes; they do not independently certify that a model/provider is authentic. Keep raw captures for review and handoff outside the public bundle.

## Validation and execution behavior

- Plans are strict JSON: 1–20 jobs with unique safe IDs, nonempty prompts, bounded output-token limits and 0–20 candidate probabilities. Unsupported fields fail validation.
- The whole plan is checked against existing outputs and receipts before execution. Each job then acquires its receipt with exclusive creation before calling the transport. Existing IDs, outputs, receipts and archives are never silently overwritten.
- There are no automatic retries or automatic model substitutions. After a timeout or uncertain failure, a receipt remains. Review the provider account and local artifacts before deciding whether another request is warranted; do not delete a receipt merely to retry.
- Only completed assistant text responses are published. Incomplete responses, refusals, missing requested probabilities, malformed fields or token bytes that fail to reconstruct the output stop the capture. Any received raw response stays local for review.
- Candidate probabilities are `exp(logprob)` from the API. A top-k list may sum to less than one. It is not re-scaled to 100%; the unlisted probability mass belongs to other tokens.
- CI validates schemas, duplicate output IDs, token bytes, edit rules, output hashes and prompt/settings fingerprints. Real content requires provenance. Legacy synthetic development fixtures can still use the old shape outside `content/recorded/`.

## Manual edits

Place the replacement text in a local UTF-8 file. Supply the exact recording ID and a reason:

```sh
npm run record:edit -- --id RECORDING_ID --text replacement.txt --reason "Removed an unrelated final sentence."
npm run validate
```

The edit command checks existing integrity, preserves the original output hash, updates the displayed-output hash, and adds the reason to `edits`. It removes original token probabilities because they no longer describe the edited text. The original response archive remains unchanged. A pending edit file prevents silently overwriting an interrupted edit. Read the result and include the changed public record in review before publishing.

## Offline evidence

Tests use explicitly named offline fixture responses and temporary directories. They cover probability conversion, Unicode byte integrity, rejected/partial responses, durable failures, duplicate IDs, overwrite prevention, manual edits, hash tampering, malformed JSON and default CLI dry-run behavior. Network access is stubbed or no credentials are passed; the tests do not establish live API/model compatibility.

API format verified against [Create a model response](https://developers.openai.com/api/reference/resources/responses/methods/create) on 2026-11-21: `store: false`, `message.output_text.logprobs`, `top_logprobs`, and the assistant output-text structure. Source review and actual model compatibility remain part of the first real capture.
