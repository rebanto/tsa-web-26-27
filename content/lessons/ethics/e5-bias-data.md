---
id: e5-bias-data
section: ethics
order: 5
title: "Bias in the data"
status: shipped
# cspell:ignore COMPAS compas propublica Publica Dieterich erater Broward recidivated reoffend Kleinberg Mullainathan Raghavan Crossref fulltext NLLB outof petrov Chouldechova Northpointe Ramineni
predict: "A risk score labels people “higher risk” or “lower risk.” What would make it fair to two groups?"
predictChoices:
  - label: "Its “higher risk” label is right equally often in both groups"
    reply: "That’s the test Northpointe, the company behind COMPAS, used. In the first case file, see if COMPAS passes it, then switch to the other test."
  - label: "People who stay out of trouble get wrongly flagged equally often in both groups"
    reply: "That’s the test ProPublica’s reporters used. In the first case file, see if COMPAS passes it, then switch to the other test."
  - label: "Both of those"
    reply: "Hold on to that. The first case file checks both on the same people."
takeaway:
  howItWorks: "A score is built and checked on past records: arrests, human grades, or the text a tokenizer was built from. When groups differ in those records, its mistakes can differ by group."
  so: "Before you trust a score about people, ask which mistakes it makes, who bears them, and who chose the fairness test."
  sources: [chouldechova-2017, ramineni-williamson-2018, petrov-2023]
because: [learning-from-data, tokens]
figure:
  number: "4.15"
  title: "Case files: risk scores, essay scores and token counts"
  interaction: compare
  composition: custom
  component: E5BiasCases
  demo: false
  howItWorks:
    summary: "Every number is quoted from its source; the figure only draws it. One equation from Chouldechova (2017) shows why the two COMPAS counts can't both come out equal."
    blocks:
      - text: "ProPublica divides each row of its table: of the people who weren't arrested again, how many were labeled higher risk? Northpointe divides each column: of the people labeled higher risk, how many weren't arrested again? The bold cell is the top of both fractions."
      - code: "false positive rate = p / (1 − p) × (1 − PPV) / PPV × (1 − FNR)"
        lang: text
        caption: "Chouldechova's equation 2.4. p: share arrested again. PPV: share of “higher risk” labels that were right. FNR: share of people arrested again who were labeled lower risk."
      - code: "Black: 0.51 / 0.49 × 0.37 / 0.63 × 0.72 ≈ 0.44\nWhite: 0.39 / 0.61 × 0.41 / 0.59 × 0.52 ≈ 0.23"
        lang: text
        caption: "Published inputs: p from Chouldechova, PPV (0.63 and 0.59) and FNR (28% and 48%) from ProPublica's methodology. The results match ProPublica's 44.9% and 23.5% up to rounding. With PPV about equal and p different, the two error rates can't both be equal across groups."
      - text: "The essay bars are e-rater's average score minus the human average from Ramineni and Williamson's Table 6, drawn from a zero line. The token bars are counts from the same tokenizer fixture as Fig. 4.3. tests/e5-bias-data.test.ts recomputes ProPublica's and Northpointe's percentages from ProPublica's counts and checks this equation."
  config: {}
checks:
  - id: e5-ruling-risk-test
    type: ruling
    theme: fairness
    prompt: "A county uses a risk score to help decide who waits for trial in jail. Which fairness test should the score have to pass?"
    payload:
      options:
        - "Northpointe’s: a “higher risk” label is right equally often in each group"
        - "ProPublica’s: people who aren’t arrested again are wrongly flagged equally often in each group"
        - "If it can’t pass both, the county shouldn’t use it"
      newEvidence: "With only COMPAS’s “High” label counted as higher risk, ProPublica found Black defendants who weren’t arrested again were labeled high risk three times as often as white defendants (16% vs. 5%). Northpointe found the scores separated people who were and weren’t arrested again equally well in both groups (a measure called AUC: 0.69 for each)."
    explanation: "Weigh who is hurt by each kind of mistake: a person held or flagged who wouldn’t have been arrested again, or a person released who was. Ask who gets to see how the score works."
    sources: [propublica-machine-bias-2016, propublica-compas-method-2016, propublica-technical-response-2016, northpointe-response-2016, chouldechova-2017, kleinberg-2016]
    outcome: "ProPublica re-examined the data and stood by its conclusions in July 2016. Northpointe’s report rejected the finding of racial bias and said COMPAS was equally accurate for both groups. Chouldechova and, separately, Kleinberg, Mullainathan and Raghavan showed that when two groups are arrested again at different rates, a score whose labels are right equally often can’t also make both kinds of mistake equally often, except in special cases. In 2016, Broward County used the scores in pretrial release hearings."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "Equal error rates sound fairer, but reaching them here would make a “higher risk” label mean a different chance of arrest for Black and white defendants. Equal labels sound fairer, but then both kinds of mistake can’t be equal across groups. Here, Black defendants who weren’t arrested again were flagged almost twice as often."
  - id: e5-ruling-auto-grader
    type: ruling
    theme: fairness
    prompt: "Your school wants an automated grader for essays from students who speak many languages. What should it require first?"
    payload:
      options:
        - "Test it on our own students’ essays, group by group, before any score counts"
        - "Use it only to check a teacher’s grade, the way the GRE used e-rater"
        - "Use it for practice feedback only, never for grades"
    explanation: "Think about who the grader learned from, who it might score differently, and how a student would ever find out."
    sources: [ramineni-williamson-2018]
    outcome: "In the GRE, e-rater checked a human rater’s score, and a large disagreement sent the essay to more review. ETS reports this prevented an adverse impact on test takers’ scores. When its researchers built the scorer in other ways, some group gaps shrank and others grew."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "A teacher checking every essay takes the time the grader was meant to save. Testing group by group needs enough essays from each group to tell a real gap from chance, and one school may not have them."
sources: [propublica-machine-bias-2016, propublica-compas-method-2016, propublica-technical-response-2016, northpointe-response-2016, chouldechova-2017, kleinberg-2016, ramineni-williamson-2018, petrov-2023, flores-200-dev-352]
terms: ["Five Ethical Lenses"]
---

<!-- step: Same data, two answers -->

In 2016, ProPublica reporters took the COMPAS risk scores of people arrested in Broward County, Florida, and checked who was arrested again within two years.[@propublica-machine-bias-2016] They reported that the score was biased against Black defendants. Northpointe, the company behind COMPAS, said it wasn't.[@northpointe-response-2016]

Two more case files follow: a program that grades essays, and the tokenizer from [Tokens, next word & hallucinations](/fundamentals/f3-tokens-next-word/).

<!-- step: Open the case files -->

1. **Risk scores:** switch between ProPublica's count and Northpointe's. Watch which part of the table each divides by.
2. **Essay scores:** compare the machine's scores with human scores for each group.
3. **Token counts:** count the tokens one sentence takes in four languages.

<!-- figure -->

<!-- step: Why both can be true -->

Here, 51% of Black defendants and 39% of white defendants were arrested again.[@chouldechova-2017] When those rates differ, a score whose “higher risk” label is right equally often in both groups can't also make both kinds of mistake equally often. If it misses people who re-offend equally often in both groups, then in the group arrested more often, people who stay out of trouble get flagged more often. Kleinberg and colleagues proved a general version.[@kleinberg-2016]

So the math can't choose the test. Which mistake matters more, and who bears it, is a question for the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses).

<!-- step: Grades and languages -->

ETS trained its e-rater program to predict the scores human raters gave.[@ramineni-williamson-2018] It scored argument essays from test takers in China higher than humans did, and essays from African American test takers lower. The researchers’ review suggested it overvalued organization and development, which rise with essay length.

A tokenizer's pieces come from the text it was built from. Where a service charges per token, users of some languages pay at least 2.5 times more than English users for the same task.[@petrov-2023]
