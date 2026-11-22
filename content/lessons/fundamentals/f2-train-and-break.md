---
id: f2-train-and-break
section: fundamentals
order: 2
title: "Train & break a classifier"
status: draft
predict: "Which kind of damage to the training data will hurt the score on new headlines the most?"
takeaway:
  howItWorks: "Draft for human review: the classifier draws whatever line best fits the labeled examples it was given."
  so: "Draft for human review: the data decides what it learns, mistakes included."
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
      - text: "Each headline becomes two numbers counted from its text: the share of its words written in ALL CAPS (a quarter or more counts as the maximum) and its number of “!” marks (four or more counts as the maximum). The model never sees the words themselves."
      - code: "score = w0 + w1 × caps + w2 × bangs\np = 1 / (1 + e^(−score))   // clickbait when p ≥ 0.5 (score ≥ 0)"
        lang: text
        caption: "The fence on the chart is where score = 0."
      - code: "for each step:\n  using the weights from the start of the step, for each weight w_i:\n    change_i = rate × average over headlines of (label − p) × input_i\n  add every change_i to its w_i at once"
        lang: text
        caption: "Real update rule in src/figures/classifier.ts (train). Weights start at zero, so the same data always gives the same fence."
      - text: "Overfit swaps the straight fence for a curved one and trains it on only 6 headlines. With u = 2 × caps − 1 and v = 2 × bangs − 1, its score has 10 weighted terms: 1, u, v, u², u·v, v², u³, u²·v, u·v², v³. The figure lists each live weight beside its term."
      - text: "Headlines with the same two measurements sit on exactly the same spot; a small number beside the mark says how many."
      - text: "Break It options that need randomness use a numbered random draw, so any result can be repeated exactly."
  config: {}
checks:
  - id: f2-check-wrong-labels
    type: multiple-choice
    prompt: "A third of the clickbait examples are labeled normal by mistake. What does the classifier do with them?"
    payload:
      options:
        - "It spots the wrong labels and ignores them"
        - "It moves its fence to fit them, because it can't tell a wrong label from a right one"
        - "It stops working until the labels are fixed"
      answer: 1
    explanation: "Draft for human review: the model only learns from the labels it's given. It has no separate idea of what clickbait really is."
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
    explanation: "Draft for human review: a model can fit its training examples perfectly and still miss the real pattern. Only held-back examples show how it does on new data."
    sources: [jurafsky-martin-slp]
sources: [jurafsky-martin-slp]
terms: []
---

*Draft outline for human authoring and review. The classifier, Break It Mode and both checks work. Before this lesson ships, the team must write the lesson prose and final takeaways, review both checks, and replace the sample headlines with a cleared, cited subset of a real labeled dataset (the candidate is Webis-Clickbait-17, whose license is not yet verified). Pick and cite the textbook chapter for logistic regression.*
