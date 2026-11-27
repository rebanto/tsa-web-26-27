---
# cspell:ignore mulberry mlcc
id: f35-validation
section: fundamentals
order: 35
title: "Why keep a test set locked away?"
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
takeaway:
  howItWorks: "Choosing the best of many models on one validation set rewards lucky fits, so only a test set left out of every choice measures the winner fairly."
  so: "When someone reports the best score out of many tries, ask whether it was then checked on examples that played no part in picking it."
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
      - text: "There are 1,000 test examples and up to 100 candidate models. Each example’s answer is yes or no with equal chance. Each model guesses yes or no with equal chance for every example, so its true accuracy is 50%."
      - code: |-
          validation score = right guesses ÷ validation examples
          winner = the model with the highest validation score
          reported = the winner’s score on the 1,000 test examples
        lang: text
        caption: "From src/figures/f35-validation.ts. On a tie, the first model wins."
      - text: "The coin flips come from Lesson 2’s seeded random number generator (mulberry32). The tests check that the best validation score rises as more models are tried, that more validation examples shrink it, and that the winner’s test score stays between 45% and 55%."
  config: {}
checks:
  - id: f35-check-report
    type: multiple-choice
    prompt: "A team tries 50 settings and keeps the one with the best validation score. Which score should they report for new examples?"
    payload:
      options:
        - "Its score on the validation set they picked it with"
        - "Its score on a test set they didn’t use for any choice"
        - "Its score on the training set"
      answer: 1
    explanation: "Picking the best of 50 on the validation set favors lucky fits. A test set that played no part in the choice gives a fair score."
    sources: [google-mlcc-datasets]
  - id: f35-check-size
    type: multiple-choice
    prompt: "In the figure, what made the winner’s lucky validation score smaller?"
    payload:
      options:
        - "Trying more models"
        - "Using more validation examples"
        - "Running the test set first"
      answer: 1
    explanation: "Lucky streaks are rarer over more examples. With 200 validation examples, the best of 100 guessers scored 56% instead of 75%."
    sources: []
sources: [google-mlcc-datasets]
terms: []
---

<!-- step: Start here -->

To build a model, people split their examples into three sets. The **training set** teaches the model. The **validation set** compares versions while you build. The **test set** is saved for one final check. [@google-mlcc-datasets]

<!-- step: Try it -->

1. Start with 1 model tried. Then try 5, 20 and 100. Watch the best validation score.
2. Press **Run the test set** to score the winner on 1,000 new examples.
3. Change the number of validation examples and compare.

<!-- step: Winning by luck -->

Every model here guesses by flipping a coin, so none is really better than 50%. Still, the more models you try, the higher the best validation score climbs. In our run, the best of 20 got 15 of 20 validation examples right. The test set shows the truth: the winner is still guessing. More validation examples make lucky streaks rarer.

<!-- step: Why the test set stays locked -->

Each time you use a set to make a choice, the choice fits that set a little. Validation and test sets both “wear out” with repeated use. Keep the test set for the end, and collect fresh examples when you can. [@google-mlcc-datasets]
