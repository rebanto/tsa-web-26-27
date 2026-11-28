---
id: f26-training-labels
section: fundamentals
order: 26
title: "Change a training label"
status: shipped
predict: "A new blue ticket gets “Return.” What will happen if you flip just one blue Return label to Keep?"
predictChoices:
  - label: "It still gets Return"
    reply: "Flip ticket 1 and compare the totals."
  - label: "It changes to Keep"
    reply: "Flip ticket 1 and check which label has the majority."
mechanisms: [training-labels]
takeaway:
  howItWorks: "This model learns a majority label for each color by counting the answers people supplied."
  so: "Before trusting a model’s prediction, check how people assigned its training labels."
  sources: [google-supervised-learning]
figure:
  number: "4.52"
  title: "Train from the labels on five tickets"
  interaction: experiment
  composition: custom
  component: LabelsExercise
  demo: true
  howItWorks:
    summary: "The demo counts the labels for each color again after every edit."
    blocks:
      - code: |-
          predict Return if count(Return for this color) > count(all tickets of this color) / 2
          otherwise predict Keep
        lang: text
checks:
  - id: f26-check-label
    type: multiple-choice
    prompt: "In a training ticket, what is the label?"
    payload:
      options: ["The color","The ticket number","Keep or Return"]
      answer: 2
    explanation: "The label is the answer the model is meant to predict. In this demo, the color is the input."
    sources: [google-supervised-learning]
  - id: f26-check-ties
    type: multiple-choice
    prompt: "Two orange training tickets have one Keep and one Return. What does a new orange ticket get?"
    payload:
      options: ["Keep","Return","Blue"]
      answer: 0
    explanation: "Return needs more than half of the orange labels. This model uses Keep when the count ties."
    sources: [google-supervised-learning]
sources: [google-supervised-learning]
terms: ["Machine learning"]
---

One mislabeled supply ticket can change how a model sorts the next one.

<!-- step: Read a training ticket -->

Imagine a club sorting borrowed supplies. Each made-up ticket has a color and a person's answer, Keep or Return. Color is a **feature**, an input the model can use. Keep or Return is the **label**, the answer it is supposed to learn. Training on examples with answers is one form of [machine learning](/cheat-sheet/#term-machine-learning). [@google-supervised-learning]

<!-- step: Count one color at a time -->

This model learns the most common label for each color. When the counts tie, it uses Keep.

| Made-up blue labels | Next blue ticket |
| --- | --- |
| Return, Return, Keep | Return wins 2 to 1 |
| Keep, Return, Keep | Keep wins 2 to 1 |

<!-- step: Change one training label -->

Find a blue Return row by its ticket number and flip it to Keep. Switch the new ticket to orange to see which count stayed put.

<!-- figure -->

A mistaken label counts like any other. The model only sees color, so it gives the same answer to two blue items even if one belongs in Keep and one in Return. Try two features in [Train & break a classifier](/fundamentals/f2-train-and-break/).

<!-- step: Hints -->

Find the answer written by a person on the ticket. When you count labels, use only the tickets with the new item's color.
