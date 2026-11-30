---
# cspell:ignore mlcc
id: f18-loss-gradient-descent
section: fundamentals
order: 18
title: "How gradient descent reduces loss"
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
requires: [neurons-weights]
level: stretch
takeaway:
  howItWorks: "Gradient descent subtracts the learning rate times the current slope from w. The moves get smaller as the curve flattens."
  so: "If the loss has several minima, your starting value can determine which one gradient descent reaches."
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
      - text: "The dashed line is the tangent, the slope at the current w. A step that would leave the drawn range isn't taken. Moving the start slider starts over."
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
    misconceptions:
      "1": "Thinks gradient descent adds the slope"
      "2": "Thinks a step just adds the learning rate"
    explanation: "The change in w is −0.1 × 4 = −0.4. Subtract 0.4 from 2 to get 1.6."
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
    misconceptions:
      "1": "Thinks it stops after a set number of steps"
      "2": "Thinks the valley it reached is lowest"
    explanation: "Gradient descent uses the slope at the current value of w. At either minimum, the slope is 0 and w stops changing. Starting at −0.5 reaches the lower minimum."
    sources: [goodfellow-bengio-courville-2016]
sources: [google-mlcc-linear-regression-loss, google-mlcc-gradient-descent, goodfellow-bengio-courville-2016]
terms: [Gradient descent, Learning rate, Local minimum]
---

<!-- step: Measure prediction error -->

### How loss measures prediction error

A model learns by being wrong in a way it can measure. The **loss** is that measurement: one number that is large when the predictions are far from the answers and small when they are close. [@google-mlcc-linear-regression-loss]

Our model is about as simple as one gets: a line through the origin with a single weight $$w$$:

$$
\hat{y} = w x
$$

For each of $$n$$ made-up points, take the gap between the prediction and the answer, square it so misses above and below both count, and average. That is the **mean squared error**: [@google-mlcc-linear-regression-loss]

$$
L(w) = \frac{1}{n} \sum_{i=1}^{n} (w x_i - y_i)^2
$$

### How the loss changes with the weight

Now picture trying every $$w$$ and plotting $$L(w)$$. For this model the plot is a valley: a U-shaped curve. The best $$w$$ sits at the bottom, where the loss is smallest. Training is just the job of getting to the bottom.

You could try every value of $$w$$, but a real network has millions of weights, so "try everything" is hopeless. Instead, stand where you are and feel which way is downhill.

### The slope of the loss curve

The **slope** of the curve at $$w$$, written $$\frac{dL}{dw}$$, says how fast the loss rises as $$w$$ grows. For mean squared error, calculus gives:

$$
\frac{dL}{dw} = \frac{2}{n} \sum_{i=1}^{n} x_i\,(w x_i - y_i)
$$

A positive slope means the loss rises to the right, so the bottom is to the left. A negative slope means the bottom is to the right. [@goodfellow-bengio-courville-2016]

### How gradient descent updates the weight

[Gradient descent](/cheat-sheet/#term-gradient-descent) repeats one rule: [@google-mlcc-gradient-descent] [@goodfellow-bengio-courville-2016]

$$
w_{\text{new}} = w - \eta \cdot \frac{dL}{dw}
$$

The Greek letter $$\eta$$ (eta) is the **learning rate**, the size of each step.

> **Example.** One made-up point, $$x = 1$$, $$y = 2$$. Start at $$w = 3$$ with learning rate $$\eta = 0.25$$.
>
> Loss: $$L = (3 \cdot 1 - 2)^2 = 1$$. Slope: $$2 \cdot 1 \cdot (3 - 2) = 2$$.
>
> Step: $$w = 3 - 0.25 \times 2 = 2.5$$. New loss: $$(2.5 - 2)^2 = 0.25$$.
>
> Next step: slope $$= 2(2.5 - 2) = 1$$, so $$w = 2.5 - 0.25 = 2.25$$. Each step halves the distance to the answer, $$w = 2$$.

The learning rate matters. Too big and a step can jump past the bottom and land higher up the other side. Too small and it takes many steps to get there. [@goodfellow-bengio-courville-2016] Try both in the demo.

<!-- step: Take one step on paper -->

Say the weight is 3, the slope is +2 and the learning rate is 0.5. Subtract 0.5 × 2 to get a new weight of 2. If the slope were −2, subtracting that negative amount would move the weight to 4. [@google-mlcc-gradient-descent]

<!-- step: Change the weight to reduce loss -->

Take a few steps and watch which way *w* moves.

<!-- figure -->

Near the bottom the curve flattens, so the slope shrinks and each move gets smaller. At slope 0 the moves stop. [@goodfellow-bengio-courville-2016]

Switch to **Two valleys** and run 10 steps. Then start at −0.5 and run again. The two runs can stop in different places.

That second stopping place is a **local minimum**: lower than everything near it, but not the lowest point. Real networks tune many numbers at once and can have many low points like this. [@goodfellow-bengio-courville-2016]
