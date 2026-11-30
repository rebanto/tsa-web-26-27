---
id: f26-training-labels
section: fundamentals
order: 26
title: "Change a training label"
status: shipped
predict: "A new blue ticket gets \"Return.\" What will happen if you flip just one blue Return label to Keep?"
predictChoices:
  - label: "It still gets Return"
    reply: "Flip ticket 1 and compare the totals."
  - label: "It changes to Keep"
    reply: "Flip ticket 1 and check which label has the majority."
mechanisms: [training-labels]
requires: [learning-from-data]
takeaway:
  howItWorks: "This model learns a majority label for each color by counting the answers people supplied."
  so: "Check how people assigned the training labels before you trust a prediction."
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
    misconceptions:
      "0": "Thinks the label is the input"
      "1": "Thinks the label is the ticket number"
    explanation: "The label is the answer the model is meant to predict. In this demo, the color is the input."
    sources: [google-supervised-learning]
  - id: f26-check-ties
    type: multiple-choice
    prompt: "Two orange training tickets have one Keep and one Return. What does a new orange ticket get?"
    payload:
      options: ["Keep","Return","Blue"]
      answer: 0
    misconceptions:
      "1": "Thinks ties go to Return"
    explanation: "The model predicts Return if more than half the orange labels say Return. It predicts Keep when the counts tie."
    sources: [google-supervised-learning]
sources: [google-supervised-learning]
terms: ["Machine learning"]
---

Change one label. Does the model change how it sorts the next supply ticket?

<!-- step: Read a training ticket -->

### Features and labels

Imagine a club sorting borrowed supplies. Each made-up ticket has a color and a person's answer, Keep or Return. In machine-learning words: [@google-supervised-learning]

- the color is a **feature** $$x$$, an input the model can use;
- Keep or Return is the **label** $$y$$, the answer it is supposed to learn.

Learning from examples that come with answers is called **supervised learning**, one form of [machine learning](/cheat-sheet/#term-machine-learning). [@google-supervised-learning] A training set is just a list of pairs:

$$
(x_1, y_1),\ (x_2, y_2),\ \dots,\ (x_n, y_n)
$$

### The simplest possible model

Our model learns one thing per color: the label that appears most often. For a color $$c$$, let $$R_c$$ be the number of Return tickets and $$N_c$$ the number of all tickets of that color. The rule is:

$$
\text{Return if } R_c > \tfrac{1}{2} N_c, \text{ else Keep}
$$

So a tie goes to Keep. Nothing else about the ticket matters, and other colors never affect each other.

> **Example.** Three blue tickets in training:
>
> | Blue labels | Return count | Half of 3 | Next blue ticket |
> |---|---|---|---|
> | Return, Return, Keep | 2 | 1.5 | Return |
> | Keep, Return, Keep | 1 | 1.5 | Keep |
>
> Changing **one** label flipped the prediction for every future blue ticket.

### Why labels matter so much

The model has no idea what the supplies are or why people keep them. Everything it knows comes from the labels it was given. If one person mislabels a ticket, the model learns that mistake as if it were true, and with only a few examples, a single label can tip the vote. [@google-supervised-learning]

Real models learn far more complicated rules from far more examples, but the same thing holds: **a model is only as good as its labels.** In the demo, change one training label and watch which predictions move.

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
