---
# cspell:ignore grayscale
id: f29-pixel-values
section: fundamentals
order: 29
title: "Edit an image one pixel at a time"
status: shipped
predict: "The center pixel starts at 255. If you give it a value of 0, does the average fall to 0 too?"
predictChoices:
  - label: "Yes"
    reply: "Move the center slider to 0 and check the average."
  - label: "No"
    reply: "Change the center pixel and look at the other eight numbers."
mechanisms: [pixel-values]
takeaway:
  howItWorks: "Each pixel has a value. The image average adds those values and divides by the number of pixels."
  so: "Check whether your measurement keeps the information you need, such as the position of a bright spot."
  sources: [w3c-png-grayscale]
figure:
  number: "4.55"
  title: "Change a shade and watch the average"
  interaction: explore
  composition: custom
  component: PixelsExercise
  demo: true
  howItWorks:
    summary: "In this demo a pixel uses the same number for each of the three display channels. The average adds all nine grayscale values and divides by nine."
    blocks:
      - code: |-
          display color = rgb(value, value, value)
          average = sum(pixel values) / 9
        lang: text
checks:
  - id: f29-check-count
    type: multiple-choice
    prompt: "An image is 4 pixels wide and 3 tall. How many numbers describe it if each pixel has one value?"
    payload:
      options: ["7","12","24"]
      answer: 1
    misconceptions:
      "0": "Thinks you add width and height"
      "2": "Thinks each pixel needs two values"
    explanation: "The grid has 4 × 3 = 12 pixels, with one value per pixel."
    sources: [w3c-png-grayscale]
  - id: f29-check-swap
    type: multiple-choice
    prompt: "You swap one black and one white pixel. What happens to the image average?"
    payload:
      options: ["It rises","It falls","It stays the same"]
      answer: 2
    misconceptions:
      "0": "Thinks moving pixels changes the average"
      "1": "Thinks moving pixels changes the average"
    explanation: "The two positions swap values. The sum stays the same."
    sources: [w3c-png-grayscale]
sources: [w3c-png-grayscale]
terms: ["Pixel"]
---

Two pictures can look different yet have the same average brightness.

<!-- step: Read a picture as a grid -->

### A picture is a table of numbers

A [pixel](/cheat-sheet/#term-pixel) is one spot in an image. In an eight-bit grayscale image, each pixel holds one whole number from 0 (black) to 255 (white), with grays in between. [@w3c-png-grayscale] Eight bits give $$2^8 = 256$$ possible values, which is why the top is 255 and not 100.

So a 3 × 3 image is nothing more than a grid of nine numbers. We can write it as a matrix $$P$$, where $$p_{r,c}$$ is the pixel in row $$r$$, column $$c$$:

$$
P = \begin{bmatrix} 0 & 0 & 0 \\ 0 & 255 & 0 \\ 0 & 0 & 0 \end{bmatrix}
$$

That one is a black square with a single white dot in the middle. Every edit you make to a picture, from brightening to blurring, is arithmetic on a grid like this.

### What image features measure

A computer that sorts images doesn't "look" at them. It computes **features**, numbers that summarize the grid. The simplest is **average brightness**: add all the pixel values and divide by how many there are.

$$
\bar{p} = \frac{1}{N} \sum_{r} \sum_{c} p_{r,c}
$$

> **Example.** The image above has one pixel at 255 and eight at 0:
>
> $$\bar{p} = \frac{255 + 0 \times 8}{9} \approx 28.3$$
>
> Move the white dot to a corner and the average is **still** 28.3. The sum doesn't care where a value sits.

### What each measurement leaves out

That example is the whole lesson in miniature. A feature keeps one fact and drops the rest. Average brightness keeps "how bright overall" and drops "where." Two pictures that look completely different, like a dot in the middle and a dot in the corner, or black-then-white and white-then-black, can share the same feature value. A model that only sees that number cannot tell them apart.

Choosing features is choosing what a model is allowed to notice. In the demo, move the bright spot and watch which numbers change and which don't.

<!-- step: Follow the numbers -->

A **feature** is a measurement of an input. For average brightness, add the pixel values and divide by the number of pixels.

<figure class="guided-example">
<svg viewBox="0 0 256 60" role="img" aria-label="Two pairs of pixels. The first is black then white. The second is white then black. Both pairs contain 0 and 255.">
<rect x="12" y="8" width="44" height="44" rx="3" fill="black" stroke="currentColor"/><rect x="56" y="8" width="44" height="44" rx="3" fill="white" stroke="currentColor"/>
<path d="M112 30h32m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/>
<rect x="156" y="8" width="44" height="44" rx="3" fill="white" stroke="currentColor"/><rect x="200" y="8" width="44" height="44" rx="3" fill="black" stroke="currentColor"/>
</svg>
<figcaption>Swap two pixels in this made-up pair. The sum of 0 and 255 stays the same, so the average stays the same.</figcaption>
</figure>

<!-- step: Move the bright spot -->

Pick the middle pixel. Move its slider to 0, then make a dark corner white. The other cells keep their values.

<!-- figure -->

Reset and try swapping another black and white pixel. You changed where the bright spots are. See how [Pixels & filters](/fundamentals/f9-pixels-convolution/) keeps track of where a pattern appears.

<!-- step: Hints -->

Count the spots with rows × columns. For the average, ask whether a move changes the total or only changes which square holds each value.
