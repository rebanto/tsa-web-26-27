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
takeaway:
  howItWorks: "Epsilon-greedy picks a random action some of the time and otherwise picks the action with the highest observed average reward."
  so: "Try options beyond the early leader when a small sample could have given it a lucky start."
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
    explanation: "X averages 0.5 points per pull and Y averages 0.375. The agent compares averages."
    sources: [sutton-barto-rl-introduction]
  - id: f42-check-random-pick
    type: multiple-choice
    prompt: "Machine A has the highest observed average. When the agent explores, can it still pick A?"
    payload: { options: ["Yes, the random pick can land on any machine.", "No, only lower averages enter the random draw.", "No, the random draw only uses the machine played least."], answer: 0 }
    explanation: "Our exploration draw includes every machine, even the current leader."
    sources: [sutton-barto-rl-introduction]
sources: [sutton-barto-rl-introduction]
terms: []
---

Three made-up prize machines each pay either one point or zero per pull. Each secretly has a different chance of paying out. A learning agent tries to earn points by estimating each machine's reward from the points it has seen so far, divided by its pulls. This setup is called a **multi-armed bandit**. [@sutton-barto-rl-introduction]

**Exploiting** means picking the machine with the highest observed average. **Exploring** means making a random pick from all three, which can still choose the leader. In **epsilon-greedy**, epsilon is the chance of making a random pick on each turn. [@sutton-barto-rl-introduction]

<!-- figure -->

Run 30 pulls at 0%, then at 30%. Each run starts from the same three results. Compare how often the agent tries each machine. If the best machine loses on its first pull, the agent needs chances to go back and collect more evidence. Try 100% and see what happens when every pick is random. These runs show what happened in this example. [@sutton-barto-rl-introduction]
