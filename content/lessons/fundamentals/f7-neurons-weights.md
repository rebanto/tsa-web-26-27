---
id: f7-neurons-weights
section: fundamentals
order: 7
title: "Neurons & weights: training goes downhill"
status: shipped
predict: "From the starting weights, the first few steps at learning rate 1 lower the loss. If you start over at rate 20, what will happen to the loss?"
predictChoices:
  - label: "Fall about 20 times faster"
    reply: "Bigger steps, faster progress? Press Reset, set the rate to 20 and run 20 steps. Watch the loss curve."
  - label: "Bounce up and down, and sometimes rise"
    reply: "Can a step downhill make things worse? Press Reset, set the rate to 20 and run 20 steps. Count the steps that go up."
  - label: "Stay about where it is"
    reply: "Press Reset, set the rate to 20 and run 20 steps. Does the line move at all?"
mechanisms: [neurons-weights]
takeaway:
  howItWorks: "A neuron multiplies each input by a weight, adds a bias and squashes the total to between 0 and 1, and gradient descent moves those numbers to lower the loss."
  so: "Training aims for the lowest loss, which doesn’t always give the most right answers, so check the measure you actually care about."
  sources: [cs231n-neural-networks-1, goodfellow-bengio-courville-2016]
figure:
  number: "4.18"
  title: "One neuron, its line and its loss"
  interaction: experiment
  composition: custom
  component: F7NeuronDemo
  demo: true
  howItWorks:
    summary: "Everything here runs in your browser: the toy points, the neuron, the loss, its exact gradient and every step of gradient descent (src/figures/f7-neuron.ts). No model is recorded or called."
    blocks:
      - code: "z = w₁ × x₁ + w₂ × x₂ + b\noutput = σ(z)\n       = 1 / (1 + e^(−z))"
        lang: text
        caption: "One neuron. It says filled when its output is 0.5 or more, which is when z ≥ 0. The line on the chart is every point where z = 0."
      - code: "loss = average of\n  −ln(output)      if filled\n  −ln(1 − output)  if hollow"
        lang: text
        caption: "Log loss with the natural log, as in Lesson 2. The code uses an equivalent formula for each point to avoid taking the log of a probability rounded to zero."
      - code: "slope(w₁) = avg((out − y) × x₁)\nslope(w₂) = avg((out − y) × x₂)\nslope(b)  = avg(out − y)\nw₁ ← w₁ − rate × slope(w₁)\nw₂ ← w₂ − rate × slope(w₂)\nb  ← b − rate × slope(b)"
        lang: text
        caption: "One step of gradient descent with the exact gradient of the loss above: out is the neuron’s output, y the label (1 filled, 0 hollow), averaged over the 16 points. All three numbers move at once, using the slopes from before the step. The tests compare every slope against tiny nudges to the weights (finite differences)."
      - text: "The 16 toy points are made by code, not measured. A seeded random number generator (mulberry32, seed 7) draws x₁ and x₂ between −1.8 and 1.8, rounded to one decimal. A point is filled when x₁ + 0.6 × x₂, plus a random nudge between −0.6 and 0.6, is above 0. The nudges put a few points on the wrong side, so no straight line gets all 16 right. The best line gets 14. The lowest possible loss, about 0.29, gets 13."
      - text: "The neuron starts at w₁ = −1, w₂ = 1, b = 0.5 (loss 1.01, 6 of 16 right). The learning rate snaps to 0.1, 0.3, 1, 3, 10 or 20. From the start, rates up to 3 lower the loss on each of the first 20 steps, and 0.1 is still above 0.6 after those steps. At rate 20 the loss rises in 11 of those steps. If a step would take a number past the sliders’ range (−10 to 10), the figure stops. The display rounds the numbers, and the model uses their full precision."
      - text: "Take one step and Run 20 steps glide the line from each position to the next. With reduced motion on, it jumps. Moving a weight or the bias by hand starts a new loss curve."
      - text: "The landscape shades the loss at 1,600 pairs of weights (a 40 × 40 grid from −10 to 10), with b held at its current value. The real loss depends on all three numbers, so the map is one slice. It is recomputed whenever b changes, and the path shows where w₁ and w₂ have been."
      - text: "The XOR points are eight points we placed by hand, two near each corner. Train 200 steps runs the same gradient descent at rate 1. The two-layer network uses numbers we picked by hand: hidden A = σ(3x₁ − 3x₂ − 2), hidden B = σ(−3x₁ + 3x₂ − 2), output = σ(6A + 6B − 3). It gets all 8 right with a loss of about 0.18."
  config: {}
checks:
  - id: f7-check-weight
    type: multiple-choice
    prompt: "A neuron gets a point with x₁ = 1.5 and x₂ = −1. You raise w₂ from 0 to 2 and change nothing else. What happens to the neuron’s output for this point?"
    payload:
      options:
        - "It goes up, because a bigger weight always raises the output."
        - "It goes down, because w₂ × x₂ changes from 0 to −2."
        - "It stays the same, because only x₁ is positive."
      answer: 1
    explanation: "Each weight multiplies its own input. Here x₂ is negative, so a bigger w₂ makes the weighted sum smaller, and the sigmoid turns a smaller sum into a smaller output. With a positive x₂, the same change would raise it."
    sources: [cs231n-neural-networks-1]
  - id: f7-check-rate
    type: multiple-choice
    prompt: "A classmate’s neuron trains well at learning rate 0.5. To finish sooner, they switch to 50. Now the loss jumps up and down from step to step. What is the best explanation?"
    payload:
      options:
        - "The data got harder to fit, so the lowest possible loss went up."
        - "The neuron already found the lowest loss, and the jumps are rounding errors."
        - "Each step goes so far that it jumps past the low point and often lands higher. A smaller rate fixes it."
      answer: 2
    explanation: "The slope says which way is downhill, not how far away the bottom is. The learning rate decides how far each step goes, and a step that’s too long overshoots and can make the loss worse, as rate 20 did in the figure. The data and the lowest possible loss didn’t change."
    sources: [cs231n-optimization-1, goodfellow-bengio-courville-2016]
sources: [cs231n-neural-networks-1, cs231n-optimization-1, goodfellow-bengio-courville-2016, rosenblatt-1958, minsky-papert-1969, rumelhart-hinton-williams-1986]
terms: [Neuron, Weight, Gradient descent, Learning rate, Log loss]
---

A neuron is the smallest working part of a neural network, and it is just arithmetic. It multiplies each input by a **weight**, adds the results and adds one more number, the **bias**. Then an **activation** reshapes that sum. Here it is sigmoid, which squeezes any sum into a number between 0 and 1. [@cs231n-neural-networks-1]

The weights are what the neuron knows. A large positive weight means “this input pushes the answer up a lot.” A negative weight pushes it down. A weight near 0 means “ignore this input.” Learning means finding good weights. [@cs231n-neural-networks-1]

<!-- step: Multiply before you add -->

### One neuron, written out

A neuron takes a few input numbers $$x_1, x_2, \dots, x_n$$. It multiplies each by its own **weight**, adds everything up and adds a **bias** $$b$$: [@cs231n-neural-networks-1]

$$
z = w_1 x_1 + w_2 x_2 + \dots + w_n x_n + b = \sum_{i=1}^{n} w_i x_i + b
$$

Then an **activation** function reshapes the sum. Ours is the sigmoid, which squeezes any number into the range 0 to 1:

$$
\text{output} = \sigma(z) = \frac{1}{1 + e^{-z}}
$$

A very negative $$z$$ gives an output near 0, a very positive $$z$$ gives an output near 1, and $$z = 0$$ gives exactly 0.5.

### What a weight does

A weight is a volume knob for one input. A big positive weight means “this input pushes the output up a lot.” A negative weight means “this input pushes it down.” A weight near 0 means “ignore this input.” [@cs231n-neural-networks-1]

> **Example.** Two inputs, $$x_1 = 1$$ and $$x_2 = -2$$, with weights $$w_1 = 0.5$$, $$w_2 = 1$$ and bias $$b = 0$$:
>
> $$z = 0.5(1) + 1(-2) + 0 = -1.5, \qquad \sigma(-1.5) \approx 0.18$$
>
> Turn $$w_2$$ up to 3 and the second input’s part becomes $$3(-2) = -6$$, so $$z = -5.5$$ and the output drops to about $$0.004$$. Same input, much stronger push.

### A neuron draws a line

Our neuron reads a point’s two coordinates and says “filled” when its output is at least 0.5, which happens exactly when $$z \ge 0$$. So the border between the two answers is every point where

$$
w_1 x_1 + w_2 x_2 + b = 0
$$

That is the equation of a straight line. The weights set which way it tilts, and the bias slides it without turning it. [@cs231n-neural-networks-1] Everything a single neuron can do is “which side of one line are you on?” That limit, and how training moves the line, are what the rest of this lesson is about.

### Learning means adjusting the knobs

Nobody sets these weights by hand in a real network. Training measures how wrong the outputs are and nudges every weight a little in the direction that makes them less wrong, over and over. That method is called **gradient descent**. [@cs231n-optimization-1] You’ll tune a neuron by hand first, then let gradient descent do it.

<!-- figure -->

<!-- step: Tune it by hand -->

Our neuron reads a point’s two coordinates and calls the point filled when its output is 0.5 or higher. Sigmoid gives exactly 0.5 when the sum is 0, so the line on the plot is every point where the weighted sum is 0. Points on one side get a positive sum and are called filled; points on the other side are not. Changing the weights turns the line, and changing the bias slides it. [@cs231n-neural-networks-1]

With every weight at 0, the sum is the same everywhere, so the neuron makes one guess for every point. Lesson 2’s filter used the same calculation. [@cs231n-neural-networks-1]

<!-- step: Let gradient descent take steps -->

Tuning by hand works for two weights. Real networks have far too many, so training does it automatically. A **loss** scores how wrong the neuron is on the training points. For each weight, gradient descent finds the slope, which says which way to move that weight to lower the loss, and moves it a small step that way. The **learning rate** sets the size of the step. Repeat, and the line settles where it separates the points. [@goodfellow-bengio-courville-2016] [@cs231n-optimization-1]

<!-- step: One line isn't enough -->

In XOR, a point is filled when exactly one input is positive. No single line separates the two filled corners from the other two. [@goodfellow-bengio-courville-2016]

<!-- step: Why networks add layers -->

Frank Rosenblatt described the perceptron, an early learning model, in 1958. [@rosenblatt-1958] [@goodfellow-bengio-courville-2016] In their 1969 book *Perceptrons*, Minsky and Papert analyzed limits of some perceptrons. [@minsky-papert-1969] [@goodfellow-bengio-courville-2016]

Hidden layers with activations can handle shapes a straight line misses. We set the demo’s weights by hand.

Backpropagation finds the slopes for training by working backward from the output. Rumelhart, Hinton, and Williams helped popularize it in 1986. [@goodfellow-bengio-courville-2016] [@rumelhart-hinton-williams-1986]
