---
# cspell:ignore scikit Gorman palmerpenguins LTER
id: f6-k-means
section: fundamentals
order: 6
title: "Can k-means sort penguins by species?"
status: shipped
predict: "We hide the species names. Will k-means with three centers rediscover the three species?"
predictChoices:
  - label: "Yes, one species per group"
    reply: "Reveal the species after both runs. Check how many species appear in each row."
  - label: "Some species will mix"
    reply: "Reveal the species after both runs. Look for a row with more than one species."
mechanisms: [k-means]
requires: [learning-from-data]
takeaway:
  howItWorks: "K-means puts each point in the group with the nearest center. It moves each center to the group's mean and repeats."
  so: "Before naming a cluster, check what you measured and which examples are in it."
  sources: [scikit-learn-k-means, google-cluster-evaluation]
figure:
  number: "4.17"
  title: "One set of measurements, two starts"
  interaction: experiment
  composition: custom
  component: F6KMeans
  demo: true
  howItWorks:
    summary: "The browser runs one real k-means step per press. The only inputs are bill length, flipper length and your starting centers."
    blocks:
      - text: "Palmer Penguins data: Allison Horst, Alison Hill and Kristen Gorman (2020), R package palmerpenguins v0.1.0, CC0. Dr. Kristen Gorman and Palmer Station LTER collected and shared the measurements. We kept the original row numbers and dropped the two rows missing a bill length or flipper length, leaving 342 of 344 penguins. Both measurements are in millimeters. The species column is held aside for the reveal."
      - text: "The Sources section links the archived package release and the original study by Gorman, Williams and Fraser (2014)."
      - text: "Flipper lengths spread out more in millimeters than bill lengths in these rows. To put the measurements on the same scale, we subtract each measurement's mean and divide by its standard deviation across all 342 penguins. One grid step represents one standard deviation on either axis. The table and the center controls also show the original millimeter units."
      - code: |-
          Assign: group = center with smallest (x − cx)² + (y − cy)²
          Update: center = (mean of group's x values, mean of group's y values)
        lang: text
        caption: "The operations in src/figures/f6-k-means.ts. Compare squared distances to find the nearest center. A tie goes to the earliest center in A, B, C order. An empty center stays in place because it has no points to average."
      - text: "Stop when an Assign step leaves every point in its previous group. Those groups already set the centers on the preceding Update. The squared distance total sums the squared distances from each point to its assigned center, using scaled coordinates. Different starts can settle at different totals. The preset starts show two such outcomes with three centers each."
      - text: "Some penguins share the same pair of measurements and overlap on the plot. The table lists every row. When you reveal species, the agreement table counts every penguin once in its group's row and its species column."
checks:
  - id: f6-check-update
    type: multiple-choice
    prompt: "A group has three measurements: 3, 6 and 12. Its center is at 3. Where does Update move the center?"
    payload:
      options:
        - "6, the middle measurement"
        - "7, the average of the three measurements"
        - "12, the largest measurement"
      answer: 1
    misconceptions:
      "0": "Thinks the center moves to the middle value"
      "2": "Thinks the center moves to the largest value"
    explanation: "Update adds 3 + 6 + 12 and divides by 3. The mean is 7."
    sources: [scikit-learn-k-means]
  - id: f6-check-cluster-label
    type: multiple-choice
    prompt: "A penguin with a 46 mm bill and a 195 mm flipper lands in Group B with another penguin. What can you tell from this alone?"
    payload:
      options:
        - "They belong to the same species, because a group is built to match one species."
        - "They have exactly the same bill and flipper lengths, because a group shares one measurement."
        - "Both are nearest the same center, but their species could still differ."
      answer: 2
    misconceptions:
      "0": "Thinks each group matches one species"
      "1": "Thinks grouped points have identical measurements"
    explanation: "K-means groups penguins by which center is nearest. It doesn't use species labels. The agreement table uses the dataset's species column to show that some groups contain more than one species."
    sources: [scikit-learn-k-means, palmer-penguins-data]
sources: [palmer-penguins-data, palmer-penguins-release, gorman-penguin-study, scikit-learn-k-means, scikit-learn-standard-scaler, google-cluster-evaluation]
terms: [Cluster, Unsupervised learning]
---

<!-- step: Group by distance -->

### Grouping without labels

Every lesson so far had answers to learn from. **Clustering** doesn't. You hand it unlabeled points and ask it to find groups. Here each dot is one penguin from the Palmer Penguins data, placed by its bill length and flipper length. [@palmer-penguins-data] The species names are hidden. Can a simple rule rediscover them?

First we scale both measurements, so a step on either axis covers the same amount of spread. Otherwise flipper length, measured in bigger numbers, would swamp bill length. [@scikit-learn-standard-scaler]

### The k-means recipe

You pick the number of groups, $$k$$. Here $$k = 3$$. K-means places $$k$$ **centers** $$\mu_1, \dots, \mu_k$$ and repeats two steps until nothing changes: [@scikit-learn-k-means]

**1. Assign.** Each point $$x$$ joins its nearest center:

$$
\text{group}(x) = \arg\min_{j}\ \lVert x - \mu_j \rVert^2
$$

**2. Update.** Each center moves to the average of its points:

$$
\mu_j = \frac{1}{|S_j|} \sum_{x \in S_j} x
$$

where $$S_j$$ is the set of points in group $$j$$ and $$|S_j|$$ is how many there are.

> **Example.** In one dimension, a center sits at 2, and points 2, 4 and 9 are assigned to it. The update moves it to $$\frac{2 + 4 + 9}{3} = 5$$. The next assign step measures every distance from 5 instead of 2, so some points may switch groups.

### What k-means is minimizing

Both steps lower one number, the total squared distance from each point to its center: [@scikit-learn-k-means]

$$
\sum_{j=1}^{k} \sum_{x \in S_j} \lVert x - \mu_j \rVert^2
$$

Assigning a point to a closer center can only shrink it, and the average is the spot with the smallest squared distance to a group. Since the total keeps falling, the algorithm always stops. But it can stop at a poor answer: where it ends up depends on where the centers started. [@scikit-learn-k-means]

### What to watch for

K-means finds groups that are **round and close together**. It has no idea what a species is. If two species overlap in bill and flipper length, it will cut the data along distance, not biology. In the demo, compare the groups it finds with the real species. [@google-cluster-evaluation]

<!-- step: Update one center -->

Say a center at 2 has three made-up points assigned to it: 2, 4 and 9. Their average is (2 + 4 + 9) ÷ 3 = 5. The update moves the center to 5. The next assignment step measures distances from the new center. [@scikit-learn-k-means]

<!-- step: Group penguins by their measurements -->

Pick a starting spot for each center, or keep the defaults. Assign the points, then update each center to the average of its group. Repeat until no penguins switch groups. [@scikit-learn-k-means]

<!-- figure -->

Try a different start and compare the squared distance totals. The demo squares each distance to a center and adds the results. Smaller totals mean tighter groups.

Reveal the species and read across a row. Unsupervised learning looks for patterns without labels. These clusters are groups based on measurements.

Use separate evidence to decide what they mean. [@scikit-learn-k-means] [@google-cluster-evaluation]
