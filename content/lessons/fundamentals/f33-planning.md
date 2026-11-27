---
# cspell:ignore fikes
id: f33-planning
section: fundamentals
order: 33
title: "How does AI plan a sequence of steps?"
status: shipped
predict: "C sits on A. A and B are on the table. You can move one top block at a time. What’s the fewest moves to build a tower with A on B and B on C?"
predictChoices:
  - label: "2 moves"
    reply: "Try it with the blocks, then run the planner."
  - label: "3 moves"
    reply: "Build it yourself, then compare with the planner."
  - label: "4 moves"
    reply: "See whether you or the planner can do better."
  - label: "5 moves"
    reply: "Build it, then see how few moves the planner needs."
mechanisms: [planning]
takeaway:
  howItWorks: "A planner describes the world as facts and each action by what it needs, adds and removes, then searches through arrangements until every goal fact is true."
  so: "A plan is only as good as its action descriptions, and checking shorter plans first is what guarantees the fewest steps."
  sources: [fikes-nilsson-1971]
figure:
  number: "4.61"
  title: "Stack the blocks, then ask the planner"
  interaction: experiment
  composition: custom
  component: F33Planning
  demo: true
  howItWorks:
    summary: "A breadth-first planner searches arrangements of three blocks, using actions written in the STRIPS style."
    blocks:
      - text: "A state is a set of facts. There are 18 actions: each block can move from where it sits onto the table or onto another block. The figure only lets you make moves whose Needs are true."
      - code: |-
          Move X from Y to Z
            Needs:   X on Y, X is clear, Z is clear (unless Z is the table)
            Adds:    X on Z, Y is clear (unless Y is the table)
            Removes: X on Y, Z is clear (unless Z is the table)

          next state = (state − Removes) + Adds
        lang: text
        caption: "From src/figures/f33-planning.ts."
      - text: "The planner keeps a queue of states. It takes the oldest one and stops if every goal fact is true. Otherwise it adds each new state one allowed action away, skipping states it has already seen. The count of states checked includes the start and the goal state."
      - text: "Our planner searches breadth-first. The 1971 STRIPS program used a different search, called means-ends analysis, because trying every action gets slow in big problems. The tests check the 3-move plan, that every step’s Needs hold, and that no 2-move plan exists."
  config: {}
checks:
  - id: f33-check-needs
    type: multiple-choice
    prompt: "The action “Move B to the table” lists “B is clear” under Needs. What does that mean?"
    payload:
      options:
        - "Nothing can be on top of B before it moves"
        - "B must already be on the table"
        - "B becomes clear after the move"
      answer: 0
    explanation: "Needs are facts that must be true before the action. “B is clear” means no block sits on B."
    sources: [fikes-nilsson-1971]
  - id: f33-check-effects
    type: multiple-choice
    prompt: "You move A from the table onto C. Which fact stops being true?"
    payload:
      options:
        - "C is clear"
        - "A is clear"
        - "A on C"
      answer: 0
    explanation: "Now A sits on C, so C is no longer clear. The action also removes “A on table” and adds “A on C”. A stays clear."
    sources: [fikes-nilsson-1971]
sources: [fikes-nilsson-1971]
terms: []
---

<!-- step: Start here -->

A **plan** is a list of actions that gets from how things are now to a goal. To plan, an AI needs to know what each action needs and what it changes. A 1971 planner called STRIPS wrote this down for every action. [@fikes-nilsson-1971]

<!-- step: Try it -->

1. Build the tower yourself. Tap a top block, then tap where it goes.
2. Count your moves. Press **Start over** and try for fewer.
3. Press **Run the planner** and compare its plan with yours.

<!-- step: Facts and actions -->

The planner describes the blocks as facts, like “C on A” and “B is clear” (nothing on top). Each action lists three things:

- **Needs:** facts that must be true first.
- **Adds:** facts that become true.
- **Removes:** facts that stop being true.

[@fikes-nilsson-1971]

<!-- step: How it searches -->

Our planner tries every allowed action from the start, then every action after those, and so on. That’s breadth-first search, as in Lesson 10, but each step is a whole arrangement of blocks. It checks all 1-move plans before any 2-move plan, so the first plan that reaches the goal is a shortest one. The original STRIPS searched more cleverly, because trying everything gets slow when there are many actions. [@fikes-nilsson-1971]

Notice the trap. If you put A on B first, you have to take it apart again to get B onto C. Good plans look at all the goals together.
