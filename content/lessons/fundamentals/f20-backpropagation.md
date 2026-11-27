---
# cspell:ignore mlcc Backprop backprop δout
id: f20-backpropagation
section: fundamentals
order: 20
title: "Backpropagation: passing the error back"
status: shipped
predict: "For the starting input, hidden neuron B is off: its sum is below 0, so ReLU outputs 0. After backpropagation, how big are the slopes for the weights going into B?"
predictChoices:
  - label: "Bigger than A’s"
    reply: "Switch to Backward and compare the edges into A and B."
  - label: "The same as A’s"
    reply: "Switch to Backward and read the numbers on the edges into B."
  - label: "Exactly 0"
    reply: "Switch to Backward, then run the nudge test on x₁ → B."
mechanisms: [backpropagation]
takeaway:
  howItWorks: "Backpropagation starts with the output’s error and passes it back one layer at a time, multiplying slopes along the way (the chain rule), so every weight gets its own slope in one pass."
  so: "A weight only learns from an example when an error signal reaches it, so a neuron that is off for an example learns nothing from it."
  sources: [jurafsky-martin-slp, goodfellow-bengio-courville-2016]
figure:
  number: "4.43"
  title: "Backpropagation through a small network"
  interaction: experiment
  composition: custom
  component: F20Backprop
  demo: true
  howItWorks:
    summary: "The forward pass, the backward pass, the nudge test and each step run in your browser (src/figures/f20-backprop.ts). Nothing is recorded or called."
    blocks:
      - code: "zA = wA1·x₁ + wA2·x₂ + bA,   hA = ReLU(zA)\nzB = wB1·x₁ + wB2·x₂ + bB,   hB = ReLU(zB)\nout = vA·hA + vB·hB + c\nloss = ½ (out − 2)²"
        lang: text
        caption: "The forward pass."
      - code: "δout = out − 2\nδA = δout × vA × (1 if zA > 0, else 0)\nδB = δout × vB × (1 if zB > 0, else 0)\nslope(vA) = δout × hA      slope(c) = δout\nslope(wA1) = δA × x₁       slope(bA) = δA"
        lang: text
        caption: "The backward pass. B’s weights follow the same pattern as A’s. At exactly 0 we count ReLU’s slope as 0."
      - code: "nudge(p) = (loss(p + 0.001) − loss(p − 0.001)) ÷ 0.002"
        lang: text
        caption: "The nudge test changes one number and runs the forward pass twice. It estimates the slope. If the nudge crosses the corner of a ReLU, the estimate can differ from backprop."
      - text: "We picked the starting numbers by hand. A’s weights are 0.5 and 0.5, B’s are −0.5 and 0.5, both biases are 0, both output weights are 1 and the output bias is 0. With input (1, 0.5), A’s sum is 0.75 and B’s is −0.25, so B is off. Take one step moves all nine numbers by −0.1 × slope."
  config: {}
checks:
  - id: f20-check-chain
    type: multiple-choice
    prompt: "The output’s error signal is −0.5, and hidden neuron A outputs 2. What is the slope of the loss for the weight from A to the output?"
    payload:
      options:
        - "−1"
        - "−0.25"
        - "1.5"
      answer: 0
    explanation: "A weight’s slope is the error signal coming back times the value going in: −0.5 × 2 = −1. Gradient descent would raise this weight."
    sources: [jurafsky-martin-slp]
  - id: f20-check-why-back
    type: multiple-choice
    prompt: "Why does backpropagation start at the output and work backward?"
    payload:
      options:
        - "Each layer’s slopes reuse the error signal from the layer after it"
        - "Only the output layer has weights to change"
        - "The slopes near the input are always 0"
      answer: 0
    explanation: "A hidden neuron’s signal is the output’s signal times its weight and its ReLU slope. Working backward means each signal is computed once and reused for every weight before it."
    sources: [jurafsky-martin-slp, goodfellow-bengio-courville-2016]
sources: [jurafsky-martin-slp, goodfellow-bengio-courville-2016, google-mlcc-backpropagation]
terms: [Backpropagation]
---

<!-- step: Which weight is to blame? -->

Gradient descent needs the slope of the loss for every weight. ([Loss & gradient descent](/fundamentals/f18-loss-gradient-descent/) followed just one.) In a network, a weight near the input only changes the loss through the neurons after it.

[Backpropagation](/cheat-sheet/#term-backpropagation) finds every slope by starting at the output and moving back one layer at a time. It uses the chain rule from calculus: multiply the slopes along the path. [@jurafsky-martin-slp] [@goodfellow-bengio-courville-2016]

This network has two inputs, two ReLU neurons (A and B) and one output. Its one example should give 2, and the loss is ½(output − 2)².

<!-- figure -->

<!-- step: Try it -->

1. Switch to **Backward**. Read the output’s error signal, then what A and B pass back.
2. Move x₁ or x₂ until B turns on. Watch its weights get slopes.
3. Run the **nudge test** on a weight. Then **Take one step** and watch the loss fall.

<!-- step: Why it works -->

Each weight’s slope is the signal coming back into its neuron times the input going in. For the weight from A to the output, multiply A’s output by the output’s error signal. When a ReLU neuron is off, its slope is 0, so nothing passes back through it. [@jurafsky-martin-slp]

Gradient descent uses the slopes from backprop to move the weights. [@goodfellow-bengio-courville-2016] [@google-mlcc-backpropagation] The nudge test estimates one slope from two runs of the network. Backprop gets every slope in one backward pass by reusing each layer’s signal. [@goodfellow-bengio-courville-2016]
