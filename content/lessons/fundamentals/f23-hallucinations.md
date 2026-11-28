---
# cspell:ignore ville
id: f23-hallucinations
section: fundamentals
order: 23
title: "Hallucinations: likely isn’t true"
status: shipped
predict: "The same model answered both prompts. Under its own prompt, which reply has the higher product of token chances?"
predictChoices:
  - label: "The reply about France"
    reply: "Multiply both replies’ tokens and compare the totals."
  - label: "The reply about Mars"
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

<!-- step: Score a whole reply -->

A model writes each reply one token at a time. Each next-token chance depends on the prompt and the tokens already written.

Multiply the chances to get the chance of the sequence. This is the chain rule of probability. [@jurafsky-martin-slp]

The same model finished both prompts. [@qwen25-1-5b-instruct] One asks for the capital of France. The other asks who first walked on Mars.

No one has, so that question has no true answer. NASA describes astronaut visits as a future goal. [@nasa-mars-exploration]

<!-- step: Multiply chances, then check facts -->

Imagine a two-token reply with a first-token chance of 0.8 and a second-token chance of 0.5 after the first. Its sequence chance is 0.8 × 0.5 = 0.4. To check a claim in the reply, look for outside evidence. [@jurafsky-martin-slp] [@ji-2023-hallucination]

<!-- step: Score and verify the recordings -->

<!-- figure -->

Multiply the chances and check both replies. The Mars tokens give 79.1%. The Paris tokens give 64.9%.

The city name alone had a 99.6% chance. The period had a 65.1% chance, and the model could also have stopped after the name.

Each score describes its reply under its own prompt. A [hallucination](/cheat-sheet/#term-hallucination) is generated text that makes no sense or departs from the source. It can sound natural. [@ji-2023-hallucination]

The City of Paris confirms the capital. [@ville-de-paris-capital]
