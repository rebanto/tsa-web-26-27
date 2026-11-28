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
    reply: "Select word 5, “cabinet”, and read the weight column."
  - label: "“keys”, the subject"
    reply: "Select “cabinet” and compare the scores for “keys” and “cabinet”."
  - label: "The first “the”"
    reply: "Select word 5, “cabinet”. Which row is highlighted?"
mechanisms: [attention]
takeaway:
  howItWorks: "Attention scores how well a query matches each available key. Softmax turns those scores into weights for adding up the values."
  so: "A word can draw more information from a stronger match earlier in the sentence."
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

<!-- step: Ask a question with a vector -->

What a word means depends on the words around it. In “the keys to the cabinet are,” the word *are* has to agree with *keys*, not with the nearer *cabinet*. [Attention](/cheat-sheet/#term-attention) is how a Transformer lets each word pull in information from the other words it can see. [@jurafsky-martin-slp] [@sanderson-2024-attention]

Each word gets three lists of numbers, called vectors: [@jurafsky-martin-slp] [@sanderson-2024-attention]

- a **query**: what this word is looking for,
- a **key**: what this word offers to be matched against,
- a **value**: what this word passes on if it gets picked.

Then attention runs in three steps. [@vaswani-2017]

1. **Score.** Compare the word’s query with each key using a dot product: multiply the matching numbers and add the products. A bigger score means a better match. The Transformer divides each score by the square root of the vector length, so this toy, with 2 numbers per vector, divides by √2.
2. **Turn scores into weights.** Softmax raises e to each score and divides by the total. Every weight comes out positive, and they add up to 1.
3. **Mix.** Multiply each value by its weight and add them up. The sum is what the word carries forward.

In a model that writes text, a word can look only at itself and earlier words, never at words that come later. [@vaswani-2017]

<!-- step: Share weight, then mix -->

Suppose two scores tie. The softmax weights are 0.5 each. With values +4 and −2, they contribute +2 and −1, giving a total of +1. The score decides how much weight a word gets. The value decides what gets mixed in. [@vaswani-2017]

<!-- step: Change the attention weights -->

The toy’s query favors early nouns. The key carries noun and position information, and the value carries whether the word is plural.

Select “cabinet,” then set **query length** to 0 and to 2. A zero query ties the scores and shares the weight evenly. A longer query favors the best match.

Change “keys” to “key” and watch the sum flip sign.

<!-- figure -->

Transformers can run several attention heads side by side. Each head has its own queries, keys and values, so each can look for a different kind of match. [@vaswani-2017]
