---
id: f32-heuristics
section: fundamentals
order: 32
title: "How much should a search trust its guess?"
status: shipped
predict: "On a grid with walls, you raise the weight on the estimate from 1 (A*) to 5. What happens?"
predictChoices:
  - label: "It explores fewer squares and still finds a shortest route"
    reply: "Check the route length as well as the explored count."
  - label: "It explores fewer squares, but the route can get longer"
    reply: "Watch both numbers as you slide past 1."
  - label: "It explores more squares"
    reply: "Compare the explored count at 1 and at 5."
  - label: "Nothing changes"
    reply: "Slide the weight and see whether the shaded squares move."
mechanisms: [heuristics]
takeaway:
  howItWorks: "A search scores each waiting square as the moves taken plus a weight times the estimated moves left, so a bigger weight pulls it harder toward the goal."
  so: "An estimate that never overshoots saves work and still finds a shortest route, while trusting it more saves more work but can give a longer route."
  sources: [hart-nilsson-raphael-1968, patel-heuristics]
figure:
  number: "4.60"
  title: "One search, five levels of trust"
  interaction: experiment
  composition: custom
  component: F32Heuristics
  demo: true
  howItWorks:
    summary: "The figure runs one best-first search five times on the same made-up grid, once for each weight."
    blocks:
      - text: "Each step takes the waiting square with the lowest score. Equal scores go in the order they were added. Neighbors are added up, right, down, then left, as in Lesson 10. A waiting square is replaced if a shorter way to it turns up. A square is never explored twice."
      - code: |-
          estimate = |row − goal row| + |col − goal col|
          score = moves taken + weight × estimate
        lang: text
        caption: "From src/figures/f32-heuristics.ts. The lowest score goes next."
      - text: "Weight 0 ignores the estimate. That is Dijkstra’s algorithm, and because every move costs one, it spreads out like breadth-first search. Weight 1 is A*. The explored count includes the start and the goal. The route length counts moves between squares."
      - text: "The grid was made for this lesson. The tests check that weights 0, 0.5, 1 and 2 find a 12-move route, that weight 5 takes 16 moves, and that each bigger weight explores no more squares here."
  config: {}
checks:
  - id: f32-check-zero
    type: multiple-choice
    prompt: "A search puts a weight of 0 on the estimate. How does it choose the next square?"
    payload:
      options:
        - "By the moves taken so far, ignoring where the goal is"
        - "By heading straight for the goal"
        - "By picking a waiting square at random"
      answer: 0
    explanation: "With weight 0, the score is just the moves taken. The search spreads out evenly, so it explores the most squares, but it still finds a shortest route."
    sources: [patel-heuristics]
  - id: f32-check-overshoot
    type: multiple-choice
    prompt: "A delivery app must find the truly shortest route. Its estimate never overshoots the real distance. Which weight fits that job?"
    payload:
      options:
        - "1, so it uses the estimate and keeps the guarantee"
        - "5, because it explores the fewest places"
        - "Any weight, because they all find the same route"
      answer: 0
    explanation: "Weight 1 is A*. With an estimate that never overshoots, it still finds a shortest route and saves work. Above 1, the route can come out longer, like weight 5’s 16 moves on this grid."
    sources: [hart-nilsson-raphael-1968, patel-heuristics]
sources: [hart-nilsson-raphael-1968, patel-heuristics]
terms: [Heuristic]
---

<!-- step: Start here -->

In Lesson 10, A* scored each waiting square by adding the moves taken so far to an estimate of the moves left. That estimate is a [heuristic](/cheat-sheet/#term-heuristic): a quick guess that guides a search. Here you decide how much the search trusts it. [@hart-nilsson-raphael-1968]

<!-- step: Try it -->

1. Start at weight 1 (A*). Note the squares explored and the route length.
2. Slide to 0. The search ignores the estimate and spreads out in every direction.
3. Slide to 2, then 5. Watch both numbers.
4. Press **Compare every weight** to see them side by side.

<!-- step: What the weight changes -->

At weight 0, this is Dijkstra’s algorithm. It finds a shortest route, but it explores the most squares. [@patel-heuristics]

The estimate counts moves as if there were no walls, so it is never more than the real number of moves left. Trusting it fully (weight 1) still guarantees a shortest route, and it saves work. [@hart-nilsson-raphael-1968]

<!-- step: When trust goes too far -->

Above 1, the weighted estimate can overshoot. The search rushes toward the goal and explores even fewer squares, but the guarantee is gone. On this grid, weight 2 still found a 12-move route. Weight 5 took 16 moves. A bigger weight trades a shorter route for less work. [@patel-heuristics]
