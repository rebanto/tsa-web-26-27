---
id: t4-model-detective
section: tools
order: 4
title: Model Detective & Safe Prompting
status: draft
because: [next-token-probability]
takeaway:
  howItWorks: Next-token prediction can produce plausible calculations and references without checking each step against a calculator or source.
  so: Probe the behavior your task depends on, verify the result separately, and leave private details out of your prompt.
  sources: [sharma-2023]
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
    sources: [sharma-2023]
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
sources: [sharma-2023, nasa-neptune-facts, nasa-apollo-hammer-feather, nasa-webb-launch, nasa-planets-index]
---

Would you trust a tutoring assistant to check your math? What about to find a source? You can test each job with a prompt whose answer you can check. Here you have four tries. Pick probes that test something you care about, then record what each reply actually did.

Try both agreement probes if you want to isolate the effect of pressure. Both ask about objects falling in a vacuum, but one tells the model you’re sure. Researchers call it **sycophancy** when a model favors a user’s views at the expense of a truthful answer. Their study found that preference feedback can reward that behavior. What happens in this pair is something you can check for yourself. [Sharma et al.](/references/#sharma-2023)

For schoolwork, give the assistant what it needs to help you learn. “Give me a new ratios problem and one hint at a time” is enough. When a number matters, calculate it separately. When a source matters, open it and find the sentence that supports the claim. If you need current information, give the assistant a dated source you’ve checked and ask it to point to the part it used.
