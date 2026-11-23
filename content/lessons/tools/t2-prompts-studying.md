---
id: t2-prompts-studying
section: tools
order: 2
title: Prompts & studying with AI
status: draft
because: [next-token-probability]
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
    summary: This page serves four saved prompts and replies as HTML.
    blocks:
      - text: The Weak and Strong controls switch which example is visible on a narrow screen. A disclosure reveals the saved algebra replies. The Coach and Shortcut tabs switch between two separate first replies. On a wide screen each pair sits side by side.
      - text: We ran the same local Qwen model with the same settings for all four prompts. Open any recording label for the exact prompt, model revision, and capture settings. The page runs no model and sends no prompts.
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

You got the right value for *x*. Could you explain why your first step was allowed? Read the two algebra prompts and guess which reply would help you explain that step. Then reveal what the same model said to each.

The prompt is part of the [context the model uses to predict its next token](https://huggingface.co/docs/transformers/v4.57.3/en/llm_tutorial). As the reply grows, the model uses the text it has already written, too. The *context window* is the amount of text, measured in tokens, the model can consider at once. In a long chat, a reply can only draw on earlier instructions that are still in its input.

When you're studying, decide which part you want to do yourself. Ask for one hint, write your next line, then check it against the original equation. That choice is one way to practice the [critical judgment UNESCO calls for](https://www.unesco.org/en/articles/ai-competency-framework-students). At the end, try one step on a fresh equation from memory. That gives you a quick check on that step today. To see what stuck, try a whole problem later with your notes closed.
