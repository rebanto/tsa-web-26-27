---
# cspell:ignore torchvision
id: f31-object-detection
section: fundamentals
order: 31
title: "Score an object’s location"
# Draft pending independent philosophy and prose review.
status: draft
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

An [image classifier](/cheat-sheet/#term-classifier) can give a picture the label Package. An object detector can say which part of the image contains a package by giving it a label and a bounding box, a rectangle around the object. [@liu-ssd]

The solid box in this drawing shows the location someone marked as correct. Move the dashed box to see how a guess would score. Both boxes say Package. The figure checks the location on a grid we made up.

<!-- figure -->

Count the squares inside both boxes. That is the intersection. Next count the squares inside either box, counting shared squares once. That is the union. Divide the first count by the second. This score is called intersection over union, or IoU. [@torchvision-box-iou]

Try lining the boxes up exactly, then slide the dashed box away. In this example a location passes at 50% or more. A correct label still needs a close enough box.
