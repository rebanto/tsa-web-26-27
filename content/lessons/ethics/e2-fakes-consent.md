---
id: e2-fakes-consent
section: ethics
order: 2
title: "Fakes, consent and synthetic media"
status: shipped
predict: "A familiar voice says your club meeting moved. What would you check first?"
predictChoices:
  - label: "Whether the voice sounds right"
    reply: "What would help you recognize the voice in the club's recording?"
  - label: "Who sent the message"
    reply: "Follow the clip back to its sender, then compare that clue with the call details in the case file."
  - label: "The official club calendar"
    reply: "Look for a separate place to check the message, then see how that approach fits each case."
because: [learning-from-data]
takeaway:
  howItWorks: "A voice model can reuse patterns learned from recordings to generate new speech that resembles a speaker, and caller ID is a separate signal about a phone number."
  so: "Ask what the speaker agreed to, and check a message through a channel you reach on your own before you act on it or pass it on."
  sources: [fcc-lingo-2024, nist-genai-profile-2024, jia-2018-speech]
figure:
  number: "4.12"
  title: "Investigate the message and its permission"
  interaction: investigate
  composition: case-fold
  demo: false
  config:
    steps:
      - heading: "Classroom scenario: a draft announcement"
        fact: "A made-up school club wants an audio announcement in a student's voice. The student agreed to record one announcement for tomorrow's meeting. Now the club wants to use the file to generate reminders for the rest of the year."
        decision:
          prompt: "The club needs a reminder for next week. What would you do?"
          choices:
            - label: "Ask the student about a new recording"
              reply: "The student gets to decide whether to read the new words. The club needs time to arrange another recording."
            - label: "Ask to generate a series of reminders"
              reply: "The club could save recording time. The student would need to decide which scripts and audiences they're willing to agree to."
            - label: "Ask another club member to read it"
              reply: "The club can share a reminder without reusing the first student's voice. The new reader gets their own say."
      - heading: "Check the message"
        fact: "A classmate forwards a clip saying the meeting moved. A familiar voice is a clue, not proof. Check the club's official calendar, or ask the organizer through a channel you already use."
      - heading: "Real case: the New Hampshire primary"
        fact: "On January 21, 2024, New Hampshire voters got calls in a generated imitation of President Joe Biden's voice. The calls tried to discourage voting in the state's Democratic primary two days later. They showed a number linked to someone else."
        source: fcc-lingo-2024
      - heading: "What the FCC investigated"
        fact: "Lingo Telecom completed 3,978 calls and gave them its highest level of caller ID attestation. That attestation is about the calling number. It does not show who spoke or whether the message was true."
        source: fcc-lingo-2024
checks:
  - id: e2-ruling-permission
    type: ruling
    theme: synthetic-media
    prompt: "The club wants to generate reminders using a student's voice. How should it proceed?"
    payload:
      options: ["Ask for separate permission for each script before sharing", "Ask for permission for a defined series with an easy way to withdraw", "Have club members read each reminder"]
      newEvidence: "The student agreed to the first recording because it was for one meeting. The new reminders would go on a public club account."
    explanation: "Weigh who gains time, who gets control of the words and how the student could withdraw permission."
    sources: [nist-genai-profile-2024, fcc-lingo-2024]
    outcome: "The FCC documented the use of an imitation voice in the election calls. NIST recommends giving people ways to withdraw consent for use of their data. The club scenario is fictional."
    lenses: [consent, disclosure, benefits-costs, substitution, verification]
    counterArgument: "Approval for each script gives the speaker control of each message but may delay routine notices. A limited series can reduce that cost if the speaker understands where the audio will go and can stop further use."
  - id: e2-ruling-verification
    type: ruling
    theme: synthetic-media
    prompt: "What would you do first if a familiar voice called and told you a voting plan had changed?"
    payload:
      options: ["Check the official election office through a number I already trust", "Ask a trusted person to verify the message with me", "Pause and wait for an update through an official channel"]
      newEvidence: "The caller ID appears to match a familiar local contact. The FCC documented spoofed caller ID on the New Hampshire calls."
    explanation: "Consider how to verify the content of the message with an independent source while there is still time to act."
    sources: [fcc-lingo-2024]
    outcome: "On August 21, 2024, the FCC adopted a consent decree under which Lingo Telecom agreed to a caller ID compliance plan and a $1 million civil penalty."
    lenses: [consent, verification, disclosure, benefits-costs, substitution]
    counterArgument: "Waiting for an official update can avoid spreading a rumor, but a deadline may pass. Checking directly costs effort and can resolve the question sooner."
sources: [fcc-lingo-2024, nist-genai-profile-2024, jia-2018-speech]
terms: ["Five Ethical Lenses"]
---

<!-- step: The case -->

A school club wants to reuse a student's recorded voice. Later, a familiar voice tells you the meeting moved. When can you reuse a voice, and when can you trust one?

<!-- step: Decide what the club can reuse -->

1. Compare what the student agreed to with what the club now wants. Pick how to handle the next reminder.
2. Follow a forwarded clip and decide how you'd check it.
3. Open the New Hampshire case. See what caller ID could tell voters.

<!-- figure -->

<!-- step: Trace where the voice came from -->

A voice generator learns patterns from examples of speech. Some systems pick up traits from a recording and use them to make new speech.[@jia-2018-speech] A message can sound familiar even when that person never said it.[@nist-genai-profile-2024]

The New Hampshire calls used a generated voice and misleading caller ID just before a primary.[@fcc-lingo-2024] Check a message through a source you can reach on your own.

<!-- step: Check the scope of consent -->

Permission to play one recording at one meeting covers that message and that audience. Suppose the club wants new words in the student's voice. Ask what the words will be and who will hear them.

Ask how long the club can use the clips and who can stop future use.

Use Consent and Verification from the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) to make your ruling.
