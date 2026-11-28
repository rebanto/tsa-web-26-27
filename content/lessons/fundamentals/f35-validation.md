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
  howItWorks: "Choosing the best of many models on one validation set rewards lucky fits. A separate test set estimates how well the winner will do on new examples."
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
      - text: "The coin flips come from Lesson 2’s seeded random number generator. For each validation size the same candidates are used as you raise the number tried."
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

The best guesser in a tryout can look much stronger than it really is.

<!-- step: Give each set one job -->

| Set | Job |
| --- | --- |
| Training | Teach the model |
| Validation | Compare versions as you work |
| Test | Check the final choice on examples saved for the end |

The test set gives the winner a new set of examples after all choices are made. [@google-mlcc-datasets]

<!-- step: Watch luck choose a winner -->

Each model here guesses by coin flip, so either answer is equally likely. The best of 20 guessed 15 of 20 validation answers right. The same model scored 48% on the separate test, about what a coin flip earns.

Its high validation score was luck. A lucky streak is easy over 20 questions and much harder over 200, so more validation examples make the winner's lucky score smaller.

<!-- step: Try more models and more examples -->

Try 1, 5, 20 and 100 models. Run the test on 1,000 new examples, then compare the best validation score using 20 and 200 validation examples.

<!-- figure -->

Trying more models gives you more chances to find a lucky one. Every choice you make using a set fits that set a little better. Save the test set for the end and collect fresh examples when you can. [@google-mlcc-datasets]

<!-- step: Hints -->

Ask which examples the team already used to choose its favorite model. For the second check, compare the scores at 20 and 200 validation examples.
