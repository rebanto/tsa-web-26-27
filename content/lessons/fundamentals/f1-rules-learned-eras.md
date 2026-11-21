---
id: f1-rules-learned-eras
section: fundamentals
order: 1
title: "Rules, learned & 3 eras"
status: draft
predict: "Sort everyday tools into rules vs. learned behavior, then guess which era wrote a short reply before testing each one."
takeaway:
  howItWorks: "Draft takeaway (human-written before shipping): early chatbots ran hand-written pattern rules, Markov models counted word pairs, and newer models learn token probabilities from examples."
  so: "Draft takeaway (human-written before shipping): sounding fluent is not the same as understanding, a trap users fell into with ELIZA in 1966."
  sources: [weizenbaum-1966, weizenbaum-1976]
mechanisms: [rules-vs-learned]
figure:
  number: "4.1"
  title: "Sort it + 3 eras of text generation"
  composition: custom
  component: F1ErasDemo
  demo: true
  howItWorks:
    summary: "ELIZA applies seven regex rules in order; the Markov era counts every adjacent word pair in the excerpt."
    blocks:
      - text: "Every ELIZA turn checks patterns top to bottom and swaps I/my for you/your."
      - code: "if (/\\bi feel (.+)/i.test(input)) reply = `Why do you feel ${reflected}?`;"
        lang: ts
        caption: "Real rule inside src/figures/f1-demos.ts"
      - text: "The Markov generator builds a count table for every adjacent pair (word_i -> word_{i+1}) in the Alice excerpt."
  config:
    corpusLabel: "Alice's Adventures in Wonderland (Lewis Carroll, 1865, Public Domain)"
checks:
  - id: f1-check-era
    type: multiple-choice
    theme: rules-vs-learned
    prompt: "Which system wrote 'How long have you been tired?' by matching a regex rule without training data?"
    payload:
      options:
        - "1966 ELIZA pattern script"
        - "A bigram Markov chain"
        - "A trained neural language model"
      answer: 0
    explanation: "ELIZA transforms statements like 'I am tired' using fixed template rules and pronoun swaps."
    sources: [weizenbaum-1966]
    confidence: true
  - id: f1-check-sort
    type: sort
    theme: rules-vs-learned
    prompt: "Sort each tool into hand-written rules or learned from examples."
    payload:
      bins:
        - "Hand-written rules"
        - "Learned from examples"
      items:
        - label: "Scientific calculator multiplying 24 x 17"
          bin: 0
        - label: "Email spam filter catching new scam phrases"
          bin: 1
        - label: "1966 ELIZA therapist script"
          bin: 0
        - label: "Phone keyboard predicting your next word"
          bin: 1
    explanation: "Fixed scripts and calculators execute rules programmers wrote; spam filters and keyboards adjust weights from examples."
    sources: [weizenbaum-1976, jurafsky-martin-slp]
    confidence: true
sources: [weizenbaum-1966, weizenbaum-1976, carroll-1865, jurafsky-martin-slp]
terms: ["Rule-based system", "Machine learning", "ELIZA effect", "Markov chain"]
---

*Draft outline — teammate-written ~250-word lesson prose and second-reader check required before flipping `status` to `shipped`.*

Everyday software falls into two broad camps: programs that follow fixed rules written line by line by people, and models that learn statistical patterns from examples.

In 1966, Joseph Weizenbaum built ELIZA using short substitution rules—yet users immediately treated the bot as if it understood their feelings (the ELIZA effect). Later systems counted word sequences directly from text (Markov chains), and modern language models learn probability distributions across larger windows of text.
