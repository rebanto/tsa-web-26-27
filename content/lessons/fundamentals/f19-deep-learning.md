---
# cspell:ignore Telgarsky Montúfar
id: f19-deep-learning
section: fundamentals
order: 19
title: "Deep learning: what extra layers add"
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
takeaway:
  howItWorks: "In this network each layer folds the last layer’s output again, doubling the number of straight pieces."
  so: "For some patterns, stacking layers lets you use fewer neurons."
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
      - text: "One layer of n ReLU neurons on one input adds up n parts that each bend once, where that neuron’s sum crosses 0. So it bends at most n times and has at most n + 1 straight pieces. This is our own working. The tests check it on 200 random one-layer networks."
  config: {}
checks:
  - id: f19-check-wide
    type: multiple-choice
    prompt: "One layer of ReLU neurons gets a single input. It has 6 neurons. What’s the most straight pieces its output can have?"
    payload:
      options:
        - "7"
        - "12"
        - "64"
      answer: 0
    explanation: "Each neuron bends the output at most once, where its sum crosses 0. Six bends split the line into at most 7 pieces. Stacking those 6 neurons as 3 layers of 2 gives 8."
    sources: [goodfellow-bengio-courville-2016]
  - id: f19-check-why
    type: multiple-choice
    prompt: "Why do the deep network’s pieces double with each layer?"
    payload:
      options:
        - "Each layer folds the last layer’s output, so every piece gets folded again"
        - "Each layer adds two neurons, and each neuron adds one piece"
        - "Later layers use a stronger activation than earlier ones"
      answer: 0
    explanation: "Every layer is the same fold. It works on the zigzag the last layer made, so each piece becomes two. Adding one piece per neuron is what a single wide layer does."
    sources: [goodfellow-bengio-courville-2016, montufar-2014]
sources: [goodfellow-bengio-courville-2016, montufar-2014, telgarsky-2016]
terms: [Deep learning]
---

<!-- step: Build a fold from two neurons -->

[Deep learning](/cheat-sheet/#term-deep-learning) means training networks with many layers. [@goodfellow-bengio-courville-2016] Why stack layers instead of making one layer wider?

Draw what a ReLU network does to one input and you get a graph made of straight pieces joined at corners. The more pieces it can make, the more complicated the shapes it can follow. [@montufar-2014] This lesson counts pieces.

Each layer here uses 2 ReLU neurons. Together they make a triangle: 0 goes to 0, 0.5 goes to 1, and 1 goes back to 0. The next layer folds the result in the same way. [@telgarsky-2016]

<!-- step: Fold both sides of a triangle -->

The first fold makes one rising line and one falling line. Each crosses the midpoint in height. The next fold bends each of those two lines separately at that point, giving four pieces. [@telgarsky-2016]

<!-- step: Stack more folds -->

Pick 1 to 5 layers and count the straight pieces. Move the slider to follow one input through the layers.

<!-- figure -->

Each fold doubles the pieces. 5 layers with 10 neurons make 32 pieces.

With one input and one layer, each ReLU neuron can bend the line only once. That layer needs at least 31 neurons to make 32 pieces. For some patterns, stacking layers does the same job with far fewer neurons. [@montufar-2014] [@telgarsky-2016] [@goodfellow-bengio-courville-2016]

We picked these weights by hand. A real network finds its weights by training, and even a network that could draw a pattern may fail to learn it from data. [@goodfellow-bengio-courville-2016]
