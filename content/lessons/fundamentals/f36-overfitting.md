---
# cspell:ignore mlcc
id: f36-overfitting
section: fundamentals
order: 36
title: "When does fitting the data too well go wrong?"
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
takeaway:
  howItWorks: "Least squares picks the curve that best fits the training points, and a higher degree gives it more numbers to bend with, until it fits the noise too."
  so: "A low training error proves little on its own, so compare it with the error on examples the model never trained on."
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
      - text: "The noise uses Lesson 2’s seeded random number generator. We picked seed 31 out of the first 80 we tried because it shows the pattern clearly. In some draws, validation error rises less sharply."
  config: {}
checks:
  - id: f36-check-signs
    type: multiple-choice
    prompt: "A model’s training error is near zero, but its error on new examples is much higher. What is the most likely problem?"
    payload:
      options:
        - "It is overfitting"
        - "It needs more bends"
        - "The new examples are too easy"
      answer: 0
    explanation: "Fitting the training data almost perfectly while doing poorly on new data is the sign of overfitting, like the degree 9 curve."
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
    explanation: "Validation error shows where more flexibility stops helping. Save a separate test set for the final check."
    sources: [google-mlcc-overfitting, google-mlcc-datasets]
sources: [google-mlcc-overfitting, google-mlcc-model-complexity, google-mlcc-datasets]
terms: []
---

**Overfitting** happens when a model fits its training examples so closely that it does worse on new ones. Here you fit curves to 10 made-up points. Then you compare the errors on separate validation points. [@google-mlcc-overfitting]

<!-- figure -->

Degree controls how much the curve can bend. Degree 1 is a straight line. It misses the hump.

At degree 3 both errors fall. At degree 9 the curve goes through all 10 training points, including noise.

Each degree adds a number for the fit to adjust. Degree 9 has 10 numbers.

Its training error rounds to 0, but the curve swings far from the hidden curve between points. Its validation error is highest.

Training error falls as the fit gets more flexible here. Validation error is lowest at degree 3. Falling training error and rising validation error can mean the model is fitting noise. [@google-mlcc-overfitting] [@google-mlcc-model-complexity]

Use validation error to choose the degree. Save a separate test set to check that choice. [@google-mlcc-datasets]
