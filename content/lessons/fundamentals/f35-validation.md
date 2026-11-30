---
# cspell:ignore mulberry mlcc
id: f35-validation
section: fundamentals
order: 35
title: "Why use a separate test set?"
status: shipped
predict: "You try 20 models that can only guess, and keep the one with the best score on 20 validation examples. What will it score on new examples?"
predictChoices:
  - label: "About its validation score"
    reply: "Pick 20 models, then run the test set."
  - label: "About 50%, like guessing"
    reply: "Pick 20 models, then run the test set to check."
  - label: "Higher than its validation score"
    reply: "Pick 20 models, then compare the two scores."
mechanisms: [validation]
requires: [learning-from-data]
takeaway:
  howItWorks: "If you compare many models on one validation set, some may score well by chance. Test the model you picked on a separate set to estimate how well it does on new examples."
  so: "When someone reports the best score out of many tries, ask for a test score on examples they didn't use to pick the model."
  sources: [google-mlcc-datasets]
figure:
  number: "4.63"
  title: "Pick the best guesser, then test it"
  interaction: experiment
  composition: custom
  component: F35Validation
  demo: true
  howItWorks:
    summary: "All the numbers come from coin flips drawn in your browser with a fixed seed, so every visit shows the same draw."
    blocks:
      - text: "There are 1,000 test examples and up to 100 candidate models. Each example's answer is yes or no with equal chance. Each model guesses yes or no with equal chance for every example, so its true accuracy is 50%."
      - code: |-
          validation score = right guesses ÷ validation examples
          winner = the model with the highest validation score
          reported = the winner’s score on the 1,000 test examples
        lang: text
        caption: "From src/figures/f35-validation.ts. On a tie, the first model wins."
      - text: "The coin flips come from Lesson 2's seeded random number generator. For each validation size the same candidates are used as you raise the number tried."
  config: {}
checks:
  - id: f35-check-report
    type: multiple-choice
    prompt: "A team tries 50 settings and keeps the one with the best validation score. Which score should they report for new examples?"
    payload:
      options:
        - "Its score on the validation set they picked it with"
        - "Its score on a test set they didn't use for any choice"
        - "Its score on the training set"
      answer: 1
    misconceptions:
      "0": "Thinks the picking score is still fair"
      "2": "Thinks training score shows new-data results"
    explanation: "Of 50 models, some may score well on the validation set by chance. Test the winner on examples you didn't use to pick it."
    sources: [google-mlcc-datasets]
  - id: f35-check-size
    type: multiple-choice
    prompt: "In the figure, what made the winner's lucky validation score smaller?"
    payload:
      options:
        - "Trying more models"
        - "Using more validation examples"
        - "Running the test set first"
      answer: 1
    misconceptions:
      "0": "Thinks more models shrink lucky scores"
    explanation: "A larger validation set makes a high score by chance less likely. With 200 validation examples, the best of 100 guessers scored 56% instead of 75%."
    sources: []
sources: [google-mlcc-datasets]
terms: []
---

If you pick the best of many guessers, how well will that guesser do on a new test?

<!-- step: Give each set one job -->

### Three sets, three jobs

When you build a model, you split your labeled examples into three piles and never mix them up: [@google-mlcc-datasets]

| Set | Job |
| --- | --- |
| Training | Teach the model |
| Validation | Compare versions as you work, and pick one |
| Test | Check the final choice on examples saved for the end |

The test set gives the winner a fresh set of examples after **all** choices are made. [@google-mlcc-datasets] Why isn't the validation score good enough?

### Picking the best is a kind of training

Every score has some luck in it. If a model guesses at random on $$n$$ yes-or-no questions, the number it gets right averages $$n/2$$ but wobbles around that. The typical size of the wobble is the **standard deviation** of a coin-flip count:

$$
\sigma = \sqrt{n \cdot \tfrac12 \cdot \tfrac12} = \frac{\sqrt{n}}{2}
$$

Try many models on the same validation set and some will score well by chance. Test the winner on a separate set to see whether the high score holds up.

> **Example.** Twenty models that all guess by coin flip each answer $$n = 20$$ validation questions. Each expects 10 right, with $$\sigma = \sqrt{20}/2 \approx 2.2$$. The best of twenty can easily land two standard deviations high: about 14 or 15 right, or 75%.
>
> On a locked test set, that same model is still flipping coins and scores near 50%.
>
> With $$n = 200$$ questions, $$\sigma = \sqrt{200}/2 \approx 7.1$$ on an average of 100. Getting 75% would need 150 right, about 7 standard deviations high, which pure luck essentially never does.

### Two lessons from the math

1. **More validation examples** shrink the role of luck: the wobble grows like $$\sqrt{n}$$, but the score grows like $$n$$.
2. **More models compared** gives luck more chances to win. The more versions you try, the more the best validation score overstates the truth.

That is why the test set stays locked until the end. The moment you use it to choose, it becomes another validation set, and you need a new one. [@google-mlcc-datasets]

<!-- step: Watch luck choose a winner -->

Each model here guesses by coin flip, so either answer is equally likely. The best of 20 guessed 15 of 20 validation answers right. The same model scored 48% on the separate test, about what a coin flip earns.

Its high validation score was luck. A lucky streak is easy over 20 questions and much harder over 200, so more validation examples make the winner's lucky score smaller.

<!-- step: Try more models and more examples -->

Try 1, 5, 20 and 100 models. Run the test on 1,000 new examples, then compare the best validation score using 20 and 200 validation examples.

<!-- figure -->

Trying more models gives you more chances to find a lucky one. Every choice you make using a set fits that set a little better. Save the test set for the end and collect fresh examples when you can. [@google-mlcc-datasets]

<!-- step: Hints -->

Ask which examples the team already used to choose its favorite model. For the second check, compare the scores at 20 and 200 validation examples.
