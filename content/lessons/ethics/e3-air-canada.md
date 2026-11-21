---
id: e3-air-canada
section: ethics
order: 3
title: "Who's responsible? (Air Canada)"
status: draft
predict: "Read the case facts in order and weigh who should answer when a company's support chatbot states a false refund policy."
takeaway:
  howItWorks: "Draft takeaway (human-written before shipping): neither the ruling nor Air Canada states how the bot worked under the hood, though its confident wrong answer echoed how automated systems generate plausible text without checking real rules."
  so: "Draft takeaway (human-written before shipping): whoever deploys an AI tool on their site stays responsible for what it tells customers."
  sources: [moffatt-v-air-canada-2024]
because: [next-token-probability]
figure:
  number: "4.13"
  title: "Case Docket: Moffatt v. Air Canada (2024 BCCRT 149)"
  composition: case-fold
  demo: false
  config:
    steps:
      - heading: "Passenger asks about bereavement fares"
        fact: "After his grandmother passed away, Jake Moffatt used Air Canada's website support chatbot to ask how bereavement fare discounts worked."
      - heading: "The chatbot gives wrong instructions"
        fact: "The bot told Moffatt he could book regular-fare tickets right away and apply retroactively for a bereavement refund within 90 days—even though the linked Air Canada webpage stated retroactive claims were not allowed."
      - heading: "Air Canada's 'separate legal entity' defense"
        fact: "Air Canada denied the refund and argued before British Columbia's Civil Resolution Tribunal that the airline should not be liable because the chatbot was a separate legal entity responsible for its own actions."
checks:
  - id: e3-ruling-liability
    type: ruling
    theme: accountability
    prompt: "Who should be legally and ethically responsible when a company's official support bot contradicts a linked policy page?"
    payload:
      options:
        - "Air Canada is responsible for what its official website bot states"
        - "The passenger is responsible for clicking and checking the linked policy page"
        - "Both share responsibility"
      newEvidence: "The chatbot sat inside Air Canada's official support interface, and Moffatt relied on it while booking urgent family travel."
    explanation: "Weigh who controls the tool, who benefits from automating support, and what a reasonable user expects when an official company site answers a question."
    sources: [moffatt-v-air-canada-2024]
    outcome: "On February 14, 2024 (Moffatt v. Air Canada, 2024 BCCRT 149), Tribunal Member Christopher C. Rivers ruled Air Canada liable for negligent misrepresentation, rejected the 'separate legal entity' argument, and awarded CAD $812.02 total ($650.88 damages, $36.14 interest, $125.00 tribunal fees)."
    lenses: [benefits-costs, disclosure, verification]
    counterArgument: "Supporters of shared responsibility note that the chatbot included a direct link to the written policy page—raising the question of how much verification users must still do when reading automated summaries."
  - id: e3-ruling-disclosure
    type: ruling
    theme: accountability
    prompt: "If a school or business deploys an automated support bot, what disclosure or guardrail should be required?"
    payload:
      options:
        - "Human verification before stating binding policy or money rules"
        - "A warning banner alone saying the bot may make mistakes"
        - "Restrict the bot to links only, with no generated policy promises"
    explanation: "Compare a disclaimer banner against structural limits on what an unverified bot is allowed to answer."
    sources: [moffatt-v-air-canada-2024]
    outcome: "The tribunal held that Air Canada failed to take reasonable care to ensure its chatbot was accurate—a disclaimer alone did not shift legal responsibility onto the passenger."
    lenses: [benefits-costs, consent, disclosure, verification]
    counterArgument: "Strict human review of every answer defeats the speed and 24/7 availability that make automated support useful; defenders argue clear UI warnings plus links strike a workable balance for routine questions."
sources: [moffatt-v-air-canada-2024]
terms: ["Five Ethical Lenses"]
---

*Draft outline — teammate-written ~250-word case narrative and primary ruling check required before flipping `status` to `shipped`.*

In *Moffatt v. Air Canada* (2024), a passenger relied on an airline website's support chatbot regarding bereavement fares. Neither the published ruling nor Air Canada specifies whether the bot used a language model or scripted rules, making it a clear accountability case regardless of internal architecture.
