---
# cspell:ignore barto
id: f41-rewards
section: fundamentals
order: 41
title: "When is the longer route worth it?"
status: shipped
predict: "The robot starts by taking the near exit. If the far exit rises to +12, which exit will it take?"
predictChoices:
  - label: "It will keep taking the near exit."
    reply: "Replan with +12 and follow the arrow from Start."
  - label: "It will switch to the far exit."
    reply: "Replan with +12 and check what happens to the start value."
mechanisms: [reward-policy]
takeaway:
  howItWorks: "Value iteration finds the move at each square with the best total after counting later rewards less."
  so: "If you want an agent to change its route, check what your rewards make each route worth."
  sources: [sutton-barto-rl-introduction]
figure:
  number: "4.72"
  title: "Replan a robot's route by changing a reward"
  interaction: experiment
  composition: custom
  component: F41Rewards
  demo: true
  howItWorks:
    summary: "The browser runs value iteration on a made-up grid with known moves and point rewards."
    blocks:
      - code: |-
          score(move) = reward on entry + 0.9 * old value of next square
          new value of square = largest score among legal moves
        lang: text
        caption: "The update in src/figures/f41-rewards.ts. The factor 0.9 is the discount."
      - text: "Start with values of zero. Compute every new value from the previous round, leaving both exits at zero because they end the run. Stop when the biggest change is below 0.00000001 points. Then choose the move with the largest score at each square. Ties use up, right, down, left in that order."
checks:
  - id: f41-check-later-reward
    type: multiple-choice
    prompt: "A move costs 1 point now and leads to an exit worth 5 points on the next move. What is that route worth with a discount of 0.9?"
    payload: { options: ["4.0 points", "3.5 points", "4.5 points"], answer: 1 }
    explanation: "The first move is worth -1. The exit comes one move later and contributes 0.9 × 5, so the total is 3.5."
    sources: [sutton-barto-rl-introduction]
  - id: f41-check-policy
    type: multiple-choice
    prompt: "At a square, going up has a total of 3 points and going right has a total of 5 points, after discounting. What does the policy say?"
    payload: { options: ["Go up for the lower total.", "Pick at random each time.", "Go right for the higher total."], answer: 2 }
    explanation: "The policy uses the move with the highest total after discounting."
    sources: [sutton-barto-rl-introduction]
sources: [sutton-barto-rl-introduction]
terms: []
---

A **reward** is a number the agent gets after a move. A **policy** tells it which move to make at each square. In this made-up grid, a robot pays one point for entering any square that isn't an exit. At an exit it gets the posted reward and stops. [@sutton-barto-rl-introduction]

The robot can plan because it knows where every move leads. **Value iteration** keeps updating each square's estimate of how many points it can collect from there. Each move gets a score for its immediate reward plus 90% of the next square's estimated value. The policy picks the largest score. [@sutton-barto-rl-introduction]

<!-- figure -->

Change the far exit reward and press **Replan route**. Follow the highlighted path from Start. Try +8 too. Each move of delay applies another factor of 0.9, so the sticker on the exit gives you only part of the story. For example, one move costing a point followed by a +6 exit gives −1 + 0.9 × 6 = 4.4 points. [@sutton-barto-rl-introduction]
