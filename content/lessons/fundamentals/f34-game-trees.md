---
# cspell:ignore minimax
id: f34-game-trees
section: fundamentals
order: 34
title: "How does AI choose a move in a game?"
status: shipped
predict: "In Endgame 1, X is to move and can't win right away. How many of X's five possible moves lead to a win for X, however O replies?"
predictChoices:
  - label: "None"
    reply: "Turn on the scores and look for any \"X wins\"."
  - label: "One"
    reply: "Turn on the scores and count the winning squares."
  - label: "Two"
    reply: "Turn on the scores, then play one and try to win."
  - label: "All five"
    reply: "Turn on the scores and check every square."
mechanisms: [game-search]
requires: [path-search]
takeaway:
  howItWorks: "Minimax scores finished games and works backward. Keep the highest score on X's turn and the lowest on O's turn."
  so: "A full search is practical only in small games. Check which replies a game-playing model considered before it picked a move."
  sources: [berkeley-cs188-minimax]
figure:
  number: "4.62"
  title: "Tic-tac-toe endgames scored by minimax"
  interaction: experiment
  composition: custom
  component: F34GameTrees
  demo: true
  howItWorks:
    summary: "The figure runs a full minimax search on tic-tac-toe in your browser each time it scores moves or picks O's reply."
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
    prompt: "It's O's turn. O's three moves lead to positions scored +1, 0 and −1 (scores are from X's side). What is this position worth under minimax?"
    payload:
      options:
        - "+1"
        - "0"
        - "−1"
      answer: 2
    misconceptions:
      "0": "Thinks O picks the best score for X"
      "1": "Thinks O picks the middle score"
    explanation: "O chooses the reply with the lowest score for X. That gives the position a score of −1."
    sources: [berkeley-cs188-minimax]
  - id: f34-check-draw
    type: multiple-choice
    prompt: "Minimax labels a square \"Draw\" for X. What does that promise?"
    payload:
      options:
        - "If both sides play their best from there, the game ends in a draw"
        - "X can't win even if O makes a mistake"
        - "O will win if X plays there"
      answer: 0
    misconceptions:
      "1": "Thinks a draw means X can't win"
      "2": "Thinks a draw means O wins"
    explanation: "Minimax assumes both sides choose their best moves. X may still win if O makes a mistake."
    sources: [berkeley-cs188-minimax]
sources: [berkeley-cs188-minimax]
terms: []
---

Pick a square for X. Check what O could play next before you decide whether it's safe.

<!-- step: Read a game tree -->

### A tree of every possible game

In a game like tic-tac-toe, each position allows some moves, each move leads to a new position, the opponent replies, and so on until someone wins or the board fills. Draw all of that and you get a **game tree**: the current position at the top, one branch per move, and finished games at the bottom. [@berkeley-cs188-minimax]

At the bottom, score each finished game from X's point of view:

$$
\text{score} = \begin{cases} +1 & \text{X wins} \\ \phantom{+}0 & \text{draw} \\ -1 & \text{O wins} \end{cases}
$$

X wants the score high. O wants it low.

### How minimax scores replies

You can't control your opponent's move, so plan for the **best** reply they could make. **Minimax** scores every position by working up from the bottom: [@berkeley-cs188-minimax]

$$
V(s) = \begin{cases}
\text{score}(s) & \text{game over} \\
\max V(\text{next}) & \text{X to move} \\
\min V(\text{next}) & \text{O to move}
\end{cases}
$$

Each position's value is the result you get if **both** players play perfectly from there.

> **Example.** X has two moves.
>
> - Move 1 leads to a position where O can either let X win ($$+1$$) or force a draw ($$0$$). O picks the lower: $$\min(+1, 0) = 0$$.
> - Move 2 leads to a position where O's only replies end in X wins: $$\min(+1, +1) = +1$$.
>
> X picks the higher: $$\max(0, +1) = +1$$. Move 2. Notice that Move 1 **contained** a win, but O would never allow it.

### Why the tree is the hard part

Minimax is simple. The tree is the problem. Each level multiplies the number of positions by the number of moves. Tic-tac-toe is small enough to search to the end, but chess and Go are far too big, so game programs stop at some depth and **estimate** the value there instead. [@berkeley-cs188-minimax] In the demo, play against a minimax opponent and look for a square that seems safe until you check O's best reply.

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

All scores are from X's side. Think about which score O wants and what a score assumes about both players' replies.
