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
requires: [pixel-values]
takeaway:
  howItWorks: "This classifier compares the input with one average image per class and picks the closest."
  so: "Test centered examples and images where the object is out of position."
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
    misconceptions:
      "0": "Thinks the larger distance wins"
    explanation: "The average image for 7 has the smaller distance, so the classifier picks 7."
    sources: [sklearn-nearest-centroid]
  - id: f30-check-moving
    type: multiple-choice
    prompt: "Why can sliding a digit sideways change its prediction?"
    payload:
      options: ["The slide changes its true label","The average drawings slide too","The same white pixels are compared with different positions in the averages"]
      answer: 2
    misconceptions:
      "0": "Thinks sliding changes the true label"
      "1": "Thinks the average drawings slide too"
    explanation: "The classifier compares pixels at the same grid positions. Moving the drawing changes which pixels match."
    sources: [sklearn-nearest-centroid]
sources: [cs231n-image-classification, sklearn-nearest-centroid]
terms: ["Classifier","Pixel"]
---

Slide a handwritten 1 sideways. Does the classifier still call it a 1?

<!-- step: Give the whole image a label -->

### One label for the whole picture

Image classification gives a whole image a single label: *cat*, *truck*, *1*. [@cs231n-image-classification] This [classifier](/cheat-sheet/#term-classifier) chooses between 1 and 7 from tiny made-up drawings, 8 × 8 squares where each [pixel](/cheat-sheet/#term-pixel) is black (0) or white (1). Unroll the grid row by row and each drawing becomes a list of 64 numbers:

$$
x = (x_1, x_2, \dots, x_{64})
$$

### Step 1: average each label

For each label, the model averages its training drawings **pixel by pixel**. The result is the label's **centroid**, a sort of blurry "typical" drawing: [@sklearn-nearest-centroid]

$$
c_{\text{label}} = \frac{1}{n} \sum_{\text{drawings with that label}} x
$$

Where every 1 had a white square, the centroid is 1. Where only half did, it is 0.5, a gray.

### Step 2: find the closest average

To label a new drawing $$x$$, compare it with each centroid square by square. Subtract, square, and add up all 64:

$$
d(x, c) = \sum_{i=1}^{64} (x_i - c_i)^2
$$

The label whose centroid is **closest**, with the smallest $$d$$, wins. [@sklearn-nearest-centroid]

> **Example.** Shrink it to 4 pixels. The "1" centroid is $$(0, 1, 0, 1)$$ and the "7" centroid is $$(1, 1, 0, 0.5)$$. A new drawing is $$x = (0, 1, 0, 1)$$.
>
> $$d(x, c_1) = 0 + 0 + 0 + 0 = 0$$
>
> $$d(x, c_7) = 1 + 0 + 0 + 0.25 = 1.25$$
>
> It is closer to the "1" average, so the label is **1**.

### Why sliding breaks it

Notice what the distance compares: square 1 with square 1, square 2 with square 2. It has no idea that square 2 sits next to square 3. Slide a drawing of a 1 one column to the right and every white square lands where the 1-average expects black. The distance shoots up, even though you still see a 1. [@cs231n-image-classification]

This is why image models moved to filters that slide across the picture, like the edge detector in the convolution lesson: they look for the same pattern at every position. In the demo, slide a test digit and watch the distances change.

<!-- step: Compare the same pixel positions -->

The model averages two training drawings per label, one pixel position at a time. At a spot that is white in one and black in the other, the average is gray: (1 + 0) ÷ 2 = 0.5. [@sklearn-nearest-centroid]

To label a new drawing, compare it with each average square by square. At each of the 64 squares, subtract the two values and square the result, so a white square (1) over a gray one (0.5) adds 0.25. Add up all 64. That total is the **distance**, and the smaller distance wins. If a drawing scores 2 against average 1 and 4 against average 7, it gets the label 1.

<!-- step: Slide a test digit -->

Choose a separate test drawing that was left out of training. Move it right and compare its distances and predicted label.

<!-- figure -->

The actual digit stays the same. The squares that line up with the white parts of each average can change, so the closest average can change too.

<!-- step: Hints -->

Compare the two distances. Think about which grid positions change when the same digit slides.
