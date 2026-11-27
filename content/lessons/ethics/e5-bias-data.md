---
id: e5-bias-data
section: ethics
order: 5
title: "Bias in the data"
status: shipped
# cspell:ignore COMPAS compas propublica Publica Dieterich erater Broward recidivated reoffend Kleinberg Mullainathan Raghavan Crossref fulltext NLLB outof petrov Chouldechova Northpointe Ramineni
predict: "A risk score labels people \"higher risk\" or \"lower risk.\" What would make it fair to two groups?"
predictChoices:
  - label: "Its \"higher risk\" label is right equally often in both groups"
    reply: "Northpointe, the company behind COMPAS, used that test. Check whether COMPAS passes it, then switch tests."
  - label: "Among people with no new arrest, both groups are wrongly flagged equally often"
    reply: "ProPublica's reporters used that test. Check whether COMPAS passes it, then switch tests."
  - label: "Both of those"
    reply: "Hold on to that. The first case file checks both on the same people."
takeaway:
  howItWorks: "Records shape each of these systems: arrest records affect how a risk score is judged, human grades affect what an essay scorer learns, and training text affects which pieces a tokenizer uses."
  so: "Before you trust a score about people, ask which records were used, who bears the mistakes, and who chose the fairness test."
  sources: [chouldechova-2017, ramineni-williamson-2018, petrov-2023]
because: [learning-from-data, tokens, error-types]
figure:
  number: "4.15"
  title: "Case files: risk scores, essay scores and token counts"
  interaction: compare
  composition: custom
  component: E5BiasCases
  demo: false
  howItWorks:
    summary: "The COMPAS charts use published rates. Both teams count the same people as mistakes, then divide by different totals."
    blocks:
      - text: "For wrongly flagged Black defendants, ProPublica divided 805 by 1,795 (everyone with no new arrest). Northpointe divided 805 by 2,174 (everyone labeled higher risk). The outlined cell supplies the 805 in both calculations."
      - code: "false positive rate = p / (1 − p) × (1 − PPV) / PPV × (1 − FNR)"
        lang: text
        caption: "Chouldechova's equation 2.4. p: share arrested again. PPV: share of \"higher risk\" labels that were right. FNR: share of people arrested again who were labeled lower risk."
      - code: "Black: 805 / 1,795 ≈ 44.85%\nWhite: 349 / 1,488 ≈ 23.45%"
        lang: text
        caption: "Putting the exact fractions for p, PPV and FNR from the tables into the equation gives these same divisions. ProPublica's article reports 44.9% and 23.5%."
      - text: "The essay bars show the average score gap listed in Ramineni and Williamson's Table 6. The token bars reuse Fundamentals lesson 3's counts for the four FLORES-200 translations."
  config: {}
checks:
  - id: e5-ruling-risk-test
    type: ruling
    theme: fairness
    prompt: "A county uses a risk score to help decide who waits for trial in jail. Which fairness test should the score have to pass?"
    payload:
      options:
        - "Northpointe's: a \"higher risk\" label is right equally often in each group"
        - "ProPublica's: each kind of mistake happens equally often in both groups, among people with the same arrest outcome"
        - "If it can't pass both, the county shouldn't use it"
      newEvidence: "With only COMPAS's \"High\" label counted as higher risk, ProPublica still found a gap among defendants with no new arrest (16% flagged for Black defendants and 5% for white defendants). Northpointe found almost the same ability to rank people by risk of re-arrest in each group (AUC rounded to 0.69 for each)."
    explanation: "Weigh who is hurt by each kind of mistake: a person held or flagged who wouldn't have been arrested again, or a person released who was. Ask who gets to see how the score works."
    sources: [propublica-machine-bias-2016, propublica-compas-method-2016, propublica-technical-response-2016, northpointe-response-2016, chouldechova-2017, kleinberg-2016]
    outcome: "ProPublica re-examined the data and stood by its conclusions in July 2016. Northpointe rejected its finding of racial bias and pointed to similar predictive values and similar ability to rank risk in both groups. In Broward County, the scores were used to help inform decisions about pretrial release."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "Matching both error rates can make the same label mean a different chance of re-arrest. Matching what the higher-risk label means can leave a gap in who gets wrongly flagged or missed."
  - id: e5-ruling-auto-grader
    type: ruling
    theme: fairness
    prompt: "Your school wants an automated grader for essays from students who speak many languages. What should it require first?"
    payload:
      options:
        - "Test it on our own students' essays, group by group, before any score counts"
        - "Use it only to check a teacher's grade, the way the GRE used e-rater"
        - "Use it for practice feedback only, never for grades"
    explanation: "Think about who the grader learned from, who it might score differently, and how a student would ever find out."
    sources: [ramineni-williamson-2018]
    outcome: "In the version of the GRE that ETS studied, e-rater checked a human rater's score. A large disagreement sent the essay to additional human raters. ETS reports that this protected reported scores from the group gaps it observed. Other versions of the scorer narrowed some gaps and widened others."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "A teacher checking every essay takes the time the grader was meant to save. Testing group by group needs enough essays from each group to tell a real gap from chance, and one school may not have them."
sources: [awad-2018-moral-machine, propublica-machine-bias-2016, propublica-compas-method-2016, propublica-technical-response-2016, northpointe-response-2016, chouldechova-2017, kleinberg-2016, ramineni-williamson-2018, petrov-2023, flores-200-dev-352]
terms: ["Five Ethical Lenses", False positive]
---

<!-- step: Same data, two answers -->

COMPAS is a risk score meant to predict whether a defendant will commit another crime.

In 2016, ProPublica compared COMPAS scores in Broward County, Florida, with new arrests within two years. It reported bias against Black defendants.[@propublica-machine-bias-2016] Northpointe, the company behind COMPAS, disputed that finding.[@northpointe-response-2016]

Then compare essay scores and the token counts from [Tokens, next word & hallucinations](/fundamentals/f3-tokens-next-word/).

<!-- step: Open the case files -->

1. **Risk scores:** switch between ProPublica's count and Northpointe's. Then move the "higher risk" line. Watch which part of the table each divides by.
2. **Essay scores:** compare the machine's scores with human scores for each group.
3. **Token counts:** count the tokens one sentence takes in four languages.

<!-- figure -->

<!-- step: Why both can be true -->

In this sample, 51% of Black defendants and 39% of white defendants were arrested again.[@chouldechova-2017] Suppose a "higher risk" label is equally reliable in both groups. It is sometimes right and sometimes wrong.

If the groups have different re-arrest rates, at least one of the two error rates must differ.[@chouldechova-2017]

Kleinberg and colleagues proved a related trade-off for scores that give a probability.[@kleinberg-2016] So decide which mistake matters more, and who it affects. Use the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses).

<!-- step: Grades and languages -->

ETS trained e-rater to predict human scores. In one study, its average for argument essays written at test centers in China was above the human average. For African American test takers, it was below.[@ramineni-williamson-2018]

ETS researchers found that e-rater seemed to give extra weight to organization and development. Both are linked to essay length.[@ramineni-williamson-2018]

The text used to train a tokenizer shapes its vocabulary. With per-token billing, a translation that takes twice the tokens costs twice as much to process as input.[@petrov-2023]
