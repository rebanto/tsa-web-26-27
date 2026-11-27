---
id: f25-early-ai
section: fundamentals
order: 25
title: "Teach an early learning machine"
# Draft pending independent philosophy and prose review.
status: draft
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

In 1955, four researchers proposed a summer study at Dartmouth to explore whether machines could simulate parts of intelligence. Their proposal included ways to use language and ways to learn. [@dartmouth-1955]

Frank Rosenblatt described the perceptron in 1958. Its connections could change with experience. In 1966, ELIZA took a different approach to conversation. It used [written rules](/cheat-sheet/#term-rule-based-system) to turn what a person typed into a reply. [@rosenblatt-1958] [@weizenbaum-1966]

<!-- figure -->

Try a small perceptron on a made-up task with two lights. An off light is 0 and an on light is 1. Multiply each light by its [weight](/cheat-sheet/#term-weight), then add the two products and a starting value called the bias. A score of zero or higher means yes.

Teach “Left only” as yes. The machine missed that example, so it adds 1 to the left weight and the bias. The right light was off, so its weight stays put. Now try “Both off.” It flips to yes, though no light is on. If the goal is yes only when the left light is on, that one update fixed one answer and broke another. Try the [ELIZA activity](/fundamentals/f1-rules-learned-eras/) to see what changes when you edit a written rule.
