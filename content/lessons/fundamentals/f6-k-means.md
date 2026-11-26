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
takeaway:
  howItWorks: "K-means assigns points to their nearest centers, moves each center to its group's average, and repeats."
  so: "Before naming a cluster, check what you measured and what the group actually contains."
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
    explanation: "Update adds 3 + 6 + 12 and divides by 3. The new center is 7."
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
    explanation: "Penguins with different measurements can be nearest the same center. The groups use bill and flipper lengths alone, so the agreement table uses the dataset's separate species column to show which species landed together."
    sources: [scikit-learn-k-means, palmer-penguins-data]
sources: [palmer-penguins-data, palmer-penguins-release, gorman-penguin-study, scikit-learn-k-means, scikit-learn-standard-scaler, google-cluster-evaluation]
terms: [Cluster, Unsupervised learning]
---

<!-- step: Group the penguins -->

Each dot is a penguin from the Palmer Penguins dataset. It shows two measurements: bill length and flipper length. [@palmer-penguins-data] We scaled both so a step on either axis represents the same amount of spread. [@scikit-learn-standard-scaler]

K-means sorts points into a number of groups you choose, called k. Here k is 3. Each group has a center, and each point joins the center nearest to it. [@scikit-learn-k-means]

1. Pick a center and move it, or use the starting positions. Press **Assign points** to send each penguin to its nearest center.
2. Press **Update centers** to move each center to the average of its group. Keep alternating until zero penguins switch groups. [@scikit-learn-k-means]
3. Try another start and compare the squared distance totals: each penguin's squared distance to its center, added up. Smaller means tighter. Then **Reveal species** and read across a row. How many species landed in that group?

[Unsupervised learning](/cheat-sheet/#term-unsupervised-learning) looks for patterns in examples without using labels. Here the patterns are [clusters](/cheat-sheet/#term-cluster): groups built from the measurements. You need separate evidence to decide what those groups mean. [@scikit-learn-k-means] [@google-cluster-evaluation]

<!-- figure -->
