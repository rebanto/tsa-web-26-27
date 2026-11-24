---
id: f4-context-window
section: fundamentals
order: 4
title: "Context window: what the model can still see"
status: shipped
predict: "The first message asks for hints only. Six messages later, how much of that first message will fit in the 45-token window?"
predictChoices:
  - label: "All of it"
    reply: "Watch the first message as you add more turns to the chat."
  - label: "Some of it"
    reply: "Look for the point where the window cuts through a message."
  - label: "None of it"
    reply: "Check whether every tile in the first message is crossed out by the end."
mechanisms: [context-window]
takeaway:
  howItWorks: "A model reads only the tokens inside its context window. When a chat drops its oldest tokens, the model can no longer use that text to predict what comes next."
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
      - text: "Each message is encoded on its own with the same tokenizer as Lesson 3. The count leaves out the formatting tokens a real chat app adds around each message, so a real app would fill the window a little sooner. Apps can choose different ways to fit a long chat into the window."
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

<!-- step: Fill the window -->

1. Leave the window at **45 tokens**. Tap **Next message** until you reach the end. Watch what happens to the tiles in message 1.
2. Switch to **90 tokens** and compare what fits.
3. Go back to **45 tokens**. Turn on **Restate the rule in the last message** and look for the rule near the end.

<!-- figure -->

<!-- step: See what the model can read -->

A language model can read only so much at once. Its [context window](/cheat-sheet/#term-context-window) is the number of [tokens](/cheat-sheet/#term-token) it can use at once. In a chat, those tokens include your messages and its replies. [@jurafsky-martin-slp]

The Qwen model from Lesson 3 has a 32,768-token window. [@qwen25-1-5b-instruct] Our sample uses 45 tokens so you can watch it fill. The whole sample fits at 90 tokens, but a longer chat can fill that window too.

<!-- step: Bring the rule back -->

Our demo drops the oldest tokens first. Crossed-out text is still on the screen, but it is outside the window. Once a token is left out of the input, the model can't use it for the next prediction. That's how a long chat can seem to “forget” what you said. [@jurafsky-martin-slp]

Restating the rule near the end puts it back in the input. Look for the new copy inside the small window, even while message 1 stays crossed out.
