---
# cspell:ignore mlcc sklearn rosset perlich
id: f37-data-leakage
section: fundamentals
order: 37
title: "How data leakage inflates a test score"
status: shipped
predict: "A model predicts late library returns. It trains with a \"late fee charged\" column, which is filled in after the books come back. How will it do on checkout day?"
predictChoices:
  - label: "About as well as on its test"
    reply: "Turn on the fee column, then switch to checkout day."
  - label: "Worse than a model without that column"
    reply: "Compare both models on checkout day."
  - label: "Better than on its test"
    reply: "Turn on the fee column and compare the two scores."
mechanisms: [data-leakage]
requires: [validation]
takeaway:
  howItWorks: "Data leakage lets a model use information during training and testing that it won't have when it makes predictions in use."
  so: "If a test score seems too high, check whether each input will be available when the model makes predictions."
  sources: [kaufman-rosset-perlich-2011, sklearn-pitfalls]
figure:
  number: "4.65"
  title: "A column that gives the answer away"
  interaction: experiment
  composition: custom
  component: F37DataLeakage
  demo: true
  howItWorks:
    summary: "The figure trains Lesson 2's logistic regression twice in your browser on 200 made-up library records, with and without the fee column, and scores both on 100 held-back records."
    blocks:
      - text: "Each made-up record lists 0 to 4 earlier late returns and 1 to 8 borrowed books. It also says whether the library charged a fee and whether the books came back late. More past late returns and more books made a late return more likely. The library charged a fee for 95% of late returns and no on-time returns."
      - code: |-
          inputs = [1, past late ÷ 4, books ÷ 8]   (+ fee, when the column is on)
          p(late) = 1 ÷ (1 + e^(−w · inputs))
          predict late when p ≥ 0.5
        lang: text
        caption: "From src/figures/f37-data-leakage.ts. The weights w come from Lesson 2's gradient descent (fitWeights: rate 2, 3,000 steps)."
      - text: "Checkout day uses the same 100 held-back records. The model gets a 0 for the fee, since the books haven't come back. The eventual return dates still tell us whether each prediction was right."
  config: {}
checks:
  - id: f37-check-spot
    type: multiple-choice
    prompt: "In October, a school wants to predict which students will pass a class in June. Which input would leak?"
    payload:
      options:
        - "Homework turned in during September"
        - "The student's final exam score"
        - "Classes missed in September"
      answer: 1
    explanation: "The final exam happens after October, when the model makes the prediction. Like the late fee, the exam nearly gives away the answer."
    sources: [sklearn-pitfalls]
  - id: f37-check-score
    type: multiple-choice
    prompt: "Why did the leaky model's test score look so good in the figure?"
    payload:
      options:
        - "The held-back records still had the fee filled in"
        - "It trained on more records"
        - "Its held-back records were easier"
      answer: 0
    misconceptions:
      "1": "Thinks more training records caused the score"
      "2": "Thinks held-back records were easier"
    explanation: "The held-back records came from the same file and included the late fee. On checkout day the fee is unknown, so the score falls."
    sources: [kaufman-rosset-perlich-2011]
sources: [kaufman-rosset-perlich-2011, sklearn-pitfalls, google-mlcc-monitoring]
terms: [Data leakage]
---

A fee can help a library model identify late returns in old records. Will it have that information on checkout day?

<!-- step: Ask when the clue exists -->

### A model that peeks at the answer

[Data leakage](/cheat-sheet/#term-data-leakage) happens when a model learns from information it won't have when it is actually used. It makes a test score look better than the model's real performance. [@sklearn-pitfalls] [@kaufman-rosset-perlich-2011]

Think of a library that wants to predict, on **checkout day**, whether a book will come back late. A record might include:

| feature | known on checkout day? |
|---|---|
| how many books are borrowed | yes |
| the borrower's past late returns | yes |
| late fee charged | **no**, only after a late return |

### The time rule

Every feature has a moment when it becomes known. A model used at prediction time $$t$$ may only learn from features known by then:

$$
\text{usable}(x) \iff \text{time known}(x) \le t
$$

A late fee breaks that rule. In the historical records it nearly gives the answer away, since a fee almost always means the book was late:

$$
P(\text{late} \mid \text{fee charged}) \approx 1
$$

So a model trained on those records leans on the fee and scores brilliantly on a test made from the same records. But on checkout day, the fee is always blank, and that clue disappears. [@kaufman-rosset-perlich-2011]

> **Example.** Suppose 10% of books come back late. A model that relies on the fee finds nearly every late book in the old records. On checkout day, with no fee on any record, it has nothing to go on, and may do no better than always guessing "on time," which is right 90% of the time and catches **zero** late books.

### How leaks sneak in

Leaks are rarely this obvious. A bank account number only exists after someone opens an account, so it can leak whether they did. [@kaufman-rosset-perlich-2011] In one of Google's course examples, a cancer model relied on hospital names that most patients didn't have when the prediction was needed. [@google-mlcc-monitoring] Leaks also happen when test examples, or statistics computed from them, slip into training. [@sklearn-pitfalls]

The fix is the same question every time: **at the moment of prediction, would I really know this?** In the demo, follow each piece of information and test the model only with what checkout day knows.

<!-- step: Follow the information -->

| Time | What the library knows in this example |
| --- | --- |
| Checkout day | No fee has been charged |
| After a late return | The fee nearly gives away the answer |

A bank account number likewise exists only after someone opens an account. [@kaufman-rosset-perlich-2011] In Google's cancer model example, most patients lacked the hospital name it relied on at prediction time. [@google-mlcc-monitoring]

<!-- step: Test with checkout-day records -->

Note the score with the fee column off. Train using the late fee, then switch to checkout-day records.

<!-- figure -->

The held-back records came from the same file and still contain the fee: 95%. On checkout day every fee is 0 and the score falls to 49%. Without the fee in training the score was 76%.

<!-- step: Hints -->

Put prediction day and the event you want to predict on a timeline. Ask whether each input already exists when the prediction happens.
