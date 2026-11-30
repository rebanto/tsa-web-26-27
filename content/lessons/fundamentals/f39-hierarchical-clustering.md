---
# cspell:ignore sklearn scipy
id: f39-hierarchical-clustering
section: fundamentals
order: 39
title: "Where would you cut a cluster tree?"
status: shipped
predict: "If you raise the cut from 2 to 4 cm, will you get fewer groups or more groups?"
predictChoices:
  - label: "Fewer groups"
    reply: "Cut at 4 cm and see which groups join."
  - label: "More groups"
    reply: "Cut at 4 cm and compare the group count."
mechanisms: [hierarchical-clustering]
requires: [k-means]
level: stretch
takeaway:
  howItWorks: "Single linkage joins the groups with the closest pair of points and records the distance of each merge."
  so: "Check which groups your chosen cut height joins before drawing conclusions."
  sources: [sklearn-hierarchical-clustering, scipy-cluster-cut]
figure:
  number: "4.70"
  title: "Cut a tree of six stem lengths"
  interaction: experiment
  composition: custom
  component: F39HierarchicalClustering
  demo: true
  howItWorks:
    summary: "The browser builds the tree from six made-up lengths and cuts it at the height you choose."
    blocks:
      - code: |-
          point distance = abs(length A - length B)
          group distance = smallest point distance across the two groups
          merge the two groups with the smallest group distance
        lang: text
        caption: "Single linkage, as run in src/figures/f39-hierarchical-clustering.ts."
      - text: "Start with one group per stem and repeat the merge until one group remains. Ties go to the first pair visited in the current group order. Stems are evenly spaced across the bottom so you can follow their branches. Only the vertical axis measures distance. A cut keeps each whole branch at or below the chosen height and splits branches above it."
checks:
  - id: f39-check-nearest-pair
    type: multiple-choice
    prompt: "A group contains stems of 2 and 7 cm. Another contains stems of 10 and 12 cm. What distance does single linkage use between these groups?"
    payload: { options: ["3 cm", "8 cm", "10 cm"], answer: 0 }
    misconceptions:
      "2": "Thinks single linkage uses the farthest pair"
    explanation: "The closest points from different groups measure 7 and 10 centimeters. Their distance is 3 centimeters."
    sources: [sklearn-hierarchical-clustering]
  - id: f39-check-cut-height
    type: multiple-choice
    prompt: "Two branches join at 5 cm. You move the cut from 4 to exactly 5 cm. What happens to those two branches?"
    payload: { options: ["The branches stay separate.", "The branches now form one group.", "The merge moves down to 4 cm."], answer: 1 }
    misconceptions:
      "0": "Thinks a merge at the cut stays split"
      "2": "Thinks moving the cut moves merges"
    explanation: "The cut includes merges at or below its height, so the merge at 5 centimeters joins the two groups. Moving the cut leaves all merge heights the same."
    sources: [scipy-cluster-cut]
sources: [sklearn-hierarchical-clustering, scipy-cluster-cut]
terms: [Cluster, Unsupervised learning]
---

The same six stems can form different groups without changing any measurements.

<!-- step: Join the nearest pair -->

### Groups inside groups

No one labeled these six made-up stems. [Unsupervised learning](/cheat-sheet/#term-unsupervised-learning) groups them into [clusters](/cheat-sheet/#term-cluster) by similarity alone. Here each stem has one measurement, its length, and similar means a small gap. [@sklearn-hierarchical-clustering]

K-means asked you to choose the number of groups first. **Hierarchical clustering** doesn't. It builds every grouping at once, from six groups of one down to one group of six, and lets you choose afterward.

### Single linkage, step by step

Start with every stem in its own cluster. Then repeat: find the two clusters that are closest and join them. [@sklearn-hierarchical-clustering] With **single linkage**, the distance between two clusters is the gap between their **closest** members:

$$
d(A, B) = \min_{a \in A,\ b \in B} |a - b|
$$

Each join is recorded at the height of that distance. Drawn out, the joins form a tree called a **dendrogram**: leaves at the bottom, and branches that meet at the height where their clusters joined.

> **Example.** Three stems: 1 cm, 2 cm and 5 cm.
>
> 1. The closest pair is 1 and 2, with a gap of 1. They join at height **1**.
> 2. Now the clusters are $$\{1, 2\}$$ and $$\{5\}$$. Single linkage measures from 5 to the nearest member, 2: $$d = |5 - 2| = 3$$. They join at height **3**.

### Cutting the tree

To get actual groups, draw a horizontal line across the dendrogram at some height $$h$$. Merges at or below the line are kept, and merges above it are undone. [@scipy-cluster-cut]

> In the example, a cut at $$h = 2$$ keeps only the first join: groups $$\{1, 2\}$$ and $$\{5\}$$. A cut at $$h = 3$$ keeps both: one group $$\{1, 2, 5\}$$.

The measurements never change. Only the cut does, and the cut decides how many groups you see. Choosing it is a judgment about what "similar enough" means. In the demo, slide the cut and watch the same six stems regroup.

<!-- step: Read a branch height -->

First the 1 and 2 cm stems join at a 1 cm gap. For the 5 cm stem, the closest member of that group is 2 cm, so the branch joins at a height of 3 cm. [@sklearn-hierarchical-clustering]

| Cut | Merges kept in that branch |
| --- | --- |
| 2 cm | 1 and 2 cm stems only |
| 3 cm | The 5 cm stem joins too |

A cut keeps merges at or below the line. [@scipy-cluster-cut]

<!-- step: Move the cut -->

Press **Cut tree** at 4 cm and compare with the starting 2 cm cut. Then try 0 cm and check which stems are still grouped.

<!-- figure -->

The tree records the same merges at the same heights. Moving the dashed line changes how many of them count.

<!-- step: Hints -->

Find the closest pair with one stem from each group. Then check whether the merge sits above, below, or exactly on the cut.
