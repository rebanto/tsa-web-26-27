---
# cspell:ignore grayscale
id: f29-pixel-values
section: fundamentals
order: 29
title: "Edit an image one pixel at a time"
# Draft pending independent philosophy and prose review.
status: draft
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

Look at the small made-up picture. Each square is a [pixel](/cheat-sheet/#term-pixel), one spot in a grid. An eight-bit grayscale image can use a single number per pixel, from 0 for black through 255 for white. Values in between are shades of gray. The grid is three pixels across and three down, so it has nine values. [@w3c-png-grayscale]

Pick the middle pixel and move its brightness slider. The other cells keep their values. Try making the middle black and turning a corner white.

<!-- figure -->

A feature is a number you measure from an input. One simple image feature is average brightness. To get it, add the nine brightness values and divide by nine. A different arrangement can give you the same number.

To see this, reset the grid and swap any black and white pixel by editing both. The picture changes and the average stays the same. In [Pixels & filters](/fundamentals/f9-pixels-convolution/), a filter uses smaller groups of pixels to keep track of where a pattern appears.
