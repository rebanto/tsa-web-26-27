# Webmaster: research list (WP1.5)

What each P0 lesson still needs before it can be built. Sources go into `content/sources/*.yaml` the day they're chosen (the ids below are already there, all `verified: false` until a teammate checks them). Recording requests go to the recording pipeline (WP2.2).

| Lesson | Primary sources (registry ids) | Still to choose | Permissions | Recording requests |
| --- | --- | --- | --- | --- |
| F1 Rules, learned & 3 eras | `weizenbaum-1976` | a small public-domain corpus for the Markov generator; everyday-tech items for the sort | — | Transformer probability fan for 2–3 short prompts (needs `logprobs`) |
| F2 Train & break a classifier | — | a cited set of real clickbait vs. normal headlines | dataset license | — |
| F3 Tokens, next word & hallucinations | `openai-key-concepts`, `openai-tiktoken`, `gpt-tokenizer`, `petrov-2023`, `jurafsky-martin-slp`, `gneiting-raftery-2007` | one cited, reviewed parallel passage in English, Spanish, Hindi and Korean; cl100k_base port is pinned and implemented | passage license | next-word probabilities for the fan (needs `logprobs`) |
| T1 Tool Guide & Matchmaker | — | the named tools per school task, each with cost, privacy and `checkedOn` | — | — |
| T2 Prompts & studying | — | AP Bio / Algebra topics for Coach vs. Shortcut | — | weak/strong prompt pairs; 3-turn Coach and Shortcut chats |
| T3 Hallucination Autopsy | — | the answer topic; the 3 evidence cards' sources | — | one answer with checkable claims and a 4-source bibliography |
| T4 Model Detective | `sharma-2023` | the 4 flaws' prompts and the 10 probes | — | all 10 probes × the mystery model |
| E1 False accusations & Human or AI? | `liang-2023` | 6 excerpts, including a non-native English student essay | **written permission** for any student writing | any model-written excerpts |
| E2 Fakes & consent | — | static voice/image specimens; reporting on the 2024 New Hampshire robocall | **permission or license** for every specimen | — |
| E3 Air Canada | `moffatt-v-air-canada-2024` | reporting to pair with the tribunal decision | — | — |
| E4 Class AI Policy | — | the 5 stress tests' scenarios | — | — |
| Progress (calibration overlay) | `gneiting-raftery-2007` | which named model answers our checks | — | the model's answer + confidence for every eligible marked confidence check; list inaccessible figure-state omissions (dry run WP4.4, final WP8.1) |
