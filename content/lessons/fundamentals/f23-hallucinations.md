---
# cspell:ignore ville
id: f23-hallucinations
section: fundamentals
order: 23
title: "Hallucinations: likely isn’t true"
status: shipped
predict: "The same model gave two replies: “Paris.” (true) and “Yuri Gagarin” as the first person to walk on Mars (false). Which whole reply did the model give a higher chance?"
predictChoices:
  - label: "“Paris.”"
    reply: "Multiply both replies’ tokens and compare the totals."
  - label: "“Yuri Gagarin”"
    reply: "Multiply both replies’ tokens. Is the gap big or small?"
  - label: "About the same"
    reply: "Multiply both replies’ tokens and compare the two bars."
mechanisms: [reply-probability]
because: [next-token-probability]
takeaway:
  howItWorks: "A reply’s chance is the product of its tokens’ chances, and it measures how likely the model finds the text, not whether the text is true."
  so: "A smooth, confident answer can still be made up, so check the facts that matter against a source."
  sources: [jurafsky-martin-slp, ji-2023-hallucination]
figure:
  number: "4.46"
  title: "The chance of a whole reply"
  interaction: experiment
  composition: custom
  component: F23ReplyScore
  demo: true
  howItWorks:
    summary: "No model runs in your browser. It multiplies the token probabilities recorded in Lesson 3, as they were recorded (src/figures/f23-reply-score.ts)."
    blocks:
      - code: "P(reply) = P(token₁) × P(token₂ | token₁) × P(token₃ | token₁, token₂) × …"
        lang: text
        caption: "The chain rule of probability (Jurafsky & Martin, chapter 3, equation 3.4)."
      - code: "let total = 1;\nfor (const { p } of tokens) total *= p;"
        lang: ts
        caption: "runningProduct in src/figures/f23-reply-score.ts. Each p is e^logprob from the recording, at full precision."
      - text: "The two recordings are Lesson 3’s. We ran Qwen2.5-1.5B-Instruct offline once per prompt with greedy decoding, which takes the most likely token each time. The Paris reply has 2 tokens and the Mars reply has 5, in Qwen’s own pieces. The tests recompute both totals from the recording files."
      - text: "The check against a source is a separate step. Here the sources are the City of Paris and NASA."
  config: {}
checks:
  - id: f23-check-score
    type: multiple-choice
    prompt: "Every token in a reply got a high chance, so the whole reply scored 90%. What does that tell you?"
    payload:
      options:
        - "The model found this text likely. It doesn’t show the reply is true."
        - "The reply has a 90% chance of being true."
        - "The model checked a source before it answered."
      answer: 0
    explanation: "The chances describe which text the model expects next. In the figure, the false Mars reply scored about 79%, higher than the true Paris reply’s 65%."
    sources: [jurafsky-martin-slp, qwen25-1-5b-instruct]
  - id: f23-check-catch
    type: multiple-choice
    prompt: "What is the most reliable way to catch a made-up fact in a chatbot’s reply?"
    payload:
      options:
        - "Check the claim against a reliable source"
        - "Ask again at a lower temperature"
        - "Trust it if the reply sounds confident"
      answer: 0
    explanation: "Temperature changes how varied a reply is, not whether it is true (Lesson 5). Hallucinated text can sound fluent and sure. Only a source settles a fact."
    sources: [ji-2023-hallucination, jurafsky-martin-slp]
sources: [jurafsky-martin-slp, ji-2023-hallucination, qwen25-1-5b-instruct, nasa-mars-exploration, ville-de-paris-capital]
terms: [Hallucination]
---

<!-- step: One token at a time -->

In [Lesson 3](/fundamentals/f3-tokens-next-word/), a model wrote each reply one token at a time and gave every token a chance. The chance of the whole reply is those chances multiplied together. This is the chain rule of probability. [@jurafsky-martin-slp]

Both replies below came from the same recorded model. [@qwen25-1-5b-instruct] One finishes “The capital of France is”. The other finishes “The first person to walk on Mars was”, a question with no true answer, because no one has walked on Mars. [@nasa-mars-exploration]

<!-- figure -->

<!-- step: Try it -->

1. Multiply each reply’s tokens and compare the two totals.
2. Then check each reply against its source.

<!-- step: What the score measures -->

The false reply scored higher. Most of the chance Paris lost went on one choice of format: end with a period or just stop. The score measures how likely the model finds the text, not whether it’s true.

Researchers call generated text that is nonsense or unfaithful to its source a [hallucination](/cheat-sheet/#term-hallucination). It can sound fluent and natural, which makes it hard to catch at first glance. [@ji-2023-hallucination] Nothing in the steps above checks a fact. A source does. [Hallucination Autopsy](/tools/t3-hallucination-autopsy/) shows how to check a reply claim by claim.
