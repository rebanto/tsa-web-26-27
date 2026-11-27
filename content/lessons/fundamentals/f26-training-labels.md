---
id: f26-training-labels
section: fundamentals
order: 26
title: "Change a training label"
# Draft pending independent philosophy and prose review.
status: draft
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

Imagine a school club sorting borrowed supplies into Keep or Return. In this made-up example, a person fills in a ticket for each item with its color and a label, Keep or Return. The color is a feature, which means an input the model can use. The label is the answer the model is supposed to learn. Using examples with answers is one form of [machine learning](/cheat-sheet/#term-machine-learning). [@google-supervised-learning]

Our small model remembers the most common label for each color. When two labels tie, it uses Keep. The ticket number helps you pick a row to edit.

<!-- figure -->

Flip one blue Return label and compare the count for a new blue ticket. Then switch the new ticket to orange. The model counts blue and orange tickets separately, so editing a blue label leaves the orange prediction alone.

A person could mark an item Return by mistake. The model would count that label like any other. It also has only color to work with. Giving it two blue items with different answers means at least one of them will get the wrong prediction. Try a model that learns from two features in [Train & break a classifier](/fundamentals/f2-train-and-break/).
