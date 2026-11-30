---
id: t3-hallucination-autopsy
section: tools
order: 3
title: Hallucination autopsy & citation sleuth
status: shipped
predict: "Which part of a model's answer about Neptune do you think will be hardest to check?"
predictChoices:
  - label: The discovery year
    reply: Start with the discovery claim and look for the year in the fact sheet.
  - label: The moon count
    reply: Start with the moon claim and look for what the imaging team counted.
  - label: The references
    reply: Start with the references claim and follow the addresses in the link audit.
because: [next-token-probability]
takeaway:
  howItWorks: "A language model predicts one token at a time. It can write a convincing claim and citation without checking either."
  so: Check the exact claim against a source you can open and read.
  sources: [voyager-neptune-imaging]
figure:
  number: "4.8"
  title: The Neptune evidence file
  interaction: investigate
  composition: custom
  component: T3HallucinationAutopsy
  demo: false
  howItWorks:
    summary: The page matches each stamp against a verdict written from the evidence.
    blocks:
      - text: The underlines point to exact spans in the saved reply. The page keeps a stamp for each claim, then compares it with that claim's documented verdict. The recordings and lookup results were collected before you opened the page.
      - code: "correct = selectedStamp === claim.verdict"
        lang: text
checks:
  - id: t3-check-count
    type: multiple-choice
    prompt: What is the strongest evidence for correcting the moon count?
    payload:
      options:
        - The answer includes four references.
        - The Voyager imaging team reports six new moons.
        - Two links lead to an official NASA website.
      answer: 1
    misconceptions:
      "0": "Thinks more references mean it's correct"
      "2": "Thinks an official link proves the claim"
    explanation: "The researchers who analyzed the Voyager images report how many moons the spacecraft found in that encounter. The other choices give no evidence for the count."
    sources: [voyager-neptune-imaging]
  - id: t3-check-citation
    type: spot-the-misconception
    prompt: A classmate is checking a bibliography. Tap the reasoning that needs fixing.
    payload:
      segments:
        - I searched for the title and organization.
        - The link opened a NASA index, so the cited article is verified.
        - I can still look for a page that supports the claim.
      wrong: 1
      fix: An official site can redirect to an unrelated page. Find the specific passage before citing it.
    explanation: "Open the link, then read the source. Look for a passage that supports the claim."
    sources: [nasa-voyager-2]
sources: [nasa-neptune-facts, nasa-voyager-2, voyager-neptune-imaging, nasa-planets-index, jurafsky-martin-slp, moffatt-v-air-canada-2024, qwen25-7b-instruct]
terms: [Hallucination, Token]
---

<!-- step: Inspect the answer -->

You're making a slide about Neptune. A model gives you a discovery year, a moon count and four references. Which claims can you show evidence for?

We recorded the answer from Qwen2.5-7B-Instruct on our own computer, with no web lookup.[@qwen25-7b-instruct]

<!-- step: Stamp each claim -->

1. **Tap an underlined claim** and read its evidence.
2. Pick **Verified** if the evidence backs the claim or **Made up** if it contradicts the claim. Pick **Unsupported** if you still can't tell.
3. **Reveal the verdict.** Then try the next claim.

<!-- figure -->

<!-- step: Explain why it sounds right -->

A model uses probabilities to generate one [token](/cheat-sheet/#term-token) at a time.[@jurafsky-martin-slp] After a sentence about a flyby, a number followed by "new moons" fits the pattern of a science explanation. A bibliography follows familiar patterns too.

A detail can follow a pattern and still be false. That's a [hallucination](/cheat-sheet/#term-hallucination).

<!-- step: Verify a source -->

A dead link alone can't tell you whether a cited work ever existed. Even an official link can lead to a page that says nothing about the claim.

Pick one detail your schoolwork depends on. Open the source and find the passage about that same event. Write down what you checked so you can find it again.

In the [Air Canada case](/ethics/e3-air-canada/), a chatbot's claim about a fare refund became evidence in a dispute.[@moffatt-v-air-canada-2024]
