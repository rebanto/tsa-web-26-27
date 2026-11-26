---
# cspell:ignore convolve LeNet convnets convolutional goodfellow lecun grayscale
id: f9-pixels-convolution
section: fundamentals
order: 9
title: "Pixels & filters: how a computer finds edges"
status: shipped
predict: "The vertical-edge filter takes the column of pixels on the right of each spot minus the column on its left. You slide it across a thin white vertical line on black. Where does its output map light up?"
predictChoices:
  - label: "Right on the line"
    reply: "Try the Vertical line drawing and watch what happens as the window crosses the line."
  - label: "Beside the line, on both sides"
    reply: "Try the Vertical line drawing and compare the sums as the window crosses the line."
  - label: "Nowhere: a thin line has no edges"
    reply: "Try the Vertical line drawing and see whether any of the sums change."
mechanisms: [convolution]
takeaway:
  howItWorks: "A filter is a small grid of weights that multiplies the pixels under it and adds the products at each spot, so a strong match gives a large positive or negative sum."
  so: "Software that finds things in photos starts from pixel numbers, and a filter finds only the pattern its weights describe, whether a person or training chose them."
  sources: [cs231n-convnets]
figure:
  number: "4.20"
  title: "Slide a filter across the pixels"
  interaction: experiment
  composition: custom
  component: F9Convolution
  demo: true
  howItWorks:
    summary: "Your drawing goes through a short function in your browser. The preset drawings and four filters were written in code. The demo runs without a model."
    blocks:
      - code: |-
          for each row, col (0 to 13):
            sum = 0
            for each i, j (0 to 2):
              p = pixel[row+i][col+j]
              sum += p × weight[i][j]
            map[row][col] = sum
        lang: text
        caption: "convolve in src/figures/f9-convolution.ts. Pixels run from 0 (black) to 1 (white). The window’s top-left pixel is (row, col)."
      - text: "The window has to fit inside the drawing, so there are 16 − 3 + 1 = 14 positions across each row and the map is 14 × 14. That is CS231n’s formula (W − F + 2P) ÷ S + 1, with a 16-pixel width W, a 3-pixel filter F, no padding (P = 0) and a step S of 1."
      - text: "Strictly, this is cross-correlation. Textbook convolution flips the filter first. Many machine learning libraries skip the flip and still call it convolution, and so do we. Flipping wouldn’t change blur or sharpen, and it would only swap the signs of the two edge filters."
      - text: "Blue shows positive sums, amber shows negative sums, and 0 uses the page color. Full color marks the strongest response in either direction: 3 for each edge filter, 9 for blur and 5 for sharpen. For your filter, add the positive weights, then add the sizes of the negative weights. The larger total sets the scale."
      - text: "Blur adds up the nine pixels. Dividing by 9 would give their average, but that only changes the scale, not the picture."
      - text: "To draw, tap or drag on the grid. You can also focus it and use the arrow keys: Space or Enter paints the outlined pixel, and Shift with an arrow paints as it moves. Run the rest steps through every position that’s left, or fills the map at once when reduced motion is on."
      - text: "The step-through follows CNN Explainer by Wang and colleagues, which shows a kernel sliding across an image and the multiply-and-add for each position. We use none of its code."
  config: {}
checks:
  - id: f9-check-bar-map
    type: multiple-choice
    prompt: "A new drawing: a white horizontal bar, 8 pixels long and 2 pixels tall, on black (pictured above). You slide the vertical-edge filter across it. Where does the output map light up?"
    payload:
      options:
        - "Along the bar’s top and bottom edges"
        - "Evenly along the whole bar"
        - "Only at the bar’s left and right ends"
        - "Nowhere"
      answer: 2
    explanation: "The vertical-edge filter subtracts the left column’s total from the right column’s total. Along the middle of the bar’s top and bottom edges, the column totals are equal, so the difference is 0. Near the two ends the totals differ: the map is positive at the left end and negative at the right."
    sources: [cs231n-convnets]
  - id: f9-check-numbers
    type: multiple-choice
    prompt: "A grayscale photo is 5 pixels wide and 4 pixels tall. What is it to the computer?"
    payload:
      options:
        - "20 numbers, one brightness for each pixel"
        - "A list of the shapes in the photo"
        - "One number for the whole photo"
        - "5 numbers, one for each column"
      answer: 0
    explanation: "Each grayscale pixel has one brightness value. A grid of 5 × 4 pixels contains 20 values. An RGB image has three values per pixel, one for each color channel."
    sources: [cs231n-image-classification]
sources: [cs231n-image-classification, cs231n-convnets, goodfellow-deep-learning-ch9, lecun-1998-gradient, wang-2020-cnn-explainer]
terms: [Pixel, Convolution, Convolutional neural network]
---

<!-- step: Pixels are numbers -->

A grayscale image is a grid with one brightness value per [pixel](/cheat-sheet/#term-pixel). An RGB image has three values per pixel: red, green and blue. Images often use whole numbers from 0 to 255 for each value. [@cs231n-image-classification] Our drawing uses 0 for black, 0.5 for gray and 1 for white.

1. Draw on the grid with your finger or mouse, or focus it and use the arrow keys and Space.
2. Turn on **Show numbers**. Each square you paint changes one number, and nothing else.

<!-- step: Slide one filter -->

A filter is a small grid of weights, here 3 × 3. Lay it over 9 pixels, multiply each pixel by the weight on top of it and add up the nine products. The sum goes in the output map at the spot under the window’s center. Then move one pixel over and do it again. In machine learning this is usually called [convolution](/cheat-sheet/#term-convolution). Unlike the textbook version, our filter isn’t flipped before it slides. [@cs231n-convnets] [@goodfellow-deep-learning-ch9]

The vertical-edge filter has −1 down its left column and 1 down its right, so each sum is the right column minus the left.

1. Make a prediction, then pick **Vertical line**.
2. Press **Next step** until the window crosses the line. Watch the sum at each step.
3. Press **Run the rest** to fill the whole map. Try it again on your own drawing.

The map is 14 × 14, not 16 × 16, because a 3-pixel window fits in only 14 places across a row of 16.

<!-- step: Compare filters -->

The same drawing goes through four filters at once.

1. Pick **Vertical line**. Which maps light up, and which stay blank?
2. Pick **Box**. Which map lights up on its left and right sides, and which on its top and bottom?
3. **Your filter** starts with 1 in the middle and 0 everywhere else, so its map copies the pixel under the window’s center. Change its weights so the box’s top and bottom edges light up and its sides stay dark.

<!-- step: Why this matters -->

In a [convolutional neural network](/cheat-sheet/#term-convolutional-neural-network) (CNN) for image classification, training can adjust the filter weights to help the network predict the labels on its examples. A convolution layer slides several filters over its input, making one map per filter. Later convolution layers can use those maps as input. [@cs231n-convnets] CNNs trained on photos often learn edge detectors in their first layer. [@goodfellow-deep-learning-ch9]

One early CNN, LeNet-5, was built to recognize handwritten digits. In 1998 its authors described how a commercial system used this type of network to read bank checks in the United States. [@lecun-1998-gradient]

This page trains nothing: our four filters were written by hand. Learning filters from labeled photos belongs to the Image Classification course, planned in the Computer Vision branch of the [course map](/fundamentals/).
