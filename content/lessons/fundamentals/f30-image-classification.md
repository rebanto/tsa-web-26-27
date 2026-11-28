---
# cspell:ignore sklearn
id: f30-image-classification
section: fundamentals
order: 30
title: "Classify a picture by its pixels"
status: shipped
predict: "If you move the test digit 1 one pixel to the right, will it still get the label 1?"
predictChoices:
  - label: "It will stay 1"
    reply: "Try 1 pixel right and compare both distances."
  - label: "It could get 7"
    reply: "Try 1 pixel right and compare the winner with the actual label."
mechanisms: [image-distance]
takeaway:
  howItWorks: "This classifier compares the input with one average image per class and picks the closest."
  so: "Test image classifiers on realistic changes in position as well as on centered examples."
  sources: [sklearn-nearest-centroid]
figure:
  number: "4.56"
  title: "Match a digit to two average images"
  interaction: explore
  composition: custom
  component: DigitsExercise
  demo: true
  howItWorks:
    summary: "For each label, the demo averages the corresponding pixels of two training drawings. It compares a separate test drawing with both averages."
    blocks:
      - code: |-
          average pixel = (training pixel A + training pixel B) / 2
          distance = sum((test pixel − average pixel)²)
          pick the label with the smaller distance, or report a tie
        lang: text
      - text: "The demo uses squared Euclidean distance. Taking the square root gives Euclidean distance and keeps the two distances in the same order."
checks:
  - id: f30-check-closest
    type: multiple-choice
    prompt: "The distance to average 1 is 5. The distance to average 7 is 3. Which label does the classifier pick?"
    payload:
      options: ["1","7","Tie"]
      answer: 1
    explanation: "The closest image has the smaller distance. Here that is the average 7."
    sources: [sklearn-nearest-centroid]
  - id: f30-check-moving
    type: multiple-choice
    prompt: "Why can sliding a digit sideways change its prediction?"
    payload:
      options: ["The slide changes its true label","The average drawings slide too","The same white pixels are compared with different positions in the averages"]
      answer: 2
    explanation: "The distance compares matching grid positions. Moving the drawing changes which positions line up."
    sources: [sklearn-nearest-centroid]
sources: [cs231n-image-classification, sklearn-nearest-centroid]
terms: ["Classifier","Pixel"]
---

You still see a 1 after sliding it sideways. Will the classifier?

<!-- step: Give the whole image a label -->

Image classification gives a whole image a label. [@cs231n-image-classification] This [classifier](/cheat-sheet/#term-classifier) chooses between 1 and 7 from tiny, made-up drawings. Each [pixel](/cheat-sheet/#term-pixel) is black (0) or white (1).

<!-- step: Compare the same pixel positions -->

The model averages two training drawings per label, one pixel position at a time. At a spot that is white in one and black in the other, the average is gray: (1 + 0) ÷ 2 = 0.5. [@sklearn-nearest-centroid]

To label a new drawing, compare it with each average square by square. At each of the 64 squares, subtract the two values and square the result, so a white square (1) over a gray one (0.5) adds 0.25. Add up all 64. That total is the **distance**, and the smaller distance wins. If a drawing scores 2 against average 1 and 4 against average 7, it gets the label 1.

<!-- step: Slide a test digit -->

Choose a separate test drawing that was left out of training. Move it right and compare its distances and predicted label.

<!-- figure -->

The actual digit stays the same. The squares that line up with the white parts of each average can change, so the closest average can change too.

<!-- step: Hints -->

Compare the two distances. Think about which grid positions change when the same digit slides.
