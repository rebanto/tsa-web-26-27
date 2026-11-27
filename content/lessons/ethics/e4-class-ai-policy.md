---
id: e4-class-ai-policy
section: ethics
order: 4
title: "Write your class's AI policy"
status: shipped
predict: "A lab report discloses AI help and cites a paper you can't find. What would you ask to see first?"
predictChoices:
  - label: "The original lab notes"
    reply: "Start with how the student collected the data. See what the lab test would still ask you to check."
  - label: "The cited paper"
    reply: "Start by tracing the claim. See what your rule says about the rest of the work."
  - label: "What the AI tool helped with"
    reply: "Start with the disclosure. See how far that gets you in the lab test."
because: [learning-from-data, next-token-probability]
takeaway:
  howItWorks: "A model can offer useful hints or generate the work a student is supposed to practice, and both detector flags and generated sources need independent checks."
  so: "Write rules that say what help is allowed, what must stay private and what evidence a student can provide, then try them on a hard case before you adopt them."
  sources: [unesco-student-ai-framework-2024, nist-genai-profile-2024]
figure:
  number: "4.14"
  title: "Classroom AI policy simulator"
  interaction: build
  composition: custom
  component: ClassPolicy
  demo: true
  howItWorks:
    summary: "Each stress test reads one switch and shows the matching consequence. The page runs a written set of examples."
    blocks:
      - text: "The false detector flag case reads the brainstorming switch. Either choice keeps the flag open to review, because the switch changes what is permitted in class and the flag reports a pattern in text."
      - code: 'enabled[scenario.rule] ? scenario.enabled : scenario.disabled'
        lang: ts
checks:
  - id: e4-ruling-writing
    type: ruling
    theme: classroom-policy
    prompt: "What should the policy say about grammar help on an assignment that assesses writing?"
    payload:
      options: ["Allow feedback and require a note about the edits", "Allow feedback only after the first graded draft", "Use peer or teacher feedback for this assignment"]
      newEvidence: "The assignment assesses how students support an argument. One student can explain each revision, but has no peer available outside of class."
    explanation: "Weigh access to feedback, who gets credit for the work, and whether the teacher can still see the skill being assessed."
    sources: [unesco-student-ai-framework-2024, liang-2023]
    outcome: "In the 2023 English study, the tested detectors often flagged human-written TOEFL essays. For this classroom case, a record of which suggestions a student used addresses a question the score cannot answer."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "An edit note gives the teacher context but takes time and relies on the student's account. An in-class revision can show the teacher the skill if everyone has an accessible way to revise in class."
  - id: e4-ruling-evidence
    type: ruling
    theme: classroom-policy
    prompt: "A lab report discloses AI help and lists a paper you cannot locate. What should the policy ask the student to do?"
    payload:
      options: ["Bring the lab notes and trace the citation together", "Replace the unsupported claim and explain the correction", "Submit a new interpretation from the original measurements"]
      newEvidence: "The student can show a dated table of original measurements, but cannot show where the paper came from."
    explanation: "The measurements and the citation answer different questions. Decide which part of the work needs another check."
    sources: [nist-genai-profile-2024, moffatt-v-air-canada-2024]
    outcome: "In the Air Canada case, the tribunal found that the company's chatbot gave misleading advice even though it linked to a policy page. In this fictional lab, actual measurements can support observations while an unverified citation needs a separate check."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "A full rewrite may give the teacher a clean record of the student's interpretation. It also costs time and can discard sound measurements the student already recorded."
sources: [unesco-student-ai-framework-2024, nist-genai-profile-2024, liang-2023, moffatt-v-air-canada-2024, mla-ai-disclosure, apa-ai-disclosure]
terms: ["Five Ethical Lenses", "AI disclosure (MLA and APA)"]
---

<!-- step: Pick the skill to protect -->

Imagine your class allows AI for brainstorming. A student turns in a lab report with an AI disclosure, citations and measurements. What evidence would show they practiced the skill the lab was meant to teach?

<!-- step: Test your rules -->

1. Choose the five rules you'd want in class. The draft updates with each choice.
2. Run the five stress tests. Flip a clause during a test to see the other outcome.
3. Open **Copy or print your draft** to keep it.

<!-- figure -->

<!-- step: Check what the rules miss -->

A language model can generate a confident claim with a plausible citation.[@nist-genai-profile-2024] Trace the claim to a source and check what it says. When a tool receives information about classmates, how it handles that data depends on the service.[@nist-genai-profile-2024]

Use the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) to weigh who benefits, who bears the costs, and whose information is involved. UNESCO's student framework puts this kind of critical judgment at the center of AI literacy.[@unesco-student-ai-framework-2024]

<!-- step: Bring a draft to class -->

A disclosure can say what help you used and what you checked. Use the style examples to start your own note.[@mla-ai-disclosure][@apa-ai-disclosure]

Take your draft to class. Ask what evidence students could reasonably provide under the rules.
