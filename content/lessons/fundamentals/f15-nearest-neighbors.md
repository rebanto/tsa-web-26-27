---
# cspell:ignore scikit
id: f15-nearest-neighbors
section: fundamentals
order: 15
title: "How nearest neighbors predicts a label"
status: shipped
predict: "The closest book votes Mystery. If the three closest books vote, does Mystery still win?"
predictChoices:
  - label: "Mystery still wins"
    reply: "Change the number of neighbors to three and count the Mystery votes."
  - label: "Adventure wins"
    reply: "Change the number of neighbors to three and see which labels join the vote."
mechanisms: [nearest-neighbors]
requires: [learning-from-data]
takeaway:
  howItWorks: "Nearest neighbors ranks labeled examples by distance and predicts the most common label among the closest ones."
  so: "Check whether the distance measure fits what you want the model to predict."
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
    explanation: "The gaps are 30, 10 and 40 pages. The 210-page book is closest at 10 pages away."
    sources: [scikit-learn-neighbors-vote]
  - id: f15-check-majority
    type: multiple-choice
    prompt: "The five closest examples in order vote A, B, B, A, B. Which label wins with five neighbors?"
    payload: { options: ["A, because it comes first", "B, because it has three votes", "A and B tie"], answer: 1 }
    misconceptions:
      "0": "Thinks the first neighbor wins"
      "2": "Thinks five neighbors can tie"
    explanation: "Each of the five nearest examples counts once. Three have label B and two have label A."
    sources: [scikit-learn-neighbors-vote]
sources: [scikit-learn-neighbors-vote]
---

<!-- step: Measure the distance -->

### How nearest neighbors uses labeled examples

Most models squeeze their examples into a few numbers, like a slope or a set of weights. **k-nearest neighbors** doesn't. It keeps every labeled example. To make a prediction for something new, it finds the $$k$$ stored examples closest to it and lets them vote. [@scikit-learn-neighbors-vote]

Say you want to guess a book's genre from its length. You have five made-up books that already have genre labels. A new book comes in.

### Step 1: measure distance

With one measurement, the distance is just the gap:

$$
d(a, b) = |a - b|
$$

A 90-page book and a 110-page book are each 10 pages from a 100-page book. With two measurements, say length and year, you'd use the straight-line distance from geometry:

$$
d(a, b) = \sqrt{(a_1 - b_1)^2 + (a_2 - b_2)^2}
$$

### Step 2: let the closest $$k$$ vote

Sort the stored books by distance, keep the closest $$k$$, and count one vote per book. The prediction $$\hat{y}$$ is the label with the most votes among those $$k$$ nearest examples. [@scikit-learn-neighbors-vote]

> **Example.** A new 100-page book. The closest three stored books are:
>
> | book | pages | distance | genre |
> |---|---|---|---|
> | A | 96 | 4 | Mystery |
> | B | 107 | 7 | Adventure |
> | C | 90 | 10 | Adventure |
>
> With $$k = 1$$, only A votes: **Mystery**. With $$k = 3$$, Adventure wins 2 votes to 1: **Adventure**. Same books, different $$k$$, different answer. [@scikit-learn-neighbors-vote]

### Choosing $$k$$

A small $$k$$ trusts the single closest example, so one odd or mislabeled book can swing the answer. A large $$k$$ smooths that out but starts letting far-away books vote, which blurs real differences. There is no single right $$k$$. People try several and check which predicts best on examples held back for testing.

### What it costs

There is no training step at all, which makes k-nearest neighbors easy to understand. The price comes later: every prediction has to measure the distance to every stored example. And since distance does all the work, the choice of what to measure, and in which units, decides who counts as a "neighbor."

<!-- step: Count one vote per neighbor -->

Imagine the three closest books vote Adventure, Mystery, Adventure in that order. With one neighbor, the closest casts the only vote. With all three, Adventure wins two votes to one. [@scikit-learn-neighbors-vote]

<!-- step: Change who gets a vote -->

Try **3 neighbors** and then **5 neighbors**. Read down the table to see which books join the vote. Think about what the vote would miss if two books have the same length and very different stories.

<!-- figure -->
