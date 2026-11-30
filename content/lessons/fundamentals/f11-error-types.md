---
# cspell:ignore mlcc sklearn
id: f11-error-types
section: fundamentals
order: 11
title: "What accuracy leaves out"
status: shipped
predict: "A clickbait filter got 22 of 24 headlines right: 92%. How will it score on headlines it hasn't seen?"
predictChoices:
  - label: "About the same"
    reply: "See whether the 92% holds on new headlines."
  - label: "Much lower"
    reply: "See how far the score drops, if it drops at all."
  - label: "Higher"
    reply: "See whether the new headlines are easier for the filter."
takeaway:
  howItWorks: "A cutoff turns each score into a yes or no prediction. Accuracy counts all the right predictions together, so it doesn't tell you how many mistakes were misses or false alarms."
  so: "Check how rare the target is and which errors the model makes. Use test examples the model hasn't seen."
  sources: [google-mlcc-accuracy, google-mlcc-thresholds]
mechanisms: [error-types]
requires: [learning-from-data]
because: [learning-from-data]
figure:
  number: "4.22"
  title: "Measure the clickbait filter four ways"
  interaction: experiment
  composition: custom
  component: F11ErrorTypes
  demo: true
  howItWorks:
    summary: "This starts with Lesson 2's classifier, trained in your browser on the same 24 sample headlines. The name leak trains a second version with one extra input."
    blocks:
      - text: "The model is the straight fence from Lesson 2: a logistic regression on two measurements (ALL-CAPS share and \"!\" count), with weights learned by gradient descent from zero. F11 imports Lesson 2's train function and headlines (src/figures/classifier.ts, src/figures/f2-sample-headlines.ts). It doesn't copy them."
      - code: "score = floor(100 × p)\nflag = (score ≥ cutoff)"
        lang: text
        caption: "Here p is the model's estimate before rounding. Rounding down keeps the call in line with the number on screen. At a cutoff of 50 this is Lesson 2's rule (p ≥ 0.5)."
      - text: "The four boxes count the 56 held-back headlines. Caught: clickbait the model flagged. Missed: clickbait it let through (a false negative). False alarm: a normal headline it flagged (a false positive). Passed: a normal headline it let through. Accuracy is caught plus passed, divided by all 56."
      - text: "Rare clickbait keeps all 28 held-back normal headlines and the first 28, 14, 7, 3 or 1 held-back clickbait headlines in the order they appear in the file. \"Always say normal\" flags nothing, so it is right on every normal headline and wrong on every clickbait one."
      - code: "name input = 1 for c… or tc…\nname input = 0 otherwise"
        lang: text
        caption: "The model keeps the two text inputs and gets one more from the name. It trains with Lesson 2's gradient descent (fitWeights), with the same learning rate and number of steps."
      - text: "Mix in training headlines adds Lesson 2's 24 training headlines to the 56 held-back ones, so the test has 80. The demo computes its scores in your browser. The tests in tests/f11-error-types.test.ts check those scores."
      - text: "All headlines in the demo are samples from Lesson 2. In a separate run on the Webis-Clickbait-17 corpus, the two text measurements gave Lesson 2's classifier the same held-back accuracy as always guessing normal."
  config: {}
checks:
  - id: f11-check-cost
    type: multiple-choice
    prompt: "A lost-and-found app scans photos for your lost phone. It shows you only the photos it flags, and you have time to check them all. Which mistake is worse for finding your phone?"
    payload:
      options:
        - "A false alarm: it flags a photo that isn't your phone"
        - "A miss: it skips a photo that is your phone"
        - "Both. Either mistake is equally likely to keep you from finding your phone"
      answer: 1
    misconceptions:
      "0": "Thinks false alarms are always worse"
      "2": "Thinks both mistakes always cost the same"
    explanation: "A false alarm costs you one look because you check every flag. A miss means you never see the photo of your phone. As in Tag it, a low cutoff catches more photos and produces more false alarms."
    sources: [google-mlcc-accuracy]
  - id: f11-check-leak
    type: multiple-choice
    prompt: "A team tests its photo filter on 100 photos and reports 97% right. Then they find that 60 of those photos were also in its training set. What should they do before reporting how well the filter handles new photos?"
    payload:
      options:
        - "Keep the 97% because the test included some new photos"
        - "Measure accuracy on a test made up only of photos it never saw"
        - "Shuffle the same 100 photos and run the test again"
      answer: 1
    misconceptions:
      "0": "Thinks partly new test data is fine"
      "2": "Thinks rerunning the same photos fixes it"
    explanation: "Training examples make it easier for the model to score well. In Spot the leak, adding 24 training headlines raised the score from 59% to 69%. Keep training examples out of the test to measure performance on new ones."
    sources: [google-mlcc-datasets, sklearn-cross-validation]
sources: [google-mlcc-thresholds, google-mlcc-accuracy, google-mlcc-datasets, sklearn-cross-validation, sklearn-pitfalls, webis-clickbait-17]
terms: [Classifier, False positive, False negative, Data leakage]
---

The clickbait filter in Lesson 2 flags scores of 50 or more. It got 22 of 24 training headlines right. Test it on 56 new headlines.

<!-- step: Compare two mistakes -->

### Two different ways to be wrong

A yes-or-no classifier, like a clickbait filter, can be wrong in two ways:

- A **false alarm** (false positive): it flags something that is fine. Ordinary homework advice gets hidden.
- A **miss** (false negative): it lets through something it should have caught. A misleading ad slips by.

Which one is worse depends on the job. For a spam filter, a false alarm can hide an important email. [@google-mlcc-thresholds]

### The confusion matrix

Count every prediction into one of four boxes: [@google-mlcc-accuracy]

| | Really clickbait | Really fine |
|---|---|---|
| **Flagged** | true positive (TP) | false alarm (FP) |
| **Not flagged** | miss (FN) | true negative (TN) |

**Accuracy** is the share of all predictions that were right:

$$
\text{accuracy} = \frac{TP + TN}{TP + TN + FP + FN}
$$

It adds both mistakes into one pile, so it can't tell you which kind the model makes. Two more scores split them apart: [@google-mlcc-accuracy]

$$
\text{precision} = \frac{TP}{TP + FP} \qquad\qquad \text{recall} = \frac{TP}{TP + FN}
$$

Precision asks: *of the ones I flagged, how many deserved it?* Recall asks: *of the ones that deserved it, how many did I catch?*

> **Example.** Out of 100 made-up headlines, 5 are clickbait. A lazy filter that never flags anything gets $$TP = 0$$, $$TN = 95$$, $$FN = 5$$, $$FP = 0$$.
>
> $$\text{accuracy} = \frac{0 + 95}{100} = 95\%, \qquad \text{recall} = \frac{0}{0 + 5} = 0\%$$
>
> It looks excellent on accuracy and catches nothing. When one class is rare, accuracy alone misleads.

### The cutoff trades one mistake for the other

The filter gives each headline a score and flags it when the score passes a **cutoff**. Lower the cutoff and it flags more: fewer misses, more false alarms. Raise it and the reverse happens. No cutoff makes both mistakes vanish, so choosing one means choosing which mistake you can live with. [@google-mlcc-thresholds]

### Test on data the model hasn't seen

A score only means something if it is measured on **new** examples. A model can do well on the headlines it was trained on and worse on fresh ones, and any leak of test examples into training makes the score look better than it is. [@google-mlcc-datasets] [@sklearn-pitfalls]

<!-- figure -->

<!-- step: Sort the mistakes -->

A miss lets clickbait through. A false alarm flags a normal headline. [@google-mlcc-thresholds] Accuracy counts both mistakes equally. [@google-mlcc-accuracy]

<!-- step: Move the cutoff -->

Raise the cutoff to flag fewer headlines. Lower it to flag more. Both changes can affect each group. [@google-mlcc-thresholds]

Hiding a normal headline costs more in Hide it. In Tag it, misses leave readers without warnings. Recall is the share of clickbait caught. [@google-mlcc-accuracy]

If you pick a cutoff with these examples, save fresh ones for the final test. [@google-mlcc-datasets]

<!-- step: Rare clickbait -->

Remove clickbait from the balanced test. When clickbait is rare, always guessing normal can score high and catch nothing. [@google-mlcc-accuracy]

About 31% of 2,459 Webis posts were labeled clickbait. The filter trained on 2 thirds and got 69.1% on the rest, matching a normal guess every time. [@webis-clickbait-17]

<!-- step: Spot the leak -->

Mixing in training examples pulls the score toward the training result. [@google-mlcc-datasets] Headline names also give away labels. Data leakage lets answers or unavailable clues inflate a test score. [@sklearn-pitfalls]
