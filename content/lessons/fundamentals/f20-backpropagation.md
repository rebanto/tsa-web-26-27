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

<!-- step: Find a slope for each weight -->

Training a network means nudging every weight so the loss, the number that scores how wrong the output is, goes down. [Gradient descent](/fundamentals/f18-loss-gradient-descent/) can do that, but it needs one number per weight first: the **slope**, which says how much the loss changes when that weight grows a little. [@goodfellow-bengio-courville-2016]

You could find each slope by brute force: change one weight slightly, run the whole network again and see how far the loss moved. That costs a fresh run for every weight. [Backpropagation](/cheat-sheet/#term-backpropagation) gets all the slopes from one pass forward and one pass backward. [@goodfellow-bengio-courville-2016] [@jurafsky-martin-slp]

The trick is the **chain rule** from calculus. The loss depends on the output, the output depends on a hidden neuron, and that neuron depends on a weight. The slope for the weight is the slopes along that chain multiplied together. [@jurafsky-martin-slp]

<!-- step: Multiply along a path -->

Backpropagation does that multiplication in three moves. [@jurafsky-martin-slp]

1. **Start at the output.** With our loss, half the squared error, the output’s error signal is just *output − target*. If the output is 4 and the target is 2, the signal is 2: the output is 2 too high.
2. **Pass the signal back.** A hidden neuron’s signal is the signal ahead of it × the weight connecting them × the slope of its activation. A ReLU that is on has slope 1. A ReLU that is off has slope 0, so nothing gets through.
3. **Read off each weight’s slope.** A weight’s slope is the signal of the neuron it feeds × the value it carries in.

Each signal is worked out once and then reused for every weight that feeds that neuron. That reuse is why going backward is fast. [@goodfellow-bengio-courville-2016] The worked example follows the three moves with real numbers.

<!-- step: Follow the backward signal -->

Our network has 2 inputs, 2 ReLU neurons (A and B) and one output. The target answer is 2, and the loss is half the squared difference between the output and 2.

With the starting input, B’s sum is below 0, so its ReLU is off. Turn on **Backward** and look at the edges into B: their slopes are exactly 0, because no signal gets past an off ReLU. Move an input until B turns on and watch those slopes appear. Then try the **nudge test** on one weight, and take a step to watch the loss fall.

<!-- figure -->

The nudge test estimates one slope from 2 runs of the network. Backpropagation found all nine at once by reusing signals. [@goodfellow-bengio-courville-2016] Gradient descent then uses them to move every weight a little downhill. [@goodfellow-bengio-courville-2016] [@google-mlcc-backpropagation]
