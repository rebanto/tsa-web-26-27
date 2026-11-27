---
id: e7-dilemmas-trade-offs
section: ethics
order: 7
title: Dilemmas & trade-offs
# Draft pending independent philosophy and prose review and physical-device testing.
status: draft
because: [learning-from-data, error-types]
terms: [Five Ethical Lenses]
takeaway:
  howItWorks: "A learned score can flag a likely match, and people decide what action to take at that score."
  so: "Before using an AI decision, name who pays for a mistake and how someone can challenge it."
  sources: [meta-content-review-2020, doj-ai-hiring-2022]
figure:
  number: "4.90"
  title: A car dilemma and the survey findings
  interaction: judge
  composition: case-fold
  demo: false
  config:
    steps:
      - heading: A made-up car dilemma
        fact: "A car with failed brakes can stay in its lane and hit two pedestrians, or turn and put one passenger in danger. Assume these are the only outcomes."
        decision:
          prompt: "Which rule would you set?"
          choices:
            - label: Turn to spare more people.
              reply: "Your rule reduces the number harmed in this example. It puts the passenger at risk."
            - label: Stay in the lane to protect the passenger.
              reply: "Your rule protects the passenger in this example. Two pedestrians bear the risk."
      - heading: What the study found
        fact: "Across the online study, people tended to spare more lives. The preference for sparing younger people was weaker in the countries the authors grouped as Eastern than in those grouped as Southern. A slight preference for sparing pedestrians over passengers was similar across the three groups."
        source: awad-2018-moral-machine
checks:
  - id: e7-ruling-car
    type: ruling
    prompt: "Made-up case. A team wants its car to prefer saving pedestrians when only one person on either side is in danger. What should the team do before it sets a rule?"
    payload:
      options: ["Ask road users and passengers to weigh the risks", "Send a rule that treats both people equally for public review", "Test how reliably the car can tell who is in danger first"]
      newEvidence: "In a test, heavy rain made the model less sure whether an object at the curb was a person."
    explanation: "Weigh who bears the risk and ask what the team can verify about the car's view of the road."
    outcome: "The Moral Machine study found a small overall preference for sparing pedestrians over passengers in its hypothetical choices. In this made-up case, the reliability of what the car detects is a separate question."
    lenses: [benefits-costs, consent, disclosure, verification]
    counterArgument: "A public vote can reveal priorities, but people who walk along the test route may be missing from the sample. Even broad agreement leaves the team responsible for testing what the car can detect."
    sources: [awad-2018-moral-machine]
  - id: e7-ruling-moderation
    type: ruling
    prompt: "Made-up case. A class forum's filter flags a post for bullying because it quotes an insult. What should the forum do while a moderator checks it?"
    payload:
      options: ["Hide it until a moderator reads the thread", "Leave it visible and move it to the front of the review queue", "Show a warning before opening the post"]
      newEvidence: "The post quotes the insult as evidence in a report about bullying."
    explanation: "A review can tell whether the post is an attack or a report. While waiting, your rule affects both the person named and the person asking for help."
    outcome: "Facebook described using automated removal in high-confidence cases and sending some less certain cases to reviewers, especially where context matters. The forum case is fictional."
    lenses: [benefits-costs, disclosure, substitution, verification]
    counterArgument: "Leaving the quote up can make an attack easier to spread. Hiding it can silence the report. A warning can slow exposure while letting some readers see the quote."
    sources: [meta-content-review-2020]
  - id: e7-ruling-hiring
    type: ruling
    prompt: "Made-up case. A shop ranks applicants for a stockroom job using recorded video answers. A qualified applicant asks for another way to answer. How should the shop assess them?"
    payload:
      options: ["Offer a text interview with the same job questions", "Give applicants an accessible work sample", "Offer a live interview with an agreed accommodation"]
      newEvidence: "The tool uses speech pace in its score. The shop says the job is mainly counting and moving stock."
    explanation: "Look for a way to measure the skills the job needs and give applicants a fair chance to show them."
    outcome: "The U.S. Department of Justice warns that voice and face analysis can screen out qualified people with disabilities. Its guidance calls for assessing relevant job skills and providing reasonable accommodations when required."
    lenses: [benefits-costs, consent, substitution, verification]
    counterArgument: "A work sample can show a skill directly, but can also create a new barrier. Ask which accommodation works for the person and which skills the sample actually measures."
    sources: [doj-ai-hiring-2022]
sources: [awad-2018-moral-machine, meta-content-review-2020, doj-ai-hiring-2022]
---

<!-- step: See where people disagree -->

Picture a rule written before anyone knows whether they will be in the car or on the street. Who gets the benefit? Who takes the risk? Try one made-up case, then open the finding from the 2018 Moral Machine study. Its participants chose to visit the site, so their answers describe that group of volunteers.[@awad-2018-moral-machine]

<!-- figure -->

<!-- step: Weigh the costs -->

In a post filter, a model learns from examples people have reviewed, and the service decides when a score is enough to hide a post or send it to a reviewer.[@meta-content-review-2020] In a hiring screen, a score may reflect a trait that has little to do with the work.[@doj-ai-hiring-2022]

Think about both errors before you make your calls. A forum filter that hides an ordinary study post makes a different mistake from one that lets a real attack pass. Use the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) to name who bears each cost and what new evidence could change your choice.
