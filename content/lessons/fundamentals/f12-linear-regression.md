---
# cspell:ignore scikit
id: f12-linear-regression
section: fundamentals
order: 12
title: "Fit a line with linear regression"
status: shipped
predict: "The line rises 1 cm per day. If you raise the last dot, will the line get steeper or flatter?"
predictChoices:
  - label: "Steeper"
    reply: "Raise the day 6 height and compare how much the line rises in a day."
  - label: "Flatter"
    reply: "Raise the day 6 height and see which end of the line moves up."
mechanisms: [linear-regression]
requires: [learning-from-data]
level: stretch
takeaway:
  howItWorks: "Least squares fits a line by making the sum of squared prediction errors as small as possible."
  so: "If one measurement seems off, check how much your prediction changes when you fix it."
  sources: [scikit-learn-ordinary-least-squares]
figure:
  number: "4.30"
  title: "One measurement moves the fit"
  interaction: experiment
  composition: custom
  component: SupervisedDemo
  demo: true
  howItWorks:
    summary: "The browser finds the least-squares line from all four dots whenever a height changes."
    blocks:
      - code: |-
          dx = x - mean(x)
          dy = y - mean(y)
          m = sum(dx × dy)
              / sum(dx²)
          b = mean(y) - m × mean(x)
          fit = b + m × x
          error = sum((y - fit)²)
        lang: text
        caption: "Here x is day and y is height. The line has slope m and intercept b, the predicted height on day zero."
checks:
  - id: f12-check-squared-gap
    type: multiple-choice
    prompt: "A line predicts 5 cm and the dot is at 3 cm. What does that dot add to the squared error?"
    payload: { options: ["−2 cm²", "2 cm²", "4 cm²"], answer: 2 }
    misconceptions:
      "0": "Thinks squaring keeps the negative sign"
      "1": "Thinks squared error equals the gap size"
    explanation: "The point is 2 centimeters below the line. Squaring the difference of −2 centimeters gives an error of 4 square centimeters."
    sources: [scikit-learn-ordinary-least-squares]
  - id: f12-check-line-choice
    type: multiple-choice
    prompt: "Three lines on the same data have squared error totals of 7, 10 and 14. Which is best by the least-squares rule?"
    payload: { options: ["The line with 7", "The line with 10", "The line with 14"], answer: 0 }
    misconceptions:
      "2": "Thinks a bigger error total fits best"
    explanation: "Least squares picks the line with the smallest total squared error."
    sources: [scikit-learn-ordinary-least-squares]
sources: [scikit-learn-ordinary-least-squares]
---

<!-- step: Read a line as a prediction -->

### The model is a line

Suppose you measure a seedling every two days and want to estimate its height on the days in between. Each dot below is one made-up measurement: day $$x$$, height $$y$$. **Linear regression** models the data with a straight line: [@scikit-learn-ordinary-least-squares]

$$
\hat{y} = m x + b
$$

The hat on $$\hat{y}$$ means "predicted." The **slope** $$m$$ is how many centimeters the estimate grows per day, and the **intercept** $$b$$ is the estimate on day 0. Learning means choosing $$m$$ and $$b$$.

### Scoring a line: squared gaps

For each dot, the **residual** is the gap between what was measured and what the line predicts, $$y_i - \hat{y}_i$$. Least squares squares each gap and adds them up: [@scikit-learn-ordinary-least-squares]

$$
\text{SSE}(m, b) = \sum_{i=1}^{n} \big(y_i - (m x_i + b)\big)^2
$$

The best line is the one with the smallest total. Why square? Squaring makes every gap positive, so gaps above and below the line can't cancel out. It also punishes big misses much more than small ones: a gap of 3 costs 9, but a gap of 6 costs 36.

> **Example.** Three made-up measurements: day 0 → 2 cm, day 2 → 5 cm, day 4 → 6 cm.
>
> **Line A:** $$\hat{y} = x + 2$$ predicts 2, 4, 6. Gaps: 0, 1, 0. $$\text{SSE} = 0 + 1 + 0 = 1$$.
>
> **Line B:** $$\hat{y} = 2x + 1$$ predicts 1, 5, 9. Gaps: 1, 0, −3. $$\text{SSE} = 1 + 0 + 9 = 10$$.
>
> Line B hits the middle dot exactly, but its one big miss costs more than all of A's small ones. Least squares prefers A.

### Finding the best line

You could try lines forever, but you don't have to. For a straight line, the best $$m$$ and $$b$$ can be computed directly from the data in one step, and that is what libraries such as scikit-learn do. [@scikit-learn-ordinary-least-squares] Bigger models with no shortcut use gradient descent instead, which you'll meet in a later lesson.

### What to watch for

Because the gaps are squared, **one far-off dot can drag the whole line** toward it. In the demo, move a single measurement and watch the line swing. And a line only describes the range you measured. A seedling won't keep growing the same amount per day forever.

<!-- step: Square one gap -->

In a made-up garden, a dot measures 6 cm and a line predicts 9 cm. For that dot the line pays (6 − 9)² = 9 cm². Add a cost for each dot, then compare the totals to choose a line. [@scikit-learn-ordinary-least-squares]

<!-- step: Change a measurement -->

Set **Day 6 height** to 12 cm. The dashed gaps show where the new fit misses the dots. Open **Values on the plot** to compare measured and predicted heights for each day.

<!-- figure -->
