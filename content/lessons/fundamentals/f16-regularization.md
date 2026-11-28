---
# cspell:ignore scikit
id: f16-regularization
section: fundamentals
order: 16
title: "Regularization: make steep lines cost more"
status: shipped
predict: "When you raise the penalty, will the fitted line get steeper, get flatter or stay put?"
predictChoices:
  - label: "Steeper"
    reply: "Move the strength to 20 and compare the rise per day."
  - label: "Flatter"
    reply: "Move the strength to 20 and look for a change in the errors as well."
  - label: "Stay put"
    reply: "Move the strength to 20 and check whether the line still touches all four dots."
mechanisms: [regularization]
takeaway:
  howItWorks: "Ridge regression fits a line by balancing squared prediction error against a penalty on the squared slope."
  so: "Check how much fit you give up when you ask a model to rely less on an input."
  sources: [scikit-learn-ridge-penalty]
figure:
  number: "4.34"
  title: "The price of a steep fit"
  interaction: experiment
  composition: custom
  component: SupervisedDemo
  demo: true
  howItWorks:
    summary: "Ridge regression adds a penalty to the least-squares formula for these four dots."
    blocks:
      - code: |-
          error = sum((y - fit)²)
          penalty = s × m²
          cost = error + penalty

          dx = x - mean(x)
          dy = y - mean(y)
          m = sum(dx × dy)
              / (sum(dx²) + s)
          b = mean(y) - m × mean(x)
          fit = b + m × x
        lang: text
        caption: "Here x is day and y is height. The line has slope m and intercept b. The strength s has units of days squared so the penalty and error have the same units."
checks:
  - id: f16-check-penalty
    type: multiple-choice
    prompt: "Two lines have slopes 1 and 3. With the same positive penalty strength, which pays the bigger slope penalty?"
    payload: { options: ["Slope 1", "Slope 3", "They pay the same"], answer: 1 }
    explanation: "The penalty multiplies the strength by the slope squared. The squares are 1 and 9, so slope 3 pays more."
    sources: [scikit-learn-ridge-penalty]
  - id: f16-check-zero-strength
    type: multiple-choice
    prompt: "What does this model minimize when the penalty strength is zero?"
    payload: { options: ["The slope alone", "Squared error plus the squared slope", "Squared error alone"], answer: 2 }
    explanation: "Zero strength makes the penalty zero for any slope. The choice then depends only on the error."
    sources: [scikit-learn-ridge-penalty, scikit-learn-ordinary-least-squares]
sources: [scikit-learn-ridge-penalty, scikit-learn-ordinary-least-squares]
---

<!-- step: Start with a straight fit -->

Start with the four made-up heights from the [linear regression lesson](/fundamentals/f12-linear-regression/). At strength zero, the model picks the line with the smallest total squared error. This line passes through all four dots. [@scikit-learn-ordinary-least-squares]

Regularization changes what the model tries to make small. This kind, called ridge regression, adds a penalty equal to the strength times the slope squared. The slope tells you how fast the line rises or falls. Squaring makes a steep line cost more in either direction. The model can choose a flatter line even if that means missing some of the dots. [@scikit-learn-ridge-penalty]

<!-- step: Compare two penalties -->

At a made-up strength of 2, slope −2 adds 2 × (−2)² = 8 to the cost. Slope 1 adds just 2. The cost still includes the squared prediction errors, so a small penalty alone does not pick the line. [@scikit-learn-ridge-penalty]

<!-- step: Add a cost to the slope -->

Raise **Penalty strength** to 20. Compare the rise per day with the starting value. Look at the dashed gaps and the squared error to see what the flatter line gives up on these measurements.

<!-- figure -->
