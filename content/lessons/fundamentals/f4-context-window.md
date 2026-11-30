---
id: f4-context-window
section: fundamentals
order: 4
title: "What fits in a model's context window?"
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
requires: [tokens]
because: [tokens]
takeaway:
  howItWorks: "A model uses only the tokens inside its context window to predict what comes next."
  so: "In a long chat, repeat an important instruction near the end so it fits in the model's input."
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
    misconceptions:
      "1": "Thinks the model remembers the whole chat"
      "2": "Thinks old text fades out slowly"
    explanation: "The model uses tokens inside the window as input. A token stops affecting the next prediction once it falls outside the window."
    sources: [jurafsky-martin-slp]
  - id: f4-check-fix
    type: multiple-choice
    prompt: "An important instruction has slid out of a long chat. What is the most reliable fix?"
    payload:
      options:
        - "Restate the instruction in your newest message."
        - "Type your next message in capital letters."
        - "Wait a few messages so the model catches up."
      answer: 0
    misconceptions:
      "1": "Thinks capital letters make the model listen"
      "2": "Thinks waiting helps the model catch up"
    explanation: "The newest message fits in the window, so the model can use the instruction again. Capital letters and waiting don't bring the old tokens back."
    sources: [jurafsky-martin-slp]
sources: [jurafsky-martin-slp, qwen25-1-5b-instruct, gpt-tokenizer]
terms: [Context window, Token]
---

<!-- step: See what fits -->

### A model reads a fixed-size window

A model doesn't remember your chat the way you do. Every time it writes a token, it reads a list of tokens and predicts the next one. That list has a maximum length, called the [context window](/cheat-sheet/#term-context-window). [@jurafsky-martin-slp]

If the window holds $$N$$ tokens and the chat so far has $$n$$ tokens, the model can only see the most recent ones:

$$
\underbrace{t_1,\ t_2,\ \dots,\ t_{n-N}}_{\text{out of view}},\ \underbrace{t_{n-N+1},\ \dots,\ t_n}_{\text{the window}}
$$

and its prediction only depends on what is inside:

$$
P(t_{n+1} \mid t_{n-N+1}, \dots, t_n)
$$

Anything outside the window has no effect on the next token at all. It isn't blurry or half-remembered. For that prediction, it simply isn't there.

### Everything shares the window

In a chat, the window holds your messages, the model's own replies and any hidden instructions, all as tokens. [@jurafsky-martin-slp] So a long reply uses up room just like a long question does.

> **Example.** Say a window holds 10 tokens, and your first message, "Give hints only, no answers," takes 7. The model replies with 5 tokens. Now the chat is $$7 + 5 = 12$$ tokens, which is more than 10. If the oldest tokens drop first, the first 2 tokens of your rule fall out of view, and the model is now reading "hints only, no answers" without the instruction's start.

Real windows are far bigger. The Qwen model we recorded has a window of 32,768 tokens. [@qwen25-1-5b-instruct] Our demo's window holds just 45, so you can watch it overflow.

### Why it matters

A chat app may still *show* the old messages on your screen while the model can no longer *see* them. When a long chat seems to "forget" a rule you gave at the start, this is a likely cause. The fix is simple: start a new chat, or repeat the rule so it is back inside the window.

<!-- step: Move the window -->

In a made-up window that holds four tokens, `give | hints | only | now` fills it. Adding `please` drops `give` in this demo's oldest-first setup. The chat can still display that word. The model receives `hints | only | now | please`.

<!-- step: Send the chat and restore the rule -->

Send the remaining messages one at a time and watch message 1. The whole sample fits at 90 tokens, though a longer chat can fill that window too.

<!-- figure -->

Our demo drops the oldest tokens first. Crossed-out words stay on your screen after they leave the model's input.

The model can only use what's still in its input for its next prediction. This can make a chat seem to forget. [@jurafsky-martin-slp]

At the end, restate the rule in the last message. The new copy fits inside the small window while the original stays crossed out.
