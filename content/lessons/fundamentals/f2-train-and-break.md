---
id: f2-train-and-break
section: fundamentals
order: 2
title: "Train & break a classifier"
status: shipped
predict: "You give a model training headlines with some labels flipped to the wrong answer. What happens to its score on new headlines it never saw?"
predictChoices:
  - label: "It goes up"
    reply: "Wrong labels helping? It can happen on a lucky draw. Count how often in the Mislabel run."
  - label: "It stays about the same"
    reply: "Maybe a few bad labels wash out. Run Mislabel 20 times and see if the score holds."
  - label: "It drops"
    reply: "Bad examples, worse model? Run Mislabel 20 times and check whether it drops every time."
takeaway:
  howItWorks: "The classifier adjusts its weights to give the training labels higher probabilities. Those weights set the boundary between predictions based on two headline measurements."
  so: "Wrong labels affect what a model learns. Test it on examples it hasn't seen."
  sources: [jurafsky-martin-slp]
mechanisms: [learning-from-data]
requires: [rules-vs-learned]
figure:
  number: "4.2"
  title: "Clickbait classifier and Break It Mode"
  interaction: experiment
  composition: custom
  component: F2ClassifierDemo
  demo: true
  howItWorks:
    summary: "A logistic regression we wrote ourselves learns three weights from labeled headlines by gradient descent; no clickbait rule is written anywhere."
    blocks:
      - text: "The model sees two numbers, both capped at 1. Divide the share of ALL-CAPS words by 25% to get caps. For example, a headline with 10% ALL-CAPS words has caps = 0.4. Divide the number of \"!\" marks by 4 to get bangs. The model never sees the words themselves."
      - code: "score = w0 + w1 × caps + w2 × bangs\np = 1 / (1 + e^(−score))   // clickbait when p ≥ 0.5 (score ≥ 0)"
        lang: text
        caption: "The fence on the chart is where score = 0."
      - code: "for each step:\n  using the weights from the start of the step, for each weight w_i:\n    change_i = rate × average over headlines of (label − p) × input_i\n  add every change_i to its w_i at once"
        lang: text
        caption: "Real update rule in src/figures/classifier.ts (train). Weights start at zero, so the same data always gives the same fence."
      - text: "Overfit swaps the straight fence for a curved one and trains it on up to 3 headlines per label. With u = 2 × caps − 1 and v = 2 × bangs − 1, its score has 10 weighted terms: 1, u, v, u², u·v, v², u³, u²·v, u·v², v³. The figure lists each live weight beside its term."
      - text: "Headlines with the same measurements sit together. Select a dot to inspect the headlines there, then flip a label to retrain on the same measurements. You can also give a headline of your own a label and add it to training. After retraining, the chart glides to the new fence, or shows it right away when reduced motion is on."
      - text: "Mislabel changes clickbait labels to normal, aiming for 30% of all training labels, rounded to the nearest whole headline. It stops when it runs out of clickbait. Drop half keeps roughly the same proportion of each label. Add noise shifts the two measurements at random, keeping the dots inside the chart."
      - text: "Each Run retrains 20 times with numbered, repeatable draws. The chart shows the first draw. Every draw uses the same held-back headlines, and a difference of at most one right answer counts as about the same. The most frequent result decides the prediction. If results tie for most frequent, each tied result counts. The next 20 draws need a new prediction."
      - text: "Why sample headlines? We measured 2,459 real news posts from the Webis-Clickbait-17 corpus the same way. ALL-CAPS words were more common in normal posts than in clickbait (45% against 31%), and fewer than 3% of either had a \"!\". Trained on two thirds of them and tested on the rest, this fence scored 69%, no better than always guessing normal. These two measurements don't separate real clickbait, so the headlines here are samples we wrote to show how a fence learns from labels."
      - text: "Log loss measures the probabilities on the held-back headlines. For each headline, take the probability the model gave its true label, take the negative natural logarithm, then average across the headlines. A low probability for the true label adds a big penalty. Lower log loss is better. The result shows the median across the 20 draws."
  config: {}
checks:
  - id: f2-check-wrong-labels
    type: multiple-choice
    prompt: "In the starting sample, Break It marks 7 of the 12 clickbait examples as normal. What does the classifier do with those examples?"
    payload:
      options:
        - "It spots the wrong labels and ignores them"
        - "It moves its fence to fit them, because it can't tell a wrong label from a right one"
        - "It stops working until the labels are fixed"
      answer: 1
    misconceptions:
      "0": "Thinks the model spots wrong labels"
      "2": "Thinks bad labels make the model stop"
    explanation: "The model uses the labels you give it. In the Mislabel run, wrong labels change where it puts the boundary."
    sources: [jurafsky-martin-slp]
  - id: f2-check-overfit
    type: spot-the-misconception
    prompt: "A classmate's classifier got every training headline right. Which sentence in their explanation is mistaken?"
    payload:
      segments:
        - "Training moved the fence to fit the labeled headlines it was given."
        - "Every training headline now sits on the side of the fence that matches its label."
        - "So it will get new headlines right too."
      wrong: 2
      fix: "A perfect training score doesn't show it will get new headlines right. Test it on headlines it never trained on."
    explanation: "A classifier can get every training headline right by learning patterns that don't occur in new headlines."
    sources: [jurafsky-martin-slp]
sources: [jurafsky-martin-slp, webis-clickbait-17]
terms: ["Machine learning", Classifier, Log loss]
---

<!-- step: Measure a headline -->

### A classifier is a scoring rule

A **classifier** sorts things into groups. Ours sorts headlines into *clickbait* and *not clickbait*. It never reads the words. It measures two numbers about each headline:

- $$x_1$$: the share of words written in ALL CAPS (from 0 to 1)
- $$x_2$$: the number of "!" marks

Each dot in the demo is one sample headline we wrote, placed at $$(x_1, x_2)$$.

### Weights decide what counts

The model combines the two measurements into one **score** $$z$$. Each measurement gets a **weight** $$w$$, which says how much it counts, and a **bias** $$b$$ shifts the whole score up or down: [@jurafsky-martin-slp]

$$
z = w_1 x_1 + w_2 x_2 + b
$$

A big positive score means "clickbait," a big negative one means "not." To turn the score into a chance between 0 and 1, the model squeezes it through the **sigmoid** function:

$$
P(\text{clickbait}) = \sigma(z) = \frac{1}{1 + e^{-z}}
$$

When $$z = 0$$ the chance is exactly $$0.5$$. All the points where $$z = 0$$ form a straight line across the chart. That line is the **decision boundary**: one side gets called clickbait, the other side doesn't. [@jurafsky-martin-slp]

> **Example.** Take our made-up headline "HUGE news!": one of its two words is all caps, so $$x_1 = 0.5$$, and it has one "!", so $$x_2 = 1$$. With weights $$w_1 = 2$$, $$w_2 = 1$$ and bias $$b = -1.5$$:
>
> $$z = 2(0.5) + 1(1) - 1.5 = 0.5$$
>
> $$\sigma(0.5) \approx 0.62$$, so the filter calls it clickbait, but not by much.

### Training moves the line

The weights start at zero, so at first every headline gets $$\sigma(0) = 0.5$$. Training then looks at each labeled example and nudges the weights in small steps so that the right label gets a higher chance. [@jurafsky-martin-slp] Each nudge tilts or slides the boundary line.

That is the whole idea of machine learning in miniature: **the examples, not a programmer, set the weights.** So if the examples are labeled wrong, the line moves to the wrong place. In the demo you can flip labels and watch exactly that happen.

<!-- step: Work a headline through the filter -->

Take our made-up headline "HUGE news!" One of its two words is all caps, and it has one exclamation point. The filter plots it using those two numbers. Flipping a training label leaves the dot where it is and changes what the model is asked to predict for it.

<!-- step: Change what the model learns -->

Flip a dot's label and watch the line move. Then pick a way to break the training data and run it 20 times. Type a headline to see where it lands.

<!-- figure -->

Test on headlines the model has never seen. It can score well on training headlines and still miss new ones.

Log loss scores the chances the model gives. Lower is better, and confident mistakes cost more. [@jurafsky-martin-slp]

In 2,459 real Webis posts, many clickbait and normal posts share one pattern: zero ALL-CAPS words and zero "!" marks. The filter has to give them the same label. That overlap is why the demo starts with sample headlines. [@webis-clickbait-17]
