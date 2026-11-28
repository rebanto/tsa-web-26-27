---
# cspell:ignore scikit Gini
id: f14-decision-trees
section: fundamentals
order: 14
title: "Decision trees: split the examples"
status: shipped
predict: "The tree predicts Busy at 15:00. If it can ask one more question, will its answer stay Busy or change to Quiet?"
predictChoices:
  - label: "Stay Busy"
    reply: "Allow a second split and follow the path for 15:00 again."
  - label: "Change to Quiet"
    reply: "Find which example shares the final group with 15:00 after the second split."
mechanisms: [decision-trees]
takeaway:
  howItWorks: "A decision tree learns questions that split examples into less mixed groups, then predicts from the last group's labels."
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
    explanation: "At 9.5, both Quiet records are on one side and both Busy records are on the other. Each other cutoff leaves a group with both labels."
    sources: [scikit-learn-tree-splits]
  - id: f14-check-leaf-vote
    type: multiple-choice
    prompt: "A visitor follows the tree to a final group with three Quiet records and one Busy record. What does the tree predict?"
    payload: { options: ["Quiet", "Busy", "It must split again"], answer: 0 }
    explanation: "The group is already final, so it uses the most common label there. Three Quiet labels outvote one Busy label."
    sources: [scikit-learn-tree-splits]
sources: [scikit-learn-tree-splits]
terms: [Classifier]
---

<!-- step: Split labeled records -->

You have six made-up records of when a booth was busy. A decision tree is a [classifier](/cheat-sheet/#term-classifier) that learns a series of yes-or-no questions from those records. Each question sends the examples into two groups. Here every question asks whether the hour is at or below some cutoff. [@scikit-learn-tree-splits]

To choose a question, the tree tests the gaps between neighboring hours. It measures how mixed the labels are on both sides and gives larger groups more weight. A group of all Quiet or all Busy has a mix score of zero. The tree chooses the split with the lowest combined score. [@scikit-learn-tree-splits]

<!-- step: Try two cutoffs -->

With a made-up Quiet record at 8 and Busy records at 12 and 14, a cutoff of 10 gives two groups with no mixed labels. A cutoff of 13 puts Quiet and Busy together on one side. The tree prefers the cleaner split. [@scikit-learn-tree-splits]

<!-- step: Follow the questions -->

Select **Allow a second split**. The tree can now ask another question inside a mixed group. Follow the branches for 15:00. The prediction comes from whichever label has more votes in the last group. [@scikit-learn-tree-splits]

<!-- figure -->
