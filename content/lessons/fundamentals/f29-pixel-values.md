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
  howItWorks: "Each pixel has its own value. The image average uses all the values together."
  so: "Check whether an image measurement preserves what matters, such as where the bright spots are."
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
    explanation: "There are 4 × 3 = 12 pixels and one number for each."
    sources: [w3c-png-grayscale]
  - id: f29-check-swap
    type: multiple-choice
    prompt: "You swap one black and one white pixel. What happens to the image average?"
    payload:
      options: ["It rises","It falls","It stays the same"]
      answer: 2
    explanation: "The two positions change, but the same two numbers still go into the sum."
    sources: [w3c-png-grayscale]
sources: [w3c-png-grayscale]
terms: ["Pixel"]
---

Two pictures can look different yet have the same average brightness.

<!-- step: Read a picture as a grid -->

A [pixel](/cheat-sheet/#term-pixel) is one spot in an image. In an eight-bit grayscale image, each pixel can have one number: 0 for black, 255 for white, and values in between for gray. A grid three pixels across and three down has nine values. [@w3c-png-grayscale]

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
