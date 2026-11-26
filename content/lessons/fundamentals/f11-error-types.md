---
# cspell:ignore mlcc sklearn
id: f11-error-types
section: fundamentals
order: 11
title: "Accuracy & error types: what one score hides"
status: draft
predict: "A clickbait filter’s report says it got 22 of 24 headlines right: 92%. Is it a good filter?"
predictChoices:
  - label: "Yes, 92% is an A"
    reply: "Run it on 56 headlines it never trained on and see if the 92% holds."
  - label: "Only if its mistakes are the cheap kind"
    reply: "Sort its mistakes into boxes and see which kind it makes."
  - label: "One number can’t tell you"
    reply: "Find out what the number leaves out: which mistakes, and which headlines it was tested on."
takeaway:
  howItWorks: "A classifier’s score becomes a call at a cutoff, and every call lands in one of four boxes: caught, missed, false alarm or correctly passed. Accuracy adds two boxes together and hides the other two."
  so: "Before you trust an accuracy number, ask which mistakes it makes, how rare the thing it looks for is, and whether the test examples were truly new."
  sources: [google-mlcc-accuracy, google-mlcc-thresholds]
mechanisms: [error-types]
figure:
  number: "4.11"
  title: "Measure the clickbait filter four ways"
  interaction: experiment
  composition: custom
  component: F11ErrorTypes
  demo: true
  howItWorks:
    summary: "This is Lesson 2’s classifier, trained in your browser by the same code on the same 24 sample headlines. Nothing about the model changes here, only how it is measured."
    blocks:
      - text: "The model is the straight fence from Lesson 2: a logistic regression on two measurements (ALL-CAPS share and “!” count), with weights learned by gradient descent from zero. F11 imports Lesson 2’s train function and headlines (src/figures/classifier.ts, src/figures/f2-sample-headlines.ts). It doesn’t copy them."
      - code: "score = floor(100 × p)        // p = the model's probability of clickbait\ncall clickbait when score ≥ cutoff   // Lesson 2 always uses 50"
        lang: text
        caption: "src/figures/f11-error-types.ts. Rounding down keeps the call in line with the number on screen. At 50 it is exactly Lesson 2’s rule (p ≥ 0.5)."
      - text: "The four boxes count the 56 held-back headlines. Caught: real clickbait the model flagged. Missed: real clickbait it let through (a false negative). False alarm: a normal headline it flagged (a false positive). Passed: a normal headline it let through. Accuracy is caught plus passed, divided by all 56."
      - text: "Rare clickbait keeps all 28 held-back normal headlines and the first 28, 14, 7, 3 or 1 held-back clickbait headlines in the order they appear in the file. “Always say normal” flags nothing, so it is right on every normal headline and wrong on every clickbait one."
      - code: "inputs = [1, caps, bangs, name starts with c ? 1 : 0]"
        lang: text
        caption: "Read the name: we named every clickbait sample c… or tc… and every normal one n… or tn…. This model gets one extra input from the name and is trained by Lesson 2’s gradient descent (fitWeights), with the same rate and steps."
      - text: "Mix in training headlines adds Lesson 2’s 24 training headlines to the 56 held-back ones, so the test has 80. Every number on this page is computed in your browser when it loads, and tests/f11-error-types.test.ts checks them."
      - text: "The headlines are samples we wrote for Lesson 2, not real news. Lesson 2 explains why: on 2,459 real posts from the Webis-Clickbait-17 corpus, these two measurements don’t separate clickbait."
  config: {}
checks:
  - id: f11-check-cost
    type: multiple-choice
    prompt: "A lost-and-found app scans photos and flags any that might show your lost phone. You look at every flagged photo yourself. Which mistake costs you more?"
    payload:
      options:
        - "A false alarm: it flags a photo that isn’t your phone"
        - "A miss: it skips a photo that is your phone"
        - "Neither. Only the overall accuracy matters"
      answer: 1
    explanation: "You check every flag, so a false alarm costs you one look. A miss means you never see the photo. It’s like Tag it: a low cutoff catches more and accepts more false alarms."
    sources: [google-mlcc-accuracy]
  - id: f11-check-leak
    type: multiple-choice
    prompt: "A team tests its photo filter on 100 photos and reports 97% right. Then they find that 60 of those photos were also in its training set. What does the 97% tell you about new photos?"
    payload:
      options:
        - "It’s still strong evidence. 97% is 97%"
        - "Not much. Most of the test was photos it learned from, so it needs a test on photos it never saw"
        - "The filter will get exactly 60% of new photos right"
      answer: 1
    explanation: "Photos it trained on aren’t new to it, so they push the score toward its training score. In Spot the leak, mixing in 24 training headlines raised 59% to 69%. Only examples kept out of training show how it does on new ones."
    sources: [google-mlcc-datasets, sklearn-cross-validation]
sources: [google-mlcc-thresholds, google-mlcc-accuracy, google-mlcc-datasets, sklearn-cross-validation, sklearn-pitfalls, webis-clickbait-17]
terms: [Classifier, False positive, False negative, Data leakage]
---

<!-- step: Sort the mistakes -->

The filter is the [classifier](/cheat-sheet/#term-classifier) from Lesson 2. It gives each headline a clickbait score from 0 to 100, and it calls clickbait at 50 or more.

The 92% came from the 24 headlines it trained on. Now give it 56 headlines it never saw. For each one, tap the box where it belongs: what it really is, and what the model said.

<!-- step: What sorting showed -->

Two of the four boxes are mistakes, and they’re different mistakes. A *miss* lets clickbait through. A *false alarm* flags a real news headline. Accuracy counts both the same. [@google-mlcc-thresholds]

<!-- step: Move the cutoff -->

The model doesn’t decide on its own where the line goes. Someone picks the cutoff. Raise it and the model flags fewer headlines, both clickbait and real news. Lower it and it flags more of both. [@google-mlcc-thresholds]

Try two jobs for the same filter. Find a cutoff that does each one.

<!-- step: What the cutoff showed -->

Which mistake matters more depends on what happens after the call. When nobody sees a hidden headline, a [false alarm](/cheat-sheet/#term-false-positive) costs a lot. When a person still sees it, a [miss](/cheat-sheet/#term-false-negative) costs more. That’s why there are other measures beside accuracy: recall counts how much of the clickbait was caught. [@google-mlcc-accuracy]

<!-- step: Rare clickbait -->

Our test has as much clickbait as normal news. A real feed doesn’t have to. Take clickbait out of the test and compare the model with a lazy rule: always say normal.

<!-- step: What rare clickbait showed -->

When one kind is rare, a rule that never flags anything can score high and catch nothing. [@google-mlcc-accuracy] This isn’t only a sample problem. On 2,459 real posts, about 31% were clickbait. Lesson 2’s fence scored 69.1% on the posts it never trained on, the same as always guessing normal. [@webis-clickbait-17]

<!-- step: Spot the leak -->

A test only counts if the model couldn’t have seen the answers. Two leaks can let them in. Turn each one on and watch the reported score.

<!-- step: What the leaks showed -->

Both leaks give real measurements of the wrong thing. Headlines it trained on aren’t new, so they pull the score toward the training score. [@google-mlcc-datasets] A headline’s name in our file won’t exist for a new headline. That’s [data leakage](/cheat-sheet/#term-data-leakage): information you won’t have when the model is used, so the score looks better than the model will do. [@sklearn-pitfalls]
