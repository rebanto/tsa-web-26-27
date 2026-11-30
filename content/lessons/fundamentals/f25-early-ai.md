---
id: f25-early-ai
section: fundamentals
order: 25
title: "Train a perceptron"
status: shipped
predict: "Both test lights are off. If you teach the machine that \"Left only\" means yes, will its answer for \"Both off\" change too?"
predictChoices:
  - label: "Yes"
    reply: "Train on \"Left only,\" then test \"Both off.\""
  - label: "No"
    reply: "Compare the old and new scores for \"Both off.\""
mechanisms: [perceptron-learning]
requires: [neurons-weights]
takeaway:
  howItWorks: "A perceptron adds weighted inputs and a bias. It predicts yes if that score reaches the cutoff."
  so: "After training on one example, check whether the model still gets earlier examples right."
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
    prompt: "Why does teaching \"Left only\" also change the answer for \"Both off\"?"
    payload:
      options: ["The update changes the bias used on every input","The left weight counts even when the left light is off","Training changes only the right weight"]
      answer: 0
    misconceptions:
      "1": "Thinks an off light still counts"
      "2": "Thinks training changes only one weight"
    explanation: "When both lights are off, the inputs contribute 0. The bias rises from −1 to 0 and reaches the cutoff for yes."
    sources: [rosenblatt-1958]
  - id: f25-check-weighted-light
    type: multiple-choice
    prompt: "For \"Left only,\" which light contributes to the score along with the bias?"
    payload:
      options: ["The right light","The left light","Both lights"]
      answer: 1
    misconceptions:
      "0": "Thinks the off light adds to the score"
      "2": "Thinks both lights add to the score"
    explanation: "The left input is 1, so it contributes its weight. The right input is 0, so it contributes 0."
    sources: [rosenblatt-1958]
sources: [dartmouth-1955, rosenblatt-1958, weizenbaum-1966]
terms: ["Weight","Rule-based system"]
---

Train a perceptron to say yes when the left light is on. What will it do when both lights are off?

<!-- step: Rules or learned numbers -->

### Two ways to make a machine answer

Early AI tried two very different ideas. In 1966, ELIZA followed [rules](/cheat-sheet/#term-rule-based-system) that people wrote to turn typed text into a reply. [@weizenbaum-1966] Eight years earlier, Frank Rosenblatt's **perceptron** did something new: its connections had strengths that could change with experience. [@rosenblatt-1958] Those changing numbers are what "learning" means in this lesson.

### The perceptron's rule

Our tiny made-up perceptron looks at two lights. Each light is an input: $$x = 1$$ when on, $$x = 0$$ when off. Each input has a [weight](/cheat-sheet/#term-weight) $$w$$, and there is one more number, the **bias** $$b$$, added every time:

$$
\text{score} = b + w_L\, x_L + w_R\, x_R
$$

The answer is **yes** if the score is 0 or more, and **no** otherwise.

> **Example.** Start with $$b = -1$$, $$w_L = 0$$, $$w_R = 1$$. With only the right light on: $$-1 + 0 \cdot 0 + 1 \cdot 1 = 0$$, so **yes**. With only the left light on: $$-1 + 0 \cdot 1 + 1 \cdot 0 = -1$$, so **no**.

### How it learns

Show the machine an example with the right answer, its **label** $$y$$ (1 for yes, 0 for no). Compare that with its prediction $$\hat{y}$$:

$$
\text{error} = y - \hat{y}
$$

The error is $$+1$$ if it said no but should have said yes, $$-1$$ if the reverse, and $$0$$ if it was right. Then each number moves by the error, but each weight only moves if its light was on:

$$
w \leftarrow w + \text{error} \times x, \qquad b \leftarrow b + \text{error}
$$

> **Example.** Teach "left only means yes." The score was $$-1$$, so it said no and the error is $$1 - 0 = 1$$. The left weight rises from 0 to 1, the bias rises from $$-1$$ to 0, and the right weight stays at 1 because the right light was off.

### The surprise

The bias is added to **every** score, even when both lights are off. So when you teach one example, the bias change can flip answers for inputs you never showed it. With both lights off, the score is now just $$b = 0$$, so the machine says **yes**. The lesson's question is why that happens.

<!-- step: Work out the score -->

Each light is 0 when off and 1 when on. Multiply each light by its [weight](/cheat-sheet/#term-weight), add the products, then add the **bias**, a number that is added every time. A score of zero or more means yes.

Our machine starts with a bias of −1, a left weight of 0 and a right weight of 1.

| Test lights | Score | Answer |
| --- | --- | --- |
| Both off | −1 + 0 × 0 + 1 × 0 = −1 | No |
| Right only | −1 + 0 × 0 + 1 × 1 = 0 | Yes |
| Left only | −1 + 0 × 1 + 1 × 0 = −1 | No |

An off light adds nothing, so "Both off" scores the bias alone.

<!-- step: Teach one example -->

Teach "Left only" as yes, then select "Both off." Watch the bias and the score.

<!-- figure -->

The missed example adds 1 to the left weight and the bias. The right weight stays put because the right light was off. The bias moves from −1 to 0. That fixes "Left only" but flips "Both off" to yes. If the left light must be on, the second answer is now wrong.

Try editing a written rule in the [ELIZA activity](/fundamentals/f1-rules-learned-eras/).

<!-- step: Hints -->

For each light, multiply its weight by 0 or 1. A light that is off contributes zero. The bias is added every time.
