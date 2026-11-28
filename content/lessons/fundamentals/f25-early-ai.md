---
id: f25-early-ai
section: fundamentals
order: 25
title: "Teach an early learning machine"
status: shipped
predict: "Both test lights are off. If you teach the machine that “Left only” means yes, will its answer for “Both off” change too?"
predictChoices:
  - label: "Yes"
    reply: "Train on “Left only,” then test “Both off.”"
  - label: "No"
    reply: "Compare the old and new scores for “Both off.”"
mechanisms: [perceptron-learning]
takeaway:
  howItWorks: "A perceptron adds a bias to its weighted inputs and turns the score into a yes or no."
  so: "After teaching a model one example, check other inputs it used to get right."
  sources: [rosenblatt-1958]
figure:
  number: "4.51"
  title: "One perceptron update"
  interaction: experiment
  composition: custom
  component: PerceptronExercise
  demo: true
  howItWorks:
    summary: "Our small version starts with a bias of −1, a left weight of 0 and a right weight of 1. Each light is 0 when off and 1 when on."
    blocks:
      - code: |-
          score = bias + leftWeight × left + rightWeight × right
          prediction = 1 if score ≥ 0, otherwise 0
          error = label − prediction
          bias = bias + error
          leftWeight = leftWeight + error × left
          rightWeight = rightWeight + error × right
        lang: text
      - text: "The training example is left = 1, right = 0 and label = 1. Its initial score is −1, so the error is 1. The bias and left weight each rise by 1. The right weight stays at 1."
checks:
  - id: f25-check-off-input
    type: multiple-choice
    prompt: "Why does teaching “Left only” also change the answer for “Both off”?"
    payload:
      options: ["The update changes the bias used on every input","The left weight counts even when the left light is off","Training changes only the right weight"]
      answer: 0
    explanation: "Both off adds zero from the lights, so its score is the bias. The bias rises from −1 to 0 and reaches the yes cutoff."
    sources: [rosenblatt-1958]
  - id: f25-check-weighted-light
    type: multiple-choice
    prompt: "For “Left only,” which light contributes to the score along with the bias?"
    payload:
      options: ["The right light","The left light","Both lights"]
      answer: 1
    explanation: "Left is 1, so its contribution is its weight. Right is 0, so the right contribution is 0."
    sources: [rosenblatt-1958]
sources: [dartmouth-1955, rosenblatt-1958, weizenbaum-1966]
terms: ["Weight","Rule-based system"]
---

Why would a machine say yes when both lights are off?

<!-- step: Rules or learned numbers -->

Early AI tried two ways to make a machine answer. In 1966, ELIZA followed [rules](/cheat-sheet/#term-rule-based-system) that people wrote to turn typed text into a reply. Frank Rosenblatt's 1958 perceptron instead had connections that could change with experience. [@weizenbaum-1966] [@rosenblatt-1958]

Those changing numbers are what “learning” means here. This lesson's machine is a tiny made-up perceptron that looks at two lights and answers yes or no.

<!-- step: Work out the score -->

Each light is 0 when off and 1 when on. Multiply each light by its [weight](/cheat-sheet/#term-weight), add the products, then add the **bias**, a number that is added every time. A score of zero or more means yes.

Our machine starts with a bias of −1, a left weight of 0 and a right weight of 1.

| Test lights | Score | Answer |
| --- | --- | --- |
| Both off | −1 + 0 × 0 + 1 × 0 = −1 | No |
| Right only | −1 + 0 × 0 + 1 × 1 = 0 | Yes |
| Left only | −1 + 0 × 1 + 1 × 0 = −1 | No |

An off light adds nothing, so “Both off” scores the bias alone.

<!-- step: Teach one example -->

Teach “Left only” as yes, then select “Both off.” Watch the bias and the score.

<!-- figure -->

The missed example adds 1 to the left weight and the bias. The right weight stays put because the right light was off. The bias moves from −1 to 0. That fixes “Left only” but flips “Both off” to yes. If the left light must be on, the second answer is now wrong.

Try editing a written rule in the [ELIZA activity](/fundamentals/f1-rules-learned-eras/).

<!-- step: Hints -->

For each light, multiply its weight by 0 or 1. A light that is off contributes zero. The bias is added every time.
