---
# cspell:ignore pishro
id: f27-probability
section: fundamentals
order: 27
title: "Update a chance with a clue"
status: shipped
predict: "You draw one card and see a guitar. Does the chance it came from the Music deck rise or fall?"
predictChoices:
  - label: "Rise"
    reply: "Choose Guitar and compare the fraction with No clue."
  - label: "Fall"
    reply: "Choose Guitar and look at how many cards are left from each deck."
mechanisms: [conditional-probability]
takeaway:
  howItWorks: "A clue changes which cards count, so it can change which deck is more likely."
  so: "When you learn something new, check which possibilities are still in the group you are counting."
  sources: [pishro-nik-bayes]
figure:
  number: "4.53"
  title: "Count the cards that still fit"
  interaction: explore
  composition: custom
  component: ProbabilityExercise
  demo: true
  howItWorks:
    summary: "With an equally likely draw, divide the number of matching cards from the Music deck by the total number of matching cards."
    blocks:
      - code: |-
          P(Music deck | Guitar) = count(Music deck AND Guitar) / count(Guitar)
                                   = 1 / (1 + 1) = 1/2
        lang: text
      - text: "The vertical bar means “given.” Bayes’ rule writes these matching counts as probabilities of drawing from each deck and seeing a guitar."
checks:
  - id: f27-check-denominator
    type: multiple-choice
    prompt: "After you see a guitar, what should you count in the bottom of the fraction?"
    payload:
      options: ["All cards in both decks","All guitar cards in both decks","All cards from the Music deck"]
      answer: 1
    explanation: "The clue narrows the possible cards to the guitars. The bottom counts both guitar cards."
    sources: [pishro-nik-bayes]
  - id: f27-check-drum
    type: multiple-choice
    prompt: "What is the chance of the Music deck if the card is a drum?"
    payload:
      options: ["1/8","1/2","1/6"]
      answer: 2
    explanation: "There are six drum cards and one of them came from the Music deck."
    sources: [pishro-nik-bayes]
sources: [pishro-nik-bayes]
terms: []
---

A guitar on a card can change your guess about which deck it came from.

<!-- step: Count before the clue -->

Mix these two made-up decks. Each card is equally likely to be drawn.

| Deck | Guitars | Drums |
| --- | --- | --- |
| Music | 1 | 1 |
| Mixed | 1 | 5 |

Before looking, 2 of the 8 possible cards are from Music.

<!-- step: Keep only matching cards -->

Suppose you see a guitar. Cross out both decks' drums. Two cards remain: one guitar from Music and one from Mixed. The chance of Music is now a fraction:

| Top: matching cards from Music | Bottom: all matching cards | Chance of Music |
| --- | --- | --- |
| 1 guitar | 2 guitars | 1/2 |

The bottom counts only the cards that fit the clue, from both decks.

This is **conditional probability**, the chance of something given a clue. Bayes’ rule gives the same answer using the chance of seeing the clue from each deck. [@pishro-nik-bayes]

<!-- step: Compare two clues -->

Choose Guitar and find the matching cards in each deck. Then choose Drum and count again.

<!-- figure -->

Drum leaves more possibilities, mostly from Mixed. A clue can change the chance without telling you for sure which deck the card came from.

<!-- step: Hints -->

Cross out every card that doesn't match the clue. Count what's left in both decks, then count how many of those cards came from Music.
