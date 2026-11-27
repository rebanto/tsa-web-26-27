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
  howItWorks: "A Transformer turns tokens into embeddings, lets each position take in earlier positions with attention, runs a small network on each position, and scores every possible next token."
  so: "Attention is the only step where words use each other, so what a model predicts depends on which earlier words it weighs, not just the last one."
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
      - text: "Words with the same role share an embedding, and the position signal is 1 − 0.2 × position. The original Transformer used 512 numbers per token, normalized between steps (layer norm), stacked 6 layers and ran 8 attention heads in each. Real models learn their numbers in training. The toy skips all of that so every number fits on the screen."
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

<!-- step: Five stages -->

Chatbots run on a design called the [Transformer](/cheat-sheet/#term-transformer). [@vaswani-2017] It turns text into next-token chances in stages: [@jurafsky-martin-slp] [@sanderson-2024-transformers]

1. Split the text into tokens ([Lesson 3](/fundamentals/f3-tokens-next-word/)).
2. Give each token a list of numbers, its embedding ([Lesson 8](/fundamentals/f8-embeddings/)), plus a signal for its position.
3. **Attention** lets each position take in information from the positions before it.
4. An MLP, a small network like the one in [Layers & activations](/fundamentals/f17-layers-activations/), runs on each position by itself.
5. The last position’s numbers become a score for each possible next token. A softmax turns the scores into chances ([Lesson 5](/fundamentals/f5-temperature/)).

Ours is a made-up toy that knows six words. After “the keys to the cabinet”, the verb should agree with *keys*, not the nearer *cabinet*. [@linzen-2016]

<!-- figure -->

<!-- step: Try it -->

1. Change the subject and the last noun. Read each stage.
2. Turn **Attention** off, then on again.

<!-- step: Where words meet -->

Attention is the only stage where one position takes in information from other positions. The MLP works on each position separately. [@jurafsky-martin-slp] [@vaswani-2017] With attention off, the last position only knows *cabinet*, so the toy picks “is”. It agrees with the nearest noun, the mistake the sentence is built to catch. [Attention](/fundamentals/f22-attention/) works out stage 3 number by number.
