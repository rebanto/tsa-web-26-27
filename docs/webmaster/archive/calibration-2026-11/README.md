# Calibration captures (archived 2026-11-25)

Calibration was retired by the team lead on 2026-11-25, following the 2026-11-24 rework that removed the confidence prompts and the Progress calibration chart ([decisions.md](../../decisions.md)). These two files were moved here unchanged from `content/recorded/model-answers/` and `content/recorded/dry-runs/`. The site doesn't load them, `npm run validate` doesn't check them, and no current feature depends on them. They are kept so the record of what we captured stays honest.

| File | What it is |
| --- | --- |
| [`model-answers/qwen25-7b-instruct.json`](model-answers/qwen25-7b-instruct.json) | The neutral-wording run of 2026-11-24 that Progress showed until the rework. 14 items, 6 parsed (all right), 8 unparsed. |
| [`dry-runs/qwen25-7b-instruct-2026-11-24-dry-run.json`](dry-runs/qwen25-7b-instruct-2026-11-24-dry-run.json) | The earlier dry run with the older wording, never shown on the chart. 14 parsed, every reply "about 33%", 11 right. |

Both used Qwen2.5-7B-Instruct at commit `a09a35458c702b33eeacc393d103063234e8bc28`, bfloat16 on the CPU, greedy decoding. How they were made, and why the dry run was kept off the chart, is in [recording-pipeline.md](../../recording-pipeline.md#calibration-checks-retired-2026-11-25). The removed contract that described their fields (`src/core/contracts/model-answers.ts`) is in Git history at commit `59ba308`.
