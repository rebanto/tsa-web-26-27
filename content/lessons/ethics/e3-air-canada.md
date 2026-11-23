---
id: e3-air-canada
section: ethics
order: 3
title: "Who's responsible? (Air Canada)"
status: shipped
takeaway:
  howItWorks: "The chatbot gave instructions that conflicted with Air Canada's fare policy. The ruling leaves the chatbot's design unknown."
  so: "If you run a support bot, decide who will keep its answers accurate and where it should send people when it can't confirm a policy."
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
        fact: "In November 2022, after their grandmother died, Jake Moffatt asked Air Canada's website chatbot about reduced fares for bereavement travel."
      - heading: "The chatbot gives wrong instructions"
        fact: "The chatbot said a traveler could request the reduced fare within 90 days of the ticket's issue date, even after flying. The page it linked to said the policy excluded requests made after travel."
      - heading: "Moffatt requests the discount"
        fact: "Moffatt relied on the chatbot when booking two flights and applied within 90 days. Air Canada acknowledged the chatbot's words were misleading. The parties could not resolve the refund request."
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
    outcome: "On February 14, 2024, Tribunal Member Christopher C. Rivers found Air Canada liable for negligent misrepresentation. He described the airline's defense as effectively treating the chatbot as a separate legal entity. The order in paragraph 44 was CA$812.02 ($650.88 in damages, $36.14 in pre-judgment interest, and $125 in tribunal fees)."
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

You're buying a ticket to get to a funeral. The airline's chatbot says you can ask for a lower fare after you fly. The policy page it links to says the opposite. Which answer would you trust while you're trying to book?

That's what Jake Moffatt faced in [*Moffatt v. Air Canada*](/references/#moffatt-v-air-canada-2024). The timeline follows the advice, the bookings and the request for a discount. Make your call before opening the outcome.

Use the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) to work through your choice. Who saves time when a bot handles questions, and who loses money when the answer is wrong? What would let the passenger know an answer needs checking? Who can fix it if a policy changes?

The [decision](/references/#moffatt-v-air-canada-2024) describes the reply and its effect on Moffatt. It leaves open how the chatbot produced the words. If a support bot uses a language model to predict the next piece of text, it can assemble a convincing policy answer without checking the policy. The cost to the passenger comes from relying on the wrong instructions, whatever produced them.
