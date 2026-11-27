---
# cspell:ignore sklearn
id: f30-image-classification
section: fundamentals
order: 30
title: "Classify a picture by its pixels"
# Draft pending independent philosophy and prose review.
status: draft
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

Image classification gives a whole image a label from a set of choices. [@cs231n-image-classification] Our [classifier](/cheat-sheet/#term-classifier) has two choices, 1 and 7. We made tiny [pixel](/cheat-sheet/#term-pixel) drawings for both digits. The drawings use 0 for black and 1 for white.

For each label, the model averages each pixel position across two training drawings. A pixel that is white in one and black in the other becomes gray in the average. This kind of classifier compares a new input with the average for each label. [@sklearn-nearest-centroid]

<!-- figure -->

Pick a test digit. It is a separate drawing that the model did not use to make the averages. The model checks the same position in the test image and the average, squares the difference, then adds the results for all 64 positions. The smaller sum wins.

Now move the test drawing to the right. The real digit has the same label, but the white parts line up with different parts of the averages. Compare the prediction with the actual label to see whether the model still recognizes it.
