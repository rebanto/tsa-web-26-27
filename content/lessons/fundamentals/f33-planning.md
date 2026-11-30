---
# cspell:ignore fikes
id: f33-planning
section: fundamentals
order: 33
title: "How does AI plan a sequence of steps?"
status: shipped
predict: "C sits on A. A and B are on the table. You can move one top block at a time. What's the fewest moves to build a tower with A on B and B on C?"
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
requires: [path-search]
takeaway:
  howItWorks: "A planner represents a state as facts. An action lists the facts it requires and which facts it adds or removes. The planner searches until it finds a state where all the goal facts are true."
  so: "Check whether the actions match what can happen. A search that checks shorter plans first finds a plan with the fewest steps."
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
    prompt: "The action \"Move B to the table\" lists \"B is clear\" under Needs. What does that mean?"
    payload:
      options:
        - "Nothing can be on top of B before it moves"
        - "B must already be on the table"
        - "B becomes clear after the move"
      answer: 0
    misconceptions:
      "1": "Thinks Needs means already on the table"
      "2": "Thinks Needs lists what happens after"
    explanation: "The facts listed under Needs must be true before the action. \"B is clear\" means no block sits on B."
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
    misconceptions:
      "1": "Thinks the moved block stops being clear"
      "2": "Thinks the new fact stops being true"
    explanation: "A now sits on C, so C is no longer clear. The action removes \"A on table\" and adds \"A on C\". A stays clear."
    sources: [fikes-nilsson-1971]
sources: [fikes-nilsson-1971]
terms: []
---

Putting one block in place can leave another block stuck. Try a move and see which moves are available next.

<!-- step: Give each move a rule -->

### Planning as rules about facts

A **plan** is a list of actions that reaches a goal. To plan, a computer needs to know what the world looks like now, what it should look like at the end, and what each action does. The STRIPS planner, from 1971, described all three with lists of simple **facts**. [@fikes-nilsson-1971]

Our block world uses facts such as "C on A," "B on table" and "B is clear," meaning nothing sits on top of B. A **state** is the set of facts that are true right now.

### What an action is

Each action is written as three lists: [@fikes-nilsson-1971]

- **Needs** (preconditions): facts that must be true before you can do it.
- **Adds**: facts that become true.
- **Removes**: facts that stop being true.

If the needs are met in state $$s$$, doing the action gives a new state:

$$
s' = \big(s \setminus \text{Removes}\big) \cup \text{Adds}
$$

Read it as: take the current facts, cross out the ones the action removes, then add the new ones.

> **Example.** Start: $$s = \{\text{A on table},\ \text{B on table},\ \text{A clear},\ \text{B clear}\}$$. Action: *move B onto A*.
>
> | | Facts |
> |---|---|
> | Needs | B clear, A clear |
> | Adds | B on A |
> | Removes | B on table, A clear |
>
> Both needs hold, so $$s' = \{\text{A on table},\ \text{B clear},\ \text{B on A}\}$$. A is no longer clear, so nothing else can go on A now.

### Searching for a plan

Now planning is a search problem, just like the maze. States are sets of facts, and moves are actions whose needs are met. The original STRIPS looked for actions that moved toward the goal. [@fikes-nilsson-1971] Our demo uses breadth-first search: it tries every one-move plan, then every two-move plan, and so on. The first plan that reaches the goal is a shortest one.

### Why plans need lookahead

A move can put one block in its final place and still make the whole goal harder, because that block now covers another block that has to move first. A planner that only grabs the move that looks best right now can get stuck. Searching whole sequences avoids that trap.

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
