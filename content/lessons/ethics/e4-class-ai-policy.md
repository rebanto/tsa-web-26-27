---
id: e4-class-ai-policy
section: ethics
order: 4
title: "Write your class’s AI policy"
status: shipped
because: [learning-from-data, next-token-probability]
takeaway:
  howItWorks: "A model can offer useful hints or generate the work a student is supposed to practice. Classifiers and generated sources both need independent checks."
  so: "Write rules that say what help is allowed, what must stay private, and what evidence a student can provide. Try the rules on a hard case before adopting them."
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
    counterArgument: "An edit note gives the teacher context but takes time and relies on the student’s account. An in-class revision can show the skill directly, provided everyone has an accessible way to do it."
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
terms: ["Five Ethical Lenses"]
---

Imagine your class allows AI for brainstorming. On Friday, a student turns in a lab report with an AI disclosure, a list of citations and a table of measurements. What should the class check before accepting the work?

Try five rules and see how they handle five situations. For each one, ask what skill the assignment is meant to show and which evidence a student could reasonably provide. The [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) give you ways to weigh the costs, the benefits and whose information is involved. UNESCO’s student framework puts this kind of critical judgment at the center of AI literacy.[@unesco-student-ai-framework-2024]

A language model can generate a confident claim with a plausible citation. Trace the claim to a source and check what it says. When a tool receives information about classmates, the way it handles that data depends on the service.[@nist-genai-profile-2024]

Take your draft into a class discussion. A disclosure can say what help you used and what you checked. Use the style examples to start writing that note.[@mla-ai-disclosure][@apa-ai-disclosure]

