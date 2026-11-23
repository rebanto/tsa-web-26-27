---
# agent draft: human rewrite required. Every learner-facing string in this frontmatter
# (predict, takeaway, check prompts, options, explanations) is a placeholder written by
# an agent. A teammate rewrites and a second teammate reviews before `status: shipped`.
# cspell:ignore softmax logits argmax petrov Petrov
id: f3-tokens-next-word
section: fundamentals
order: 3
title: "Tokens, next word & hallucinations"
status: draft
predict: "When a language model gives an answer a very high probability, has it checked that the answer is true?"
mechanisms: [tokens, next-token-probability]
takeaway:
  howItWorks: "Draft for human review: a model reads text as numbered tokens and writes a likely next token, one at a time."
  so: "Draft for human review: likely isn't the same as true, and the same meaning can cost more tokens in some languages."
  sources: [openai-key-concepts, petrov-2023, jurafsky-martin-slp]
figure:
  number: "4.3"
  title: "Tokens, Token Tax and the next word"
  interaction: experiment
  composition: custom
  component: F3TokensDemo
  demo: true
  howItWorks:
    summary: "The real cl100k_base encoder makes the tiles and the Token Tax counts in your browser. The next-word fan is a recording of a real model, shown exactly as recorded."
    blocks:
      - code: |-
          const plainTextOptions = { disallowedSpecial: new Set<string>() };
          const ids = encode(text, plainTextOptions);
        lang: ts
        caption: "src/figures/tokenizer-engine.ts. Token-like control strings in the input are treated as ordinary text."
      - text: "A token may contain only part of a UTF-8 character. Such tiles show bytes instead of inventing a replacement character; decoding all IDs together reconstructs the text."
      - text: "The word trace starts with single ASCII bytes, repeatedly merges the adjacent pair with the lowest available vocabulary rank, and checks the final IDs against the production encoder. It is limited to one word of English letters."
      - code: |-
          tokens: ids.length,
          characters: Array.from(version.text).length,
          bytes: utf8.encode(version.text).length,
        lang: ts
        caption: "src/figures/tokenizer-passage.ts. Token Tax runs the same encode call on each language's version of FLORES-200 dev sentence 352; a count is the number of IDs. Bars are drawn to scale from zero."
      - text: "The vocabulary loads as a separate chunk. Until it does, the worked example and the Token Tax counts come from fixtures that scripts/tokenizer-example.ts computed with the same encoder; the tests compare them with the encoder on every run. None of these numbers were typed in by hand."
      - text: "The fan does not run a model in your browser. Qwen2.5-1.5B-Instruct (pinned weights) ran once, offline, on our computer. At each step our recording script took the softmax over the model's whole vocabulary, kept the top 5 candidates, and wrote the single most likely token."
      - code: |-
          logprobs = torch.log_softmax(result.logits[0, -1].to(torch.float64), dim=-1)
          chosen = int(torch.argmax(logprobs))
          if chosen in stop_ids:
              finish = "stop"
              break
        lang: python
        caption: "scripts/recordings/local_model.py. This is the whole choice at each step: score every token, write the top one. No line looks anything up."
      - code: "const remainder = Math.max(0, 1 - listed);"
        lang: ts
        caption: "src/figures/NextTokenFan.tsx. Probabilities are shown as recorded, never re-scaled; the bar for all other tokens is whatever the top 5 leave."
  config:
    recording: f3-next-token-paris
checks:
  - id: f3-check-token-word
    type: multiple-choice
    prompt: "Must one token correspond to one whole word?"
    payload:
      options: ["Yes, every word gets one token", "No, a word or character can span several tokens"]
      answer: 1
    explanation: "Tokens can represent words, parts of words, punctuation or parts of a character's bytes."
    sources: [openai-key-concepts, openai-tiktoken]
  - id: f3-check-token-id
    type: multiple-choice
    prompt: "What does a token ID tell you?"
    payload:
      options: ["Its position in a particular tokenizer's vocabulary", "How likely the model thinks that token is next", "Whether the token's claim is true"]
      answer: 0
    explanation: "An ID identifies a vocabulary entry. It is not a prediction probability or a truth score."
    sources: [openai-tiktoken]
  - id: f3-check-token-tax
    type: multiple-choice
    prompt: "In Token Tax, the Hindi version of the sentence needed the most tokens. What does that tell you?"
    payload:
      options:
        - "Hindi is harder for every AI model to understand"
        - "This tokenizer split this Hindi text into more, smaller pieces than the other versions"
        - "The Hindi version is the longest in characters"
      answer: 1
    explanation: "The count depends on the tokenizer and the exact text. With cl100k_base, many Hindi tokens held only part of a character, so the same meaning took more pieces. A different tokenizer could split it differently."
    sources: [flores-200-dev-352, petrov-2023, gpt-tokenizer]
    confidence: true
  - id: f3-check-likely-true
    type: multiple-choice
    prompt: "The recorded model gave “Paris” its highest probability. What did that probability measure?"
    payload:
      options:
        - "How likely “Paris” was to come next, given the text so far"
        - "How sure the model was after checking a source"
        - "The share of websites that say Paris is the capital of France"
      answer: 0
    explanation: "Each probability scores a possible next token. Nothing in the loop looks anything up, so a confident score can sit on a false claim just as easily as a true one."
    sources: [qwen25-1-5b-instruct, jurafsky-martin-slp]
    model: Qwen/Qwen2.5-1.5B-Instruct
    date: "2026-11-22"
    confidence: true
sources: [openai-key-concepts, openai-tiktoken, gpt-tokenizer, flores-200, flores-200-dev-352, petrov-2023, qwen25-1-5b-instruct, jurafsky-martin-slp]
terms: []
---

<!-- agent draft: human rewrite required -->

*Placeholder prose written by an agent. A teammate replaces all of it, and a second teammate reviews it, before this lesson ships.*

A language model never reads letters or words directly. A tokenizer first cuts the text into numbered pieces called tokens, using a fixed vocabulary. Change the sentence in the figure and watch the pieces change, then follow one word's merges.

The same vocabulary doesn't fit every language equally well. Token Tax counts one sentence, translated into four languages, with the same tokenizer. Guess which version needs the most tokens before you reveal the bars. When the same meaning takes more tokens, it uses more of a model's limited context and costs more on services that charge per token (Petrov et al., 2023).

A model does one thing with those tokens: it gives every possible next token a probability, writes one, and repeats. The fan shows a real recording of that, one token at a time. Predict the top word first. Then look for the step where the model checks whether its answer is true. A likely answer is often a true one, but likely isn't the same as true.
