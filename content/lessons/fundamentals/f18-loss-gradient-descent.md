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
  howItWorks: "Gradient descent subtracts the learning rate times the current slope from w. The moves get smaller as the curve flattens."
  so: "On a curve with several valleys, where you start can decide which valley you reach."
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
      - text: "The five points are made up: (1, 2.1), (2, 3.9), (3, 6.2), (4, 7.8) and (5, 10.1). The lowest loss is at w = Σxy ÷ Σx² ≈ 2.004. From w = 0 the first move is about 0.441. Each later move is 0.78 times the one before, because the slope shrinks as w nears the bottom."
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

<!-- step: Measure prediction error -->

A **loss** scores how far predictions are from answers. Our line, y = w × x, fits 5 made-up points.

Square the 5 differences between predictions and answers, then average them. This is the mean squared error. [@google-mlcc-linear-regression-loss]

Each w has a loss. [Gradient descent](/cheat-sheet/#term-gradient-descent) measures the slope at the current w. Then it subtracts the slope times the learning rate, the number that scales each move. [@google-mlcc-gradient-descent] [@goodfellow-bengio-courville-2016]

<!-- step: Take one step on paper -->

Say the weight is 3, the slope is +2 and the learning rate is 0.5. Subtract 0.5 × 2 to get a new weight of 2. If the slope were −2, subtracting that negative amount would move the weight to 4. [@google-mlcc-gradient-descent]

<!-- step: Walk downhill -->

Take a few steps. A positive slope moves w left, and a negative one moves it right.

<!-- figure -->

A flatter slope gives smaller moves. At slope 0, the moves stop. [@goodfellow-bengio-courville-2016]

Switch to **Two valleys** and run 10 steps. Start at −0.5 and run again.

A **local minimum** is lower than its neighbors, and it can still sit above the lowest point. Real networks tune many numbers and can have many low points. [@goodfellow-bengio-courville-2016]
