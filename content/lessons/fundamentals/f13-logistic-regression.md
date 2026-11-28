---
# cspell:ignore mlcc
id: f13-logistic-regression
section: fundamentals
order: 13
title: "Logistic regression: turn a score into a chance"
status: shipped
predict: "Which extra minute will raise the predicted chance more, minute 2 to 3 or minute 5 to 6?"
predictChoices:
  - label: "Minute 2 to 3"
    reply: "Compare the percentage changes, starting with minutes 2 and 3."
  - label: "Minute 5 to 6"
    reply: "Compare the percentage changes, starting near the high end."
  - label: "Both raise it by the same amount"
    reply: "Check the score and the percentage for both jumps."
mechanisms: [logistic-regression]
takeaway:
  howItWorks: "Logistic regression runs a linear score through a sigmoid to estimate a probability."
  so: "Look at the actual percentage change before assuming two equal score changes mean equal shifts in chance."
  sources: [google-mlcc-sigmoid]
figure:
  number: "4.31"
  title: "Equal jumps in score"
  interaction: experiment
  composition: custom
  component: SupervisedDemo
  demo: true
  howItWorks:
    summary: "The figure applies the logistic regression prediction formula with a hand-picked weight of 1 and bias of −2."
    blocks:
      - code: |-
          z = minutes - 2
          p = 1 / (1 + exp(-z))
          label = Yes if p ≥ 0.5
                  No otherwise
        lang: text
        caption: "The score z becomes a probability p. The cutoff is a choice for this figure. At exactly 50%, it uses Yes."
checks:
  - id: f13-check-zero-score
    type: multiple-choice
    prompt: "A logistic model's score comes out to zero. What probability does its sigmoid return?"
    payload: { options: ["0%", "50%", "100%"], answer: 1 }
    explanation: "The sigmoid puts score zero halfway between 0% and 100%."
    sources: [google-mlcc-sigmoid]
  - id: f13-check-near-top
    type: multiple-choice
    prompt: "The score is already large and positive. Another small rise will do what to the probability?"
    payload: { options: ["Push it past 100%", "Lower it a little", "Raise it a little"], answer: 2 }
    explanation: "The sigmoid still rises, but its top flattens. The chance approaches 100% and stays below it."
    sources: [google-mlcc-sigmoid]
sources: [google-mlcc-sigmoid, google-mlcc-thresholds]
terms: [Classifier]
---

<!-- step: Give the model a score -->

Will a visitor stay to see a booth demo? This made-up [classifier](/cheat-sheet/#term-classifier) uses one input, the minutes the visitor has already spent there. The score starts at −2 and each minute adds one, so after two minutes the score is zero. We picked those numbers by hand. The [clickbait filter in Lesson 2](/fundamentals/f2-train-and-break/) is also a logistic regression, and it learns its numbers from examples.

Logistic regression passes that score through a sigmoid, an S-shaped rule that turns any score into a probability between 0% and 100%. Zero maps to 50%. The curve flattens near both ends, so a score change near the middle moves the percentage more than the same change at either end. [@google-mlcc-sigmoid]

<!-- step: Read the middle of the curve -->

At minute 2 in the booth example, the score starts at −2 and gains 2, so it reaches zero. The sigmoid puts zero at 50%. Farther up the curve the same extra minute moves the chance less because the curve flattens. [@google-mlcc-sigmoid]

<!-- step: Compare two jumps -->

Compare the change from **2** to **3** minutes with the change from **5** to **6**. The figure also uses a cutoff, the probability at which it switches its answer to Yes. Here that cutoff is 50%. [@google-mlcc-thresholds]

<!-- figure -->
