---
# cspell:ignore mlcc
id: f17-layers-activations
section: fundamentals
order: 17
title: "Layers & activations: how a network bends"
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
takeaway:
  howItWorks: "Each layer adds up weighted inputs and passes the totals through an activation like ReLU, which bends them, so the next layer’s straight line can make a bent border."
  so: "A network’s bent borders come from its activations, so “more layers” only helps when something bends the numbers between them."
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
      - text: "The dots are 121 points on a grid from −2 to 2 in steps of 0.4. The shading tests the middle of each square in a 40 × 40 grid. The right panel moves every dot to (h₁, h₂). Its dashed line is h₁ + h₂ = 1.2, the output neuron’s border, and it’s straight for every activation."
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
    explanation: "ReLU turns a negative number into 0 and keeps any other number as it is. Sigmoid would squash all three to between 0 and 1 instead."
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
    explanation: "Without an activation, each layer only multiplies and adds, so five layers combine into one. That’s why None kept the border straight in the figure."
    sources: [jurafsky-martin-slp, google-mlcc-activation-functions]
sources: [jurafsky-martin-slp, google-mlcc-activation-functions, goodfellow-bengio-courville-2016]
terms: [Activation function]
---

<!-- step: Pass numbers through layers -->

One neuron can only draw a straight border. To draw anything more interesting, a network stacks neurons in **layers**: each layer reads the outputs of the layer before it and passes its own outputs on to the next. [@jurafsky-martin-slp]

Every neuron does two things. First it takes a weighted sum: multiply each input by a weight, add them up and add a bias. Then it passes that sum through an [activation function](/cheat-sheet/#term-activation-function). Two common ones: [@jurafsky-martin-slp] [@google-mlcc-activation-functions]

- **ReLU** keeps a positive sum as it is and turns a negative sum into 0.
- **Sigmoid** squeezes any sum into a number between 0 and 1.

The activation is the part that matters. Without one, each layer only multiplies and adds, and multiplying and adding twice is still just multiplying and adding. Ten layers like that can do no more than one, and their border stays a straight line. The bend in the activation is what lets each extra layer add something new. [@jurafsky-martin-slp] [@goodfellow-bengio-courville-2016]

<!-- step: Pass two sums through ReLU -->

Try made-up sums of −3 and 4. ReLU passes 0 and 4 to the next layer. With no activation, the next layer receives −3 and 4 as they are. [@google-mlcc-activation-functions]

<!-- step: Change the activation -->

The first layer adds and subtracts the point’s two coordinates, then applies your chosen activation. The output neuron says yes when the two results add up to more than 1.2. We picked the weights by hand.

Move the circled point. With ReLU, a negative sum becomes 0, which moves the point onto an axis in the hidden layer. Compare the straight dashed line there with the shaded edge in the input.

<!-- figure -->

Turn the activation off and the shaded edge goes straight: the layers are back to multiplying and adding. [@jurafsky-martin-slp]

With it on, the border can bend. That is how a network handles the [XOR example](/fundamentals/f7-neurons-weights/), where no single line works. [@goodfellow-bengio-courville-2016]
