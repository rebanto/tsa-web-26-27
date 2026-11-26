---
# cspell:ignore mlcc sklearn
id: f11-error-types
section: fundamentals
order: 11
title: "Accuracy & error types: what one score hides"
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
  howItWorks: "At a cutoff, each score becomes a call that lands in one of four boxes (caught, missed, false alarm or correctly passed), and accuracy adds up only two of them, hiding the misses and false alarms."
  so: "Before you trust an accuracy number, ask which mistakes it makes, how rare the thing it looks for is, and whether the test examples were truly new."
  sources: [google-mlcc-accuracy, google-mlcc-thresholds]
mechanisms: [error-types]
because: [learning-from-data]
figure:
  number: "4.22"
  title: "Measure the clickbait filter four ways"
  interaction: experiment
  composition: custom
  component: F11ErrorTypes
  demo: true
  howItWorks:
    summary: "This starts with Lesson 2’s classifier, trained in your browser on the same 24 sample headlines. The name leak trains a second version with one extra input."
    blocks:
      - text: "The model is the straight fence from Lesson 2: a logistic regression on two measurements (ALL-CAPS share and “!” count), with weights learned by gradient descent from zero. F11 imports Lesson 2’s train function and headlines (src/figures/classifier.ts, src/figures/f2-sample-headlines.ts). It doesn’t copy them."
      - code: "score = floor(100 × p)\nflag = (score ≥ cutoff)"
        lang: text
        caption: "Here p is the model’s estimate before rounding. Rounding down keeps the call in line with the number on screen. At a cutoff of 50 this is Lesson 2’s rule (p ≥ 0.5)."
      - text: "The four boxes count the 56 held-back headlines. Caught: clickbait the model flagged. Missed: clickbait it let through (a false negative). False alarm: a normal headline it flagged (a false positive). Passed: a normal headline it let through. Accuracy is caught plus passed, divided by all 56."
      - text: "Rare clickbait keeps all 28 held-back normal headlines and the first 28, 14, 7, 3 or 1 held-back clickbait headlines in the order they appear in the file. “Always say normal” flags nothing, so it is right on every normal headline and wrong on every clickbait one."
      - code: "name input = 1 for c… or tc…\nname input = 0 otherwise"
        lang: text
        caption: "The model keeps the two text inputs and gets one more from the name. It trains with Lesson 2’s gradient descent (fitWeights), with the same learning rate and number of steps."
      - text: "Mix in training headlines adds Lesson 2’s 24 training headlines to the 56 held-back ones, so the test has 80. The demo computes its scores in your browser. The tests in tests/f11-error-types.test.ts check those scores."
      - text: "All headlines in the demo are samples from Lesson 2. In a separate run on the Webis-Clickbait-17 corpus, the two text measurements gave Lesson 2’s classifier the same held-back accuracy as always guessing normal."
  config: {}
checks:
  - id: f11-check-cost
    type: multiple-choice
    prompt: "A lost-and-found app scans photos for your lost phone. It shows you only the photos it flags, and you have time to check them all. Which mistake is worse for finding your phone?"
    payload:
      options:
        - "A false alarm: it flags a photo that isn’t your phone"
        - "A miss: it skips a photo that is your phone"
        - "Both. Either mistake is equally likely to keep you from finding your phone"
      answer: 1
    explanation: "You check every flag, so a false alarm costs you one look. A miss means you never see the photo of your phone. It’s like Tag it: a low cutoff catches more and accepts more false alarms."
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
    explanation: "Photos it trained on aren’t new to it, so they push the score toward its training score. In Spot the leak, mixing in 24 training headlines raised 59% to 69%. Only examples kept out of training show how it does on new ones."
    sources: [google-mlcc-datasets, sklearn-cross-validation]
sources: [google-mlcc-thresholds, google-mlcc-accuracy, google-mlcc-datasets, sklearn-cross-validation, sklearn-pitfalls, webis-clickbait-17]
terms: [Classifier, False positive, False negative, Data leakage]
---

<!-- step: Sort the mistakes -->

The filter is the [classifier](/cheat-sheet/#term-classifier) from Lesson 2. It gives each sample headline a clickbait score from 0 to 100 and flags it at 50 or more.

The 92% came from the 24 headlines it trained on. Now give it 56 headlines it never saw. For each one, tap the box where it belongs: what it really is, and what the model said.

<!-- step: What sorting showed -->

Two boxes hold mistakes. A *miss* lets clickbait through. A *false alarm* flags a normal headline. [@google-mlcc-thresholds] Accuracy counts both the same. [@google-mlcc-accuracy]

<!-- step: Move the cutoff -->

You pick the score cutoff. Raise it to flag fewer headlines. Lower it to flag more. Either change can affect both clickbait and normal headlines. [@google-mlcc-thresholds]

Try two jobs for the same filter. Find a cutoff that does each one.

<!-- step: What the cutoff showed -->

Which mistake matters more depends on the job. In **Hide it**, hiding a normal headline is a costly [false alarm](/cheat-sheet/#term-false-positive). In **Tag it**, a [miss](/cheat-sheet/#term-false-negative) means readers lose a warning. Recall is the share of clickbait the filter caught. [@google-mlcc-accuracy] If you use these examples to pick a cutoff, save fresh examples for the final test. [@google-mlcc-datasets]

<!-- step: Rare clickbait -->

Our sample test has as much clickbait as normal headlines. Take clickbait out of the test and compare the model with a rule that always says normal.

<!-- step: What rare clickbait showed -->

When clickbait is rare, a rule that never flags anything can score high and catch nothing. [@google-mlcc-accuracy] In a set of 2,459 real Webis posts, about 31% were labeled clickbait. We trained Lesson 2’s classifier on two thirds of those posts. On the held-back third, it got 69.1% right, the same as always guessing normal. [@webis-clickbait-17]

<!-- step: Spot the leak -->

How much can the score rise if the test uses training examples or the model gets a clue it won’t have later? Turn each switch on to find out.

<!-- step: What the leaks showed -->

Mixing in examples it trained on pulls the score toward the training score. [@google-mlcc-datasets] Our file gives away each label in the headline’s name, a clue new headlines won’t have. Both are [data leakage](/cheat-sheet/#term-data-leakage) and can make a score look better than you can expect on new examples. [@sklearn-pitfalls]
