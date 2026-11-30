---
id: f10-search
section: fundamentals
order: 10
title: "How does AI find a route?"
status: shipped
predict: "Which search will reach the goal after exploring the fewest squares?"
predictChoices:
  - label: "Breadth-first (BFS)"
    reply: "Watch how far the search spreads before it gets to the goal."
  - label: "Depth-first (DFS)"
    reply: "See where following one branch leads."
  - label: "Greedy best-first"
    reply: "See what happens when the search follows its best guess."
  - label: "A*"
    reply: "See what happens when the search counts steps already taken too."
mechanisms: [path-search]
takeaway:
  howItWorks: "A search visits possible states in a set order. A* chooses the state with the lowest sum of moves taken and estimated moves left."
  so: "Check what a search guarantees. Visiting the fewest squares and finding a shortest route are different goals."
  sources: [berkeley-cs188-uninformed-search, berkeley-cs188-informed-search, patel-a-star]
figure:
  number: "4.21"
  title: "Four searches on one maze"
  interaction: experiment
  composition: custom
  component: F10Search
  demo: true
  howItWorks:
    summary: "The four searches run on the current maze. Each step takes one square off the frontier. If it's the goal, the search ends. Otherwise it adds open neighbors that can still be explored."
    blocks:
      - text: "The frontier holds squares waiting to be explored. The grid marks them with a plus and highlights the square that will come off next. The explored count includes the start and, if reached, the goal. The path length counts moves between squares. Run to goal repeats Step until the goal comes off the frontier or the frontier runs out."
      - text: "Neighbors are considered up, right, down, then left. BFS takes the oldest entry first. DFS puts the current square's neighbors at the front in that same direction order. If one of them is already waiting, DFS moves it to the front. No search visits an explored square again. Greedy and A* use the rules below and break equal scores by earlier insertion."
      - code: |-
          rows = |row − goal row|
          cols = |col − goal col|
          estimate = rows + cols

          Greedy = estimate
          A* = moves + estimate
        lang: text
        caption: "The rules in src/figures/f10-search.ts. The lower score goes first."
      - text: "A* replaces a waiting route if it finds a shorter way to that square. A move costs one and changes the estimate by at most one. So going through a neighbor can't lower the estimated total, which is called being consistent. This is our own working from these rules, and the tests check it against BFS on many mazes. When that holds, A* already has a shortest route to a square once it explores the square. Every accepted route remembers where it came from, so the final path follows those links back from the goal."
      - text: "The mazes were made for this lesson. Red Blob Games inspired the grid comparison. Both the step display and the comparison table run the same search code."
  config: {}
checks:
  - id: f10-check-shortest
    type: multiple-choice
    prompt: "On a new maze, you move the goal to another square. Each move costs one, and a route exists. Which pair still guarantees a shortest route?"
    payload:
      options:
        - "DFS and greedy best-first"
        - "BFS and A* with the same estimate"
        - "BFS and greedy best-first"
      answer: 1
    misconceptions:
      "0": "Thinks depth-first and greedy always find shortest"
      "2": "Thinks greedy search guarantees a shortest route"
    explanation: "Breadth-first search visits squares in order of distance from the start. A* adds an estimate that never exceeds the true moves left. Both find a shortest route on this grid. Depth-first and greedy search can take longer routes."
    sources: [berkeley-cs188-uninformed-search, patel-a-star]
  - id: f10-check-estimate
    type: multiple-choice
    prompt: "In a different maze, two squares are waiting. They took the same number of moves to reach. One has a smaller estimate of moves left. How does A* use that estimate?"
    payload:
      options:
        - "It explores the square with the smaller estimate first."
        - "It treats the estimate as the exact number of moves to the goal."
        - "It removes walls along the estimated route."
      answer: 0
    misconceptions:
      "1": "Thinks the estimate is the exact distance"
      "2": "Thinks the estimate removes walls"
    explanation: "A* adds the moves taken and the estimated moves left. Both squares take the same number of moves to reach, so A* picks the one with the smaller estimate."
    sources: [berkeley-cs188-informed-search]
sources: [berkeley-cs188-uninformed-search, berkeley-cs188-informed-search, patel-a-star]
terms: [Heuristic]
---

<!-- step: Read a search frontier -->

### What counts as a state

Route-finding AI starts by turning the problem into **states** and **moves**. Here each square of the maze is a state, and a move goes up, down, left or right into an open square. The goal is a sequence of moves from the start state to the goal state. [@berkeley-cs188-uninformed-search]

Every search keeps a **frontier**: the squares it has reached but not yet expanded. Each round it takes one square off the frontier, adds that square's open neighbors, and checks for the goal. The only thing that differs between search methods is **which square it takes next**. [@berkeley-cs188-uninformed-search]

### Two blind strategies

- **Breadth-first search** takes the square that was added **earliest**. It checks every square 1 move away, then every square 2 moves away, and so on, like a ripple spreading out. When every move costs the same, the first route it finds to the goal is a shortest one.
- **Depth-first search** takes the square that was added **latest**. It charges down one corridor until it hits a dead end, then backs up. It can be quick, but the route it finds may be long. [@berkeley-cs188-uninformed-search]

Neither one knows where the goal is. That is why they are called *uninformed*.

### Adding a sense of direction

An informed search uses a **heuristic** $$h(n)$$: a quick estimate of how far square $$n$$ is from the goal. In a grid, a common choice is the **Manhattan distance**, the number of sideways plus up-and-down moves if there were no walls: [@berkeley-cs188-informed-search]

$$
h(n) = |x_n - x_{\text{goal}}| + |y_n - y_{\text{goal}}|
$$

**Greedy search** always takes the square with the smallest $$h(n)$$. It rushes toward the goal but ignores how far it has already come. **A\*** adds the cost so far, $$g(n)$$, the number of moves taken to reach $$n$$: [@berkeley-cs188-informed-search] [@patel-a-star]

$$
f(n) = g(n) + h(n)
$$

$$f(n)$$ estimates the length of the whole route through $$n$$. A\* expands the square with the smallest $$f$$.

> **Example.** Two squares wait on the frontier. Square P took 3 moves to reach and is about 5 from the goal, so $$f(P) = 3 + 5 = 8$$. Square Q took 4 moves and is about 2 away, so $$f(Q) = 4 + 2 = 6$$. A\* expands Q first.

### Why A* can be trusted

Manhattan distance never **overestimates**: walls can only make the real route longer. A heuristic like that is called *admissible*, and with one, A\* still returns a shortest route, often after checking far fewer squares than breadth-first search. [@berkeley-cs188-informed-search] Watch the three methods race through the same maze in the demo.

<!-- step: Rank two waiting squares -->

In a sample maze, one square took 3 moves to reach and is an estimated 5 away. Another took 4 and is an estimated 2 away. A* tries the second first because 4 + 2 is less than 3 + 5. [@berkeley-cs188-informed-search]

A heuristic is an estimate. Manhattan distance counts sideways and vertical moves to the goal as if walls were gone. It can guide the search and still miss a detour. [@berkeley-cs188-informed-search]

Greedy picks by that estimate alone. A* adds the moves taken so far.

With these movement rules, ignoring walls never makes the remaining route seem longer. That lets A* find a shortest route here. [@patel-a-star]

<!-- step: Race the maze searches -->

Step through the search. The frontier is the list of squares waiting to be checked.

Compare all 4 searches by moves and squares explored. Then load the greedy trap and compare their frontier orders. Edit walls or move an endpoint and try again.

<!-- figure -->
