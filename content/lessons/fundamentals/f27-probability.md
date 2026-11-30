---
# cspell:ignore pishro
id: f27-probability
section: fundamentals
order: 27
title: "How new evidence changes a probability"
status: shipped
predict: "You draw one card and see a guitar. Does the chance it came from the Music deck rise or fall?"
predictChoices:
  - label: "Rise"
    reply: "Choose Guitar and compare the fraction with No clue."
  - label: "Fall"
    reply: "Choose Guitar and look at how many cards are left from each deck."
mechanisms: [conditional-probability]
takeaway:
  howItWorks: "Use the clue to keep only matching cards. Then count how many of those cards came from each deck."
  so: "Use only the possibilities that match the new information when you recalculate a probability."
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
      - text: "The vertical bar means \"given.\" Bayes' rule writes these matching counts as probabilities of drawing from each deck and seeing a guitar."
checks:
  - id: f27-check-denominator
    type: multiple-choice
    prompt: "After you see a guitar, what should you count in the bottom of the fraction?"
    payload:
      options: ["All cards in both decks","All guitar cards in both decks","All cards from the Music deck"]
      answer: 1
    misconceptions:
      "0": "Thinks you count every card"
      "2": "Thinks you count only one deck"
    explanation: "Only the guitar cards match the clue. The denominator counts both of them."
    sources: [pishro-nik-bayes]
  - id: f27-check-drum
    type: multiple-choice
    prompt: "What is the chance of the Music deck if the card is a drum?"
    payload:
      options: ["1/8","1/2","1/6"]
      answer: 2
    misconceptions:
      "0": "Thinks you divide by all cards"
      "1": "Thinks the clue doesn't change the chances"
    explanation: "Of the six drum cards, one came from the Music deck."
    sources: [pishro-nik-bayes]
sources: [pishro-nik-bayes]
terms: []
---

Draw a card without seeing the back. How does seeing a guitar change the chance it came from each deck?

<!-- step: Count before the clue -->

### Chance as counting

When every outcome is equally likely, a probability is just a fraction: [@pishro-nik-bayes]

$$
P(A) = \frac{\text{outcomes where } A \text{ happens}}{\text{all outcomes}}
$$

Mix these two made-up decks together and draw one card. Each of the 8 cards is equally likely.

| Deck | Guitars | Drums |
| --- | --- | --- |
| Music | 1 | 1 |
| Mixed | 1 | 5 |

Before you look, 2 of the 8 cards are from Music, so $$P(\text{Music}) = \tfrac{2}{8} = \tfrac{1}{4}$$.

### The cards that match the clue

Now you see the card is a guitar. Every drum is ruled out. Only the cards that fit the clue are still possible, so they become the new "all outcomes." That is **conditional probability**, the chance of $$A$$ given clue $$B$$: [@pishro-nik-bayes]

$$
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
$$

> **Example.** Given a guitar: 2 guitars remain, and 1 of them is from Music.
>
> $$P(\text{Music} \mid \text{guitar}) = \frac{1}{2}$$
>
> The clue doubled the chance of Music, from $$\tfrac14$$ to $$\tfrac12$$, because guitars are a bigger share of the Music deck.

### Bayes' rule

Often you know the chance of the clue **given** the answer, not the other way around. Bayes' rule flips it: [@pishro-nik-bayes]

$$
P(A \mid B) = \frac{P(B \mid A)\; P(A)}{P(B)}
$$

> **Example.** $$P(\text{guitar} \mid \text{Music}) = \tfrac12$$, $$P(\text{Music}) = \tfrac14$$ and $$P(\text{guitar}) = \tfrac28 = \tfrac14$$.
>
> $$P(\text{Music} \mid \text{guitar}) = \frac{\tfrac12 \times \tfrac14}{\tfrac14} = \frac12$$
>
> Same answer as counting.

### How models use new evidence

Many AI systems do this same move: start with a chance, see evidence, update the chance. The key lesson from the formula is that how much a clue counts depends on how much **more common** it is under one answer than the other, and on how common each answer was to begin with.

<!-- step: Keep only matching cards -->

Suppose you see a guitar. Cross out both decks' drums. Two cards remain: one guitar from Music and one from Mixed. The chance of Music is now a fraction:

| Top: matching cards from Music | Bottom: all matching cards | Chance of Music |
| --- | --- | --- |
| 1 guitar | 2 guitars | 1/2 |

The bottom counts only the cards that fit the clue, from both decks.

This is **conditional probability**, the chance of something given a clue. Bayes' rule gives the same answer using the chance of seeing the clue from each deck. [@pishro-nik-bayes]

<!-- step: Compare two clues -->

Choose Guitar and find the matching cards in each deck. Then choose Drum and count again.

<!-- figure -->

Drum leaves more possibilities, mostly from Mixed. A clue can change the chance without telling you for sure which deck the card came from.

<!-- step: Hints -->

Cross out every card that doesn't match the clue. Count what's left in both decks, then count how many of those cards came from Music.
