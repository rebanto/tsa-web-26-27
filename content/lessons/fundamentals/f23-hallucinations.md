---
# cspell:ignore ville
id: f23-hallucinations
section: fundamentals
order: 23
title: "Hallucinations: likely isn’t true"
status: shipped
predict: "The same model gave two replies: “Paris.” (true) and “Yuri Gagarin” as the first person to walk on Mars (false). Which reply’s tokens have a higher product under its own prompt?"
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
  howItWorks: "Multiplying the recorded token chances measures how likely the model found that sequence under its prompt."
  so: "A smooth, confident answer can still be made up, so check the facts that matter against a source."
  sources: [jurafsky-martin-slp, ji-2023-hallucination]
figure:
  number: "4.46"
  title: "The chances of two recorded token sequences"
  interaction: experiment
  composition: custom
  component: F23ReplyScore
  demo: true
  howItWorks:
    summary: "No model runs in your browser. It multiplies the token probabilities recorded in Lesson 3, as they were recorded (src/figures/f23-reply-score.ts)."
    blocks:
      - code: "P(tokens | prompt) = P(token₁ | prompt) × P(token₂ | prompt, token₁) × …"
        lang: text
        caption: "The chain rule of probability (Jurafsky & Martin, chapter 3, equation 3.4)."
      - code: "let total = 1;\nfor (const { p } of tokens) total *= p;"
        lang: ts
        caption: "runningProduct in src/figures/f23-reply-score.ts. Each p is e^logprob from the recording, at full precision."
      - text: "Lesson 3’s Qwen2.5-1.5B-Instruct captures used greedy decoding, which takes the highest-scoring token each time. The Paris reply has 2 displayed tokens and the Mars reply has 5. The product includes those tokens. It leaves out the separate chance of stopping afterward."
      - text: "The check against a source is a separate step. Here the sources are the City of Paris and NASA."
  config: {}
checks:
  - id: f23-check-score
    type: multiple-choice
    prompt: "Suppose the token chances in a reply multiply to 90%. What does that tell you?"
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
    explanation: "A lower temperature changes which tokens the model tends to pick. A reliable source gives you evidence about the claim itself."
    sources: [ji-2023-hallucination, jurafsky-martin-slp]
sources: [jurafsky-martin-slp, ji-2023-hallucination, qwen25-1-5b-instruct, nasa-mars-exploration, ville-de-paris-capital]
terms: [Hallucination]
---

<!-- step: One token at a time -->

In [Lesson 3](/fundamentals/f3-tokens-next-word/), a model wrote each reply one token at a time. Each next-token chance depends on the prompt and the tokens already written. Multiply those chances to get the chance of that sequence of tokens. This is the chain rule of probability. [@jurafsky-martin-slp]

Both replies below came from the same recorded model. [@qwen25-1-5b-instruct] One finishes “The capital of France is”. The other finishes “The first person to walk on Mars was”, a question with no true answer, because no one has walked on Mars. [@nasa-mars-exploration]

<!-- figure -->

<!-- step: Try it -->

1. Multiply each reply’s tokens and compare the two totals.
2. Then check each reply against its source.

<!-- step: What the score measures -->

The Mars tokens multiply to 79.1%. The Paris tokens multiply to 64.9%. In the Paris recording, the city name itself had a 99.6% chance. The period that followed had a 65.1% chance, and stopping just after the name was another option. Each score describes the recorded text under its own prompt.

Researchers call generated text that is nonsense or unfaithful to its source a [hallucination](/cheat-sheet/#term-hallucination). It can sound fluent and natural. [@ji-2023-hallucination] The City of Paris confirms the capital, and NASA describes astronaut visits to Mars as a future goal. [@ville-de-paris-capital] [@nasa-mars-exploration] [Hallucination Autopsy](/tools/t3-hallucination-autopsy/) shows how to check a reply claim by claim.
