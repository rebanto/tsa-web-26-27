---
id: t2-prompts-studying
section: tools
order: 2
title: Prompts & studying with AI
status: shipped
because: [next-token-probability, context-window]
predict: "A chatbot solves 3x + 5 = 20. Which prompt do you think will help you explain the first step?"
predictChoices:
  - label: Ask it to solve the equation.
    reply: Read the Weak reply and look for a reason the first step keeps both sides equal.
  - label: Ask it to explain and check the solution.
    reply: Read the Strong reply and look for a reason the first step keeps both sides equal.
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


<!-- step: Compare the prompts -->

Both prompts ask the same [Qwen model](/references/#qwen25-7b-instruct) about **3x + 5 = 20**.

1. **Read the Weak and Strong prompts.** Look for the extra request.
2. **Show recorded replies.** Find what each reply says about the first step and how it checks the answer.
3. **Open Compare Coach and Shortcut.** See which reply leaves you a step to do.

<!-- figure -->

<!-- step: Check the math -->

Put the suggested value back into the original equation. Do both sides match?

Check the steps too. You can subtract the same amount from both sides or divide both sides by the same nonzero number.[@openstax-elementary-algebra-2e]

<!-- step: Explain what changed -->

The model uses your prompt to predict the next [token](/cheat-sheet/#term-token). It also uses the part of the reply it has already written.[@transformers-text-generation-4573]

The [context window](/cheat-sheet/#term-context-window) limits how many tokens the model can use at once. In a long chat, repeat an important instruction if it has fallen out of the input.

<!-- step: Try a step yourself -->

A worked answer can help you review a step after you try it. To practice picking the next step, ask for one question at a time and write the next line yourself. Deciding whether a hint helps is part of what UNESCO asks students to practice with AI.[@unesco-student-ai-framework-2024]

Try one step on a fresh equation from memory in the check. Later, try a whole problem with your notes closed to see what stuck.
