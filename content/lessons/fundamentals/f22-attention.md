---
# cspell:ignore Vaswani sanderson vaswani weightⱼ
id: f22-attention
section: fundamentals
order: 22
title: "How attention uses earlier tokens"
status: shipped
predict: "In \"the keys to the cabinet\", the last word looks back before the toy picks the next word. Which word will it give the most weight?"
predictChoices:
  - label: "\"cabinet\", itself"
    reply: "Select word 5, \"cabinet\", and read the weight column."
  - label: "\"keys\", the subject"
    reply: "Select \"cabinet\" and compare the scores for \"keys\" and \"cabinet\"."
  - label: "The first \"the\""
    reply: "Select word 5, \"cabinet\". Which row is highlighted?"
mechanisms: [attention]
requires: [embeddings, transformer]
level: stretch
takeaway:
  howItWorks: "Attention scores how well a query matches each available key. Softmax turns those scores into weights for adding up the values."
  so: "A query gives more weight to information from earlier tokens whose keys match it well."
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
        caption: "Subtracting the largest score first doesn't change the weights, and it keeps e^s from getting too big for the computer."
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
    misconceptions:
      "1": "Thinks softmax divides scores by their total"
    explanation: "Softmax raises e to each score, giving about 7.39, 7.39 and 1. It divides each number by the total, about 15.78. That gives the score of 0 a small positive weight."
    sources: [jurafsky-martin-slp]
  - id: f22-check-sum
    type: multiple-choice
    prompt: "A word gives weight 0.75 to \"keys\" (value +3) and 0.25 to \"cabinet\" (value −3). What does attention add to its number?"
    payload:
      options:
        - "1.5"
        - "0"
        - "3"
      answer: 0
    misconceptions:
      "1": "Thinks opposite values cancel to zero"
      "2": "Thinks attention picks the top-weighted value"
    explanation: "Multiply each value by its weight, then add the results. Here 0.75 × 3 + 0.25 × (−3) = 1.5."
    sources: [vaswani-2017, jurafsky-martin-slp]
sources: [vaswani-2017, jurafsky-martin-slp, sanderson-2024-attention]
terms: [Attention]
---

<!-- step: Ask a question with a vector -->

### The problem attention solves

What a word means depends on the words around it. In "the keys to the cabinet are," the word *are* has to agree with *keys*, not with the nearer *cabinet*. [Attention](/cheat-sheet/#term-attention) is how a Transformer lets each word pull in information from the other words it can see. [@jurafsky-martin-slp] [@sanderson-2024-attention]

### Query, key, value

Each word's vector is multiplied by three learned tables to make three new vectors: [@jurafsky-martin-slp] [@sanderson-2024-attention]

- a **query** $$q$$: what this word is looking for,
- a **key** $$k$$: what this word offers to be matched against,
- a **value** $$v$$: what this word passes on if it gets picked.

Think of a library search. You type a query, it is matched against every book's label (the keys), and you walk away with the contents of the best matches (the values).

### Three steps

**1. Score.** Compare word $$i$$'s query with each key $$k_j$$ using a **dot product**: multiply matching numbers and add. Divide by $$\sqrt{d}$$, where $$d$$ is how many numbers each vector has, to keep scores from getting huge: [@vaswani-2017]

$$
s_{ij} = \frac{q_i \cdot k_j}{\sqrt{d}}
$$

**2. Turn scores into weights** with softmax, so they are positive and add up to 1:

$$
a_{ij} = \frac{e^{s_{ij}}}{\sum_{j'} e^{s_{ij'}}}
$$

**3. Mix** the values, each scaled by its weight:

$$
\text{output}_i = \sum_j a_{ij}\, v_j
$$

All three steps together are written in one line in the Transformer paper, with every word at once: [@vaswani-2017]

$$
\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d}}\right) V
$$

> **Example.** Vectors have $$d = 2$$ numbers. The query is $$q = (1, 1)$$. Two earlier words have keys $$k_1 = (2, 0)$$ and $$k_2 = (0, 0)$$ and single-number values $$v_1 = 4$$ and $$v_2 = -2$$.
>
> **Score:** $$q \cdot k_1 = 1 \cdot 2 + 1 \cdot 0 = 2$$, so $$s_1 = 2/\sqrt{2} \approx 1.41$$. And $$q \cdot k_2 = 0$$, so $$s_2 = 0$$.
>
> **Weights:** $$e^{1.41} \approx 4.11$$ and $$e^{0} = 1$$, so $$a_1 \approx \tfrac{4.11}{5.11} \approx 0.80$$ and $$a_2 \approx 0.20$$.
>
> **Mix:** $$0.80 \times 4 + 0.20 \times (-2) = 2.8$$.
>
> The key that matched better got most of the weight, so the output is close to its value.

### One rule about direction

In a model that writes text, a word can only look at **itself and earlier words**, never later ones. The weights for future positions are forced to 0, because when the model is writing, those words don't exist yet. [@vaswani-2017]

<!-- step: Share weight, then mix -->

Suppose two scores tie. The softmax weights are 0.5 each. With values +4 and −2, they contribute +2 and −1, giving a total of +1. The score decides how much weight a word gets. The value decides what gets mixed in. [@vaswani-2017]

<!-- step: Change the attention weights -->

The toy's query favors early nouns. The key carries noun and position information, and the value carries whether the word is plural.

Select "cabinet," then set **query length** to 0 and to 2. A zero query ties the scores and shares the weight evenly. A longer query favors the best match.

Change "keys" to "key" and watch the sum flip sign.

<!-- figure -->

Transformers can run several attention heads side by side. Each head has its own queries, keys and values, so each can look for a different kind of match. [@vaswani-2017]
