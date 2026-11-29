---
id: e1-false-accusations
section: ethics
order: 1
title: "False accusations: Human or AI?"
status: shipped
# cspell:ignore mlcc
predict: "Before you look at the excerpts, what do you think will help you tell who wrote them?"
predictChoices:
  - label: "The word choices"
    reply: "Pick a phrase that stands out, then check its origin."
  - label: "How the sentences sound"
    reply: "Notice which style feels familiar, then see where the excerpt came from."
  - label: "Evidence outside the text"
    reply: "See how far you get with the words alone before the source appears."
because: [learning-from-data, next-token-probability, error-types]
takeaway:
  howItWorks: "A detector classifies text using measurements such as how predictable it is. Writing by people and by models can have similar scores."
  so: "Treat a flag as a reason to ask for evidence of how the student wrote the work. Give the student a fair review."
  sources: [liang-2023, al-ali-2026]
figure:
  number: "4.11"
  title: "Human or AI? Six excerpts"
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
checks:
  - id: e1-ruling-flag
    type: ruling
    theme: false-accusation
    prompt: "A detector flags a classmate's essay. What should the teacher do with the flag?"
    payload:
      options: ["Open a private review and ask about the writing process", "Ignore the flag and check the class's usual process evidence", "Delay the grade until an independent reviewer looks at the work"]
      newEvidence: "Al Ali and colleagues found no systematic bias against non-native writers in their tested Czech detectors and datasets. The tested detectors included models that worked without scoring next-token predictability."
    explanation: "What does a flag cost the writer, and what evidence would justify acting? Would your decision change if the detector had been tested on this type of assignment? Consider how soon a teacher needs to review the flag."
    sources: [liang-2023, al-ali-2026]
    outcome: "The studies found different results in different settings. In the English study, all seven detectors flagged 18 of the 91 human-written TOEFL essays. The Czech study found no consistent disadvantage for its non-native Czech writers. Neither study establishes who wrote this essay."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "Ignoring every flag could mean skipping a useful lead in a large class with little time for individual review. A teacher can follow up in private and apply the same standards to each student. The student still gets a chance to respond."
  - id: e1-ruling-review
    type: ruling
    theme: false-accusation
    prompt: "Which evidence would you ask for before deciding whether the work followed the assignment rules?"
    payload:
      options: ["An explanation of one important revision", "Drafts or notes the student already has", "A short follow-up writing task with accommodations"]
      newEvidence: "The student wrote by hand and typed the final draft in one sitting, so the file has no earlier versions."
    explanation: "Choose evidence that tests the same skill and is accessible to students. Use the same process for everyone."
    sources: [liang-2023]
    outcome: "The 2023 study measured how often tools mislabeled known human writing. Its outcomes show why a text score alone cannot answer a classroom authorship question. This follow-up is a classroom scenario."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "A live explanation gives the teacher direct evidence, but speaking under pressure may test fluency or confidence as much as the writing skill."
sources: [liang-2023, al-ali-2026, google-mlcc-thresholds, keller-story-of-my-life, washington-up-from-slavery, franklin-autobiography-library]
terms: ["Five Ethical Lenses", Classifier, False positive, "Perplexity (text measure)"]
---

<!-- step: Face the flag -->

You wrote every sentence, but an AI detector flagged your work. What evidence would show how you wrote it?

<!-- step: Guess who wrote it -->

1. Read the excerpt, then tap **A person** or **An AI model**.
2. See where it came from.
3. Try the next one. Do you still trust the same clues?

<!-- figure -->

<!-- step: Compare the detector studies -->

A GPT detector is a tool that tries to spot AI-written text.

Liang and colleagues ran seven of them on two sets of human writing. One was 91 TOEFL essays, written for an English test by non-native speakers. The other was 88 U.S. eighth-grade essays.[@liang-2023]

On the TOEFL essays, the detectors averaged about 61% [false positives](/cheat-sheet/#term-false-positive), meaning human writing labeled as AI. They seldom flagged the eighth-grade essays.[@liang-2023]

Some detectors use [perplexity](/cheat-sheet/#term-perplexity-text-measure), a measure of how surprising text is to a language model. The TOEFL essays that all seven detectors flagged were more predictable by that measure.[@liang-2023]

Other detectors can learn different clues from labeled examples.[@al-ali-2026] A later Czech study tested some detectors that don't measure predictability and found different results.[@al-ali-2026] A score alone can't tell you the writer's language background.

<!-- step: Choose evidence for a fair review -->

A draft, a version history, or a talk about a revision can show how a student worked. Ask what the student can share. Someone who wrote offline may have no version history.

Sort the evidence below. Each card says what it can and can't show. No bin is marked right.

<!-- step: Make your rulings -->

You're the teacher. Use the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) to rule.

- Who benefits, and who bears the cost?
- Who agreed?
- What should the student disclose?
- Did AI replace the skill being tested?
- What evidence could you check?
