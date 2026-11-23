---
id: t3-hallucination-autopsy
section: tools
order: 3
title: Hallucination Autopsy & Citation Sleuth
status: shipped
because: [next-token-probability]
takeaway:
  howItWorks: A language model builds an answer one likely token at a time, so a claim and its citation can both sound convincing without being checked.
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
      - text: The underlines point to exact spans in the saved reply. The page keeps a stamp and confidence choice for each claim, then compares the stamp with that claim's documented verdict. The recordings and lookup results were collected before you opened the page.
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
    explanation: The team that analyzed the Voyager images reports the count for that encounter. The other choices give no evidence for the number.
    sources: [voyager-neptune-imaging]
    confidence: true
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
    explanation: A working link and relevant evidence are two different checks.
    sources: [nasa-voyager-2]
    confidence: true
sources: [nasa-neptune-facts, nasa-voyager-2, voyager-neptune-imaging, nasa-planets-index, jurafsky-martin-slp, moffatt-v-air-canada-2024, qwen25-7b-instruct]
terms: [Hallucination, Token]
---

Your science presentation has a slide about Neptune. A model gives you a discovery date, a moon count and four references. Before you put a detail on the slide, find the passage you could show if someone asked where it came from. The answer below was recorded from Qwen2.5-7B-Instruct on our computer with no web lookup.[@qwen25-7b-instruct]

Start with an underlined claim. Read the evidence, give the claim a stamp and say how sure you are. Use **Made up** when the evidence contradicts the detail, and **Unsupported** when the evidence leaves it unconfirmed. A dead link alone can’t tell you whether the cited work ever existed. An official link can send you to a page that has nothing to say about the claim.

The model generates one [token](/cheat-sheet/#term-token) at a time using probabilities for what could come next.[@jurafsky-martin-slp] After a sentence about a flyby, a number followed by “new moons” fits the pattern of a science explanation. A bibliography has patterns too. A believable detail can still be false, which is called a [hallucination](/cheat-sheet/#term-hallucination).

Try the same method with the next answer you use in class. Pick one detail your work depends on. Open the source, find the relevant passage and make sure it describes the same event. Write down what you checked so you can find it again. In the [Air Canada case](/ethics/e3-air-canada/), a chatbot’s claim about a fare refund became evidence in a dispute.[@moffatt-v-air-canada-2024]
