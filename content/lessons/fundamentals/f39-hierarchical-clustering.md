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

Suppose you measure six made-up plant stems. No one has given you categories to sort them into. [Unsupervised learning](/cheat-sheet/#term-unsupervised-learning) can use similarities in those lengths to make groups, called [clusters](/cheat-sheet/#term-cluster). Here, shorter gaps mean more similar stems. [@sklearn-hierarchical-clustering]

Each stem starts alone. At each step, find the closest pair of stems that are still in different groups and join their groups. This rule is called **single linkage**. The tree records that join at the height of the gap. [@sklearn-hierarchical-clustering]

<!-- figure -->

Press **Cut tree** at 4 cm and compare with the starting cut at 2 cm. The dashed line marks the cut. A merge counts when it touches the line or sits below it. Try 0 cm to see the same tree before any stems join. [@scipy-cluster-cut]

Look at the branch with stems of 1, 2 and 5 cm. The two shortest stems first join at 1 cm. The 5 cm stem joins at a gap of 3 cm because its closest neighbor in the group is 2 cm. The height tells you about that nearest pair. [@sklearn-hierarchical-clustering]
