# Model recording pipeline (WP2.2)

The pipeline is implemented and tested offline. No API call has been made for this work, and no synthetic response has been added to site content. WP2.2 remains open until real captures are reviewed and the F1 probability display uses them.

## Commands

Use the project's Node 24 runtime. The default command validates the plan and reports request counts and output-token limits without API access or writing recordings:

```sh
npm run record
npm run record -- --manifest scripts/recordings/first-batch.json --dry-run
```

The default manifest contains two proposed short completion prompts for F1/F3. Additional proposed manifests and their review requirements are listed in [recording-specifications.md](recording-specifications.md). Review prompts before spending API credit. T1's tool guide needs source verification rather than an invented model recording.

After secure key setup is complete, select a model that supports the requested Responses API parameters. No default model or fallback substitution is built in:

```sh
npm run record -- --model MODEL_ID --execute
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
- CI validates schemas, duplicate output IDs/model answers, token bytes, edit rules, output hashes and prompt/settings fingerprints. Real content requires provenance. Legacy synthetic development fixtures can still use the old shape outside `content/recorded/`.
- The pipeline currently captures text/probability specimens. Automatic model-answer grading for the calibration overlay is later WP4/WP8 work and is not claimed as implemented.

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
