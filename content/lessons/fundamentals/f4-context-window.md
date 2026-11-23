---
id: f4-context-window
section: fundamentals
order: 4
title: "Context window: what the model can still see"
status: draft
predict: "The first message sets a rule: hints, not answers. Six messages later, will that rule still fit inside a 45-token window?"
mechanisms: [context-window]
takeaway:
  howItWorks: "A model reads only the tokens inside its context window. In a long chat, the oldest tokens fall outside and stop shaping the next prediction."
  so: "In a long chat, restate an important instruction near the end instead of trusting the model to remember it."
  sources: [jurafsky-martin-slp, qwen25-1-5b-instruct]
figure:
  number: "4.4"
  title: "Context window spotlight"
  interaction: experiment
  composition: custom
  component: F4ContextWindow
  demo: true
  howItWorks:
    summary: "The real cl100k_base encoder splits each message into tokens when the site is built. In your browser, the figure keeps only the last 45 or 90 of them."
    blocks:
      - code: |-
          let skip = Math.max(0, total - size);
          const windowed = turns.map((turn) => {
            const outside = Math.min(skip, turn.tokens.length);
            skip -= outside;
        lang: ts
        caption: "src/figures/context-window.ts. Count every token in the chat, then mark the oldest ones outside until only the window's size is left."
      - text: "Each message is encoded on its own with the same tokenizer as Lesson 3. The count leaves out the formatting tokens a real chat app adds around each message, so a real app would fill the window a little sooner."
      - text: "No model runs here, and the chat is a sample we wrote. The figure shows which tokens a model with this window could read, not what it would reply."
  config: {}
checks:
  - id: f4-check-outside
    type: multiple-choice
    prompt: "At the end of the 45-token chat, message 1 is outside the window. What can the model use from the rule in that message when it predicts the next token?"
    payload:
      options:
        - "Nothing. That text is no longer part of what the model reads."
        - "All of it, because the rule was said earlier in the same chat."
        - "Some of it, because older text fades out slowly."
      answer: 0
    explanation: "Only tokens inside the window are part of the model’s input. Older text doesn’t fade out a little at a time. Once a token is outside, it has no effect on the next prediction."
    sources: [jurafsky-martin-slp]
    confidence: true
  - id: f4-check-fix
    type: multiple-choice
    prompt: "An important instruction has slid out of a long chat. What is the most reliable fix?"
    payload:
      options:
        - "Restate the instruction in your newest message."
        - "Type your next message in capital letters."
        - "Wait a few messages so the model catches up."
      answer: 0
    explanation: "Your newest message is inside the window, so the model can use the instruction again. Capital letters and waiting don’t bring old text back into the window."
    sources: [jurafsky-martin-slp]
sources: [jurafsky-martin-slp, qwen25-1-5b-instruct, gpt-tokenizer]
terms: [Context window, Token]
---

Every model has a limit on how much it can read at once. That limit is its [context window](/cheat-sheet/#term-context-window): the most [tokens](/cheat-sheet/#term-token) it can take in.[@jurafsky-martin-slp] When the model predicts the next token in a chat, it uses only the tokens inside the window: your messages and its replies.

Real windows are large. The Qwen model we recorded in Lesson 3 can read 32,768 tokens.[@qwen25-1-5b-instruct] We shrank this one to 45 tokens so you can watch it fill.

Predict first: will the rule in message 1 still be inside the window at the end? Then tap **Next message** and watch the oldest tokens slide out. The window doesn’t fade old text out slowly. A token is either inside, where the model can use it, or outside, where it has no effect on the next prediction.

Switch to 90 tokens. The whole chat fits for now, but a longer chat would fill any window. Then restate the rule in the last message. The newest text is always inside the window, so the model can use the rule again.

This is why a long chat can seem to “forget” what you said at the start. The words are still on your screen. They just aren’t part of what the model reads anymore.
