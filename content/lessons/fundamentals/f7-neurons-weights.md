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
  howItWorks: "This neuron multiplies its inputs by weights, adds a bias and squeezes the result between 0 and 1, while gradient descent uses the loss to guide changes to the weights and bias."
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

<!-- step: A neuron is a small sum -->

Neural networks are built from one small calculation, repeated many times. A [neuron](/cheat-sheet/#term-neuron) multiplies each input by its own [weight](/cheat-sheet/#term-weight), adds the results and one more number, the bias, then passes the total through an activation function. Here that’s the sigmoid σ, which squashes any number into an output between 0 and 1. [@cs231n-neural-networks-1]

Our neuron gets two inputs, x₁ and x₂, for a point’s position on the chart. When its output is 0.5 or more, it calls the point filled. The straight line marks where the weighted sum crosses zero. Set both weights to zero and the neuron makes the same guess everywhere. Lesson 2’s straight clickbait fence used the same calculation. [@cs231n-neural-networks-1]

<!-- step: Tune it by hand -->

1. Drag **w₁**, **w₂** and **b**. Watch the line turn and slide, and the loss change. Get the loss as low as you can. The lowest possible is about 0.29. That setting gets 13 of 16 points right. See if you can find a line that gets 14 right, the best possible count.
2. **Reset to the start**, then **Follow point 8**. Its x₂ is negative. Raise w₂ from 1 to 3. What happens to the output? Reset again and try the same change on point 7, whose x₂ is positive.
3. Reset and set w₂ to 0. Now x₂ is ignored, and the line stands straight up.

<!-- step: Let gradient descent take steps -->

Training does the tuning for you. It works out how the loss would change if each weight or the bias grew a little. That’s the slope. [Gradient descent](/cheat-sheet/#term-gradient-descent) moves each number in the opposite direction. The [learning rate](/cheat-sheet/#term-learning-rate) scales those moves. [@goodfellow-bengio-courville-2016] [@cs231n-optimization-1]

1. Press **Reset**, then press **Take one step** a few times at learning rate 1. Watch the line and the loss curve.
2. Make the prediction below. Then press **Reset**, set the rate to 20 and press **Run 20 steps**.
3. Reset and try 0.1 as well. If you like, open the loss landscape to see how the weights moved.

<!-- step: One line isn't enough -->

One neuron can only draw one straight line. In the XOR pattern, a point is filled when exactly one of its inputs is positive. The two filled corners sit diagonally across from each other, and no single line can separate them from the other two. [@goodfellow-bengio-courville-2016]

1. Try the sliders, then press **Train 200 steps**.
2. Switch on **two hidden neurons that feed a third**.

<!-- step: Why networks add layers -->

In 1958, Frank Rosenblatt described the perceptron, an early model that could learn from examples. [@rosenblatt-1958] [@goodfellow-bengio-courville-2016] In their 1969 book *Perceptrons*, Marvin Minsky and Seymour Papert analyzed the limits of a class of perceptrons. The XOR board shows a limit of the simpler case you just tried, where a single straight line makes the decision. [@minsky-papert-1969] [@goodfellow-bengio-courville-2016]

Adding a hidden layer with its own activation functions lets the network learn shapes a straight line can’t capture. We picked this network’s numbers by hand. To learn them from data, gradient descent needs the slope for each weight, including those in the hidden layer. Backpropagation works those out from the output layer back toward the input. David Rumelhart, Geoffrey Hinton and Ronald Williams helped popularize it in 1986. [@goodfellow-bengio-courville-2016] [@rumelhart-hinton-williams-1986]

On the [course map](/fundamentals/), Neural Networks leads on to Layers & activations, Deep Learning, and Loss & gradient descent, which leads to Backpropagation.
