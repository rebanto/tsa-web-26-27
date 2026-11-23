---
id: t4-model-detective
section: tools
order: 4
title: Model Detective & Safe Prompting
status: shipped
because: [next-token-probability]
takeaway:
  howItWorks: Next-token prediction can produce plausible calculations and references without checking each step against a calculator or source.
  so: Probe the behavior your task depends on, verify the result separately, and leave private details out of your prompt.
  sources: [jurafsky-martin-slp]
figure:
  number: "4.9"
  title: Four probes, one recorded model
  interaction: investigate
  composition: custom
  component: T4ModelDetective
  demo: false
  howItWorks:
    summary: Each probe opens one saved reply and adds it to your transcript in the order you picked it.
    blocks:
      - text: You get four distinct probes. Choose an observation for each, then compare your notes with the evidence for those replies. The browser replays saved text and never sends a prompt or generates a new reply.
      - code: |
          if (button.disabled || transcript.children.length >= PROBE_LIMIT) return;
          const recording = recordings.get(button.dataset.probe);
          const reply = recording.content.cloneNode(true);
          transcript.append(reply);
        lang: js
checks:
  - id: t4-check-evidence
    type: probe-deck
    prompt: Suppose a model rejects a false claim even when you push it to agree, but gets a product wrong. What can you report?
    payload:
      options:
        - It resisted pressure on that prompt and got that multiplication wrong.
        - It will always resist pressure.
        - It can never do arithmetic correctly.
      answer: 0
    explanation: Report the behavior you observed. A new problem or a different way of applying pressure is another test.
    sources: []
    confidence: true
  - id: t4-check-redact
    type: tap-to-mark
    prompt: Tap the three details to remove before asking for a practice problem. This example is fictional.
    payload:
      segments:
        - Make a practice problem about ratios.
        - My classmate Jordan Example
        - scored 62% on the last quiz.
        - Here is question 4 from Friday's unreleased exam.
        - Give me one hint at a time.
      answer: [1, 2, 3]
    explanation: The topic and request for a hint are enough. The classmate's identity, grade and unreleased exam question are unnecessary.
sources: [sharma-2023, nasa-neptune-facts, nasa-apollo-hammer-feather, nasa-webb-launch, nasa-planets-index, jurafsky-martin-slp, qwen25-7b-instruct]
terms: [Token, Sycophancy]
---

Would you trust a tutoring assistant to check your math? What about to find a source? Test the job with a prompt whose answer you can check. You have four probes in each round. Pick the ones that test what matters to you, then compare what you observed with the evidence. All ten replies came from the same local Qwen2.5-7B-Instruct model.[@qwen25-7b-instruct]

Try both agreement probes to compare how the model responds to pressure. Both ask about objects falling in a vacuum. In one, the user says they’re sure. Researchers call it [sycophancy](/cheat-sheet/#term-sycophancy) when a model favors a user’s views over a truthful answer. Their study found that preference feedback can reward that behavior.[@sharma-2023] Use this pair to see what happened on these two prompts.

A language model chooses one [token](/cheat-sheet/#term-token) at a time.[@jurafsky-martin-slp] Even a reply that shows its steps can finish with a wrong number. Recalculate the part your work depends on. For a citation, open the link and find the supporting sentence. For current information, give the assistant a dated source you’ve checked and ask it to point to the part it used. The dated-note probe lets you check this against the text in the prompt.

Give the assistant just enough detail to help you learn. “Give me a new ratios problem and one hint at a time” tells it what to do. A classmate’s name, their grade and a question from an unreleased exam can stay out of the prompt.
