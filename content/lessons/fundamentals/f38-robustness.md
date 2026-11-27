---
# cspell:ignore mlcc hendrycks dietterich
id: f38-robustness
section: fundamentals
order: 38
title: "What happens when the inputs change?"
status: shipped
predict: "Lesson 2’s clickbait filter sees the same held-back headlines again, but each one now ends with an extra “!”. What happens to its accuracy?"
predictChoices:
  - label: "About the same"
    reply: "Pick Add one ! and compare with No change."
  - label: "It goes down"
    reply: "Pick Add one ! and see which mistakes it makes."
  - label: "It goes up"
    reply: "Pick Add one ! and compare the scores."
mechanisms: [robustness]
takeaway:
  howItWorks: "A model reacts only to the measurements it learned from, so a change in style that leaves the meaning alone can still move its predictions."
  so: "Before trusting a model in a new setting, test it on inputs changed the way real ones will change, and look at which mistakes move, not just the score."
  sources: [hendrycks-dietterich-2019, google-mlcc-monitoring]
figure:
  number: "4.66"
  title: "Restyle the headlines, keep the labels"
  interaction: experiment
  composition: custom
  component: F38Robustness
  demo: true
  howItWorks:
    summary: "The figure rewrites the text of Lesson 2’s 56 held-back headlines in your browser, then runs the same trained filter on the new text."
    blocks:
      - text: "The model is the one Lesson 11 tests: Lesson 2’s logistic regression, trained on its 24 training headlines and imported from src/figures/f11-error-types.ts. It measures each headline as before: the share of ALL-CAPS words (capped at 1 in 4) and the number of “!” (capped at 4). It flags clickbait when its probability is 0.5 or more."
      - code: |-
          Add one !:       text + "!"
          Shout one word:  first word of 2+ letters → UPPERCASE
          Calm rewrite:    remove every "!"; ALL-CAPS words → first letter capital, rest lowercase
        lang: text
        caption: "From src/figures/f38-robustness.ts. Every headline keeps its label."
      - text: "All headlines are made-up samples from Lesson 2. This figure uses only the held-back ones, which the filter never trained on."
  config: {}
checks:
  - id: f38-check-why
    type: multiple-choice
    prompt: "Why did adding one “!” get every normal headline flagged?"
    payload:
      options:
        - "The filter treats “!” as a sign of clickbait"
        - "The headlines changed meaning"
        - "The filter was retrained on the new headlines"
      answer: 0
    explanation: "The filter only measures ALL-CAPS words and “!” marks. An extra “!” pushes normal headlines over its line, even though they mean the same thing."
    sources: []
  - id: f38-check-night
    type: multiple-choice
    prompt: "A photo app was tested only on clear daytime photos. It will be used at night too. What should the team do before launch?"
    payload:
      options:
        - "Test it on night photos with known answers"
        - "Trust the daytime score"
        - "Test it again on the same daytime photos"
      answer: 0
    explanation: "A daytime score tells you how the app handled daytime photos. Testing labeled night photos tells you how it handles darker inputs."
    sources: [hendrycks-dietterich-2019, google-mlcc-monitoring]
sources: [hendrycks-dietterich-2019, google-mlcc-monitoring]
terms: []
---

<!-- step: Start here -->

A model is usually tested on examples like the ones it trained on. In real use, inputs change: new writing styles, blurry photos, new slang. **Robustness** is how well a model holds up when that happens. [@hendrycks-dietterich-2019]

<!-- step: Try it -->

1. Start with **No change** and note the score from [Lesson 11](/fundamentals/f11-error-types/).
2. Try **Add one !**. The headlines mean the same thing. What does the filter do?
3. Try **Calm rewrite** and **Shout one word**. Compare the false alarms and misses.

<!-- step: Why it broke -->

The filter from [Lesson 2](/fundamentals/f2-train-and-break/) measures the share of ALL-CAPS words and the number of “!” marks. Add one “!” and every normal headline looks like clickbait. Calm everything down and every clickbait headline slips through. Accuracy drops from 59% to 50% either way.

<!-- step: Same score, different mistakes -->

**Shout one word** leaves accuracy at 59%, but the mistakes move. False alarms jump from 11 to 20, and misses fall from 12 to 3. One number can hide a big change. When the data a model sees in use drifts away from its training data, its quality can drop, so teams keep checking it. [@google-mlcc-monitoring]
