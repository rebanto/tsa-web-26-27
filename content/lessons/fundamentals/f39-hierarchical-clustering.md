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
takeaway:
  howItWorks: "Single linkage joins the groups with the closest pair of points and records the distance of each merge."
  so: "Before drawing conclusions about your groups, check which merges your cut keeps."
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
    explanation: "The closest cross-group pair is 7 and 10 cm, so the group distance is 3 cm."
    sources: [sklearn-hierarchical-clustering]
  - id: f39-check-cut-height
    type: multiple-choice
    prompt: "Two branches join at 5 cm. You move the cut from 4 to exactly 5 cm. What happens to those two branches?"
    payload: { options: ["The branches stay separate.", "The branches now form one group.", "The merge moves down to 4 cm."], answer: 1 }
    explanation: "The cut keeps merges at or below its height, so a merge at exactly 5 cm now joins the two branches into one group. A merge never changes height when you move the cut."
    sources: [scipy-cluster-cut]
sources: [sklearn-hierarchical-clustering, scipy-cluster-cut]
terms: [Cluster, Unsupervised learning]
---

The same six stems can form different groups without changing any measurements.

<!-- step: Join the nearest pair -->

No one labeled these six made-up stems. [Unsupervised learning](/cheat-sheet/#term-unsupervised-learning) groups them into [clusters](/cheat-sheet/#term-cluster) using similarity. Here, short gaps mean more similar stems. [@sklearn-hierarchical-clustering]

**Single linkage** starts with every stem alone and joins the groups with the closest pair of stems. [@sklearn-hierarchical-clustering]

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
