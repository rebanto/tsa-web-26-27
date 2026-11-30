---
# cspell:ignore torchvision
id: f31-object-detection
section: fundamentals
order: 31
title: "Score an object's location"
status: shipped
predict: "Both boxes are labeled Package. If you move yours to the far right, will it still pass the location check?"
predictChoices:
  - label: "It passes"
    reply: "Move it right and check how much area they still share."
  - label: "It misses"
    reply: "Move it right and look for the cutoff."
mechanisms: [box-overlap]
takeaway:
  howItWorks: "Intersection over union divides the area the boxes share by the whole area they cover."
  so: "Check both the position and the label of each predicted box."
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
    misconceptions:
      "1": "Thinks you divide union by overlap"
      "2": "Thinks you subtract the overlap from the union"
    explanation: "Intersection over union is shared area divided by the area covered by either box."
    sources: [torchvision-box-iou]
  - id: f31-check-same-label
    type: multiple-choice
    prompt: "The boxes have the same label but share no area. What is the overlap score?"
    payload:
      options: ["100%","50%","0%"]
      answer: 2
    misconceptions:
      "0": "Thinks the same label means full overlap"
    explanation: "The boxes share no area, so their overlap score is 0 for any label."
    sources: [torchvision-box-iou]
sources: [liu-ssd, torchvision-box-iou]
terms: ["Classifier"]
---

A detector can label a package correctly and still put the box in the wrong place.

<!-- step: Find the object and its location -->

### What and where

An [image classifier](/cheat-sheet/#term-classifier) answers one question: *what is in this picture?* An **object detector** answers two: *what* is there, and *where*. For each object it outputs a label and a **bounding box**, a rectangle drawn around the object. [@liu-ssd]

A box can be described by its corners. With $$x$$ across and $$y$$ down:

$$
\text{box} = (x_{\min},\ y_{\min},\ x_{\max},\ y_{\max})
$$

So a detector can be right about *what* and still wrong about *where*. We need a score for how well a predicted box matches the true one.

### Intersection over union

Lay the predicted box $$A$$ over the true box $$B$$. [@torchvision-box-iou]

- The **intersection** $$A \cap B$$ is the area inside both.
- The **union** $$A \cup B$$ is the area inside either, with the shared part counted once.

$$
\text{IoU} = \frac{\text{area}(A \cap B)}{\text{area}(A \cup B)}
$$

Write $$|A|$$ for the area of $$A$$. Since the shared area is counted in both boxes, the union is easy to find:

$$
|A \cup B| = |A| + |B| - |A \cap B|
$$

IoU is 1 when the boxes match exactly and 0 when they don't touch.

> **Example.** On a grid of squares, the true box is 4 × 4 = 16 squares. The predicted box is also 16 squares but shifted, so they share a 2 × 4 strip of 8 squares.
>
> $$\text{union} = 16 + 16 - 8 = 24, \qquad \text{IoU} = \frac{8}{24} = \frac{1}{3} \approx 0.33$$
>
> Half of each box overlaps the other, but the IoU is only a third.

### Why the score is strict

IoU punishes a box that is too big as well as one that is off-center: a huge box that covers the whole image contains the object, but its union is huge too, so its IoU is small. Detectors are often judged by whether IoU passes a threshold. The SSD detector, for example, matched its boxes to true objects when their overlap was above 0.5. [@liu-ssd] In the demo, move the predicted box and watch the two areas change.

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
