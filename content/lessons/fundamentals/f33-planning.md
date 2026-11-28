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
      - text: "Our planner searches breadth-first. The 1971 STRIPS program used means-ends analysis. It looked for differences between the current state and the goal, then picked actions that could reduce those differences."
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

A move can get one block into place and still make the whole tower harder to build.

<!-- step: Give each move a rule -->

A **plan** is a list of actions that reach a goal. The 1971 STRIPS planner wrote down what each action needed and changed. [@fikes-nilsson-1971]

Our planner uses facts such as “C on A” and “B is clear,” meaning nothing sits on B. Each action lists the facts it needs, adds and removes. [@fikes-nilsson-1971]

<!-- step: Work through one move -->

Suppose A and B are clear on the table. Move B onto A.

| Before and after | Facts |
| --- | --- |
| Needs | B and A are clear |
| Adds | B is on A |
| Removes | B is on the table, A is clear |

The original STRIPS looked for actions that moved toward the goal. [@fikes-nilsson-1971] This demo uses breadth-first search: it tries one-move plans, then two-move plans, and so on. The first plan that works is shortest.

<!-- step: Make the whole tower -->

Tap a top block, then its destination. Count your moves, then run the planner and compare.

<!-- figure -->

After clearing A, you can put A on B. You would have to move it again before putting B on C. Plan for the whole goal.

<!-- step: Hints -->

Imagine the block arrangement just before the move, then just after. Clear means there is nothing on top of that block.
