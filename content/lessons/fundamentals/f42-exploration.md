---
# cspell:ignore barto
id: f42-exploration
section: fundamentals
order: 42
title: "Should you try a machine that just lost?"
status: shipped
predict: "Machine A paid out once. B and C paid nothing. Can the agent learn more about B if it explores 0% of the time?"
predictChoices:
  - label: "Yes, it will try B again."
    reply: "Run at 0% and see whether B gets another pull."
  - label: "No, it will stick with A."
    reply: "Run at 0%, then increase the exploration chance and compare B's pulls."
mechanisms: [exploration-exploitation]
requires: [reward-policy]
takeaway:
  howItWorks: "Epsilon-greedy picks a random action some of the time and otherwise picks the action with the highest observed average reward."
  so: "Try each option enough times to check whether the early leader scored well by chance."
  sources: [sutton-barto-rl-introduction]
figure:
  number: "4.73"
  title: "Compare runs on three prize machines"
  interaction: experiment
  composition: custom
  component: F42Exploration
  demo: true
  howItWorks:
    summary: "Each pull checks a simulated win chance and updates the chosen machine's observed average."
    blocks:
      - code: |-
          if random() < epsilon: pick a machine uniformly at random
          otherwise: pick the highest points-per-pull machine
          give 1 point if random() < that machine's win chance, else 0
          observed average = points so far / pulls so far
        lang: text
        caption: "The rule in src/figures/f42-exploration.ts. Ties in average go to the first machine in A, B, C order."
      - text: "Both the machines and the starting pulls were made up. Each run restarts from those three pulls and uses the same set of random numbers, chosen to show the agent learning about B at 30%. The agent uses its observed averages to choose. Only the simulator uses the true chances to award points."
checks:
  - id: f42-check-greedy-pick
    type: multiple-choice
    prompt: "Machine X paid 2 points in 4 pulls. Machine Y paid 3 points in 8 pulls. Which does the agent pick when it uses its current best guess?"
    payload: { options: ["Y, because it paid more points in total.", "Y, because it has more pulls.", "X, because it paid more per pull."], answer: 2 }
    misconceptions:
      "0": "Thinks more total points beat a higher average"
      "1": "Thinks more pulls means a better machine"
    explanation: "X averages 0.5 points per pull. Y averages 0.375 points per pull. The agent picks the higher average."
    sources: [sutton-barto-rl-introduction]
  - id: f42-check-random-pick
    type: multiple-choice
    prompt: "Machine A has the highest observed average. When the agent explores, can it still pick A?"
    payload: { options: ["Yes, the random pick can land on any machine.", "No, only lower averages enter the random draw.", "No, the random draw only uses the machine played least."], answer: 0 }
    misconceptions:
      "1": "Thinks exploring never retries the best machine"
      "2": "Thinks exploring only picks the least played"
    explanation: "When the agent explores, it picks from all machines, including the one with the highest average."
    sources: [sutton-barto-rl-introduction]
sources: [sutton-barto-rl-introduction]
terms: []
---

A prize machine paid nothing on the first try. How many more times should the agent try it?

<!-- step: Compare reward per pull -->

### The bandit problem

Three made-up prize machines each pay 1 point or 0 per pull. Each has a hidden chance of paying out. You want the most points, but you don't know which machine is best, and the only way to find out is to pull. This is called a **multi-armed bandit**. [@sutton-barto-rl-introduction]

### Estimating each machine

The agent keeps an estimate $$Q$$ for each machine: its average reward so far.

$$
Q = \frac{\text{points earned}}{\text{pulls made}}
$$

| made-up result | estimate |
|---|---|
| 1 point in 2 pulls | $$\tfrac12 = 0.5$$ |
| 2 points in 6 pulls | $$\tfrac26 \approx 0.33$$ |

You don't need to store every result. After the $$n$$-th pull with reward $$r$$, the average can be updated in one step: [@sutton-barto-rl-introduction]

$$
Q \leftarrow Q + \frac{1}{n}\,(r - Q)
$$

Read it as: move the estimate toward the new reward, by a step that shrinks as evidence piles up.

### Exploit or explore?

- **Exploit**: pull the machine with the highest $$Q$$. You cash in on what you know.
- **Explore**: pull something else. You learn about machines you might be wrong about.

Pure exploiting has a trap. A machine that loses on its very first pull gets $$Q = 0$$ and may never be tried again, even if it is actually the best. Its estimate can't improve without pulls. [@sutton-barto-rl-introduction]

### Epsilon-greedy

A simple fix: on each turn, with a small chance $$\varepsilon$$ (epsilon), pick a machine at random. Otherwise exploit: [@sutton-barto-rl-introduction]

$$
\text{pick} = \begin{cases} \text{random} & \text{chance } \varepsilon \\ \text{highest } Q & \text{chance } 1 - \varepsilon \end{cases}
$$

> **Example.** With $$\varepsilon = 0.1$$ and three machines, the agent explores on about 1 turn in 10, and a random pick lands on each machine a third of the time. So even the worst-looking machine gets roughly $$0.1 \times \tfrac13 \approx 3\%$$ of the pulls, enough to notice if it was just unlucky.

Too little $$\varepsilon$$ and the agent can get stuck on a mediocre machine. Too much and it wastes pulls on machines it already knows are bad. In the demo, change the chance of exploring and compare the points earned.

<!-- step: Choose between two ways to pick -->

**Exploit**: pick the highest observed average, 0.5 in the example. **Explore**: pick at random from all machines, including the leader. In **epsilon-greedy**, epsilon is the chance of exploring on a turn. [@sutton-barto-rl-introduction]

<!-- step: Change the chance of exploring -->

Run 30 pulls at 0%, then at 30%. Both start from the same three results. Compare pulls per machine. Try 100% for an example with every pick random.

<!-- figure -->

If the best machine loses its first pull, the agent needs another chance to collect evidence. Read what happened in these runs and see which options each rate let the agent revisit. [@sutton-barto-rl-introduction]

<!-- step: Hints -->

Divide each machine's points by its own pull count. When it's time to explore, ask what goes into the random draw.
