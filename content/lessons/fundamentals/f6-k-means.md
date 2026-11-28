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
    explanation: "A group only tells you which center a penguin is nearest. K-means never sees species. The agreement table had to bring in the dataset's separate species column, and some groups held more than one species."
    sources: [scikit-learn-k-means, palmer-penguins-data]
sources: [palmer-penguins-data, palmer-penguins-release, gorman-penguin-study, scikit-learn-k-means, scikit-learn-standard-scaler, google-cluster-evaluation]
terms: [Cluster, Unsupervised learning]
---

<!-- step: Group by distance -->

Each dot shows bill and flipper length for one Palmer Penguins bird. [@palmer-penguins-data] We scale both measurements so a step on either axis shows the same amount of spread. [@scikit-learn-standard-scaler]

K-means groups points around a number of centers you choose. Here, k means 3 centers. Each point joins the nearest center. [@scikit-learn-k-means]

<!-- step: Update one center -->

Say a center at 2 has three made-up points assigned to it: 2, 4 and 9. Their average is (2 + 4 + 9) ÷ 3 = 5. The update moves the center to 5. The next assignment step measures distances from the new center. [@scikit-learn-k-means]

<!-- step: Group penguins by their measurements -->

Pick a starting spot for each center, or keep the defaults. Assign the points, then update each center to the average of its group. Repeat until no penguins switch groups. [@scikit-learn-k-means]

<!-- figure -->

Try a different start and compare the squared distance totals. The demo squares each distance to a center and adds the results. Smaller totals mean tighter groups.

Reveal the species and read across a row. Unsupervised learning looks for patterns without labels. These clusters are groups based on measurements.

Use separate evidence to decide what they mean. [@scikit-learn-k-means] [@google-cluster-evaluation]
