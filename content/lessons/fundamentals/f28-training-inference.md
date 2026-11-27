---
id: f28-training-inference
section: fundamentals
order: 28
title: "Train a model, then use it"
# Draft pending independent philosophy and prose review.
status: draft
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

Imagine you want to predict how long you will wait at one bus stop. You write down two past waits, 4 and 8 minutes. Those numbers are made up for this lesson. Our model uses their average, 6 minutes, as its only setting.

A [machine learning](/cheat-sheet/#term-machine-learning) model has numbers set during training. Ours learns by taking the average of all the waits you give it. Inference means using the trained model to make a prediction. This one gives its current average every time you ask. [@google-supervised-learning]

<!-- figure -->

Train with one more wait of 12 minutes. The model average now includes all three examples. The last prediction still shows the result of the previous request. Choose Predict next wait and see how the new model is used.

Try predicting twice in a row. You can use the same trained model again without changing it. The average is a guess for a future wait, so it can differ from the time you actually spend at the stop.
