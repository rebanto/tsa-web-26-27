---
# cspell:ignore Linzen unembedding sanderson vaswani
id: f21-transformers
section: fundamentals
order: 21
title: "Transformers: follow a sentence through"
status: shipped
predict: "Turn attention off. Every other stage still runs. After “the keys to the cabinet”, which word will the toy pick next?"
predictChoices:
  - label: "are"
    reply: "Switch Attention off and read stage 5."
  - label: "is"
    reply: "Switch Attention off, then read stages 3 and 5."
  - label: "Both about equally"
    reply: "Switch Attention off and compare the two top bars in stage 5."
mechanisms: [transformer]
takeaway:
  howItWorks: "In a Transformer that predicts the next token, attention lets each position use earlier positions. A small network works on each position separately."
  so: "The last word can use a subject from earlier in the sentence when predicting a verb."
  sources: [jurafsky-martin-slp, vaswani-2017]
figure:
  number: "4.44"
  title: "A toy Transformer, stage by stage"
  interaction: experiment
  composition: custom
  component: F21Pipeline
  demo: true
  howItWorks:
    summary: "A made-up toy Transformer layer runs in your browser (src/figures/toy-transformer.ts). We picked every number by hand. Nothing is trained, recorded or called."
    blocks:
      - code: "x = embedding(token) + position signal\nq = 4 × [noun, noun]      k = [noun, position]\nscore = q · k ÷ √2       (this word and earlier ones only)\nweights = softmax(scores)\nattention = Σ weight × value,   value = 3 × number\nx ← x + attention"
        lang: text
        caption: "Attention for every position. The number is +1 for a plural noun and −1 for a singular one. Adding attention’s output to x is the residual connection."
      - code: "plural = ReLU(number),  singular = ReLU(−number)\nsays are += 2 × plural,  says is += 2 × singular\nscore(are) = 2 × says are + noun\nscore(is) = 2 × says is + noun\nscore(the) = 2 × function word,  score(and) = 0.5 × noun\nchances = softmax(scores)"
        lang: text
        caption: "The MLP runs on each position. The unembedding and the softmax read only the last position."
      - text: "In this toy, words with the same role share an embedding. The position signal is 1 − 0.2 × index, with the first word at index 0. We use one layer and one attention head, with no layer normalization. Real models learn their weights in training."
      - text: "With attention off, the last position keeps its own embedding and skips straight to the MLP. The tests check all four sentences with attention on and off."
  config: {}
checks:
  - id: f21-check-mix
    type: multiple-choice
    prompt: "Which stage lets the last position use the words before it?"
    payload:
      options:
        - "The embedding"
        - "Attention"
        - "The MLP"
      answer: 1
    explanation: "Attention mixes in information from earlier positions. The embedding and the MLP each work on one position at a time."
    sources: [jurafsky-martin-slp, vaswani-2017]
  - id: f21-check-off
    type: multiple-choice
    prompt: "With attention off, the toy went on from “the keys to the cabinet” with “is”. Why?"
    payload:
      options:
        - "The last position only had its own word, the singular “cabinet”"
        - "“is” is always the toy’s most likely next word"
        - "Turning attention off also turned off the MLP"
      answer: 0
    explanation: "Without attention, nothing from “keys” reaches the last position. It sees a singular noun, so the MLP votes for “is”. With attention on, “keys” makes it vote for “are”."
    sources: [jurafsky-martin-slp]
sources: [vaswani-2017, jurafsky-martin-slp, sanderson-2024-transformers, linzen-2016]
terms: [Transformer]
---

<!-- step: Trace the next-token stages -->

Many chatbots use a [Transformer](/cheat-sheet/#term-transformer). A Transformer that writes text works out the chances of the next token in stages. [@jurafsky-martin-slp] [@sanderson-2024-transformers]

1. Split text into tokens, or small pieces.
2. Give each token an embedding, a list of numbers, and add a signal for its position.
3. Use attention to take in information from earlier positions.
4. Run a small network, called an MLP, on each position by itself.
5. Use the final position to score possible tokens. Softmax turns scores into chances.

<!-- step: Follow information between positions -->

In the made-up phrase “the lights by the desk,” the final position has *desk*. The verb agrees with *lights*. Attention gives the final position a way to use that earlier word before scoring the next token. [@linzen-2016] [@jurafsky-martin-slp]

<!-- step: Switch attention on and off -->

We picked weights by hand for 6 input words and 4 possible next tokens. In “the keys to the cabinet,” the verb should match *keys*. The matching word is *are*. [@linzen-2016]

Change the subject and last noun. Then turn attention off and compare the scores.

<!-- figure -->

Attention is the only stage that lets positions share information. The MLP works on each position separately. [@jurafsky-martin-slp] [@vaswani-2017] With attention off, the last position only uses *cabinet*, so the toy picks *is*.
