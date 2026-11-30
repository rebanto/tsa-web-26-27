---
id: f32-heuristics
section: fundamentals
order: 32
title: "How does an estimate change a search?"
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
requires: [path-search]
level: stretch
takeaway:
  howItWorks: "The search scores each waiting square by adding moves taken to the estimated moves left times a weight. A higher weight gives the estimate more influence."
  so: "On this grid, A* visits fewer squares than Dijkstra's algorithm and still finds a shortest route. Raising the weight can visit fewer squares but give a longer route."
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
      - text: "Weight 0 ignores the estimate. That is Dijkstra's algorithm, and because every move costs one, it spreads out like breadth-first search. Weight 1 is A*. The explored count includes the start and the goal. The route length counts moves between squares."
      - text: "The grid was made for this lesson. Each move costs one, and moving one square can lower the estimate by at most one."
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
    misconceptions:
      "1": "Thinks weight 0 aims straight at the goal"
      "2": "Thinks weight 0 picks squares at random"
    explanation: "At weight 0, only the moves taken count. On this grid, the search visits the most squares and still finds a shortest route."
    sources: [patel-heuristics]
  - id: f32-check-overshoot
    type: multiple-choice
    prompt: "A robot must find the shortest route on a grid like this one, using the same estimate. Which weight uses the estimate and keeps the guarantee?"
    payload:
      options:
        - "1, so it uses the estimate and keeps the guarantee"
        - "5, because it explores the fewest places"
        - "Any weight, because they all find the same route"
      answer: 0
    misconceptions:
      "1": "Thinks fewest places means shortest route"
      "2": "Thinks every weight finds a shortest route"
    explanation: "Weight 1 gives A*. Counting moves as though there were no walls still gives a shortest route on this grid. Higher weights can give a longer route. At weight 5, it takes 16 moves."
    sources: [hart-nilsson-raphael-1968, patel-heuristics]
sources: [hart-nilsson-raphael-1968, patel-heuristics]
terms: [Heuristic]
---

A search can check fewer squares and still give you a longer route.

<!-- step: Score a waiting square -->

### A search with a guess

A [heuristic](/cheat-sheet/#term-heuristic) is an estimate that guides a search. The A\* search from the route-finding lesson ranks each waiting square $$n$$ by moves taken so far, $$g(n)$$, plus estimated moves left, $$h(n)$$, and tries the lowest first. [@hart-nilsson-raphael-1968]

This demo adds a dial: a weight $$W$$ on the estimate.

$$
f(n) = g(n) + W \cdot h(n)
$$

The weight says how much the search trusts its guess compared with the facts it already has.

### Three settings

- $$W = 0$$: the estimate is ignored and $$f(n) = g(n)$$. The search spreads out evenly in every direction, like Dijkstra's algorithm. Safe, but it checks a lot of squares. [@patel-heuristics]
- $$W = 1$$: ordinary A\*. On this grid the no-walls estimate never overshoots the true distance, so A\* is guaranteed to return a shortest route. [@hart-nilsson-raphael-1968]
- $$W > 1$$: the estimate counts extra, so squares that *look* close to the goal jump the queue. The search usually checks fewer squares, but the guarantee is gone: it may settle for a longer route. [@patel-heuristics]

> **Example.** A square reached in 3 moves with an estimated 4 left:
>
> | weight $$W$$ | $$f = 3 + W \times 4$$ |
> |---|---|
> | 0 | 3 |
> | 1 | 7 |
> | 2 | 11 |
>
> Another square reached in 6 moves with 1 left scores 6, 7 and 8. At $$W = 0$$ the first square goes first, at $$W = 1$$ they tie, and at $$W = 2$$ the second square, the one that **looks** closer to the goal, goes first.

### The trade-off

Raising $$W$$ trades **quality** for **speed**: less work, but routes that may be longer than they need to be. That is a common bargain in AI. An exact answer can be expensive, and a good-enough answer found quickly is often worth more. The demo counts both: how many squares the search checked and how long the route came out.

<!-- step: See what the weight changes -->

For a square reached in 3 moves with 4 estimated moves left, the scores are 3 + 0 × 4 = 3 at weight 0 and 3 + 1 × 4 = 7 at weight 1. Lower scores go first.

Weight 0 ignores the estimate, as Dijkstra's algorithm does. [@patel-heuristics] On this grid, the no-walls estimate never overshoots and drops by at most one per move. With weight 1, A* guarantees a shortest route. [@hart-nilsson-raphael-1968]

<!-- step: Compare work and route length -->

Start at weight 1, then try 0, 2 and 5. Use **Compare every weight** to read squares explored and route length together.

<!-- figure -->

At weight 0, Dijkstra's finds a shortest route and explores the most squares. A* visits fewer squares here. Above weight 1, the weighted estimate can overshoot, saving search work but risking a longer route. [@patel-heuristics] Here weight 2 still takes 12 moves. Weight 5 takes 16.

<!-- step: Hints -->

Write moves taken + weight × estimate. Try plugging 0 and 1 into the formula.
