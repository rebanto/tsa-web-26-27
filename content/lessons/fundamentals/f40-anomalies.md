---
# cspell:ignore chandola
id: f40-anomalies
section: fundamentals
order: 40
title: "When should a sensor reading raise a flag?"
status: shipped
predict: "What happens to false alarms if the cutoff falls from 4°C to 2°C?"
predictChoices:
  - label: "Some working sensors will be flagged."
    reply: "Try 2°C and compare the flags with the test notes."
  - label: "Working sensors will still pass."
    reply: "Try 2°C and check the rows marked Working."
mechanisms: [anomaly-detection]
requires: [error-types]
takeaway:
  howItWorks: "The detector flags a reading if its distance from the baseline average meets or exceeds the cutoff."
  so: "Check how many faults you miss and how many false alarms you can handle before you choose a cutoff."
  sources: [chandola-anomaly-survey]
figure:
  number: "4.71"
  title: "Change the cutoff for six sensor readings"
  interaction: experiment
  composition: custom
  component: F40Anomalies
  demo: true
  howItWorks:
    summary: "The browser sets a baseline with readings of 18, 19, 20, 21 and 22°C, then scores six separate readings."
    blocks:
      - code: |-
          mean = sum of baseline readings / number of baseline readings
          gap = abs(new reading - mean)
          flag if gap >= cutoff
        lang: text
        caption: "The distance rule in src/figures/f40-anomalies.ts. All readings and test notes were made up for this lesson."
      - text: "The flag uses only the reading and the cutoff. The test notes are used afterward to count working sensors that were flagged and faulty sensors that were missed."
checks:
  - id: f40-check-flag
    type: multiple-choice
    prompt: "A sensor reads 16°C, the baseline is 20°C, and the cutoff is 4°C. What does the detector do?"
    payload: { options: ["Flags it because the gap meets the cutoff.", "Lets it pass because the gap equals the cutoff.", "Lets it pass because the reading is below average."], answer: 0 }
    misconceptions:
      "1": "Thinks equal to the cutoff passes"
      "2": "Thinks readings below average pass"
    explanation: "The reading is 4°C below average, so its distance from the baseline is 4°C. The detector flags a distance equal to the cutoff."
    sources: [chandola-anomaly-survey]
  - id: f40-check-missed-fault
    type: multiple-choice
    prompt: "A faulty sensor has a gap of 1°C and passes a detector with a 3°C cutoff. What kind of result is that?"
    payload: { options: ["A false alarm", "A missed fault", "A correctly flagged fault"], answer: 1 }
    misconceptions:
      "0": "Thinks a missed fault is a false alarm"
    explanation: "The test notes identify a fault, but the detector lets the reading pass. That's a missed fault."
    sources: [chandola-anomaly-survey]
sources: [chandola-anomaly-survey]
terms: [False positive, False negative]
---

A reading far below average can be as unusual as one far above it.

<!-- step: Measure distance from normal -->

### What counts as unusual

An **anomaly** is something that looks unusual compared with what you expect. [@chandola-anomaly-survey] Anomaly detection is often used where examples of problems are rare or unknown in advance: you can't train on every way a sensor might fail, but you know what normal looks like.

So the plan is: describe normal, then flag whatever is too far from it.

### Distance from a baseline

Our made-up sensor test starts from the average of earlier readings, the **baseline** $$\mu$$. Each new reading $$x$$ gets a distance from it, and the detector flags it when that distance reaches a **cutoff** $$c$$: [@chandola-anomaly-survey]

$$
\text{flag}(x) \iff |x - \mu| \ge c
$$

The absolute value matters. A reading far **below** normal is just as unusual as one far above.

> **Example.** Earlier readings average $$\mu = 20^\circ\text{C}$$, and the cutoff is $$c = 1^\circ\text{C}$$.
>
> | reading | distance $$\lvert x - 20 \rvert$$ | flagged? |
> |---|---|---|
> | 19.5 | 0.5 | no |
> | 19 | 1 | yes |
> | 21 | 1 | yes |
> | 24 | 4 | yes |
>
> A cold 19 is flagged just like a warm 21.

Many detectors measure distance in units of the usual spread, the standard deviation $$\sigma$$, so "unusual" means the same thing for a jumpy sensor and a steady one: [@chandola-anomaly-survey]

$$
z = \frac{x - \mu}{\sigma}
$$

### Choosing the cutoff

The detector only sees numbers. It doesn't know which sensor is actually broken, and a working sensor can have an odd reading. So the cutoff is a trade:

- **Small** $$c$$: more faults caught, but more [false alarms](/cheat-sheet/#term-false-positive) on working sensors.
- **Large** $$c$$: fewer false alarms, but more [missed faults](/cheat-sheet/#term-false-negative).

No cutoff removes both. Which mistake is worse depends on what a missed fault costs compared with an unneeded check. In the demo, compare two cutoffs against the test notes.

<!-- step: Check the flag against the test notes -->

| What the notes say | What the detector says | Result |
| --- | --- | --- |
| Working sensor | Flag | [False alarm](/cheat-sheet/#term-false-positive) |
| Faulty sensor | Pass | [Missed fault](/cheat-sheet/#term-false-negative) |

The test notes know which sensors had faults. The detector only sees their numbers.

<!-- step: Compare two cutoffs -->

Apply 2°C and find a working sensor that was flagged. Then apply 5°C and look for missed faults.

<!-- figure -->

Would 5°C work if a missed fault could shut down the whole test later? A useful cutoff depends on the cost of a wrong flag. [@chandola-anomaly-survey]

<!-- step: Hints -->

Measure how far the reading is from average, in either direction. Then compare the detector's flag with the test notes.
