---
# cspell:ignore scikit
id: f16-regularization
section: fundamentals
order: 16
title: "How regularization limits the slope"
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
requires: [linear-regression, overfitting]
level: stretch
takeaway:
  howItWorks: "Ridge regression picks the line with the lowest sum of squared errors and a penalty on the squared slope."
  so: "Compare prediction errors before and after adding a penalty to the slope."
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
    misconceptions:
      "0": "Thinks a smaller slope pays more"
      "2": "Thinks every slope pays the same penalty"
    explanation: "Multiply the squared slope by the penalty strength. The squares are 1 and 9, so slope 3 gets the larger penalty."
    sources: [scikit-learn-ridge-penalty]
  - id: f16-check-zero-strength
    type: multiple-choice
    prompt: "What does this model minimize when the penalty strength is zero?"
    payload: { options: ["The slope alone", "Squared error plus the squared slope", "Squared error alone"], answer: 2 }
    misconceptions:
      "0": "Thinks no penalty leaves only the slope"
      "1": "Thinks zero strength keeps the penalty"
    explanation: "With strength 0, every slope has a penalty of 0. The model picks the line with the smallest error."
    sources: [scikit-learn-ridge-penalty, scikit-learn-ordinary-least-squares]
sources: [scikit-learn-ridge-penalty, scikit-learn-ordinary-least-squares]
---

<!-- step: Start with a straight fit -->

### When fitting too well is a problem

Start with the four made-up heights from the [linear regression lesson](/fundamentals/f12-linear-regression/). At strength zero, the model picks the line with the smallest total squared error, just as before: [@scikit-learn-ordinary-least-squares]

$$
\text{error}(m, b) = \sum_{i} \big(y_i - (m x_i + b)\big)^2
$$

With few points, the best fit can chase every wobble in the data. A line that swings steeply to hit a couple of noisy dots may do badly on the next measurement. **Regularization** is a way to tell the model: fit the data, but don't go to extremes to do it.

### Add a price for steep slopes

Regularization changes what the model tries to make small. **Ridge regression** adds a penalty for the size of the slope: [@scikit-learn-ridge-penalty]

$$
\text{cost} = \underbrace{\sum_{i} \big(y_i - (m x_i + b)\big)^2}_{\text{miss the dots}} + \underbrace{s\, m^2}_{\text{steep}}
$$

The **strength** $$s$$ is a number you choose. Squaring $$m$$ means a steep line costs more whether it rises or falls, and doubling the slope makes the penalty four times as big.

The model now has two goals that pull against each other. Hitting the dots wants whatever slope fits best. The penalty wants the slope near 0. The winner is the line with the smallest **total**. [@scikit-learn-ridge-penalty]

> **Example.** Strength $$s = 2$$. A line with slope $$m = -2$$ pays a penalty of $$2 \times (-2)^2 = 8$$. A line with slope $$m = 1$$ pays $$2 \times 1^2 = 2$$.
>
> Now suppose the steep line misses the dots by a total of 1, and the gentle line by a total of 5. Steep: $$1 + 8 = 9$$. Gentle: $$5 + 2 = 7$$. The gentle line wins, even though it fits worse.

### Turning the dial

- $$s = 0$$: no penalty. You get plain least squares back.
- Small $$s$$: the line flattens a little where that costs almost no accuracy.
- Large $$s$$: the penalty dominates and the slope is pushed toward 0, even if the line misses most of the dots.

Too much regularization ignores the data. Too little lets the model chase noise. As with $$k$$ in nearest neighbors, the usual way to set $$s$$ is to try several values and keep the one that predicts best on examples held back from training. [@scikit-learn-ridge-penalty]

<!-- step: Compare two penalties -->

At a made-up strength of 2, slope −2 adds 2 × (−2)² = 8 to the cost. Slope 1 adds just 2. The cost still includes the squared prediction errors, so a small penalty alone does not pick the line. [@scikit-learn-ridge-penalty]

<!-- step: Add a cost to the slope -->

Raise **Penalty strength** to 20. Compare the rise per day with the starting value. Look at the dashed gaps and the squared error to see what the flatter line gives up on these measurements.

<!-- figure -->
