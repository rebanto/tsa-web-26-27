---
# cspell:ignore mlcc hendrycks dietterich
id: f38-robustness
section: fundamentals
order: 38
title: "What happens when the inputs change?"
status: shipped
predict: "Lesson 2's clickbait filter sees the same held-back headlines again, but each one now ends with an extra \"!\". What happens to its accuracy?"
predictChoices:
  - label: "About the same"
    reply: "Pick Add one ! and compare with No change."
  - label: "It goes down"
    reply: "Pick Add one ! and see which mistakes it makes."
  - label: "It goes up"
    reply: "Pick Add one ! and compare the scores."
mechanisms: [robustness]
requires: [learning-from-data]
takeaway:
  howItWorks: "Changing how an input is written can change its measurements. The model may then predict something different even if the meaning stays the same."
  so: "Test the model on changes you expect in use. Count each kind of error as well as the overall score."
  sources: [hendrycks-dietterich-2019, google-mlcc-monitoring]
figure:
  number: "4.66"
  title: "Restyle the headlines, keep the labels"
  interaction: experiment
  composition: custom
  component: F38Robustness
  demo: true
  howItWorks:
    summary: "The figure rewrites the text of Lesson 2's 56 held-back headlines in your browser, then runs the same trained filter on the new text."
    blocks:
      - text: "The model is the one Lesson 11 tests: Lesson 2's logistic regression, trained on its 24 training headlines and imported from src/figures/f11-error-types.ts. It measures each headline as before: the share of ALL-CAPS words (capped at 1 in 4) and the number of \"!\" (capped at 4). It flags clickbait when its probability is 0.5 or more."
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
    prompt: "Why did adding one \"!\" get every normal headline flagged?"
    payload:
      options:
        - "The filter treats \"!\" as a sign of clickbait"
        - "The headlines changed meaning"
        - "The filter was retrained on the new headlines"
      answer: 0
    misconceptions:
      "1": "Thinks the headlines changed meaning"
      "2": "Thinks the filter retrained itself"
    explanation: "The filter counts only ALL-CAPS words and exclamation marks. An extra mark can put a normal headline above the cutoff without changing its meaning."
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
    misconceptions:
      "1": "Thinks a daytime score covers night photos"
      "2": "Thinks retesting daytime photos covers night"
    explanation: "The daytime score covers daytime photos only. Test labeled night photos to measure how the app handles darker inputs."
    sources: [hendrycks-dietterich-2019, google-mlcc-monitoring]
sources: [hendrycks-dietterich-2019, google-mlcc-monitoring]
terms: []
---

Add one exclamation mark to a headline. The meaning can stay the same even if the filter changes its prediction.

<!-- step: Look at what the model measures -->

### How inputs change after training

A model learns from training examples, then gets used on whatever comes in. If the new inputs look different, with new writing styles, blurry photos or new slang, its performance can drop. **Robustness** is how well a model holds up when the inputs change. [@hendrycks-dietterich-2019]

Put in terms of chances: training examples come from one mix of inputs, and real use may come from another. When

$$
P_{\text{use}}(x) \neq P_{\text{train}}(x)
$$

a test score measured on training-like data may no longer describe the model's performance in use.

### What our filter actually sees

The [Lesson 2 filter](/fundamentals/f2-train-and-break/) never reads meaning. It sees two numbers:

$$
\begin{gathered}
x_1 = \frac{\text{ALL-CAPS words}}{\text{all words}} \\[6pt]
x_2 = \text{number of “!” marks}
\end{gathered}
$$

and calls a headline clickbait when its score $$w_1 x_1 + w_2 x_2 + b$$ is on the clickbait side of its line.

> **Example.** A six-word normal headline, with no caps and no "!", has $$x_1 = 0$$ and $$x_2 = 0$$. Write one word in capitals and $$x_1$$ jumps to $$\tfrac16 \approx 0.17$$. Add one "!" and $$x_2$$ becomes 1. To a reader, the meaning is the same. To the filter, the dot has moved, and it may cross the line.

### What accuracy can miss

When the whole test set is restyled, the overall accuracy can stay the same while the **kind** of mistake changes completely. In our demo, "shout one word" leaves accuracy at 59% but nearly doubles the false alarms while cutting the misses. That is why you look past accuracy at both error types, as in the error-types lesson.

Teams that run models keep watching after launch: they track performance and check how far live inputs drift from the training data. [@google-mlcc-monitoring] In the demo, change one part of the input at a time and watch which mistakes move.

<!-- step: Look past one score -->

The figure tests the same headlines with changes in style.

| Headline style | False alarms | Misses | Accuracy |
| --- | --- | --- | --- |
| Original | 11 | 12 | 59% |
| Shout one word | 20 | 3 | 59% |

A false alarm flags a normal headline. A miss lets clickbait pass. Teams keep checking both performance and how their inputs drift from training data. [@google-mlcc-monitoring]

<!-- step: Change one part of the input -->

Start with **No change**. Add one "!" and find which headlines now get flagged. Then compare **Calm rewrite** and **Shout one word**.

<!-- figure -->

An extra "!" pushes every normal headline over the line. A calm rewrite makes the filter miss every clickbait headline. Accuracy drops to 50% in both cases. Shouting keeps accuracy at 59%, but the mix of mistakes changes.

<!-- step: Hints -->

List what the filter can measure. For photos, ask which conditions the original test included and which the app will face in use.
