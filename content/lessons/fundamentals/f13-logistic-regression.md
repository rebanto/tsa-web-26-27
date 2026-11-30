---
# cspell:ignore mlcc
id: f13-logistic-regression
section: fundamentals
order: 13
title: "Turn a score into a probability with logistic regression"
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
requires: [linear-regression]
level: stretch
takeaway:
  howItWorks: "Logistic regression uses a sigmoid to turn a linear score into a probability."
  so: "Compare the percentages. Equal changes in score can produce different changes in probability."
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
    misconceptions:
      "0": "Thinks a zero score means zero probability"
    explanation: "A score of 0 gives 50%."
    sources: [google-mlcc-sigmoid]
  - id: f13-check-near-top
    type: multiple-choice
    prompt: "The score is already large and positive. Another small rise will do what to the probability?"
    payload: { options: ["Push it past 100%", "Lower it a little", "Raise it a little"], answer: 2 }
    misconceptions:
      "0": "Thinks probability can pass 100%"
      "1": "Thinks a higher score lowers probability"
    explanation: "The sigmoid gets flatter as the score increases. The probability keeps rising toward 100%."
    sources: [google-mlcc-sigmoid]
sources: [google-mlcc-sigmoid, google-mlcc-thresholds]
terms: [Classifier]
---

<!-- step: Give the model a score -->

### How a score differs from a probability

Will a visitor stay to see a booth demo? This made-up [classifier](/cheat-sheet/#term-classifier) uses one input, $$t$$, the minutes the visitor has already spent at the booth. Like the line in [linear regression](/fundamentals/f12-linear-regression/), it computes a score:

$$
z = -2 + 1 \cdot t
$$

We picked the numbers $$-2$$ and $$1$$ by hand. (The [clickbait filter in Lesson 2](/fundamentals/f2-train-and-break/) is also a logistic regression, and it learns its numbers from examples.)

The trouble is that $$z$$ can be any number. At 10 minutes it is 8, and "8" isn't a probability. We need a function that takes any score and returns a chance between 0 and 1.

### The sigmoid

Logistic regression passes the score through the **sigmoid**, an S-shaped curve: [@google-mlcc-sigmoid]

$$
P(\text{stays}) = \sigma(z) = \frac{1}{1 + e^{-z}}
$$

Look at the pieces. When $$z$$ is large, $$e^{-z}$$ is tiny, so $$\sigma(z)$$ is close to 1. When $$z$$ is very negative, $$e^{-z}$$ is huge, so $$\sigma(z)$$ is close to 0. When $$z = 0$$, $$e^{0} = 1$$ and $$\sigma(0) = \tfrac{1}{2}$$.

> **Example.** Follow a visitor through the booth.
>
> | minutes $$t$$ | score $$z$$ | chance $$\sigma(z)$$ |
> |---|---|---|
> | 0 | −2 | 0.12 |
> | 2 | 0 | 0.50 |
> | 3 | 1 | 0.73 |
> | 6 | 4 | 0.98 |
>
> Going from minute 2 to minute 3 adds 23 percentage points. Going from 6 to 7 adds only about 1, because the curve has flattened out near the top.

### Reading the score backward

Run the sigmoid in reverse and you get the **log-odds**: the score is the logarithm of "chance it happens ÷ chance it doesn't": [@google-mlcc-sigmoid]

$$
z = \ln \frac{p}{1 - p}
$$

So each extra minute adds 1 to the log-odds. Near 50% that is a big jump in chance. Near 0% or 100%, the same step barely moves it.

### From chance to decision

A chance still isn't a yes-or-no answer. To decide, pick a **threshold**: say "stays" when $$\sigma(z) \ge 0.5$$, which happens exactly when $$z \ge 0$$. Raise the threshold to 0.9 and the model says "stays" less often, trading misses for fewer false alarms. [@google-mlcc-thresholds]

<!-- step: Read the middle of the curve -->

At minute 2 in the booth example, the score starts at −2 and gains 2, so it reaches zero. The sigmoid puts zero at 50%. Farther up the curve the same extra minute moves the chance less because the curve flattens. [@google-mlcc-sigmoid]

<!-- step: Compare two jumps -->

Compare the change from **2** to **3** minutes with the change from **5** to **6**. The figure also uses a cutoff, the probability at which it switches its answer to Yes. Here that cutoff is 50%. [@google-mlcc-thresholds]

<!-- figure -->
