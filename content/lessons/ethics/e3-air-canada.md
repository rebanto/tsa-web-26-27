---
id: e3-air-canada
section: ethics
order: 3
title: "Who's responsible for Air Canada's chatbot?"
status: shipped
predict: "The airline's chatbot and policy page disagree about a refund. Which would you turn to while booking?"
predictChoices:
  - label: "The chatbot"
    reply: "A direct answer is quick. Compare its promise with the page it sends you to."
  - label: "The policy page"
    reply: "See what the written policy says, then compare it with what the passenger was told."
  - label: "An airline employee"
    reply: "What would you ask an airline employee to confirm?"
takeaway:
  howItWorks: "The chatbot gave instructions that conflicted with Air Canada's fare policy, and the ruling doesn't say how the chatbot produced them."
  so: "If you run a support bot, decide who keeps its answers accurate and where it sends people when it can't confirm a policy."
  sources: [moffatt-v-air-canada-2024]
because: [next-token-probability]
figure:
  interaction: judge
  number: "4.13"
  title: "Case Docket: Moffatt v. Air Canada (2024 BCCRT 149)"
  composition: case-fold
  demo: false
  config:
    steps:
      - heading: "Passenger asks about bereavement fares"
        fact: "In November 2022, after their grandmother died, Jake Moffatt asked Air Canada's website chatbot about reduced bereavement fares."
        source: moffatt-v-air-canada-2024
      - heading: "The chatbot gives wrong instructions"
        fact: "The chatbot said travelers could request the reduced fare within 90 days of ticket issue, even after flying. The page it linked to said the policy excluded requests made after travel."
        source: moffatt-v-air-canada-2024
        decision:
          prompt: "Imagine you see both answers before paying. What do you do?"
          choices:
            - label: "Book and save the chatbot reply"
              reply: "You secure a ticket now and keep a record of the promise. You still risk paying the higher fare."
            - label: "Follow the written policy"
              reply: "You avoid counting on a later refund. You have to sort out the discount before you fly."
            - label: "Ask the airline to confirm the refund in writing"
              reply: "You might resolve the conflict before paying. Waiting for an answer can cost time when you need to travel."
      - heading: "Moffatt requests the discount"
        fact: "Moffatt relied on the chatbot when booking two flights and applied within 90 days. Air Canada acknowledged the chatbot's words were misleading. The parties could not resolve the refund request."
        source: moffatt-v-air-canada-2024
checks:
  - id: e3-ruling-liability
    type: ruling
    theme: accountability
    prompt: "Who should be responsible when a company's support bot contradicts its policy page?"
    payload:
      options:
        - "The airline, because it publishes both answers"
        - "The passenger, because the chatbot links to the policy"
        - "Both, because the airline publishes the answer and the passenger can check it"
      newEvidence: "Moffatt also called Air Canada about the reduced fare. The call established an approximate price, but the tribunal found no evidence that the employee addressed later refund requests."
    explanation: "Weigh who controls the tool, who benefits from automating support, and what a reasonable user expects when an official company site answers a question."
    sources: [moffatt-v-air-canada-2024]
    outcome: "On February 14, 2024, Tribunal Member Christopher C. Rivers found Air Canada liable for negligent misrepresentation. The airline failed to take reasonable care with the information it gave, and Moffatt lost money by reasonably relying on it. He described the airline's defense as effectively treating the chatbot as a separate legal entity. The order in paragraph 44 was CA$812.02 ($650.88 in damages, $36.14 in pre-judgment interest, and $125 in tribunal fees)."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "The chatbot linked to the written policy, so Moffatt could have caught the conflict. Rivers found that Air Canada gave customers no reason to trust one part of its website over another."
  - id: e3-ruling-disclosure
    type: ruling
    theme: accountability
    prompt: "If a school or business deploys an automated support bot, what disclosure or guardrail should be required?"
    payload:
      options:
        - "Send questions about money and policy to a staff member"
        - "Let the bot answer and put a mistake warning beside the reply"
        - "Show a link to the official policy for those questions"
    explanation: "Think about what a warning tells someone and what each option actually does when the bot has outdated information."
    sources: [moffatt-v-air-canada-2024]
    outcome: "The tribunal found that Air Canada failed to take reasonable care to ensure its chatbot was accurate. The decision addressed the contradictory link and reply on Air Canada's site. Your choice is about which safeguard to put in place before someone relies on a reply."
    lenses: [benefits-costs, consent, disclosure, substitution, verification]
    counterArgument: "Sending every policy question to staff can make people wait for basic information. An official link can help immediately, but someone still has to keep that page current and easy to understand."
sources: [moffatt-v-air-canada-2024]
terms: ["Five Ethical Lenses"]
---

<!-- step: Compare the airline's answers -->

You're buying a ticket to get to a funeral. The chatbot says you can ask for a lower fare after you fly. The page it links to says otherwise.

That's what Jake Moffatt faced.[@moffatt-v-air-canada-2024]

<!-- step: Enter the record -->

1. Enter each exhibit into the record and compare the two instructions.
2. Choose what you'd do before paying, and read the trade-off.
3. Enter the last exhibit to see what Moffatt did.

<!-- figure -->

<!-- step: Separate the answer from its cause -->

The [decision](/references/#moffatt-v-air-canada-2024) records what the chatbot said and what happened to Moffatt. It doesn't say how the chatbot produced the words.

A support bot that predicts the next piece of text can write a convincing policy answer without checking the policy. Whatever produced the wrong instructions, the passenger risks losing money by relying on them.

<!-- step: Replay the question -->

Run Moffatt's question through four ways a support desk could work. One is what happened.[@moffatt-v-air-canada-2024] Each of the others changes one thing.

Watch what Moffatt would see on screen while booking. Every step says whether it comes from the decision or is imagined.[@moffatt-v-air-canada-2024]

<!-- step: Decide who should answer for it -->

Use the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) to make your call.

- Who saves time when a bot handles questions?
- Who loses money if the answer is wrong?
- What would help a passenger check the answer?
- Who can fix it when the policy changes?
