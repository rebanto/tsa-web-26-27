---
# cspell:ignore Telgarsky Montúfar
id: f19-deep-learning
section: fundamentals
order: 19
title: "What extra layers add in deep learning"
status: shipped
predict: "Every layer has the same 2 ReLU neurons. One layer makes 2 straight pieces. How many straight pieces will 4 layers make?"
predictChoices:
  - label: "5"
    reply: "Pick 4 layers and count the straight pieces, or read the table."
  - label: "8"
    reply: "Pick 2, 3 and then 4 layers. Watch how the count grows."
  - label: "16"
    reply: "Pick 4 layers and check the count under the chart."
mechanisms: [depth]
requires: [activations]
level: stretch
takeaway:
  howItWorks: "In this demo, each layer doubles the number of straight sections in the previous layer's output."
  so: "For some patterns, several layers can represent the same output with fewer neurons."
  sources: [goodfellow-bengio-courville-2016, montufar-2014]
figure:
  number: "4.42"
  title: "Stacked folds"
  interaction: experiment
  composition: custom
  component: F19Depth
  demo: true
  howItWorks:
    summary: "The network, the chart and the piece counts all run in your browser (src/figures/f19-depth.ts). We picked the numbers by hand. Nothing is trained."
    blocks:
      - code: "fold(x) = 2 × ReLU(x) − 4 × ReLU(x − 0.5)\noutput = fold(fold(…fold(x)…))   one fold per layer"
        lang: text
        caption: "One layer is two ReLU neurons, ReLU(x) and ReLU(x − 0.5). The next layer takes 2 × the first minus 4 × the second. It follows the triangle-wave idea in Telgarsky (2016)."
      - text: "The code counts pieces. It computes the output at 4,097 evenly spaced inputs from 0 to 1 and adds one each time the slope between neighbors changes. With k layers every bend falls on a multiple of 1/2ᵏ, which is one of those inputs, so the count is exact."
      - text: "One layer of n ReLU neurons on one input adds up n parts that each bend once, where that neuron's sum crosses 0. So it bends at most n times and has at most n + 1 straight pieces. This is our own working. The tests check it on 200 random one-layer networks."
  config: {}
checks:
  - id: f19-check-wide
    type: multiple-choice
    prompt: "One layer of ReLU neurons gets a single input. It has 6 neurons. What's the most straight pieces its output can have?"
    payload:
      options:
        - "7"
        - "12"
        - "64"
      answer: 0
    misconceptions:
      "1": "Thinks each neuron adds two pieces"
    explanation: "Each neuron can add one change in slope, where its input sum crosses 0. Six changes give at most 7 straight sections. Three layers of 2 neurons give 8 sections in this demo."
    sources: [goodfellow-bengio-courville-2016]
  - id: f19-check-why
    type: multiple-choice
    prompt: "Why do the deep network's pieces double with each layer?"
    payload:
      options:
        - "Each layer folds the last layer's output, so every piece gets folded again"
        - "Each layer adds two neurons, and each neuron adds one piece"
        - "Later layers use a stronger activation than earlier ones"
      answer: 0
    misconceptions:
      "1": "Thinks each layer just adds neurons"
    explanation: "Each layer divides every straight section of the previous output into two. In a single wide layer, each added neuron gives at most one new section."
    sources: [goodfellow-bengio-courville-2016, montufar-2014]
sources: [goodfellow-bengio-courville-2016, montufar-2014, telgarsky-2016]
terms: [Deep learning]
---

<!-- step: Build a fold from two neurons -->

### What makes a network deep?

[Deep learning](/cheat-sheet/#term-deep-learning) means training networks with many layers. [@goodfellow-bengio-courville-2016] But a single wide layer can already bend a border in many places. So why stack layers instead of making one layer wider? This lesson answers with a picture you can count.

### A ReLU network draws straight pieces

Feed a ReLU network one input $$x$$ and graph the output. Because each ReLU is either off (flat) or on (a straight line), the graph is made of **straight pieces joined at corners**. The more pieces a network can make, the more complicated the shapes it can follow. [@montufar-2014] So "how powerful is this network?" becomes "how many pieces can it make?"

### Two neurons make a fold

Here is a function built from just 2 ReLU neurons, valid for $$x$$ between 0 and 1: [@telgarsky-2016]

$$
f(x) = 2\,\text{ReLU}(x) - 4\,\text{ReLU}(x - 0.5)
$$

For $$x \le 0.5$$ only the first neuron is on, so $$f(x) = 2x$$: a line rising from 0 to 1. Past 0.5 the second neuron switches on and subtracts, so $$f(x) = 2x - 4(x - 0.5) = 2 - 2x$$: a line falling back to 0. The graph is a **tent**:

$$
f(0) = 0, \qquad f(0.5) = 1, \qquad f(1) = 0
$$

Think of it as folding the interval $$[0, 1]$$ in half: both ends land on 0 and the middle lands on 1.

### Stacking folds doubles the pieces

Now feed the tent into itself, $$f(f(x))$$. As $$x$$ goes from 0 to 0.5, $$f(x)$$ climbs all the way from 0 to 1, so the second $$f$$ draws a whole tent on that half. The same happens on the falling half. Two tents: **4 pieces**.

> **Example.** Trace $$f(f(x))$$ at a few points.
>
> | $$x$$ | $$f(x)$$ | $$f(f(x))$$ |
> |---|---|---|
> | 0 | 0 | 0 |
> | 0.25 | 0.5 | 1 |
> | 0.5 | 1 | 0 |
> | 0.75 | 0.5 | 1 |
> | 1 | 0 | 0 |
>
> Up, down, up, down: two tents from one input.

Each extra layer of 2 neurons folds again and **doubles** the count: [@telgarsky-2016]

$$
\text{pieces with } L \text{ layers} = 2^{L}
$$

With 10 layers, that's $$2^{10} = 1024$$ pieces from only 20 neurons.

### Wide versus deep

A single layer adds roughly one corner per neuron, so to get 1024 pieces with one layer you would need about a thousand neurons. Depth reuses the same folds over and over, so pieces grow **exponentially** with layers instead of in step with neurons. [@telgarsky-2016] [@montufar-2014] That is one clean reason extra layers help.

<!-- step: Fold both sides of a triangle -->

The first fold makes one rising line and one falling line. Each crosses the midpoint in height. The next fold bends each of those two lines separately at that point, giving four pieces. [@telgarsky-2016]

<!-- step: Stack more folds -->

Pick 1 to 5 layers and count the straight pieces. Move the slider to follow one input through the layers.

<!-- figure -->

Each fold doubles the pieces. 5 layers with 10 neurons make 32 pieces.

With one input and one layer, each ReLU neuron can bend the line only once. That layer needs at least 31 neurons to make 32 pieces. For some patterns, stacking layers does the same job with far fewer neurons. [@montufar-2014] [@telgarsky-2016] [@goodfellow-bengio-courville-2016]

We picked these weights by hand. A real network finds its weights by training, and even a network that could draw a pattern may fail to learn it from data. [@goodfellow-bengio-courville-2016]
