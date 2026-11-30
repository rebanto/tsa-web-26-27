---
# cspell:ignore mlcc Backprop backprop δout
id: f20-backpropagation
section: fundamentals
order: 20
title: "How backpropagation calculates slopes"
status: shipped
predict: "For the starting input, hidden neuron B is off: its sum is below 0, so ReLU outputs 0. After backpropagation, how big are the slopes for the weights going into B?"
predictChoices:
  - label: "Bigger than A's"
    reply: "Switch to Backward and compare the edges into A and B."
  - label: "The same as A's"
    reply: "Switch to Backward and read the numbers on the edges into B."
  - label: "Exactly 0"
    reply: "Switch to Backward, then run the nudge test on x₁ → B."
mechanisms: [backpropagation]
requires: [loss-landscape, activations]
level: stretch
takeaway:
  howItWorks: "Backpropagation starts with the error at the output and works backward one layer at a time. It multiplies slopes using the chain rule to get the slope for each weight in one pass."
  so: "When a ReLU neuron is off for an example, the error from that example doesn't change its input weights."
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
        caption: "The backward pass. B's weights follow the same pattern as A's. At exactly 0 we count ReLU's slope as 0."
      - code: "nudge(p) = (loss(p + 0.001) − loss(p − 0.001)) ÷ 0.002"
        lang: text
        caption: "The nudge test changes one number and runs the forward pass twice. It estimates the slope. If the nudge crosses the corner of a ReLU, the estimate can differ from backprop."
      - text: "We picked the starting numbers by hand. A's weights are 0.5 and 0.5, B's are −0.5 and 0.5, both biases are 0, both output weights are 1 and the output bias is 0. With input (1, 0.5), A's sum is 0.75 and B's is −0.25, so B is off. Take one step moves all nine numbers by −0.1 × slope."
  config: {}
checks:
  - id: f20-check-chain
    type: multiple-choice
    prompt: "The output's error signal is −0.5, and hidden neuron A outputs 2. What is the slope of the loss for the weight from A to the output?"
    payload:
      options:
        - "−1"
        - "−0.25"
        - "1.5"
      answer: 0
    misconceptions:
      "1": "Thinks you divide by the input"
      "2": "Thinks you add the error and input"
    explanation: "Multiply the error signal by the input to find the slope for the weight. Here −0.5 × 2 = −1, so gradient descent would raise the weight."
    sources: [jurafsky-martin-slp]
  - id: f20-check-why-back
    type: multiple-choice
    prompt: "Why does backpropagation start at the output and work backward?"
    payload:
      options:
        - "Each layer's slopes reuse the error signal from the layer after it"
        - "Only the output layer has weights to change"
        - "The slopes near the input are always 0"
      answer: 0
    misconceptions:
      "1": "Thinks only the output layer has weights"
      "2": "Thinks slopes near the input are zero"
    explanation: "Multiply the output's error signal by the connecting weight and the hidden neuron's ReLU slope. Backpropagation computes this signal once and reuses it for the weights entering the neuron."
    sources: [jurafsky-martin-slp, goodfellow-bengio-courville-2016]
sources: [jurafsky-martin-slp, goodfellow-bengio-courville-2016, google-mlcc-backpropagation]
terms: [Backpropagation]
---

<!-- step: How one error reaches every weight -->

### How training uses the slope for each weight

Training a network means nudging every weight so the **loss**, the number that scores how wrong the output is, goes down. [Gradient descent](/fundamentals/f18-loss-gradient-descent/) does the nudging, but it needs one number per weight first: the **slope** (also called the partial derivative) of the loss with respect to that weight. [@goodfellow-bengio-courville-2016]

For a weight $$w$$ the slope is written

$$
\frac{\partial L}{\partial w}
$$

Read it as "how much the loss $$L$$ changes when $$w$$ grows a tiny bit."

If it is positive, making $$w$$ bigger makes things worse, so gradient descent shrinks $$w$$. If it is negative, it grows $$w$$. If it is 0, $$w$$ stays put.

You could find each slope by brute force: change one weight slightly, run the whole network again and see how far the loss moved. That costs a fresh run for every weight, and real networks have millions of them. [Backpropagation](/cheat-sheet/#term-backpropagation) gets every slope from one pass forward and one pass backward. [@goodfellow-bengio-courville-2016] [@jurafsky-martin-slp]

### The chain rule

Picture the network as a row of gears. Turn the weight $$w$$ and it turns a hidden neuron's value $$h$$, which turns the output $$y$$, which turns the loss $$L$$. If each gear has its own gear ratio, the total ratio is all of them **multiplied**:

$$
\frac{\partial L}{\partial w} \;=\; \frac{\partial L}{\partial y} \cdot \frac{\partial y}{\partial h} \cdot \frac{\partial h}{\partial w}
$$

That is the **chain rule** from calculus, and backpropagation is just the chain rule applied carefully, starting from the loss and working back toward the inputs. [@jurafsky-martin-slp]

### One tiny network, by hand

Take one input $$x$$, one hidden neuron and one output, with no activation for now:

$$
\begin{gathered}
h = w_1 x \\
y = w_2 h \\
L = \tfrac{1}{2}(y - t)^2
\end{gathered}
$$

where $$t$$ is the target. Each link in the chain has a simple slope:

$$
\frac{\partial L}{\partial y} = y - t, \quad \frac{\partial y}{\partial h} = w_2, \quad \frac{\partial h}{\partial w_1} = x
$$

> **Example.** Let $$x = 1$$, $$w_1 = 2$$, $$w_2 = 3$$ and target $$t = 4$$.
>
> **Forward:** $$h = 2 \cdot 1 = 2$$, then $$y = 3 \cdot 2 = 6$$, so $$L = \tfrac{1}{2}(6-4)^2 = 2$$.
>
> **Backward:** the output's error signal is $$y - t = 2$$ (the output is 2 too high).
>
> - Slope for $$w_2$$: signal × what flowed into $$w_2$$ $$= 2 \cdot h = 4$$.
> - Signal at $$h$$: signal × $$w_2$$ $$= 2 \cdot 3 = 6$$.
> - Slope for $$w_1$$: signal at $$h$$ × what flowed in $$= 6 \cdot x = 6$$.
>
> Both slopes are positive, so gradient descent makes both weights a little smaller, which pulls $$y$$ down toward 4.

Notice the reuse: the signal at $$h$$ was computed once from the signal at $$y$$. In a big network, every weight feeding a neuron reuses that neuron's one signal. That reuse is why going backward is fast. [@goodfellow-bengio-courville-2016]

### Where activations come in

Real neurons pass their sum $$z$$ through an activation such as ReLU, $$h = \max(0, z)$$. Its slope is 1 when the neuron is on ($$z > 0$$) and 0 when it is off. So the signal passing back through a neuron gets multiplied by 1 or by 0. Writing $$\delta$$ (delta) for a neuron's error signal:

$$
\begin{gathered}
\delta_h = \delta_y \cdot w_2 \cdot \text{ReLU}'(z) \\[4pt]
\text{ReLU}'(z) = \begin{cases} 1 & z > 0 \\ 0 & z \le 0 \end{cases}
\end{gathered}
$$

An off neuron blocks the signal completely, so the weights feeding it get a slope of 0 and learn nothing from that example. You will see exactly that in the demo. [@jurafsky-martin-slp] [@google-mlcc-backpropagation]

<!-- step: Multiply along a path -->

Backpropagation does that multiplication in three moves. [@jurafsky-martin-slp]

1. **Start at the output.** With our loss, half the squared error, the output's error signal is just *output − target*. If the output is 4 and the target is 2, the signal is 2: the output is 2 too high.
2. **Pass the signal back.** A hidden neuron's signal is the signal ahead of it × the weight connecting them × the slope of its activation. A ReLU that is on has slope 1. A ReLU that is off has slope 0, so nothing gets through.
3. **Read off each weight's slope.** A weight's slope is the signal of the neuron it feeds × the value it carries in.

Each signal is worked out once and then reused for every weight that feeds that neuron. That reuse is why going backward is fast. [@goodfellow-bengio-courville-2016] The worked example follows the three moves with real numbers.

<!-- step: Follow the backward signal -->

Our network has 2 inputs, 2 ReLU neurons (A and B) and one output. The target answer is 2, and the loss is half the squared difference between the output and 2.

With the starting input, B's sum is below 0, so its ReLU is off. Turn on **Backward** and look at the edges into B: their slopes are exactly 0, because no signal gets past an off ReLU. Move an input until B turns on and watch those slopes appear. Then try the **nudge test** on one weight, and take a step to watch the loss fall.

<!-- figure -->

The nudge test estimates one slope from 2 runs of the network. Backpropagation found all nine at once by reusing signals. [@goodfellow-bengio-courville-2016] Gradient descent then uses them to move every weight a little downhill. [@goodfellow-bengio-courville-2016] [@google-mlcc-backpropagation]
