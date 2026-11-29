---
id: f28-training-inference
section: fundamentals
order: 28
title: "Train a model, then use it"
status: shipped
predict: "If you train on a 12-minute wait, does the last prediction change before you ask for a new one?"
predictChoices:
  - label: "Yes"
    reply: "Train once and compare the model and last prediction."
  - label: "No"
    reply: "Train once, then predict to see when each number changes."
mechanisms: [training-vs-inference]
takeaway:
  howItWorks: "Training stores a new average. Inference copies the current average into a prediction."
  so: "When a tool returns a new answer, ask whether it used the same model or a model that was updated."
  sources: [google-supervised-learning]
figure:
  number: "4.54"
  title: "A model for the next bus wait"
  interaction: experiment
  composition: custom
  component: TrainingExercise
  demo: true
  howItWorks:
    summary: "The model uses a single number, the average wait in the training set."
    blocks:
      - code: |-
          train: model = sum(training waits) / number of training waits
          predict: last prediction = model
        lang: text
      - text: "The model starts at (4 + 8) ÷ 2 = 6 minutes. Training on 12 adds the new wait and gives (4 + 8 + 12) ÷ 3 = 8 minutes."
checks:
  - id: f28-check-train
    type: multiple-choice
    prompt: "Which action changes the model in this example?"
    payload:
      options: ["Predicting the next wait","Adding a wait and training again","Reading the last prediction"]
      answer: 1
    explanation: "Training includes the new wait in the average. Asking for a prediction only reads the current average."
    sources: [google-supervised-learning]
  - id: f28-check-predict
    type: multiple-choice
    prompt: "A model trained on 2- and 6-minute waits predicts twice without training. What does it predict?"
    payload:
      options: ["4 minutes both times","2 minutes, then 6 minutes","4 minutes, then 6 minutes"]
      answer: 0
    explanation: "The average stays at 4 minutes between predictions because the training waits stay the same."
    sources: [google-supervised-learning]
sources: [google-supervised-learning]
terms: ["Machine learning"]
---

At a bus stop, the latest prediction can stay on screen even after the model changes.

<!-- step: Learn one setting -->

### Two different jobs

Every [machine learning](/cheat-sheet/#term-machine-learning) model has two phases, and it helps to keep them apart: [@google-supervised-learning]

- **Training** looks at examples and **sets the model’s numbers**, its parameters.
- **Inference** uses those numbers, unchanged, to **make a prediction** for a new case.

Training is the slow, expensive part. It happens before you ever use the model. Inference is what happens each time you ask.

### A model with one number

Our bus-stop model predicts the wait in minutes. It has a single parameter $$\theta$$ (theta), and training sets it to the average of the past waits $$w_1, \dots, w_n$$:

$$
\theta = \frac{1}{n} \sum_{i=1}^{n} w_i
$$

Inference just reads the parameter back out:

$$
\text{prediction} = \theta
$$

> **Example.** Two made-up past waits, 4 and 8 minutes.
>
> | Action | Model $$\theta$$ | Last prediction |
> |---|---|---|
> | Train on 4 and 8 | $$\tfrac{4 + 8}{2} = 6$$ | none yet |
> | Ask for a prediction | 6 | 6 |
> | Train again with 12 added | $$\tfrac{4 + 8 + 12}{3} = 8$$ | still 6 |
> | Ask again | 8 | 8 |
>
> Asking never changes $$\theta$$. Only training does. And until you ask again, the screen still shows the old prediction.

### The same split in big models

A chatbot works the same way, at a vastly larger scale. Training set its enormous list of numbers before release. When you chat with it, it is doing inference: reading those numbers to predict tokens. Your messages don’t retrain it as you type. That is also why a model can be confidently out of date: its numbers only know what was in its training data. [@google-supervised-learning]

<!-- step: Follow a prediction -->

| Action | Model | Last prediction |
| --- | --- | --- |
| Train on 4 and 8 | (4 + 8) ÷ 2 = 6 min | None yet |
| Ask for a prediction | 6 min | 6 min |
| Ask again | 6 min | 6 min |

Asking for a prediction reads the average. Training recomputes it.

<!-- step: Add a new wait -->

Train with the 12-minute wait. Compare the model average, which now includes three waits, with the last prediction. Then choose **Predict next wait** twice.

<!-- figure -->

The last prediction stays put until you ask again. Reusing the model leaves its average alone. The prediction is a guess and can differ from your actual wait.

<!-- step: Hints -->

Track the list of waits. Recomputing their average changes the model. Reading the current average uses it.
