---
id: e1-false-accusations
section: ethics
order: 1
title: "False accusations: Human or AI?"
status: shipped
because: [learning-from-data, next-token-probability]
takeaway:
  howItWorks: "A classifier uses signals from the text. Predictability is one possible signal, and human and generated writing can overlap."
  so: "A detector flag should start a fair review. Ask for evidence of the writing process before drawing a conclusion."
  sources: [liang-2023, al-ali-2026]
figure:
  number: "4.11"
  title: "Human or AI? · Six excerpts, then a detector case"
  interaction: judge
  composition: custom
  component: E1Authorship
  demo: false
  config:
    samples:
      - id: e1-guess-library-book
        excerpt: "It was during my first visit to Boston that I really began to read in good earnest. I was permitted to spend a part …"
        source: keller-story-of-my-life
        location: "The Story of My Life, part 1, chapter XXI (1903)"
      - id: e1-guess-practice-model
        recording: e1-generated-practice
      - id: e1-guess-library-model
        recording: e1-generated-library
      - id: e1-guess-practice-book
        excerpt: "I knew that I could sweep, for Mrs. Ruffner had thoroughly taught me how to do that when I lived with her."
        source: washington-up-from-slavery
        location: "Up From Slavery, chapter III (1901)"
      - id: e1-guess-teamwork-model
        recording: e1-generated-teamwork
      - id: e1-guess-teamwork-book
        excerpt: "I propos’d that we should all of us bring our Books to that Room, where they would not only be ready to consult …"
        source: franklin-autobiography-library
        location: "The Autobiography of Benjamin Franklin, section 34, manuscript transcription"
    caseEvidence:
      - heading: "What the researchers tested"
        fact: "Liang and colleagues ran seven GPT detectors on 91 human-written English TOEFL essays and 88 human-written U.S. eighth-grade essays. On the TOEFL essays, the detectors averaged about 61% false positives. They seldom flagged the eighth-grade essays."
        source: liang-2023
      - heading: "Why a signal can mislead"
        fact: "Some detectors look at perplexity, a measure of how surprising text is to a language model. The TOEFL essays all seven detectors flagged were more predictable by this measure. Other detectors can learn different clues from labeled examples. A score cannot tell you the writer’s language background."
        source: liang-2023
      - heading: "What a classroom can check"
        fact: "A draft, a version history, or a conversation about how a claim changed can give a teacher direct evidence about the process. Ask what the student can reasonably provide. Someone who wrote offline may have no version history."
checks:
  - id: e1-ruling-flag
    type: ruling
    theme: false-accusation
    prompt: "A detector flags a classmate’s essay. What should the teacher do with the flag?"
    payload:
      options: ["Open a private review and ask about the writing process", "Ignore the flag and check the class’s usual process evidence", "Delay the grade until an independent reviewer looks at the work"]
      newEvidence: "Al Ali and colleagues found no systematic bias against non-native writers in their tested Czech detectors and datasets. The tested detectors included models that worked without scoring next-token predictability."
    explanation: "Weigh how urgently teachers need to review concerns, what a flag costs the writer, and what evidence would justify action. Would you treat this score differently if you knew the detector had been tested on your assignment type?"
    sources: [liang-2023, al-ali-2026]
    outcome: "The studies found different results in different settings. In the English study, all seven detectors flagged 18 of the 91 human-written TOEFL essays. The Czech study found no consistent disadvantage for its non-native Czech writers. Neither study establishes who wrote this essay."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "Ignoring every flag could mean skipping a useful lead in a large class with little time for individual review. A private review with consistent standards can act on a lead while preserving the student’s chance to respond."
  - id: e1-ruling-review
    type: ruling
    theme: false-accusation
    prompt: "Which evidence would you ask for before deciding whether the work followed the assignment rules?"
    payload:
      options: ["An explanation of one important revision", "Drafts or notes the student already has", "A short follow-up writing task with accommodations"]
      newEvidence: "The student wrote by hand and typed the final draft in one sitting, so the file has no earlier versions."
    explanation: "Consider which evidence tests the same skill and how to make it accessible. Outline the same process for every student."
    sources: [liang-2023]
    outcome: "The 2023 study measured how often tools mislabeled known human writing. Its outcomes show why a text score alone cannot answer a classroom authorship question. This follow-up is a classroom scenario."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "A live explanation gives the teacher direct evidence, but speaking under pressure may test fluency or confidence as much as the writing skill."
sources: [liang-2023, al-ali-2026, keller-story-of-my-life, washington-up-from-slavery, franklin-autobiography-library]
terms: ["Five Ethical Lenses"]
---

Your teacher’s screen says “likely AI.” You wrote every sentence. What evidence would let you make your case?

Try six short passages with known origins. For each, make a guess and say how sure you are. Then read a real case where researchers knew who wrote the essays and detectors still got human writing wrong.

In one English study, texts a language model found more predictable were more often flagged. A later Czech study found different results, including detectors that worked without using that signal.[@liang-2023][@al-ali-2026]

For the ruling, choose the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) that guide your call. Ask who gets the benefit and who bears the cost, who agreed, what should be disclosed, whether AI would replace the skill being assessed, and how anyone could verify what happened.
