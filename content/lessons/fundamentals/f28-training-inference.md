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

Imagine two made-up past waits, 4 and 8 minutes. Our [machine learning](/cheat-sheet/#term-machine-learning) model stores one setting, their average. **Training** sets the model's numbers. **Inference** uses those numbers to make a prediction. [@google-supervised-learning]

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
