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
takeaway:
  howItWorks: "The detector flags readings whose gap from the baseline average meets or exceeds the cutoff."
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
    explanation: "The gap has size 4°C even though the reading is below average. A gap equal to the cutoff is flagged."
    sources: [chandola-anomaly-survey]
  - id: f40-check-missed-fault
    type: multiple-choice
    prompt: "A faulty sensor has a gap of 1°C and passes a detector with a 3°C cutoff. What kind of result is that?"
    payload: { options: ["A false alarm", "A missed fault", "A correctly flagged fault"], answer: 1 }
    explanation: "The test notes say the sensor has a fault, and the detector let it pass. That is a missed fault."
    sources: [chandola-anomaly-survey]
sources: [chandola-anomaly-survey]
terms: [False positive, False negative]
---

A cold reading can be as unusual as a hot one.

<!-- step: Measure distance from normal -->

An **anomaly** looks unusual compared with what you expect. One detector flags readings whose distance from the average meets a cutoff. [@chandola-anomaly-survey]

In this made-up sensor test, earlier readings average 20°C. This average is the **baseline**. Both 19°C and 21°C sit 1°C from it, so both are flagged at a cutoff of 1°C.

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

Measure how far the reading is from average, in either direction. Then compare the detector’s flag with the test notes.
