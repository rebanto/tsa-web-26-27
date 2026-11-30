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
  howItWorks: "Value iteration finds the best move from each square using the total reward, with less weight on later rewards."
  so: "Compare the totals for each route to see how a change in rewards affects the route the agent picks."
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
    misconceptions:
      "0": "Thinks later rewards count fully"
      "2": "Thinks the first move costs nothing"
    explanation: "The first move earns −1. The exit comes one move later and adds 0.9 × 5, for a total of 3.5."
    sources: [sutton-barto-rl-introduction]
  - id: f41-check-policy
    type: multiple-choice
    prompt: "At a square, going up has a total of 3 points and going right has a total of 5 points, after discounting. What does the policy say?"
    payload: { options: ["Go up for the lower total.", "Pick at random each time.", "Go right for the higher total."], answer: 2 }
    misconceptions:
      "0": "Thinks the policy picks the lower total"
      "1": "Thinks the policy picks at random"
    explanation: "The policy picks the move with the highest total after giving later rewards less weight."
    sources: [sutton-barto-rl-introduction]
sources: [sutton-barto-rl-introduction]
terms: []
---

A smaller reward can be worth more if it takes fewer moves to reach it.

<!-- step: Put a price on each move -->

### Learning from rewards

In **reinforcement learning**, nobody gives the agent correct answers. It takes actions and receives **rewards**, numbers that say how good the result was, and it has to work out which actions lead to the most reward over time. [@sutton-barto-rl-introduction]

On this made-up grid, a robot pays 1 point for each move, so a move has reward $$-1$$. When it enters an exit, it gets that exit's posted reward and stops. A **policy** says which move to make on each square.

### Later rewards count less

A reward you get now is worth more than the same reward many moves from now. The **discount** $$\gamma$$ (gamma), a number between 0 and 1, sets how much less. The total the agent tries to maximize is the **discounted return**: [@sutton-barto-rl-introduction]

$$
G = r_1 + \gamma\, r_2 + \gamma^2 r_3 + \dots
$$

With $$\gamma = 0.9$$, a reward one move later is worth 90%, two moves later 81%, and so on. A prize far away shrinks.

### The value of a square

The **value** $$V(s)$$ of a square is the best total you can expect from there. It can be computed from its neighbors: the best move is the one whose immediate reward, plus the discounted value of where it leads, is largest. [@sutton-barto-rl-introduction]

$$
V(s) = \max_{\text{moves}} \big[\, r + \gamma\, V(s') \,\big]
$$

**Value iteration** starts with guesses and applies this update to every square, again and again, until the values stop changing. Then the policy just picks the move that wins the max. [@sutton-barto-rl-introduction]

> **Example.** From the start, the robot can enter a $$+4$$ exit right away, or pay 1 to step toward a $$+6$$ exit it enters on the next move. With $$\gamma = 0.9$$:
>
> $$\text{near exit: } 4 \qquad\qquad \text{far exit: } -1 + 0.9 \times 6 = 4.4$$
>
> The far prize wins, barely. Lower $$\gamma$$ to 0.8 and the far route is worth $$-1 + 0.8 \times 6 = 3.8$$, so the robot takes the near exit instead.

### What the numbers decide

The robot isn't greedy or patient by nature. The rewards and the discount, chosen by people, decide its behavior. Change the move cost, the prizes or $$\gamma$$, and the same algorithm picks a different route. In the demo, raise the far prize and watch the policy flip.

<!-- step: Count later rewards less -->

The robot knows where every move leads. **Value iteration** updates the estimated total at each square, scoring each move as its immediate reward plus 90% of the next square's estimated total. The policy picks the largest score. [@sutton-barto-rl-introduction]

| Illustrative route | Value from the start |
| --- | --- |
| Go straight to a +4 exit | 4 points |
| Pay 1, then move to a +6 exit | −1 + 0.9 × 6 = 4.4 points |

<!-- step: Raise the far prize -->

Change the far exit reward to +12 and press **Replan route**. Follow the highlighted path from Start. Try +8 too.

<!-- figure -->

Each extra move of delay applies another factor of 0.9 to the exit reward. Compare the total after discounting with the prize printed on the exit. [@sutton-barto-rl-introduction]

<!-- step: Hints -->

Keep the first move's reward as it is. Multiply the reward on the following move by 0.9. Compare routes by the total.
