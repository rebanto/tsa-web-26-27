---
# cspell:ignore torchvision
id: f31-object-detection
section: fundamentals
order: 31
title: "Score an object’s location"
status: shipped
predict: "Both boxes are labeled Package. If you move yours to the far right, will it still pass the location check?"
predictChoices:
  - label: "It passes"
    reply: "Move it right and check how much area they still share."
  - label: "It misses"
    reply: "Move it right and look for the cutoff."
mechanisms: [box-overlap]
takeaway:
  howItWorks: "Intersection over union divides the boxes’ shared area by all the area either box covers."
  so: "When checking an object detector, look at where it placed each box as well as the label it gave it."
  sources: [torchvision-box-iou]
figure:
  number: "4.57"
  title: "Compare two bounding boxes"
  interaction: explore
  composition: custom
  component: DetectionExercise
  demo: true
  howItWorks:
    summary: "The demo compares a sample box with a reference on a made-up 10 by 10 grid."
    blocks:
      - code: |-
          shared = width of overlap × height of overlap
          combined = area of first box + area of second box − shared
          intersection over union = shared / combined
        lang: text
      - text: "The overlap along each axis starts at the later edge and ends at the earlier edge. A gap or a touch counts as zero overlap. In this exercise, an overlap score of at least 50% passes the location check."
checks:
  - id: f31-check-cover
    type: multiple-choice
    prompt: "The boxes share 8 squares. Together they cover 24 distinct squares. What is the overlap score?"
    payload:
      options: ["8/24","24/8","8/16"]
      answer: 0
    explanation: "Intersection over union is shared area divided by the area covered by either box."
    sources: [torchvision-box-iou]
  - id: f31-check-same-label
    type: multiple-choice
    prompt: "The boxes have the same label but share no area. What is the overlap score?"
    payload:
      options: ["100%","50%","0%"]
      answer: 2
    explanation: "The shared area is zero, so the overlap score is zero regardless of the label."
    sources: [torchvision-box-iou]
sources: [liu-ssd, torchvision-box-iou]
terms: ["Classifier"]
---

A detector may know it sees a package and still put the box in the wrong spot.

<!-- step: Find the object and its location -->

An [image classifier](/cheat-sheet/#term-classifier) can label a whole picture Package. An object detector can label the package and draw a **bounding box**, a rectangle around it. [@liu-ssd]

<!-- step: Count shared and covered squares -->

The **intersection** is the area inside both boxes. The **union** is the area covered by either box, with shared squares counted just once. Divide intersection by union to get **intersection over union**, or IoU. [@torchvision-box-iou]

<figure class="guided-example">
<svg viewBox="0 0 192 68" role="img" aria-label="A solid box covers the left and middle squares, and a dashed box covers the middle and right squares. Only the middle square is shared.">
<rect x="24" y="12" width="144" height="44" rx="3" fill="var(--section-wash)"/>
<rect x="72" y="12" width="48" height="44" fill="var(--section)"/>
<rect x="24" y="12" width="96" height="44" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>
<rect x="72" y="12" width="96" height="44" rx="3" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 3"/>
</svg>
<figcaption>One square belongs to both boxes. Three belong to either box. The overlap score is 1 out of 3.</figcaption>
</figure>

<!-- step: Move the predicted box -->

In the made-up Package grid, line the dashed guess up with the solid marked box, then slide it away. Compare the shared squares and the score.

<!-- figure -->

Both boxes have the label Package. The location passes here only at 50% overlap or more.

<!-- step: Hints -->

Count the shared area once in the numerator and once as part of all the covered area. The label stays separate from that calculation.
