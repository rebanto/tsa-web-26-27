---
# cspell:ignore scikit
id: f15-nearest-neighbors
section: fundamentals
order: 15
title: "Nearest neighbors: let nearby examples vote"
status: shipped
predict: "The closest book votes Mystery. If the three closest books vote, does Mystery still win?"
predictChoices:
  - label: "Mystery still wins"
    reply: "Change the number of neighbors to three and count the Mystery votes."
  - label: "Adventure wins"
    reply: "Change the number of neighbors to three and see which labels join the vote."
mechanisms: [nearest-neighbors]
takeaway:
  howItWorks: "Nearest neighbors ranks labeled examples by distance and predicts the most common label among the closest ones."
  so: "Check whether the model's idea of nearby makes sense for what you want it to predict."
  sources: [scikit-learn-neighbors-vote]
figure:
  number: "4.33"
  title: "One vote or three"
  interaction: experiment
  composition: custom
  component: SupervisedDemo
  demo: true
  howItWorks:
    summary: "The browser ranks the books by their distance from 100 pages and counts votes."
    blocks:
      - code: |-
          gap = pages - 100
          distance = abs(gap)
          sort by distance
          vote with first k
        lang: text
        caption: "Each selected book counts once. If two books are equally far away, the shorter one comes first. This figure uses an odd k and two labels, so the vote cannot tie."
checks:
  - id: f15-check-absolute-gap
    type: multiple-choice
    prompt: "A new book has 200 pages. Which example is closest?"
    payload: { options: ["170 pages", "210 pages", "240 pages"], answer: 1 }
    explanation: "The page gaps are 30, 10 and 40. The 210-page book is 10 pages away, the smallest gap."
    sources: [scikit-learn-neighbors-vote]
  - id: f15-check-majority
    type: multiple-choice
    prompt: "The five closest examples in order vote A, B, B, A, B. Which label wins with five neighbors?"
    payload: { options: ["A, because it comes first", "B, because it has three votes", "A and B tie"], answer: 1 }
    explanation: "With five neighbors, all five get one vote each. B gets three and A gets two."
    sources: [scikit-learn-neighbors-vote]
sources: [scikit-learn-neighbors-vote]
---

<!-- step: Measure the distance -->

Say you want to guess a book's genre from its length. Use five made-up books that already have labels. Here distance means the gap in pages. A 90-page book and a 110-page book are each 10 pages away from a 100-page book.

In k-nearest neighbors, k is how many of the closest examples get to vote. This version gives each of those books one vote. The label with the most votes becomes the prediction. Picking a different k can change which label wins even when all the books stay the same. [@scikit-learn-neighbors-vote]

<!-- step: Count one vote per neighbor -->

Imagine the three closest books vote Adventure, Mystery, Adventure in that order. With one neighbor, the closest casts the only vote. With all three, Adventure wins two votes to one. [@scikit-learn-neighbors-vote]

<!-- step: Change who gets a vote -->

Try **3 neighbors** and then **5 neighbors**. Read down the table to see which books join the vote. Think about what the vote would miss if two books have the same length and very different stories.

<!-- figure -->
