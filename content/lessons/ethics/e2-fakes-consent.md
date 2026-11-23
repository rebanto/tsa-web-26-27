---
id: e2-fakes-consent
section: ethics
order: 2
title: "Fakes, consent and synthetic media"
status: shipped
because: [learning-from-data]
takeaway:
  howItWorks: "A voice model can reuse patterns learned from recordings to generate new speech that resembles a speaker. Caller ID is a separate signal about a phone number."
  so: "Ask what the speaker agreed to and verify the message through an independent channel before acting or passing it on."
  sources: [fcc-lingo-2024, nist-genai-profile-2024, jia-2018-speech]
figure:
  number: "4.12"
  title: "Investigate the message and its permission"
  interaction: investigate
  composition: case-fold
  demo: false
  config:
    steps:
      - heading: "Classroom scenario · a draft announcement"
        fact: "A fictional school club wants an audio announcement in a student's voice. The student agreed to record one announcement for tomorrow's meeting. The club wants to use the file to generate reminders for the rest of the year."
      - heading: "Check the permission"
        fact: "Permission to play one recording for one meeting covers a particular message and audience. Generating new speech would let the club put different words in the student's voice. Ask about the new purpose, audience, time limit and who could stop future use."
      - heading: "Check the message"
        fact: "A classmate forwards a clip saying the meeting moved. A familiar voice is a clue, but you can check the current message against the club's official calendar or ask its organizer through a channel you already use."
      - heading: "Real case · the New Hampshire primary"
        fact: "On January 21, 2024, two days before the New Hampshire Democratic primary, voters received calls using a generated imitation of President Joe Biden's voice to discourage voting in that primary. The calls displayed a number associated with someone else."
      - heading: "What the FCC investigated"
        fact: "Lingo Telecom completed 3,978 calls and gave them its highest level of caller ID attestation. That attestation concerns the calling number. It does not establish who spoke or whether the message was true."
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

A club member agrees to record one announcement. Later, the club wants a tool to make new announcements in their voice. What did they agree to, and what would it take to change that agreement?

A voice generator learns patterns from examples of speech. Some systems use a reference recording to pick up traits of a particular voice and use those traits when generating new speech.[@jia-2018-speech] The resemblance can make a message feel familiar even when the apparent speaker never said it.[@nist-genai-profile-2024]

That difference mattered in New Hampshire in 2024. The FCC documented calls that used a generated voice and displayed misleading caller ID just before a primary.[@fcc-lingo-2024] Read the fictional club scenario and the real case in the figure. Use Consent and Verification from the [Five Ethical Lenses](/cheat-sheet/#term-five-ethical-lenses) to examine whose permission matters and what you can independently check.

