---
# cspell:ignore mlcc sklearn rosset perlich
id: f37-data-leakage
section: fundamentals
order: 37
title: "How can a model cheat on its test?"
status: shipped
predict: "A model predicts late library returns. It trains with a “late fee charged” column, which is filled in after the books come back. How will it do on checkout day?"
predictChoices:
  - label: "About as well as on its test"
    reply: "Turn on the fee column, then switch to checkout day."
  - label: "Worse than a model without that column"
    reply: "Compare both models on checkout day."
  - label: "Better than on its test"
    reply: "Turn on the fee column and compare the two scores."
mechanisms: [data-leakage]
takeaway:
  howItWorks: "A leaky column carries the answer into training and testing, so the model leans on it, then loses it the moment it predicts for real."
  so: "For every input, ask whether you’d have it at prediction time, and treat a suspiciously high score as a reason to check."
  sources: [kaufman-rosset-perlich-2011, sklearn-pitfalls]
figure:
  number: "4.65"
  title: "A column that gives the answer away"
  interaction: experiment
  composition: custom
  component: F37DataLeakage
  demo: true
  howItWorks:
    summary: "The figure trains Lesson 2’s logistic regression twice in your browser on 200 made-up library records, with and without the fee column, and scores both on 100 held-back records."
    blocks:
      - text: "Each made-up record has earlier late returns (0–4), books borrowed (1–8), whether a fee was charged and whether the books came back late. Lateness was more likely with more past late returns and more books. A late return had a 95% chance of a fee. On-time returns never got a fee."
      - code: |-
          inputs = [1, past late ÷ 4, books ÷ 8]   (+ fee, when the column is on)
          p(late) = 1 ÷ (1 + e^(−w · inputs))
          predict late when p ≥ 0.5
        lang: text
        caption: "From src/figures/f37-data-leakage.ts. The weights w come from Lesson 2’s gradient descent (fitWeights: rate 2, 3,000 steps)."
      - text: "Checkout day uses the same 100 held-back records. The model gets a 0 for the fee, since the books haven’t come back. The eventual return dates still tell us whether each prediction was right."
  config: {}
checks:
  - id: f37-check-spot
    type: multiple-choice
    prompt: "In October, a school wants to predict which students will pass a class in June. Which input would leak?"
    payload:
      options:
        - "Homework turned in during September"
        - "The student’s final exam score"
        - "Classes missed in September"
      answer: 1
    explanation: "The final exam happens after the prediction is made, so it won’t be known in October. It works like the late fee: it nearly gives away the answer."
    sources: [sklearn-pitfalls]
  - id: f37-check-score
    type: multiple-choice
    prompt: "Why did the leaky model’s test score look so good in the figure?"
    payload:
      options:
        - "The held-back records still had the fee filled in"
        - "It trained on more records"
        - "Its held-back records were easier"
      answer: 0
    explanation: "The held-back records came from the same file, so they carried the fee too. On checkout day there’s no fee to use, and the score falls."
    sources: [kaufman-rosset-perlich-2011]
sources: [kaufman-rosset-perlich-2011, sklearn-pitfalls, google-mlcc-monitoring]
terms: [Data leakage]
---

<!-- step: Start here -->

[Data leakage](/cheat-sheet/#term-data-leakage) can happen when a model learns from information it won’t have when it’s really used. That can make a test score look better than the model’s performance in real use. [@sklearn-pitfalls] [@kaufman-rosset-perlich-2011]

<!-- step: Try it -->

1. With the fee column off, note the score.
2. Turn on **Train with the “late fee charged” column**. Watch the score jump.
3. Turn on **Show the records as they look on checkout day**. On that day, no fee exists yet. Compare the new score with the one you noted.

<!-- step: What leaked -->

A late fee is charged only after books come back late, so the column nearly gives away the answer. The model learns to lean on it. The held-back records come from the same file, so they have the fee too, and the score rises to 95%. On checkout day every fee is still uncharged, so the demo gives the model a zero there. The leaky model drops to 49%, worse than the honest model’s 76%.

<!-- step: Spotting leaks -->

Ask of every column: would I know this when I make the prediction? A classic example is predicting who will open a bank account from the account number. That number exists only after the account is opened. [@kaufman-rosset-perlich-2011] In a Google course example, a cancer model leaned on the hospital’s name, which most patients didn’t have yet. [@google-mlcc-monitoring] A score that seems too good to be true is a reason to check.
