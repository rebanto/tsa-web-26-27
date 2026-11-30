---
# cspell:ignore Linzen unembedding sanderson vaswani
id: f21-transformers
section: fundamentals
order: 21
title: "How a Transformer predicts the next token"
status: shipped
predict: "Turn attention off. Every other stage still runs. After \"the keys to the cabinet\", which word will the toy pick next?"
predictChoices:
  - label: "are"
    reply: "Switch Attention off and read stage 5."
  - label: "is"
    reply: "Switch Attention off, then read stages 3 and 5."
  - label: "Both about equally"
    reply: "Switch Attention off and compare the two top bars in stage 5."
mechanisms: [transformer]
requires: [embeddings, next-token-probability]
takeaway:
  howItWorks: "In a Transformer that predicts the next token, attention lets each position use earlier positions. A small network works on each position separately."
  so: "When predicting a verb, a Transformer can use a subject from earlier in the sentence."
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
        caption: "Attention for every position. The number is +1 for a plural noun and −1 for a singular one. Adding attention's output to x is the residual connection."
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
    misconceptions:
      "0": "Thinks the embedding mixes in earlier words"
      "2": "Thinks the MLP looks at earlier words"
    explanation: "Attention lets each position use information from earlier positions. The embedding and the multilayer perceptron each work on one position at a time."
    sources: [jurafsky-martin-slp, vaswani-2017]
  - id: f21-check-off
    type: multiple-choice
    prompt: "With attention off, the toy went on from \"the keys to the cabinet\" with \"is\". Why?"
    payload:
      options:
        - "The last position only had its own word, the singular \"cabinet\""
        - "\"is\" is always the toy's most likely next word"
        - "Turning attention off also turned off the MLP"
      answer: 0
    misconceptions:
      "1": "Thinks the word is always the likeliest one"
      "2": "Thinks turning off attention disables everything"
    explanation: "With attention off, the last position has no information about \"keys\". The model favors \"is\" after the singular noun. With attention on, information about \"keys\" makes the model favor \"are\"."
    sources: [jurafsky-martin-slp]
sources: [vaswani-2017, jurafsky-martin-slp, sanderson-2024-transformers, linzen-2016]
terms: [Transformer]
---

<!-- step: Trace the next-token stages -->

### Transformers in chatbots

Many chatbots use a [Transformer](/cheat-sheet/#term-transformer), the design introduced in the 2017 paper "Attention Is All You Need." [@vaswani-2017] A Transformer that writes text has one job, the same one you met in the tokens lesson: given the tokens so far, give every possible next token a chance. [@jurafsky-martin-slp] What's new is **how** it gets there. Follow one sentence through the stages. [@sanderson-2024-transformers]

### Stage 1: tokens become vectors

The text is split into tokens $$t_1, \dots, t_n$$. Each token is swapped for its **embedding**, a long list of numbers looked up in a table the model learned. Since the same word can mean different things in different places, a **position** signal $$p_i$$ is added too: [@vaswani-2017]

$$
x_i = \text{embed}(t_i) + p_i
$$

Now each position holds one vector. Picture a column of arrows, one per token.

### Stage 2: attention mixes in other positions

On its own, the vector for *desk* knows nothing about the rest of the sentence. **Attention** lets each position look back at earlier positions and pull in what it needs, as a weighted average of their information: [@vaswani-2017] [@jurafsky-martin-slp]

$$
x_i \;\leftarrow\; x_i + \sum_{j \le i} a_{ij}\, v_j
$$

Here $$v_j$$ is what position $$j$$ offers, and the weights $$a_{ij}$$ (all positive, adding to 1) say how much position $$i$$ listens to it. The next lesson works out exactly how those weights are chosen.

### Stage 3: a small network on each position

Next, each position goes through the same small neural network, called an **MLP**, on its own: layers of weighted sums and activations, like the ones in the layers lesson. [@sanderson-2024-transformers] Attention moves information **between** positions. The MLP processes it **within** each position.

Stages 2 and 3 together form one **block**, and a Transformer stacks many blocks, each one refining the vectors further. [@vaswani-2017]

### Stage 4: score the next token

Only the **last** position's final vector $$h_n$$ is used to predict what comes next. It is turned into one score per vocabulary token, and softmax turns the scores into chances, as in the temperature lesson: [@jurafsky-martin-slp]

$$
P(t_{n+1} = k) = \frac{e^{s_k}}{\sum_j e^{s_j}}
$$

> **Example.** In the made-up phrase "the lights by the desk," the last position holds *desk*. The next word should be *are*, agreeing with *lights*, not *is*. Without attention, the last position only knows *desk*, which is singular. With attention, it can pull in information from *lights* before scoring *is* against *are*. [@linzen-2016]

In the demo, switch attention off and see what the last position loses.

<!-- step: Follow information between positions -->

In the made-up phrase "the lights by the desk," the final position has *desk*. The verb agrees with *lights*. Attention gives the final position a way to use that earlier word before scoring the next token. [@linzen-2016] [@jurafsky-martin-slp]

<!-- step: Switch attention on and off -->

We picked weights by hand for 6 input words and 4 possible next tokens. In "the keys to the cabinet," the verb should match *keys*. The matching word is *are*. [@linzen-2016]

Change the subject and last noun. Then turn attention off and compare the scores.

<!-- figure -->

Attention is the only stage that lets positions share information. The MLP works on each position separately. [@jurafsky-martin-slp] [@vaswani-2017] With attention off, the last position only uses *cabinet*, so the toy picks *is*.
