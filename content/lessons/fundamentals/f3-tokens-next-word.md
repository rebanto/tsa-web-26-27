---
id: f3-tokens-next-word
section: fundamentals
order: 3
title: "Tokens, next word & hallucinations"
status: draft
mechanisms: [tokens]
takeaway:
  howItWorks: "Draft for human review: a tokenizer converts text into numbered pieces using a fixed vocabulary."
  so: "Draft for human review: tokens are not the same as words, and their IDs depend on the encoding."
  sources: [openai-key-concepts, openai-tiktoken]
figure:
  number: "4.3"
  title: "Text into tokens"
  interaction: explore
  composition: custom
  component: F3TokensDemo
  demo: true
  howItWorks:
    summary: "The real cl100k_base encoder produces the IDs; the tiles read each ID's bytes from the same vocabulary."
    blocks:
      - code: "encode(text, { disallowedSpecial: new Set() })"
        lang: ts
        caption: "Token-like control strings in the input are treated as ordinary text."
      - text: "A token may contain only part of a UTF-8 character. Such tiles show bytes instead of inventing a replacement character; decoding all IDs together reconstructs the text."
      - text: "The word trace starts with single ASCII bytes, repeatedly merges the adjacent pair with the lowest available vocabulary rank, and checks the final IDs against the production encoder. It is limited to one word of English letters."
      - text: "The vocabulary loads as a separate chunk. The worked example was computed by scripts/tokenizer-example.ts, not typed in by hand. This tokenizer does not generate an answer."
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
sources: [openai-key-concepts, openai-tiktoken, gpt-tokenizer]
terms: []
---

*Draft outline for human authoring and review. The tokenizer activity works independently of a model API. Before this lesson ships, the team must write the lesson prose and final takeaways, review both checks, choose and verify the parallel-language passage, and finish the recorded next-token activity. Add `next-token-probability` to the taught mechanisms only when that teaching exists. E3 remains blocked until then.*
