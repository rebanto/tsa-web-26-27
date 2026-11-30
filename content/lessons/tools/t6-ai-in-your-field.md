---
id: t6-ai-in-your-field
section: tools
order: 6
title: AI in your field
status: shipped
because: [learning-from-data, next-token-probability]
takeaway:
  howItWorks: "Models learn patterns suited to their training data. A protein model uses patterns in biological data. A support chatbot learns patterns in text."
  so: "Learn how people check work in the field before you use AI to do it."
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
    mechanisms: []
    type: multiple-choice
    prompt: "A lab gets two different predictions for the shape of a protein. What evidence could settle which is closer?"
    payload:
      options:
        - The prediction with the more detailed 3D view
        - An experimentally measured structure of the same protein
        - A poll of which prediction looks more familiar
      answer: 1
    misconceptions:
      "0": "Thinks a detailed picture proves accuracy"
      "2": "Thinks looking familiar proves accuracy"
    explanation: "Compare the predicted shape with a measured structure of the protein. A detailed or familiar picture doesn't confirm the shape."
    sources: [jumper-alphafold-2021]
  - id: t6-check-transcript
    mechanisms: []
    type: multiple-choice
    prompt: "An AI transcript of a council meeting lists a vote as 15 to 4. What should a reporter check before publishing?"
    payload:
      options:
        - The vote count in the original audio or official record
        - Whether another AI transcribes the same clip the same way
        - Whether the transcript uses the newspaper's style
      answer: 0
    misconceptions:
      "1": "Thinks a second AI confirms the first"
    explanation: "Check the audio or official record to confirm the count. A second tool can repeat the same mistake."
    sources: [ap-ai-newsroom-standards-2026]
sources: [jumper-alphafold-2021, fda-idx-dr-2018, adobe-design-firefly-2023, muchman-aba-512-2024, ap-ai-newsroom-standards-2026, github-copilot-inline, bls-software-testing, brynjolfsson-ai-at-work-2025]
---

<!-- step: Pick a job task -->

Pick a subject you might study after high school. Which parts of the work can an AI tool do, and what should a person check?

AlphaFold estimates a protein's 3D shape from its sequence, the order of the protein's building blocks. It learns from structures in the Protein Data Bank. Its developers tested those estimates against structures measured in experiments.[@jumper-alphafold-2021]

That is [learning from data](/fundamentals/f2-train-and-break/) applied to shapes.

<!-- figure -->

<!-- step: Practice the handoff -->

In a customer service study, a tool suggested replies based on the chat. The agent could edit or ignore them and stayed responsible for the conversation.[@brynjolfsson-ai-at-work-2025] Here the model draws on learned patterns to produce new text.

Try naming the evidence you would check in two fields. What would tell you whether the work is ready? Software testers, for instance, design tests and report problems they find.[@bls-software-testing]

For a coding project, write a test from the assignment's requirements first. Then review any suggested code.
