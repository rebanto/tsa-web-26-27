---
# cspell:ignore mlcc
id: f17-layers-activations
section: fundamentals
order: 17
title: "How activations change a network's predictions"
status: shipped
predict: "Switch the activation to None. The network still has two layers. What shape will the border between yes and no take?"
predictChoices:
  - label: "A straight line"
    reply: "Pick None and look at the edge of the shaded area in the input panel."
  - label: "A bent line"
    reply: "Pick None, then compare its border with the one ReLU makes."
  - label: "No border at all"
    reply: "Pick None and look for where filled dots meet hollow ones."
mechanisms: [activations]
requires: [neurons-weights]
takeaway:
  howItWorks: "Each layer adds up weighted inputs and applies an activation such as ReLU. The activation lets later layers make predictions with a boundary that isn't a straight line."
  so: "Adding layers only changes which boundary shapes the network can learn if the layers use nonlinear activations."
  sources: [jurafsky-martin-slp, goodfellow-bengio-courville-2016]
figure:
  number: "4.40"
  title: "One set of points, before and after layer 1"
  interaction: experiment
  composition: custom
  component: F17Layers
  demo: true
  howItWorks:
    summary: "Everything runs in your browser with numbers we picked by hand (src/figures/f17-layers.ts). Nothing is trained, recorded or called."
    blocks:
      - code: "z₁ = x₁ + x₂\nz₂ = x₁ − x₂\nh₁ = act(z₁),  h₂ = act(z₂)\noutput = h₁ + h₂ − 1.2\nyes when output > 0"
        lang: text
        caption: "Layer 1 and the output neuron. act is the activation you pick."
      - code: "ReLU(z) = max(0, z)\nsigmoid(z) = 1 / (1 + e^(−z))\nNone(z) = z"
        lang: text
        caption: "The three choices."
      - text: "The dots are 121 points on a grid from −2 to 2 in steps of 0.4. The shading tests the middle of each square in a 40 × 40 grid. The right panel moves every dot to (h₁, h₂). Its dashed line is h₁ + h₂ = 1.2, the output neuron's border, and it's straight for every activation."
      - text: "With None, the output is 2x₁ − 1.2, so the border is the straight line x₁ = 0.6. With ReLU, it is x₁ = 0.6 while x₂ is between −0.6 and 0.6, and x₁ + |x₂| = 1.2 outside that. With sigmoid it curves. The status line finds the border on five rows by bisection. The tests check all three shapes."
  config: {}
checks:
  - id: f17-check-relu
    type: multiple-choice
    prompt: "Three ReLU neurons get weighted sums of −2, 0.5 and 3. What do they output?"
    payload:
      options:
        - "0, 0.5 and 3"
        - "−2, 0.5 and 3"
        - "0, 1 and 1"
      answer: 0
    misconceptions:
      "1": "Thinks ReLU keeps negative numbers"
      "2": "Thinks ReLU only outputs 0 or 1"
    explanation: "ReLU replaces negative numbers with 0 and leaves the rest alone. Sigmoid would put all three numbers between 0 and 1."
    sources: [google-mlcc-activation-functions, jurafsky-martin-slp]
  - id: f17-check-linear
    type: multiple-choice
    prompt: "A classmate stacks five layers with no activation between them. What kind of border can their network draw?"
    payload:
      options:
        - "Only a straight one, like a single layer"
        - "A curved one, because there are five layers"
        - "Any shape, if each layer is wide enough"
      answer: 0
    misconceptions:
      "1": "Thinks more layers always bend the border"
      "2": "Thinks width alone makes any shape"
    explanation: "Without an activation, each layer only multiplies and adds. Five such layers act like one layer, so None keeps the boundary straight."
    sources: [jurafsky-martin-slp, google-mlcc-activation-functions]
sources: [jurafsky-martin-slp, google-mlcc-activation-functions, goodfellow-bengio-courville-2016]
terms: [Activation function]
---

<!-- step: Pass numbers through layers -->

### How a layer combines neurons

One neuron can only draw a straight border. To draw anything more interesting, a network stacks neurons in **layers**: each layer reads the outputs of the layer before it and passes its own outputs on to the next. [@jurafsky-martin-slp]

Every neuron in a layer does the same two things. First a weighted sum, then an [activation function](/cheat-sheet/#term-activation-function) $$g$$:

$$
z = w_1 x_1 + w_2 x_2 + b, \qquad h = g(z)
$$

Do that for every neuron in the layer at once and you get a list of outputs $$h_1, h_2, \dots$$, which become the inputs of the next layer. [@jurafsky-martin-slp]

### Two common activations

$$
\begin{gathered}
\text{ReLU}(z) = \max(0, z) \\[6pt]
\sigma(z) = \frac{1}{1 + e^{-z}}
\end{gathered}
$$

**ReLU** keeps a positive sum as it is and turns a negative sum into 0. Its graph is flat, then bends at 0 and goes up in a straight line. **Sigmoid** squeezes any sum into a number between 0 and 1. [@jurafsky-martin-slp] [@google-mlcc-activation-functions]

> **Example.** One layer produces the sums $$z_1 = -3$$ and $$z_2 = 4$$.
>
> With ReLU: $$h_1 = \max(0, -3) = 0$$ and $$h_2 = \max(0, 4) = 4$$. The next layer receives $$(0, 4)$$.
>
> With no activation, it receives $$(-3, 4)$$ unchanged.

### Why the bend is everything

Here is the key fact, and you can check it with algebra. Stack two layers **without** an activation, each with one input and one output:

$$
h = w_1 x + b_1, \qquad y = w_2 h + b_2
$$

Substitute the first into the second:

$$
\begin{aligned}
y &= w_2 (w_1 x + b_1) + b_2 \\
  &= \underbrace{(w_2 w_1)}_{\text{one weight}}\, x + \underbrace{(w_2 b_1 + b_2)}_{\text{one bias}}
\end{aligned}
$$

That is just **one** line again, with a different slope and intercept. Multiplying and adding, then multiplying and adding again, is still only multiplying and adding. Ten such layers can do no more than one, and their border stays straight. [@jurafsky-martin-slp] [@goodfellow-bengio-courville-2016]

Put a ReLU between the layers and the algebra no longer collapses. The output becomes straight pieces joined at corners, and each corner is a place where a neuron switches from off to on. More neurons give more corners, and enough corners can follow almost any curve. [@goodfellow-bengio-courville-2016] In the demo, switch the activation off and watch the border snap back to a straight line.

<!-- step: Pass two sums through ReLU -->

Try made-up sums of −3 and 4. ReLU passes 0 and 4 to the next layer. With no activation, the next layer receives −3 and 4 as they are. [@google-mlcc-activation-functions]

<!-- step: Change the activation -->

The first layer adds and subtracts the point's two coordinates, then applies your chosen activation. The output neuron says yes when the two results add up to more than 1.2. We picked the weights by hand.

Move the circled point. With ReLU, a negative sum becomes 0, which moves the point onto an axis in the hidden layer. Compare the straight dashed line there with the shaded edge in the input.

<!-- figure -->

Turn the activation off and the shaded edge goes straight: the layers are back to multiplying and adding. [@jurafsky-martin-slp]

With it on, the border can bend. That is how a network handles the [XOR example](/fundamentals/f7-neurons-weights/), where no single line works. [@goodfellow-bengio-courville-2016]
