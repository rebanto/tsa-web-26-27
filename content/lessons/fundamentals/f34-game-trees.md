---
# cspell:ignore minimax
id: f34-game-trees
section: fundamentals
order: 34
title: "How does AI choose a move in a game?"
status: shipped
predict: "In Endgame 1, X is to move and can’t win right away. How many of X’s five possible moves lead to a win for X, however O replies?"
predictChoices:
  - label: "None"
    reply: "Turn on the scores and look for any “X wins”."
  - label: "One"
    reply: "Turn on the scores and count the winning squares."
  - label: "Two"
    reply: "Turn on the scores, then play one and try to win."
  - label: "All five"
    reply: "Turn on the scores and check every square."
mechanisms: [game-search]
takeaway:
  howItWorks: "Minimax scores finished games, then works backward. On X’s turn, keep the highest score of the available moves. On O’s turn, keep the lowest."
  so: "A game AI’s move is only as good as its search of the replies, and a full search fits only very small games."
  sources: [berkeley-cs188-minimax]
figure:
  number: "4.62"
  title: "Tic-tac-toe endgames scored by minimax"
  interaction: experiment
  composition: custom
  component: F34GameTrees
  demo: true
  howItWorks:
    summary: "The figure runs a full minimax search on tic-tac-toe in your browser each time it scores moves or picks O’s reply."
    blocks:
      - code: |-
          value(position):
            X has three in a row  → +1
            O has three in a row  → −1
            board full            →  0
            X to move → highest value(after each move)
            O to move → lowest value(after each move)
        lang: text
        caption: "From src/figures/f34-game-trees.ts."
      - text: "The search counts every visit in the game tree, even when different move orders reach the same board. The full search counts the starting board too. When several moves tie, O takes the first in reading order (left to right, top to bottom). The three endgames were made for this lesson."
  config: {}
checks:
  - id: f34-check-min
    type: multiple-choice
    prompt: "It’s O’s turn. O’s three moves lead to positions scored +1, 0 and −1 (scores are from X’s side). What is this position worth under minimax?"
    payload:
      options:
        - "+1"
        - "0"
        - "−1"
      answer: 2
    explanation: "O plays its best, which is the lowest score for X. So the position is worth −1."
    sources: [berkeley-cs188-minimax]
  - id: f34-check-draw
    type: multiple-choice
    prompt: "Minimax labels a square “Draw” for X. What does that promise?"
    payload:
      options:
        - "If both sides play their best from there, the game ends in a draw"
        - "X can’t win even if O makes a mistake"
        - "O will win if X plays there"
      answer: 0
    explanation: "Minimax assumes both sides play perfectly. If O slips, X might still win."
    sources: [berkeley-cs188-minimax]
sources: [berkeley-cs188-minimax]
terms: []
---

An open square can look safe until you think through O’s next move.

<!-- step: Read a game tree -->

A **game tree** lists each move, each reply, and so on to the end. **Minimax** uses that tree to plan for the opponent's best reply. [@berkeley-cs188-minimax]

<!-- step: Score the replies backward -->

An X win is +1, an O win is −1, and a draw is 0. X chooses the highest score. O chooses the lowest. [@berkeley-cs188-minimax]

<figure class="guided-example">
<svg viewBox="0 0 260 106" role="img" aria-label="An O-to-move position branches to an X win worth plus one and a draw worth zero. O picks the draw, the smaller score for X.">
<path d="M130 30v14m-65 21V44h130v21" fill="none" stroke="currentColor" stroke-width="1.5"/>
<g fill="var(--section-wash)" stroke="var(--section)"><rect x="75" y="2" width="110" height="28" rx="4"/><rect x="13" y="65" width="104" height="34" rx="4"/><rect x="143" y="65" width="104" height="34" rx="4"/></g>
<g fill="currentColor" font-size="14" text-anchor="middle"><text x="130" y="21">O to move</text><text x="65" y="87">X wins (+1)</text><text x="195" y="87">Draw (0)</text></g>
</svg>
<figcaption>In this example O can force a draw by taking the smaller score, 0.</figcaption>
</figure>

<!-- step: Play against the best reply -->

Turn on **Show minimax scores** in Endgame 1 to see what happens if both sides play their best. Play X against O, then find a move that saves X in Endgames 2 and 3.

<!-- figure -->

The demo counts 237 visits from Endgame 1 and 549,946 from an empty board, including repeated boards reached by different move orders. Chess has too many branches for a full search. Programs can skip branches that cannot change the choice and estimate a position when they stop early. [@berkeley-cs188-minimax]

<!-- step: Hints -->

All scores are from X’s side. Think about which score O wants and what a score assumes about both players’ replies.
