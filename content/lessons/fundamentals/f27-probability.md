---
# cspell:ignore pishro
id: f27-probability
section: fundamentals
order: 27
title: "Update a chance with a clue"
# Draft pending independent philosophy and prose review.
status: draft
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

Suppose you mix two tiny decks and draw one card. Every card has the same chance of being drawn. The Music deck has one guitar and one drum. The Mixed deck has one guitar and five drums. These decks were made up for the lesson.

Before you look at the card, the chance of drawing from the Music deck is 2 out of 8. Now someone tells you that the card shows a guitar. You still do not know which deck it came from, but you have fewer cards to consider.

<!-- figure -->

Choose Guitar to keep just the cards with a guitar. Both decks contribute one, so the chance of the Music deck is now 1 out of 2. This is a conditional probability, the chance of something given a clue. Bayes’ rule gives the same answer when you start with the chance of seeing the clue from each deck. [@pishro-nik-bayes]

Try Drum. The clue leaves more possibilities, but most came from the Mixed deck. One clue can change your best guess without settling the answer.
