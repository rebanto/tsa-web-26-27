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

An **anomaly** is a reading that looks unusual compared with what you expect. One way to find unusual readings is to measure each one's distance from an average and flag those that meet a cutoff. [@chandola-anomaly-survey]

In this made-up sensor test, the **baseline** is a set of earlier readings that average 20°C. The detector uses the size of the gap from that average, so 19°C and 21°C both have a gap of 1°C. The test notes tell you which sensors were working and which had a fault. The detector gets only the numbers.

<!-- figure -->

Apply a cutoff of 2°C. Find a row where the sensor was working and the detector still flagged it. That's a false alarm, or [false positive](/cheat-sheet/#term-false-positive). A missed fault, or [false negative](/cheat-sheet/#term-false-negative), happens when the detector lets a faulty sensor pass.

Now apply 5°C. Would you choose that cutoff if a missed fault meant shutting down an entire test later? A useful cutoff depends on what happens when the flag is wrong. [@chandola-anomaly-survey]
