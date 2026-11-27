---
# cspell:ignore mlcc
id: f18-loss-gradient-descent
section: fundamentals
order: 18
title: "Loss & gradient descent: follow the slope"
status: shipped
predict: "The learning rate stays the same the whole time. As w gets close to the bottom of the curve, what happens to each step?"
predictChoices:
  - label: "It gets bigger"
    reply: "Press Take one step a few times and watch the Move column."
  - label: "It stays the same size"
    reply: "Press Take one step a few times. Do the moves match?"
  - label: "It gets smaller"
    reply: "Press Take one step a few times and compare each move with the last."
mechanisms: [loss-landscape]
takeaway:
  howItWorks: "Gradient descent moves w by the learning rate times the slope where it stands, so steps shrink as the curve flattens and it stops wherever the slope is 0."
  so: "Training finds a low point near where it started, not always the lowest one, so a trained model can still be improved."
  sources: [google-mlcc-gradient-descent, goodfellow-bengio-courville-2016]
figure:
  number: "4.41"
  title: "Gradient descent on a loss curve"
  interaction: experiment
  composition: custom
  component: F18Loss
  demo: true
  howItWorks:
    summary: "Both curves and every step run in your browser (src/figures/f18-loss.ts). Nothing is recorded or called."
    blocks:
      - code: "loss(w) = average of (w × x − y)²\nslope(w) = average of 2x(w × x − y)\nw ← w − 0.01 × slope(w)"
        lang: text
        caption: "Fit a line. The slope is the exact derivative of the loss. The tests compare it with tiny nudges to w."
      - text: "The five points are made up: (1, 2.1), (2, 3.9), (3, 6.2), (4, 7.8) and (5, 10.1). The lowest loss is at w = Σxy ÷ Σx² ≈ 2.004. From w = 0 the first move is 0.44. Each later move is 0.78 times the one before, because the slope shrinks as w nears the bottom."
      - code: "loss(w) = (w² − 4)² ÷ 8 + w ÷ 2 + 1.5\nslope(w) = w(w² − 4) ÷ 2 + 0.5\nw ← w − 0.1 × slope(w)"
        lang: text
        caption: "Two valleys: a made-up curve, not from any data. Its valleys are near w = −2.11 (loss 0.47) and w = 1.86 (loss 2.47)."
      - text: "The dashed line is the tangent, the slope at the current w. A step that would leave the drawn range isn’t taken. Moving the start slider starts over."
  config: {}
checks:
  - id: f18-check-step
    type: multiple-choice
    prompt: "At w = 2 the slope of the loss is 4, and the learning rate is 0.1. Where does one gradient descent step move w?"
    payload:
      options:
        - "1.6"
        - "2.4"
        - "2.1"
      answer: 0
    explanation: "The move is −rate × slope = −0.1 × 4 = −0.4. A positive slope means downhill is toward smaller w, so w drops to 1.6."
    sources: [google-mlcc-gradient-descent]
  - id: f18-check-valley
    type: multiple-choice
    prompt: "On the two-valley curve, gradient descent stops in the right valley, even though the left one is lower. Why?"
    payload:
      options:
        - "The slope there is 0, so every move is 0"
        - "The learning rate ran out of steps"
        - "The right valley is really the lowest point"
      answer: 0
    explanation: "Gradient descent only reads the slope where it stands. At the bottom of any valley the slope is 0, so it stays put. Starting at −0.5 lands in the lower valley instead."
    sources: [goodfellow-bengio-courville-2016]
sources: [google-mlcc-linear-regression-loss, google-mlcc-gradient-descent, goodfellow-bengio-courville-2016]
terms: [Gradient descent, Learning rate, Local minimum]
---

<!-- step: A score for mistakes -->

A **loss** is one number that says how wrong a model is. Here the model is a line through five made-up points, y = w × x. Its loss is the mean squared error: the average of each miss, squared. [@google-mlcc-linear-regression-loss] Every value of w has its own loss, so together they make a curve.

Training means finding a low point on that curve. [Gradient descent](/cheat-sheet/#term-gradient-descent) works out the slope where w is now, moves w a little downhill and repeats. The move is the [learning rate](/cheat-sheet/#term-learning-rate) times the slope. [@google-mlcc-gradient-descent] [@goodfellow-bengio-courville-2016]

<!-- figure -->

<!-- step: Try it -->

1. Press **Take one step** a few times. Watch the dashed slope line and the **Move** column.
2. Switch to **Two valleys** and run 10 steps. Then set the start to −0.5 and run again.

<!-- step: What the slope can’t tell you -->

The slope only describes the spot where w is standing. Near the bottom the curve flattens, so the same rate gives smaller moves. Gradient descent stops where the slope is 0. That can be a [local minimum](/cheat-sheet/#term-local-minimum): lower than its neighbors, but not the lowest point. [@goodfellow-bengio-courville-2016] Real networks tune many numbers at once, and their loss can have many low points like this. [@goodfellow-bengio-courville-2016]

[Neurons & weights](/fundamentals/f7-neurons-weights/) showed what a rate that’s too big does. [Backpropagation](/fundamentals/f20-backpropagation/) shows how a network finds the slope for every weight.
