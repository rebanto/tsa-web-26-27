---
# cspell:ignore scikit Gini
id: f14-decision-trees
section: fundamentals
order: 14
title: "How decision trees split examples"
status: shipped
predict: "The tree predicts Busy at 15:00. If it can ask one more question, will its answer stay Busy or change to Quiet?"
predictChoices:
  - label: "Stay Busy"
    reply: "Allow a second split and follow the path for 15:00 again."
  - label: "Change to Quiet"
    reply: "Find which example shares the final group with 15:00 after the second split."
mechanisms: [decision-trees]
requires: [learning-from-data]
takeaway:
  howItWorks: "A decision tree learns questions that group examples with similar labels. It predicts the most common label in the final group."
  so: "Follow the questions and check how many examples support the answer at the end."
  sources: [scikit-learn-tree-splits]
figure:
  number: "4.32"
  title: "Grow a second branch"
  interaction: experiment
  composition: custom
  component: SupervisedDemo
  demo: true
  howItWorks:
    summary: "The browser builds a tree from six labeled examples and follows its questions for hour 15."
    blocks:
      - code: |-
          p = busy / group size
          mix = 2 × p × (1 - p)
          cost = group size × mix
          score = (L + R) / n
        lang: text
        caption: "The mix score is called Gini impurity. L and R are the left and right group costs, and n is the total count. Test the midpoint between each pair of sorted, distinct hours. Pick the smallest split score, keeping the earlier hour on a tie."
      - text: "Repeat inside each mixed group until the allowed number of questions is reached or no split is possible. The final group votes by majority. A tied group says Quiet."
checks:
  - id: f14-check-where-to-split
    type: multiple-choice
    prompt: "At 8:00 and 9:00 the booth is Quiet. At 10:00 and 11:00 it is Busy. Which cutoff gives the least mixed groups?"
    payload: { options: ["8.5", "9.5", "10.5"], answer: 1 }
    explanation: "At 9.5, both Quiet records are on one side and both Busy records are on the other. Every other cutoff leaves at least one group with mixed labels."
    sources: [scikit-learn-tree-splits]
  - id: f14-check-leaf-vote
    type: multiple-choice
    prompt: "A visitor follows the tree to a final group with three Quiet records and one Busy record. What does the tree predict?"
    payload: { options: ["Quiet", "Busy", "It must split again"], answer: 0 }
    misconceptions:
      "1": "Thinks the tree predicts the rarer label"
      "2": "Thinks a mixed group must split again"
    explanation: "The tree uses the most common label in the final group. There are three Quiet labels and one Busy label."
    sources: [scikit-learn-tree-splits]
sources: [scikit-learn-tree-splits]
terms: [Classifier]
---

<!-- step: Split labeled records -->

### A tree of questions

You have six made-up records of when a booth was busy. A **decision tree** is a [classifier](/cheat-sheet/#term-classifier) that learns a series of yes-or-no questions from records like these. Each question sends the examples down one of two branches. When you reach the end of a branch, called a leaf, the leaf's majority label is the prediction. [@scikit-learn-tree-splits]

Here every question has the same form: *is the hour at or below some cutoff?* So learning the tree means choosing the cutoffs. A good question is one that leaves each side as **pure** as possible, ideally all Quiet on one side and all Busy on the other.

### Measuring "mixed"

To compare cutoffs, the tree needs a number for how mixed a group is. Ours uses **Gini impurity**. If a fraction $$p$$ of the group is Busy: [@scikit-learn-tree-splits]

$$
G = 2p(1 - p)
$$

- All Busy ($$p = 1$$) or all Quiet ($$p = 0$$): $$G = 0$$. Perfectly pure.
- Half and half ($$p = 0.5$$): $$G = 2(0.5)(0.5) = 0.5$$. As mixed as it gets.

A split makes two groups, left $$L$$ and right $$R$$. Their impurities are averaged, weighted by size, so a big messy group counts more than a small one:

$$
\text{score} = \frac{n_L}{n}\, G_L + \frac{n_R}{n}\, G_R
$$

The tree tries a cutoff between each pair of neighboring hours and keeps the one with the **lowest** score. [@scikit-learn-tree-splits]

> **Example.** Four made-up records: 8 Quiet, 9 Quiet, 12 Busy, 14 Busy.
>
> **Cutoff 10:** left {8, 9} is all Quiet, $$G_L = 0$$. Right {12, 14} is all Busy, $$G_R = 0$$. Score $$= 0$$.
>
> **Cutoff 13:** left {8, 9, 12} has $$p = \tfrac13$$, so $$G_L = 2 \cdot \tfrac13 \cdot \tfrac23 = \tfrac49$$. Right {14} is pure. Score $$= \tfrac34 \cdot \tfrac49 + \tfrac14 \cdot 0 = \tfrac13$$.
>
> Cutoff 10 wins with a perfect split.

### Grow, then stop

After the first split, the tree repeats the same search inside each group that is still mixed. It stops when every group is pure, when no split is possible, or when it has used the number of questions it is allowed. [@scikit-learn-tree-splits]

That limit matters. With no limit, a tree can keep asking questions until every single record sits in its own leaf. It will then be perfect on its own records and may be wrong on new ones, because it memorized noise instead of a pattern. The upside of a tree is that you can read every question it learned, in order. Follow one through in the demo.

<!-- step: Try two cutoffs -->

With a made-up Quiet record at 8 and Busy records at 12 and 14, a cutoff of 10 gives two groups with no mixed labels. A cutoff of 13 puts Quiet and Busy together on one side. The tree prefers the cleaner split. [@scikit-learn-tree-splits]

<!-- step: Follow the questions -->

Select **Allow a second split**. The tree can now ask another question inside a mixed group. Follow the branches for 15:00. The prediction comes from whichever label has more votes in the last group. [@scikit-learn-tree-splits]

<!-- figure -->
