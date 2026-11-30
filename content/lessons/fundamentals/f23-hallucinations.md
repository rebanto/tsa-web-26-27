---
# cspell:ignore ville
id: f23-hallucinations
section: fundamentals
order: 23
title: "Why models give false answers"
status: shipped
predict: "The same model answered both prompts. Under its own prompt, which reply has the higher product of token chances?"
predictChoices:
  - label: "The reply about France"
    reply: "Multiply both replies' tokens and compare the totals."
  - label: "The reply about Mars"
    reply: "Multiply both replies' tokens. Is the gap big or small?"
  - label: "About the same"
    reply: "Multiply both replies' tokens and compare the two bars."
mechanisms: [reply-probability]
requires: [next-token-probability]
because: [next-token-probability]
takeaway:
  howItWorks: "Multiply the recorded token probabilities to find the probability the model gave the whole sequence for that prompt."
  so: "Check important claims against a source, even when the model gives a high probability to the answer."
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
      - text: "Lesson 3's Qwen2.5-1.5B-Instruct captures used greedy decoding, which takes the highest-scoring token each time. The Paris reply has 2 displayed tokens and the Mars reply has 5. The product includes those tokens. It leaves out the separate chance of stopping afterward."
      - text: "The check against a source is a separate step. Here the sources are the City of Paris and NASA."
  config: {}
checks:
  - id: f23-check-score
    type: multiple-choice
    prompt: "Suppose the token chances in a reply multiply to 90%. What does that tell you?"
    payload:
      options:
        - "The model found this text likely. It doesn't show the reply is true."
        - "The reply has a 90% chance of being true."
        - "The model checked a source before it answered."
      answer: 0
    misconceptions:
      "1": "Thinks token chance means the reply is true"
      "2": "Thinks the model checked a source"
    explanation: "The probabilities tell you which text the model expects. The false Mars reply got about 79%. The true Paris reply got 65%."
    sources: [jurafsky-martin-slp, qwen25-1-5b-instruct]
  - id: f23-check-catch
    type: multiple-choice
    prompt: "What is the most reliable way to catch a made-up fact in a chatbot's reply?"
    payload:
      options:
        - "Check the claim against a reliable source"
        - "Ask again at a lower temperature"
        - "Trust it if the reply sounds confident"
      answer: 0
    misconceptions:
      "1": "Thinks lower temperature fixes made-up facts"
      "2": "Thinks confident replies are reliable"
    explanation: "Lowering the temperature changes which tokens the model tends to pick. To verify a claim, check a reliable source."
    sources: [ji-2023-hallucination, jurafsky-martin-slp]
sources: [jurafsky-martin-slp, ji-2023-hallucination, qwen25-1-5b-instruct, nasa-mars-exploration, ville-de-paris-capital]
terms: [Hallucination]
---

<!-- step: Score a whole reply -->

### How likely is a whole reply?

A model writes each reply one token at a time. Each next-token chance depends on the prompt and the tokens already written. To get the chance of the whole reply, multiply the chances of every step. This is the **chain rule of probability**: [@jurafsky-martin-slp]

$$
\begin{aligned}
P(t_1, \dots, t_n) = {} & P(t_1) \cdot P(t_2 \mid t_1) \\
& \cdots P(t_n \mid t_1, \dots, t_{n-1})
\end{aligned}
$$

> **Example.** A two-token reply. The first token has chance 0.8. Given that first token, the second has chance 0.5. The reply's chance is $$0.8 \times 0.5 = 0.4$$.

Because every factor is at most 1, long replies have tiny chances. Models usually add up **log-chances** instead, which turns products into sums and avoids numbers too small to store: [@jurafsky-martin-slp]

$$
\log P(t_1, \dots, t_n) = \sum_{i=1}^{n} \log P(t_i \mid t_1, \dots, t_{i-1})
$$

A higher total means the model finds the reply more likely.

### Likely is not the same as true

Look at what goes into that number: only the chances the model assigned, which came from patterns in its training text. Nothing in the formula asks whether the reply matches the world. A **hallucination** is fluent, confident output that isn't supported by the facts or by the source it was supposed to use. [@ji-2023-hallucination]

The two prompts in this lesson make the gap easy to see. The same model finished both. [@qwen25-1-5b-instruct]

- *What is the capital of France?* Paris is a true answer, and it is very common in text. [@ville-de-paris-capital]
- *Who first walked on Mars?* No one has. NASA describes astronaut visits to Mars as a future goal. [@nasa-mars-exploration] But a name followed by a date is a very common shape for answers to "who first…" questions, so a confident made-up reply can still score well.

### What follows for you

A high chance tells you the reply sounds like the training text, not that it is right. So **the score can't check the claim. Only outside evidence can.** [@ji-2023-hallucination] In the demo, score each recorded reply, then check it against a source.

<!-- step: Multiply chances, then check facts -->

Imagine a two-token reply with a first-token chance of 0.8 and a second-token chance of 0.5 after the first. Its sequence chance is 0.8 × 0.5 = 0.4. To check a claim in the reply, look for outside evidence. [@jurafsky-martin-slp] [@ji-2023-hallucination]

<!-- step: Score and verify the recordings -->

<!-- figure -->

Multiply the chances and check both replies. The Mars tokens give 79.1%. The Paris tokens give 64.9%.

The city name alone had a 99.6% chance. The period had a 65.1% chance, and the model could also have stopped after the name.

Each score describes its reply under its own prompt. A [hallucination](/cheat-sheet/#term-hallucination) is generated text that makes no sense or departs from the source. It can sound natural. [@ji-2023-hallucination]

The City of Paris confirms the capital. [@ville-de-paris-capital]
