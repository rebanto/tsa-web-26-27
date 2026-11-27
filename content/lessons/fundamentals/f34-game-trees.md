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
  howItWorks: "Minimax scores finished games, then works backward: on X’s turn a position takes its highest child score, and on O’s turn its lowest."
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
      - text: "The search takes no shortcuts. It visits every position below the current one, and the count includes each position it scores. When several moves tie, O takes the first in reading order (left to right, top to bottom). The three endgames were made for this lesson."
      - text: "The tests check that the empty board is a draw with best play, that the search visits 549,946 positions from it, and each endgame’s scores."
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

<!-- step: Start here -->

In a game, your best move depends on your opponent’s reply. A **game tree** shows every move, every reply, and so on to the end of the game. **Minimax** reads that tree to choose a move. [@berkeley-cs188-minimax]

<!-- step: Try it -->

1. In Endgame 1, turn on **Show minimax scores**. Each empty square shows how the game ends if both sides play their best after that move.
2. Play a move as X. O answers using minimax. Can you still win?
3. Try Endgames 2 and 3. Look for the one square that saves X.

<!-- step: How minimax scores -->

A finished game scores +1 if X wins, −1 if O wins and 0 for a draw. Minimax works backward from those endings. On X’s turn, a position is worth its highest child score. On O’s turn, it is worth the lowest, because O plays its best too. [@berkeley-cs188-minimax]

<!-- step: The cost of looking ahead -->

Minimax assumes the opponent never makes a mistake. It also checks every line of play. Scoring the moves in one of these endgames takes about 200 positions. From an empty board, our code visits 549,946. In chess, the tree is far too big to search to the end, so programs need shortcuts, such as skipping branches that can’t change the choice. [@berkeley-cs188-minimax]
