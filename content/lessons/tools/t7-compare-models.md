---
id: t7-compare-models
section: tools
order: 7
title: Compare models
status: shipped
because: [tokens, context-window]
terms: [Token, Context window]
takeaway:
  howItWorks: "A benchmark tests a model on a set of tasks. Price, speed and context tell you how much it costs, how long it takes and how much input it can use."
  so: "Choose the measure that fits your task. Then test the model on examples like yours."
  sources: [openai-gpt5-developer-evaluations, aa-api-performance]
figure:
  number: "4.81"
  title: Model rankings by task priority
  interaction: compare
  composition: custom
  component: ModelExplorer
  demo: true
  howItWorks:
    summary: The page sorts the same four rows by the measure you pick.
    blocks:
      - text: Cost sorts by the input rate. Speed sorts by the shortest wait for the first answer token. Quality sorts by the science test score. Context sorts by the largest window. Equal values share a rank.
checks:
  - id: t7-check-benchmark
    mechanisms: []
    type: multiple-choice
    prompt: "One model leads on the science benchmark. You need to check how well it summarizes a long school handbook. What evidence should you collect next?"
    payload:
      options:
        - A second score from another short science quiz
        - A count of how many paragraphs it writes
        - Summaries of handbook sections checked against the originals
      answer: 2
    misconceptions:
      "0": "Thinks one benchmark covers every task"
      "1": "Thinks longer output means better summaries"
    explanation: "Compare the summary with the handbook. The science score covers the benchmark's questions. Paragraph count tells you the length."
    sources: [openai-gpt5-developer-evaluations]
  - id: t7-check-context
    mechanisms: [context-window]
    type: multiple-choice
    prompt: "Your prompt includes a long transcript and asks for a short reply. Which number should you check first to find out if the text can fit in one request?"
    payload:
      options:
        - Context window
        - Price per million output tokens
        - Time to first answer token
      answer: 0
    explanation: "The context window caps how many tokens the model can use at once. Output price tells you what the reply costs. Time to first answer token tells you when the reply starts."
    sources: [aa-gpt41-snapshot, aa-api-performance]
sources: [aa-gpt5-mini-snapshot, aa-gpt5-nano-snapshot, aa-gpt41-snapshot, aa-gpt41-mini-snapshot, aa-api-performance, openai-gpt5-developer-evaluations]
---

<!-- step: Choose what matters -->

You want a quick reply. A classmate needs to fit a long transcript into one request. Would you choose the same model?

Open the comparison and switch from **Speed** to **Context**. Notice how the same rows move.

A [token](/cheat-sheet/#term-token) is a piece of text. The [context window](/fundamentals/f4-context-window/) limits how many tokens the model can use at once.

Prices here are rates for text sent in and text written back. Speed here means the wait until the answer starts.[@aa-api-performance]

<!-- figure -->

<!-- step: Read the limits -->

A benchmark is a test with set tasks. The **Quality** sort uses GPQA Diamond, a set of advanced science questions. OpenAI reported these scores in 2025 with tools turned off.[@openai-gpt5-developer-evaluations]

That test tells you how the models did on those questions. For a coding or writing task, bring examples of the actual work and check those results yourself.[@openai-gpt5-developer-evaluations]

The figure is a dated snapshot of older models. Prices and measured speed can change. Read the checked date, then open a source to see what was measured.
