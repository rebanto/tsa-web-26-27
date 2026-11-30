---
# cspell:ignore mlcc
id: f36-overfitting
section: fundamentals
order: 36
title: "When does a model overfit?"
status: shipped
predict: "You fit more and more flexible curves to 10 points. What happens to the error on points the curve never saw?"
predictChoices:
  - label: "It keeps going down"
    reply: "Slide all the way to 9 and watch the dashed line."
  - label: "It goes down, then back up"
    reply: "Slide from 0 to 9 and find where it turns."
  - label: "It stays about the same"
    reply: "Slide from 0 to 9 and compare the validation error."
mechanisms: [overfitting]
requires: [validation]
takeaway:
  howItWorks: "Least squares picks the curve with the lowest squared error on the training points. A higher degree lets the curve fit more complex shapes, including noise in the data."
  so: "Compare training error with error on examples the model hasn't seen."
  sources: [google-mlcc-overfitting, google-mlcc-model-complexity]
figure:
  number: "4.64"
  title: "Fit a curve, then check it on new points"
  interaction: experiment
  composition: custom
  component: F36Overfitting
  demo: true
  howItWorks:
    summary: "The figure fits a curve of each degree from 0 to 9 to the same 10 made-up training points in your browser, by least squares. This means finding the curve that makes the sum of squared errors as small as possible."
    blocks:
      - code: |-
          curve(x) = w0 + w1·x + w2·x² + … + wd·x^d
          choose w to make Σ (curve(x) − y)² over the training points as small as possible
          solve (XᵀX) w = Xᵀy   (each row of X holds 1, x, x², … for one point)
        lang: text
        caption: "From src/figures/f36-overfitting.ts, solved by Gaussian elimination."
      - text: "The points follow the hidden curve y = sin(πx) for x from −1 to 1, plus random noise (a bell-curve draw with a spread of 0.25). The 10 training points are evenly spaced. The 40 validation points sit at random places. Error is the mean squared error: the average of (curve − point)²."
      - text: "The noise uses Lesson 2's seeded random number generator. We picked seed 31 out of the first 80 we tried because it shows the pattern clearly. In some draws, validation error rises less sharply."
  config: {}
checks:
  - id: f36-check-signs
    type: multiple-choice
    prompt: "A model's training error is near zero, but its error on new examples is much higher. What is the most likely problem?"
    payload:
      options:
        - "It is overfitting"
        - "It needs more bends"
        - "The new examples are too easy"
      answer: 0
    misconceptions:
      "1": "Thinks low training error needs more bends"
      "2": "Thinks new examples were just too easy"
    explanation: "The degree 9 curve has low training error and high error on new data. That's overfitting."
    sources: [google-mlcc-overfitting]
  - id: f36-check-choose
    type: multiple-choice
    prompt: "To choose how flexible a model should be, which error should you compare?"
    payload:
      options:
        - "Validation error on examples left out of training"
        - "Training error, since lower is always better"
        - "Neither. Pick the most flexible model"
      answer: 0
    misconceptions:
      "1": "Thinks lower training error is always better"
      "2": "Thinks the most flexible model is best"
    explanation: "Use validation error to choose a degree. Keep a separate test set for the final check."
    sources: [google-mlcc-overfitting, google-mlcc-datasets]
sources: [google-mlcc-overfitting, google-mlcc-model-complexity, google-mlcc-datasets]
terms: []
---

A curve can pass through every training point and still give poor predictions.

<!-- step: Two kinds of error -->

### Two errors, not one

**Overfitting** happens when a model fits its training examples so closely that it does worse on new ones. [@google-mlcc-overfitting] To see it, you have to measure two different things:

- **Training error**: how far the model is from the examples it learned from.
- **Validation error**: how far it is from separate examples it never saw. [@google-mlcc-datasets]

Only the second tells you how the model will do in use. This demo fits a curve to 10 made-up training points and checks it against 40 others.

### A curve with adjustable bends

The model is a **polynomial** of degree $$d$$:

$$
\hat{y} = a_0 + a_1 x + a_2 x^2 + \dots + a_d x^d
$$

It has $$d + 1$$ numbers, $$a_0$$ to $$a_d$$, for the fit to adjust. Degree 1 is a straight line. Degree 2 can make one bend, degree 3 two bends, and so on. More numbers means a more **complex** model that can take more shapes. [@google-mlcc-model-complexity]

Both errors are measured the same way, as the average squared gap:

$$
\text{error} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2
$$

### What happens as the degree rises

> **Example.** Ten training points with some noise, and a hidden true curve shaped like a hump.
>
> | degree | adjustable numbers | training error | validation error |
> |---|---|---|---|
> | 1 | 2 | high: a line can't follow the hump | high |
> | 3 | 4 | lower | lower |
> | 9 | 10 | **zero** | **high again** |
>
> With 10 adjustable numbers and 10 points, the curve can pass through every point exactly, noise included. To do that it swings wildly between them, far from the true hump.

Training error can only fall as the degree rises, because a more complex curve can always copy a simpler one. Validation error falls at first, then climbs. The low point in the middle is the model you want. [@google-mlcc-overfitting] [@google-mlcc-model-complexity]

### How to pick a degree

A perfect training score is not a sign of a great model. Often it means the model memorized the noise along with the pattern. Always judge a model on examples it hasn't seen, and pick the simplest one that does well there. In the demo, raise the degree and watch the two errors split apart.

<!-- step: Give the curve room to bend -->

The **degree** controls how much the curve can bend. Each increase adds a number the fit can adjust.

| Degree | What happens in this demo |
| --- | --- |
| 1 | A straight line misses the hump. |
| 3 | Both errors fall. |
| 9 | Ten adjustable numbers let the fit go through all ten training points, noise included. It swings away from the hidden curve in between. |

<!-- step: Choose a degree on fresh points -->

Compare degrees 1, 3 and 9. Watch the two errors as the curve bends.

<!-- figure -->

Training error falls and rounds to zero at degree 9, where validation error is highest. Falling training error and rising validation error can mean the curve is fitting noise. [@google-mlcc-overfitting] [@google-mlcc-model-complexity] Validation error is lowest at degree 3 here. Choose with validation and save a separate test for the final check. [@google-mlcc-datasets]

<!-- step: Hints -->

Compare the training error with the validation error at degrees 3 and 9. Which error measures how well the fit handles new points?
