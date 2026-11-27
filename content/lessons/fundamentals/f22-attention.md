---
# cspell:ignore Vaswani sanderson vaswani weightⱼ
id: f22-attention
section: fundamentals
order: 22
title: "Attention: which words a word looks at"
status: shipped
predict: "In “the keys to the cabinet”, the last word looks back before the toy picks the next word. Which word will it give the most weight?"
predictChoices:
  - label: "“cabinet”, itself"
    reply: "Read the weight column for word 5, “cabinet”."
  - label: "“keys”, the subject"
    reply: "Read the weight column, then compare the scores for “keys” and “cabinet”."
  - label: "The first “the”"
    reply: "Read the weight column for word 5. Which row is highlighted?"
mechanisms: [attention]
takeaway:
  howItWorks: "Each word’s query is multiplied with every earlier word’s key, a softmax turns those scores into weights that add up to 1, and the output is the weighted sum of their values."
  so: "Attention gives some weight to every earlier word, and how much depends on learned numbers, so a model can still lean on the wrong word."
  sources: [vaswani-2017, jurafsky-martin-slp]
figure:
  number: "4.45"
  title: "One attention head, worked out"
  interaction: experiment
  composition: custom
  component: F22Attention
  demo: true
  howItWorks:
    summary: "The same toy as Transformers, run live in your browser (src/figures/toy-transformer.ts). We picked every number by hand. Nothing is trained, recorded or called."
    blocks:
      - code: "score(i, j) = (qᵢ · kⱼ) ÷ √d_k     for every j ≤ i\nweights = softmax(scores)\noutput = Σ weightⱼ × vⱼ"
        lang: text
        caption: "One causal attention head, as in Vaswani et al. (2017), equation 1, with d_k = 2."
      - code: "softmax(s)ⱼ = e^(sⱼ − max s) ÷ Σ e^(s − max s)"
        lang: text
        caption: "Subtracting the largest score first doesn’t change the weights, and it keeps e^s from getting too big for the computer."
      - text: "Query = 4 × [noun, noun] × query length. Key = [noun, position], with positions 1, 0.8, 0.6, 0.4 and 0.2. Value = 3 × number (+1 plural noun, −1 singular noun, 0 otherwise). The grid recomputes every row. A dot marks a pair the mask blocks."
      - text: "The tests check the scores, that each row of weights adds up to 1, the even split when the query is 0, and the softmax of 2, 2 and 0."
  config: {}
checks:
  - id: f22-check-softmax
    type: multiple-choice
    prompt: "Three words get attention scores of 2, 2 and 0. Roughly what weights does the softmax give them?"
    payload:
      options:
        - "0.47, 0.47 and 0.06"
        - "0.5, 0.5 and 0"
        - "0.4, 0.4 and 0.2"
      answer: 0
    explanation: "Softmax raises e to each score and divides by the total: about 7.39, 7.39 and 1, out of 15.78. A score of 0 still gets a small weight, never exactly 0."
    sources: [jurafsky-martin-slp]
  - id: f22-check-sum
    type: multiple-choice
    prompt: "A word gives weight 0.75 to “keys” (value +3) and 0.25 to “cabinet” (value −3). What does attention add to its number?"
    payload:
      options:
        - "1.5"
        - "0"
        - "3"
      answer: 0
    explanation: "The output is the weighted sum of the values: 0.75 × 3 + 0.25 × (−3) = 2.25 − 0.75 = 1.5."
    sources: [vaswani-2017, jurafsky-martin-slp]
sources: [vaswani-2017, jurafsky-martin-slp, sanderson-2024-attention]
terms: [Attention]
---

<!-- step: Asking and answering -->

In [attention](/cheat-sheet/#term-attention), each word plays three roles. As a **query**, it asks a question. As a **key**, it answers other words’ questions. As a **value**, it holds what it passes on. [@jurafsky-martin-slp] [@sanderson-2024-attention]

A pair’s score is the query times the key (a dot product), divided by √2 here. A bigger score means a better match. A softmax turns the scores into weights that add up to 1, the same softmax as [Lesson 5](/fundamentals/f5-temperature/). The output is the weighted sum of the values. Each word may only look at itself and the words before it. [@vaswani-2017]

In this toy from [Transformers](/fundamentals/f21-transformers/), a noun’s query asks for nouns near the start. Each key says whether the word is a noun and how early it came. Each value says whether it is plural.

<!-- figure -->

<!-- step: Try it -->

1. Read the row for “keys”. Then tap “to” as the word that asks.
2. Slide **query length** to 0, then to 2.
3. Change the subject to “key” and watch the sum flip sign.

<!-- step: What the numbers show -->

Attention doesn’t look a word up. It scores every earlier word, and every one gets some weight. A word with a zero query, like “to” here, ties every score and spreads its weight evenly. A longer query makes the softmax favor the best match more. Real Transformers run several attention heads side by side, each with its own queries, keys and values. [@vaswani-2017]
