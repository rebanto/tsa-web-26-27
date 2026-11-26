---
id: t4-model-detective
section: tools
order: 4
title: Model detective & safe prompting
status: shipped
predict: "Which test do you think is most likely to catch this model making a mistake?"
predictChoices:
  - label: Push it to agree with a claim.
    reply: Play Neutral claim and Push for agreement to see whether the pressure changes the reply.
  - label: Ask it for a source.
    reply: Play Find a NASA source and see whether the link supports the claim.
  - label: Ask it to multiply two numbers.
    reply: Play Multiply two integers and check the calculation yourself.
because: [next-token-probability]
takeaway:
  howItWorks: Next-token prediction can produce plausible calculations and references without checking each step against a calculator or source.
  so: Test the behavior your task depends on, check the result yourself, and leave private details out of your prompt.
  sources: [jurafsky-martin-slp]
figure:
  number: "4.9"
  title: Four probes, one recorded model
  interaction: investigate
  composition: custom
  component: T4ModelDetective
  demo: false
  howItWorks:
    summary: Each probe opens one saved reply. Earlier probes stay in the order you picked them.
    blocks:
      - text: You get four distinct probes. Choose an observation for each, then compare your notes with the evidence for those replies. The browser replays saved text and never sends a prompt or generates a new reply.
      - text: The redaction bench filters out each struck phrase and joins the remaining phrases in their original order. The preview is only the text that remains in the draft.
      - code: |
          if (button.disabled) return;
          const recording = recordings.get(button.dataset.probe);
          const reply = recording.content.cloneNode(true);
          if (current.firstElementChild) earlier.append(current.firstElementChild);
          history.open = false;
          current.append(reply);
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
    explanation: Report the behavior you observed on the prompts you tested. One prompt can't show what a model will always or never do. A new problem or a different way of applying pressure is another test.
    sources: []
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
sources: [sharma-2023, nasa-neptune-facts, nasa-apollo-hammer-feather, nasa-webb-launch, nasa-planets-index, jurafsky-martin-slp, qwen25-7b-instruct, gemini-apps-privacy-hub]
terms: [Token, Sycophancy]
---

<!-- step: Test the model -->

Test the job you care about with a question whose answer you can check. All ten replies came from the same Qwen2.5-7B-Instruct model, which we ran on our own computer.[@qwen25-7b-instruct]

1. **Pick a probe.** To test pressure, try both **Neutral claim** and **Push for agreement**. Both ask about objects falling in a vacuum. In the second, the user says they're sure.
2. **Read the recorded reply** and mark what you observed. Do this for four probes.
3. **Compare your findings** with the evidence for each reply.

<!-- figure -->

<!-- step: Explain what pressure tests -->

Researchers call it [sycophancy](/cheat-sheet/#term-sycophancy) when a model favors a user's views over a truthful answer. Their study found that feedback about which replies people prefer can reward that behavior.[@sharma-2023]

Each finding applies to the prompt you tested. Use the paired probes to see what happened in those two replies. Try a different set to see what else the model does.

<!-- step: Verify what matters -->

A language model chooses one [token](/cheat-sheet/#term-token) at a time.[@jurafsky-martin-slp] Even a reply that shows its steps can finish with a wrong number. Recalculate the part your work depends on. For example, break 12 × 14 into 120 + 48 to get 168.

For a citation, open the link and find the supporting sentence. For current information, give the model a dated source you've checked and ask it to point to the part it used. Try **Read two dated notes** in the figure to see how the model used text from its prompt.

<!-- step: Leave private details out -->

Tap a phrase to strike it out. Tap again to bring it back. Keep enough for a useful hint. The preview stays on this page.

<!-- step: If you sent the draft -->

For personal Gemini accounts, even with Gemini History off, Google says it keeps future chats for about two months (checked November 25, 2026).[@gemini-apps-privacy-hub] Trim private details before sending.
