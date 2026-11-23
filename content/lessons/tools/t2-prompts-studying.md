---
id: t2-prompts-studying
section: tools
order: 2
title: Prompts & studying with AI
status: draft
because: [next-token-probability]
terms: [Token, Context window]
takeaway:
  howItWorks: The model predicts each next token from the context it can see, including your prompt and the reply so far.
  so: When you study, ask for a hint that leaves you a step to do, then try a fresh problem on your own.
  sources: [transformers-text-generation-4573]
figure:
  number: "4.7"
  title: One equation, four prompts
  interaction: compare
  composition: custom
  component: T2PromptPairs
  demo: false
  howItWorks:
    summary: The page displays four saved prompts and replies. There is no live model behind the controls.
    blocks:
      - text: On a phone, Weak and Strong switch the visible prompt and its reply together. Open the reply disclosure to see the recording. Coach and Shortcut switch between the first turns of two separate chats. Both examples in each pair sit side by side on larger screens.
      - text: We used the same local Qwen model and decoding settings for all four prompts. Open a recording label to see the exact prompt, model revision, capture settings, and any formatting edits.
checks:
  - id: t2-check-prompt-context
    type: multiple-choice
    prompt: "Why could asking for a substitution check change the reply even when the equation and the model stay the same?"
    payload:
      options:
        - The new request changes what the model learned during training.
        - The request adds context for predicting the next tokens.
        - A longer prompt makes the model verify every claim.
      answer: 1
    explanation: Your instruction is part of the context used to predict the next token. You can still check a suggested solution yourself.
    sources: [transformers-text-generation-4573]
  - id: t2-check-recall
    type: multiple-choice
    prompt: "Try from memory. For 4x + 7 = 23, which step removes 7 and keeps the equation balanced?"
    payload:
      options:
        - Subtract 7 from the left side only.
        - Subtract 7 from the right side only.
        - Subtract 7 from both sides.
      answer: 2
    explanation: "Subtracting 7 from both sides gives 4x = 16 and keeps the two sides equal."
    sources: [openstax-elementary-algebra-2e]
sources: [openstax-elementary-algebra-2e, qwen25-7b-instruct, transformers-text-generation-4573, unesco-student-ai-framework-2024]
---

<!-- Codex drafted this lesson at the team lead's request. Independent review is pending. -->

Say a chatbot solves **3x + 5 = 20** for you. Could you explain why its first step was allowed? In the figure, compare two ways to ask the same [Qwen model](/references/#qwen25-7b-instruct) for a solution.

The prompt is part of the context the model uses to predict the next [token](/cheat-sheet/#term-token). As the reply grows, the model uses the text it has already generated, too.[@transformers-text-generation-4573] Its [context window](/cheat-sheet/#term-context-window) limits how many tokens it can consider at once. In a long chat, restate an important instruction if it has fallen out of the input.

To check a solution, put the value back into the original equation and see whether both sides match. When solving, you can subtract the same amount from both sides or divide them by the same nonzero number.[@openstax-elementary-algebra-2e] Use those rules to check the model's reasoning as well as its final value.

In the second pair, ask yourself what work each reply leaves for you. A worked answer can help you review a step after trying it. If you want to practice choosing a step, ask for one question at a time and try the next line yourself. Decide whether the hint actually helps. That judgment is part of what UNESCO asks students to practice with AI.[@unesco-student-ai-framework-2024]

At the end, try one step on a fresh equation from memory. It checks that step today. Try a whole problem later with your notes closed to see what stuck.
