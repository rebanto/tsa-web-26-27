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
  howItWorks: "A search tries possible states in a set order, and A* picks the next one by adding the moves already taken to an estimate of the moves left."
  so: "Exploring the fewest squares and finding a shortest route are different goals, so check which one a search promises."
  sources: [berkeley-cs188-uninformed-search, berkeley-cs188-informed-search, patel-a-star]
figure:
  number: "4.21"
  title: "Four searches on one maze"
  interaction: experiment
  composition: custom
  component: F10Search
  demo: true
  howItWorks:
    summary: "The four searches run on the current maze. Each step takes one square off the frontier. If it’s the goal, the search ends. Otherwise it adds open neighbors that can still be explored."
    blocks:
      - text: "The frontier holds squares waiting to be explored. The grid marks them with a plus and highlights the square that will come off next. The explored count includes the start and, if reached, the goal. The path length counts moves between squares. Run to goal repeats Step until the goal comes off the frontier or the frontier runs out."
      - text: "Neighbors are considered up, right, down, then left. BFS takes the oldest entry first. DFS puts the current square’s neighbors at the front in that same direction order. If one of them is already waiting, DFS moves it to the front. No search visits an explored square again. Greedy and A* use the rules below and break equal scores by earlier insertion."
      - code: |-
          rows = |row − goal row|
          cols = |col − goal col|
          estimate = rows + cols

          Greedy = estimate
          A* = moves + estimate
        lang: text
        caption: "The rules in src/figures/f10-search.ts. The lower score goes first."
      - text: "A* replaces a waiting route if it finds a shorter way to that square. A move costs one and changes the estimate by at most one. So going through a neighbor can’t lower the estimated total, which is called being consistent. This is our own working from these rules, and the tests check it against BFS on many mazes. When that holds, A* already has a shortest route to a square once it explores the square. Every accepted route remembers where it came from, so the final path follows those links back from the goal."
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
    explanation: "BFS explores in order of distance from the start. A* adds an estimate that never exceeds the true moves left. Both find a shortest route on this grid. DFS and greedy can both take longer paths."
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
    explanation: "A* adds the moves taken and the estimated moves left. With the moves taken tied, the smaller estimate gets the lower score and goes first."
    sources: [berkeley-cs188-informed-search]
sources: [berkeley-cs188-uninformed-search, berkeley-cs188-informed-search, patel-a-star]
terms: [Heuristic]
---

<!-- step: Start here -->

To find a route, an AI can **search**. In this maze, each square is a possible state, and a move goes up, down, left, or right. A search rule picks which square to try next. [@berkeley-cs188-uninformed-search]

<!-- step: Try the maze -->

1. **Step** breadth-first search a few times. Watch the waiting squares, called the *frontier*, grow outward from the start.
2. **Compare all four** on the same maze. Look for a short route in the Moves column and a small count in Explored.
3. **Load greedy trap.** Step once with BFS and open **Frontier order**. Switch to A*, step once, and compare the order. The squares took one move each to reach. What puts a different square first?
4. **Compare all four** again. Switch between Greedy and A* to trace their routes. Add or clear a wall, move the start, or move the goal and compare again.

<!-- figure -->

<!-- step: Why the rings matter -->

BFS checks squares one move away, then two moves away, and so on. When it reaches the goal, it has already ruled out every shorter route. DFS follows one branch deep into the maze first, so it can reach the goal by a longer route. [@berkeley-cs188-uninformed-search]

<!-- step: What the estimate changes -->

A **heuristic** is an estimate. Here it counts the side-to-side moves plus the up-and-down moves to the goal, as if the walls were gone. That’s called *Manhattan distance*. It can guide the search toward the goal and still miss a detour. [@berkeley-cs188-informed-search]

Greedy uses that estimate alone to choose its next square. A* adds the moves taken so far. Ignoring walls for the estimate can only make the remaining route look shorter or the same. In other words, the estimate never overshoots: it is never more than the real number of moves left, so A* still finds a shortest route here. [@patel-a-star]
