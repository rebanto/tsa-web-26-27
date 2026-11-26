---
# cspell:ignore convolve LeNet convnets convolutional goodfellow lecun grayscale
id: f9-pixels-convolution
section: fundamentals
order: 9
title: "Pixels & filters: how a computer finds edges"
status: draft
predict: "The vertical-edge filter takes the column of pixels on the right of each spot minus the column on its left. You slide it across a thin white vertical line on black. Where does its output map light up?"
predictChoices:
  - label: "Right on the line"
    reply: "Pick Vertical line, step the window until it sits on the line and read the sum."
  - label: "Beside the line, on both sides"
    reply: "Pick Vertical line and step across one row. Watch the sum just left of the line, on it and just right of it."
  - label: "Nowhere: a thin line has no edges"
    reply: "Pick Vertical line and step across one row. Does every sum come out 0?"
mechanisms: [convolution]
takeaway:
  howItWorks: "A filter is a small grid of weights. At each spot it multiplies the pixels under it by its weights and adds the products. The sums make a new map that is large where the filter’s pattern is."
  so: "When software finds something in a photo, it starts from numbers like these. A filter only finds the pattern its weights describe, whether a person or training chose them."
  sources: [cs231n-convnets]
figure:
  number: "4.9"
  title: "Slide a filter across the pixels"
  interaction: experiment
  composition: custom
  component: F9Convolution
  demo: true
  howItWorks:
    summary: "Every number on this page is computed in your browser by a short function we wrote. No model runs and no photo is used: the drawings and the four filters are written in code."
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
      - text: "Colors: blue for a positive sum, amber for a negative one and the page color for 0. Each map has a fixed scale. Full color is the largest sum that filter can give with pixels from 0 to 1: 3 for each edge filter, 9 for blur and 5 for sharpen. For your filter, it’s the bigger of its positive weights added up and its negative weights added up. So a weak response looks weak."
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
        - "Only at the bar’s left and right ends"
        - "Along the bar’s top and bottom edges"
        - "Evenly along the whole bar"
        - "Nowhere"
      answer: 0
    explanation: "The vertical-edge filter takes the right column minus the left column, so it only responds where brightness changes from left to right. Along the top and bottom of the bar the change runs up and down, and the left and right columns match, so the sum is 0. Only the two short ends light up: positive at the left end, negative at the right."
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
    explanation: "Each pixel is one number, its brightness. 5 × 4 = 20 pixels, so 20 numbers. A color photo stores three numbers per pixel: red, green and blue. Shapes aren’t stored anywhere. A filter has to find them in the numbers."
    sources: [cs231n-image-classification]
sources: [cs231n-image-classification, cs231n-convnets, goodfellow-deep-learning-ch9, lecun-1998-gradient, wang-2020-cnn-explainer]
terms: [Pixel, Convolution, Convolutional neural network]
---

<!-- step: Pixels are numbers -->

To a computer, an image is a grid of numbers: one brightness for each [pixel](/cheat-sheet/#term-pixel). Image files often store each one as a whole number from 0 (black) to 255 (white), and a color pixel has three numbers: red, green and blue. [@cs231n-image-classification] Here we divide by 255, so 0 is black and 1 is white.

1. Draw on the grid with your finger or mouse, or focus it and use the arrow keys and Space.
2. Turn on **Show numbers**. Each square you paint changes one number, and nothing else.

<!-- step: Slide one filter -->

A filter is a small grid of weights, here 3 × 3. Lay it over 9 pixels, multiply each pixel by the weight on top of it and add up the nine products. That sum is one number in the output map. Then move one pixel over and do it again. This is called [convolution](/cheat-sheet/#term-convolution). [@cs231n-convnets]

The vertical-edge filter has −1 down its left column and 1 down its right, so each sum is the right column minus the left.

1. Press **Next step** and watch the window move and the map fill in.
2. Pick **Vertical line** and step across one row to check your prediction.
3. Press **Run the rest** to fill the whole map.

The map is 14 × 14, not 16 × 16, because a 3-pixel window fits in only 14 places across a row of 16.

<!-- step: Compare filters -->

The same drawing goes through four filters at once.

1. Pick **Vertical line**. Which maps light up, and which stay blank?
2. Pick **Box**. Which map lights up on its left and right sides, and which on its top and bottom?
3. **Your filter** starts as one that copies the image. Change its numbers until it lights up on the box’s top and bottom edges but not its sides.

<!-- step: Why this matters -->

In a [convolutional neural network](/cheat-sheet/#term-convolutional-neural-network) (CNN), the kind of network built for images, nobody types the weights. Training picks them, so the network’s answers match labeled examples. Each layer slides a whole set of filters across the maps from the layer before. [@cs231n-convnets] Many trained networks end up with edge detectors much like ours in their first layer. [@goodfellow-deep-learning-ch9]

One early CNN, LeNet-5, was built to read handwritten characters. In 1998 its authors reported that a bank-check reader built around it was reading millions of checks a month in several banks across the United States. [@lecun-1998-gradient]

This page trains nothing: our four filters were written by hand. Learning filters from labeled photos belongs to the Image Classification course, planned in the Computer Vision branch of the [course map](/fundamentals/).
