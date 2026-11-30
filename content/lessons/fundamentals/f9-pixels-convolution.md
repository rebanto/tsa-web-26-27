---
# cspell:ignore convolve LeNet convnets convolutional goodfellow lecun grayscale
id: f9-pixels-convolution
section: fundamentals
order: 9
title: "How pixel filters find edges"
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
requires: [pixel-values]
takeaway:
  howItWorks: "At each position, a filter multiplies pixel values by the matching weights and adds the products. A strong match gives a large positive or negative sum."
  so: "A filter detects the pixel pattern its weights specify. People can set those weights by hand, or the model can learn them."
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
        caption: "convolve in src/figures/f9-convolution.ts. Pixels run from 0 (black) to 1 (white). The window's top-left pixel is (row, col)."
      - text: "The window has to fit inside the drawing, so there are 16 − 3 + 1 = 14 positions across each row and the map is 14 × 14. That is CS231n's formula (W − F + 2P) ÷ S + 1, with a 16-pixel width W, a 3-pixel filter F, no padding (P = 0) and a step S of 1."
      - text: "Strictly, this is cross-correlation. Textbook convolution flips the filter first. Many machine learning libraries skip the flip and still call it convolution, and so do we. Flipping wouldn't change blur or sharpen, and it would only swap the signs of the two edge filters."
      - text: "Blue shows positive sums, amber shows negative sums, and 0 uses the page color. Full color marks the strongest response in either direction: 3 for each edge filter, 9 for blur and 5 for sharpen. For your filter, add the positive weights, then add the sizes of the negative weights. The larger total sets the scale."
      - text: "Blur adds up the nine pixels. Dividing by 9 would give their average, but that only changes the scale, not the picture."
      - text: "To draw, tap or drag on the grid. You can also focus it and use the arrow keys: Space or Enter paints the outlined pixel, and Shift with an arrow paints as it moves. Run the rest steps through every position that's left, or fills the map at once when reduced motion is on."
      - text: "The step-through follows CNN Explainer by Wang and colleagues, which shows a kernel sliding across an image and the multiply-and-add for each position. We use none of its code."
  config: {}
checks:
  - id: f9-check-bar-map
    type: multiple-choice
    prompt: "A new drawing: a white horizontal bar, 8 pixels long and 2 pixels tall, on black (pictured above). You slide the vertical-edge filter across it. Where does the output map light up?"
    payload:
      options:
        - "Along the bar's top and bottom edges"
        - "Evenly along the whole bar"
        - "Only at the bar's left and right ends"
        - "Nowhere"
      answer: 2
    misconceptions:
      "0": "Thinks the filter marks every edge"
      "1": "Thinks the filter lights up whole shapes"
    explanation: "The vertical-edge filter subtracts the left column's total from the right column's total. At the middle of the top and bottom edges, the totals match and the difference is 0. The map is positive near the left end and negative near the right end."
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
    misconceptions:
      "1": "Thinks a computer sees shapes, not numbers"
      "2": "Thinks a photo is one number"
      "3": "Thinks each column gets one number"
    explanation: "Each grayscale pixel has one brightness value. A 5 × 4 grid has 20 values. An RGB image uses three values per pixel, one for each color channel."
    sources: [cs231n-image-classification]
sources: [cs231n-image-classification, cs231n-convnets, goodfellow-deep-learning-ch9, lecun-1998-gradient, wang-2020-cnn-explainer]
terms: [Pixel, Convolution, Convolutional neural network]
---

A grayscale pixel has one brightness value. RGB pixels have 3 values: red, green, and blue. Images often use whole numbers from 0 to 255. [@cs231n-image-classification]

Our grid uses 0 for black, 0.5 for gray, and 1 for white.

<!-- step: Subtract two columns -->

### An image is a grid of numbers

To a computer, a grayscale image is a grid of brightness values, one per pixel. A color image stacks three grids: red, green and blue. Images often store whole numbers from 0 to 255. [@cs231n-image-classification] Our grid uses 0 for black, 0.5 for gray and 1 for white.

So the question "where are the edges?" becomes a question about numbers: **where does the brightness change suddenly?**

### A filter is a tiny grid of weights

A **filter** (or kernel) is a small grid of weights, say 3 × 3. Lay it over a 3 × 3 patch of the image, multiply each pixel by the weight on top of it, and add the nine products. That one number goes into an output grid called a **feature map**. Then slide the filter one pixel over and repeat. [@cs231n-convnets]

For filter $$K$$ and image $$I$$, the output at position $$(i, j)$$ is:

$$
S(i, j) = \sum_{a=0}^{2} \sum_{b=0}^{2} K(a, b)\, I(i + a,\ j + b)
$$

Machine-learning libraries call this convolution. The textbook version flips the filter first, and ours, like most libraries, does not. [@goodfellow-deep-learning-ch9]

### A filter that finds vertical edges

This filter subtracts the left column from the right column:

$$
K = \begin{bmatrix} -1 & 0 & 1 \\ -1 & 0 & 1 \\ -1 & 0 & 1 \end{bmatrix}
$$

Where the patch is the same brightness everywhere, the minus and plus cancel to 0. Where it goes from dark on the left to bright on the right, the sum is large.

> **Example.** A patch with a black left column and a white right column:
>
> $$\begin{bmatrix} 0 & 0.5 & 1 \\ 0 & 0.5 & 1 \\ 0 & 0.5 & 1 \end{bmatrix} \;\to\; (1 + 1 + 1) - (0 + 0 + 0) = 3$$
>
> A plain gray patch, all 0.5, gives $$1.5 - 1.5 = 0$$. Big number: edge. Zero: no edge.

### Output size

A 3-wide filter fits in $$n - 3 + 1$$ positions across an $$n$$-pixel row, so a 16 × 16 image gives a 14 × 14 map. [@cs231n-convnets]

### Why this matters

A convolutional network uses the **same** small filter at every position. That way a pattern learned in one corner is recognized anywhere. And it doesn't use filters written by hand: it **learns** the weights of many filters during training. Early layers tend to end up with edge detectors like this one, and later layers combine them into shapes. [@cs231n-convnets] [@wang-2020-cnn-explainer]

<!-- figure -->

<!-- step: Slide one filter -->

A filter is a small grid of weights. Multiply 9 pixels by their matching weights and put the sum under the center. Slide one pixel and repeat.

This is called convolution in machine learning. The textbook version flips the filter first, but ours does not. [@cs231n-convnets] [@goodfellow-deep-learning-ch9]

The vertical filter subtracts the left column from the right. A 3 × 3 filter fits in 14 positions across a 16-pixel row. Its map is 14 × 14.

<!-- step: Compare filters -->

Try the box with all 4 filters. Your filter starts by copying the center pixel. Change its weights to find the top and bottom edges.

<!-- step: Why this matters -->

A convolutional neural network uses layers that slide filters. Each filter makes a map for later layers to use. Training on labeled images can tune weights, often learning edge filters first. [@cs231n-convnets] [@goodfellow-deep-learning-ch9]

Our filters are hand-built. LeNet-5, an early CNN, was built to read handwritten digits. In 1998 its authors described how a commercial system used this kind of network to read US bank checks. [@lecun-1998-gradient]
