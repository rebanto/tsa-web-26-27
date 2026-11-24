---
id: f2-train-and-break
section: fundamentals
order: 2
title: "Train & break a classifier"
status: shipped
predict: "You give a model training headlines with some labels flipped to the wrong answer. What happens to its score on new headlines it never saw?"
predictChoices:
  - label: "It goes up"
    reply: "Wrong labels helping? It can happen on a lucky draw. Count how often in the Mislabel run."
  - label: "It stays about the same"
    reply: "Maybe a few bad labels wash out. Run Mislabel 20 times and see if the score holds."
  - label: "It drops"
    reply: "Bad examples, worse model? Run Mislabel 20 times and check whether it drops every time."
takeaway:
  howItWorks: "The classifier adjusts its weights to give the training labels higher probabilities. Its fence depends on those weights and two headline measurements."
  so: "Change the data and you change what it learns, mistakes included. Judge a model on examples it never trained on."
  sources: [jurafsky-martin-slp]
mechanisms: [learning-from-data]
figure:
  number: "4.2"
  title: "Clickbait classifier and Break It Mode"
  interaction: experiment
  composition: custom
  component: F2ClassifierDemo
  demo: true
  howItWorks:
    summary: "A logistic regression we wrote ourselves learns three weights from labeled headlines by gradient descent; no clickbait rule is written anywhere."
    blocks:
      - text: "The model sees two numbers, both capped at 1. Divide the share of ALL-CAPS words by 25% to get caps. For example, a headline with 10% ALL-CAPS words has caps = 0.4. Divide the number of “!” marks by 4 to get bangs. The model never sees the words themselves."
      - code: "score = w0 + w1 × caps + w2 × bangs\np = 1 / (1 + e^(−score))   // clickbait when p ≥ 0.5 (score ≥ 0)"
        lang: text
        caption: "The fence on the chart is where score = 0."
      - code: "for each step:\n  using the weights from the start of the step, for each weight w_i:\n    change_i = rate × average over headlines of (label − p) × input_i\n  add every change_i to its w_i at once"
        lang: text
        caption: "Real update rule in src/figures/classifier.ts (train). Weights start at zero, so the same data always gives the same fence."
      - text: "Overfit swaps the straight fence for a curved one and trains it on up to 3 headlines per label. With u = 2 × caps − 1 and v = 2 × bangs − 1, its score has 10 weighted terms: 1, u, v, u², u·v, v², u³, u²·v, u·v², v³. The figure lists each live weight beside its term."
      - text: "Headlines with the same measurements sit together. Select a dot to inspect the headlines there, then flip a label to retrain on the same measurements. You can also give a headline of your own a label and add it to training. After retraining, the chart glides to the new fence, or shows it right away when reduced motion is on."
      - text: "Mislabel changes clickbait labels to normal, aiming for 30% of all training labels, rounded to the nearest whole headline. It stops when it runs out of clickbait. Drop half keeps roughly the same proportion of each label. Add noise shifts the two measurements at random, keeping the dots inside the chart."
      - text: "Each Run retrains 20 times with numbered, repeatable draws. The chart shows the first draw. Every draw uses the same held-back headlines, and a difference of at most one right answer counts as about the same. The most frequent result decides the prediction. If results tie for most frequent, each tied result counts. The next 20 draws need a new prediction."
      - text: "Why sample headlines? We measured 2,459 real news posts from the Webis-Clickbait-17 corpus the same way. ALL-CAPS words were more common in normal posts than in clickbait (45% against 31%), and fewer than 3% of either had a “!”. Trained on two thirds of them and tested on the rest, this fence scored 69%, no better than always guessing normal. These two measurements don't separate real clickbait, so the headlines here are samples we wrote to show how a fence learns from labels."
      - text: "Log loss measures the probabilities on the held-back headlines. For each headline, take the probability the model gave its true label, take the negative natural logarithm, then average across the headlines. A low probability for the true label adds a big penalty. Lower log loss is better. The result shows the median across the 20 draws."
  config: {}
checks:
  - id: f2-check-wrong-labels
    type: multiple-choice
    prompt: "In the starting sample, Break It marks 7 of the 12 clickbait examples as normal. What does the classifier do with those examples?"
    payload:
      options:
        - "It spots the wrong labels and ignores them"
        - "It moves its fence to fit them, because it can't tell a wrong label from a right one"
        - "It stops working until the labels are fixed"
      answer: 1
    explanation: "The model can't tell a wrong label from a right one. It fits the labels it's given, so the fence shifts toward them."
    sources: [jurafsky-martin-slp]
    confidence: true
  - id: f2-check-overfit
    type: multiple-choice
    prompt: "A classifier gets every one of its training examples right. What does that tell you about new examples?"
    payload:
      options:
        - "It will get new examples right too"
        - "Not much on its own; you have to test it on examples it never saw"
        - "It has stopped learning, so it will get new examples wrong"
      answer: 1
    explanation: "A model can fit its training examples perfectly and still miss the pattern. Only examples held back from training show how it does on new ones."
    sources: [jurafsky-martin-slp]
sources: [jurafsky-martin-slp, webis-clickbait-17]
terms: ["Machine learning", Classifier, Log loss]
---

<!-- step: Setup -->

Each dot on the chart is a headline. The model never reads the words. It measures two things: how much of the headline is in ALL CAPS, and how many “!” marks it has. Then it draws a fence and calls every dot on one side clickbait.

Nobody wrote a rule saying where the fence goes. The model starts with every weight at zero and nudges them, step by step, to give the training labels higher probabilities ([Jurafsky and Martin](/references/#jurafsky-martin-slp)). That's [machine learning](/cheat-sheet/#term-machine-learning): the examples shape what it learns.

<!-- step: Procedure -->

1. **Tap a dot** on the chart and flip its label. Watch the fence move.
2. **Break it.** Pick a way to damage the training data, predict what happens, then run it 20 times.
3. **Type your own headline** and see which side of the fence it lands on.

<!-- figure -->

<!-- step: Observations -->

A high score on the training headlines doesn't promise a high score on new ones. That gap is why people test a model on examples held back from training ([Jurafsky and Martin](/references/#jurafsky-martin-slp)).

Watch the log loss, too. It penalizes confident mistakes more heavily, which a right-or-wrong count can hide.

The headlines here are samples we wrote for this lesson, not real news. Some are tricky on purpose: if two headlines have no caps or “!” marks, they look identical to this model.
