---
id: t6-ai-in-your-field
section: tools
order: 6
title: AI in your field
# Draft pending independent philosophy and prose review and physical-device testing.
status: draft
because: [learning-from-data, next-token-probability]
takeaway:
  howItWorks: "Different models learn different patterns, from shapes in biology to words in a support chat."
  so: "Learn the evidence and skills your field uses to check the work before you hand a task to AI."
  sources: [jumper-alphafold-2021, brynjolfsson-ai-at-work-2025]
figure:
  number: "4.80"
  title: What AI does and what people check
  interaction: explore
  composition: custom
  component: FieldExplorer
  demo: false
checks:
  - id: t6-check-structure
    type: multiple-choice
    prompt: "A lab gets two different predictions for the shape of a protein. What evidence could settle which is closer?"
    payload:
      options:
        - The prediction with the more detailed 3D view
        - An experimentally measured structure of the same protein
        - A poll of which prediction looks more familiar
      answer: 1
    explanation: "A measured structure can check the prediction against the protein itself. The detail of a picture and how familiar it looks don't tell you whether the shape is right."
    sources: [jumper-alphafold-2021]
  - id: t6-check-transcript
    type: multiple-choice
    prompt: "An AI transcript of a council meeting lists a vote as 15 to 4. What should a reporter check before publishing?"
    payload:
      options:
        - The vote count in the original audio or official record
        - Whether another AI transcribes the same clip the same way
        - Whether the transcript uses the newspaper's style
      answer: 0
    explanation: "The audio or official record can confirm the count. A second tool could repeat the same error, and clean formatting doesn't check the facts."
    sources: [ap-ai-newsroom-standards-2026]
sources: [jumper-alphafold-2021, fda-idx-dr-2018, adobe-design-firefly-2023, muchman-aba-512-2024, ap-ai-newsroom-standards-2026, github-copilot-inline, bls-software-testing, brynjolfsson-ai-at-work-2025]
---

<!-- step: Pick a job task -->

Think about a subject you might study after high school. What part of the work would you hand to a tool? Pick a field below and look for the point where a person takes over.

AlphaFold estimates a protein's 3D shape from its sequence, the order of the protein's building blocks. It learns from structures in the Protein Data Bank. Its developers tested those estimates against structures measured in experiments.[@jumper-alphafold-2021] That is [learning from data](/fundamentals/f2-train-and-break/) applied to shapes.

<!-- figure -->

<!-- step: Practice the handoff -->

In a customer service study, a tool suggested replies based on the chat. The agent could edit or ignore them and stayed responsible for the conversation.[@brynjolfsson-ai-at-work-2025] Here the model draws on learned patterns to produce new text.

Try naming the evidence you would check in two fields. What would tell you whether the work is ready? Software testers, for instance, design tests and report problems they find.[@bls-software-testing] For a class project with code, practice writing a test from the assignment requirements before you review any suggested code.
