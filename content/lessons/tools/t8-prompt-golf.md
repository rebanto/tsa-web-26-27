---
id: t8-prompt-golf
section: tools
order: 8
title: Prompt golf
# Draft pending independent philosophy and prose review and physical-device testing.
status: draft
because: [next-token-probability]
terms: [Token]
takeaway:
  howItWorks: "Your instructions are part of the text the model uses to predict each next token."
  so: "Keep the words that state what success looks like, then check whether the reply delivers it."
  sources: [transformers-text-generation-4573]
figure:
  number: "4.82"
  title: Find the shortest prompt that meets the goal
  interaction: compare
  composition: custom
  component: RecordedPromptGolf
  demo: true
  howItWorks:
    summary: The game counts the exact characters in each saved prompt and compares the replies to the target.
    blocks:
      - text: "Each letter, digit, space and punctuation mark counts. We checked the saved answers for each target. The lowest score comes from the shortest prompt whose recorded reply hits that target."
      - code: "Math.min(...matchingPrompts.map((prompt) => [...prompt].length))"
        lang: js
checks:
  - id: t8-check-specific-goal
    type: multiple-choice
    prompt: "You have a solution to 4x + 7 = 23 and need the reply to verify it. Which request best states that goal?"
    payload:
      options:
        - Tell me the value of x in one sentence.
        - Put my value for x into the original equation and show both sides.
        - Show the first step for solving this equation.
      answer: 1
    explanation: "The second prompt asks for evidence that the solution works. The first gives a value, and the third starts solving. Both can miss the check."
    sources: [openstax-elementary-algebra-2e]
  - id: t8-check-context
    type: multiple-choice
    prompt: "You shorten a prompt and remove its request for a table. Why might the next reply use paragraphs?"
    payload:
      options:
        - The edit changes the model's training examples.
        - The model always chooses paragraphs for short prompts.
        - The new text gives the model less guidance about format.
      answer: 2
    explanation: "The prompt changes the context for predicting text. Its length doesn't set a format, and editing it doesn't retrain the model."
    sources: [transformers-text-generation-4573]
sources: [qwen25-7b-instruct, transformers-text-generation-4573, openstax-elementary-algebra-2e]
---

<!-- step: Play two rounds -->

In golf, a low score wins. Here every character in a prompt is a stroke, including spaces. Choose the shortest prompt whose saved reply does the job. The goal changes between rounds, even though the equation stays the same.

Start by looking for the steps to find the answer. Then look for a reply that also checks the answer by substitution. That means putting the value of x back into the original equation to see whether both sides are equal.[@openstax-elementary-algebra-2e]

<!-- figure -->

<!-- step: Keep what the task needs -->

In [Prompts & studying with AI](/tools/t2-prompts-studying/), you saw how the same Qwen model answered different requests. A prompt guides what the model predicts next. A request such as “use a table” gives it information about the shape of the reply.[@transformers-text-generation-4573]

When you cut words, check whether you kept the task, any limits and the format you need. These scores come from one saved reply per prompt. For your own work, read the reply and check it against your goal.
