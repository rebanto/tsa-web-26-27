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
  howItWorks: "The model uses your prompt and the reply so far to predict the next token."
  so: "Ask for a hint that leaves you a step to do. Then solve a new problem on your own."
  sources: [transformers-text-generation-4573]
figure:
  number: "4.7"
  title: One equation, four prompts
  interaction: compare
  composition: custom
  component: T2PromptPairs
  demo: false
  howItWorks:
    summary: The workbench displays saved replies and runs a local equation balance.
    blocks:
      - text: Each round puts two saved prompts side by side, or one above the other on a phone. Open a reply to see the recording. Coach and Shortcut are the first turns of two separate chats.
      - text: We used the same local Qwen model and decoding settings for all four prompts. Open a recording label to see the exact prompt, model revision, capture settings, and any formatting edits.
      - text: Both pans start equal. Subtracting 5 from one side puts it 5 below the other. Subtract 5 from both to get 3x = 15, then divide both sides by 3. Substitution checks the result against the original equation.
checks:
  - id: t2-check-prompt-context
    mechanisms: [next-token-probability]
    type: multiple-choice
    prompt: "Why could asking for a substitution check change the reply even when the equation and the model stay the same?"
    payload:
      options:
        - The new request changes what the model learned during training.
        - The request adds context for predicting the next tokens.
        - A longer prompt makes the model verify every claim.
      answer: 1
    misconceptions:
      "0": "Thinks prompts change the model's training"
      "2": "Thinks longer prompts make the model verify"
    explanation: "The model's training stays the same. Asking for a substitution check makes it more likely to write one. Check the substitution yourself."
    sources: [transformers-text-generation-4573]
  - id: t2-check-recall
    mechanisms: []
    type: multiple-choice
    prompt: "Try from memory. For 4x + 7 = 23, which step removes 7 and keeps the equation balanced?"
    payload:
      options:
        - Subtract 7 from the left side only.
        - Subtract 7 from the right side only.
        - Subtract 7 from both sides.
      answer: 2
    misconceptions:
      "0": "Thinks changing one side keeps balance"
      "1": "Thinks changing one side keeps balance"
    explanation: "Subtract 7 from both sides to get 4x = 16. Subtracting from only one side changes the equation."
    sources: [openstax-elementary-algebra-2e]
sources: [openstax-elementary-algebra-2e, qwen25-7b-instruct, transformers-text-generation-4573, unesco-student-ai-framework-2024]
---


<!-- step: Compare the prompts -->

Can a chatbot help you learn to solve an equation? We asked the same [Qwen model](/references/#qwen25-7b-instruct) about **3x + 5 = 20** in every prompt. We changed only what we asked it to do.

<!-- step: Read both replies -->

1. **Read the Weak and Strong prompts.** Find the extra request.
2. **Open each recorded reply.** Look at the first step and how it checks the answer.
3. **In Round 2, compare Coach and Shortcut.** Which one leaves you a step to do?

<!-- figure -->

<!-- step: Play prompt golf -->

Here, each word in the prompt counts as a stroke. Pick a prompt, then tap a clause or a hole to light up the part of the reply it bought. Which words would you keep?

<!-- step: Check the math -->

Take 5 off one pan, then off both pans. Can you leave just 3x on the left and keep the scale level? Then check your value in the original equation.[@openstax-elementary-algebra-2e]

<!-- step: Explain what changed -->

The model uses your prompt to predict the next [token](/cheat-sheet/#term-token). It also uses the part of the reply it has already written.[@transformers-text-generation-4573]

The [context window](/cheat-sheet/#term-context-window) limits how many tokens the model can use at once. In a long chat, repeat an important instruction if it has fallen out of the window.

<!-- step: Try a step yourself -->

A worked answer can help you review a step after you try it. To practice choosing the next step, ask for one question at a time. Then write the next line yourself.

Deciding whether a hint helps is part of what UNESCO asks students to practice with AI.[@unesco-student-ai-framework-2024] Try one step on a new equation from memory. Later, try a whole problem with your notes closed.
