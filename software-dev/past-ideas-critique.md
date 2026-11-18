# Past ideas: what to keep, what to drop

Every idea below is judged against the 2027–28 rating forms and against how each event is actually judged:

- **Webmaster:** judges review your URL remotely before the conference. Anything behind a login is not judged.
- **Software Development:** a 7-minute live demo on battery power with no Wi-Fi provided. 30 of the 160 points go to explaining code the judges pick.

## Verdicts

| Idea | Verdict | In one line |
|---|---|---|
| CONNECT (SD) | Drop | Fundraising, not learning, and the impressive part isn't your code |
| Idea 1: self-discovery portal | Keep as a style | A good way to teach, not a product |
| Master Feature Plan | Cut most of it | Most features need other players or an AI grader |
| ChatGPT ethics thread, ending in Audit Room | Keep three verbs | It renamed the same loop every round |
| August loops (Blacklight Files and others) | Drop | Built on invented premises, and skips a required feature |

## CONNECT

- **Off theme.** The SD theme is how people learn, teach, practice or develop skills. CONNECT's user donates. The "learning" (psychological distance) is something they experience but never practice or show. Judges score how well the problem "relates to the theme".
- **Borrowed complexity.** The wow factor is Gaussian splatting, which is other people's research code. The code judges would quiz you on is a 3D viewer, a dashboard and a payment form.
- **No live demo.** You can show a splat you made earlier, but you can't capture and reconstruct one live on a laptop battery without Wi-Fi.
- **Ethics and dependency.** Filming people in crisis for donors invites the consent and dignity criticism charity marketing already gets. The project would also run on a nonprofit's schedule, not yours.
- **Keep:**
  - the plan to prove it works with real people before the conference
  - "one person, not a statistic", which is a strong opening for any presentation

## Idea 1: self-discovery, 3Blue1Brown-style

- **Right principle.** Predict, manipulate, then reveal is good teaching. It matches the Webmaster form ("interactive elements effectively engage the user").
- **Not a product.** It describes how lessons feel, not what the site is. Each "rediscovery" is a hand-built animation, which is the most expensive content to make. A judge clicking through won't spend the minutes rediscovery needs.
- **Keep:** as the house style for lessons, whatever the site turns out to be.

## Master Feature Plan

- **Needs other people.** Leagues, friends, Elo matchmaking, 1v1 "full mutual visibility", spectator mode and "see others' ratings" all show a lone judge an empty screen. An Elo rating with no other players means nothing.
- **Needs an AI grader.** Prompt Golf, Attack/Defend, Deceive/Detect and the "Engine" track all need a live model to judge free text. That means an API key on a public website, running costs, and different results on every run.
- **Wrong facts in the core lessons.**
  - "Perceptron → ELIZA → Markov chain" is out of order: Markov chains date from 1906, before both.
  - "Training data determines everything" is false.

  Generated content needs a human check before it ships.
- **Starts from tools, not learners.** "Use 6 Astra somehow" starts from a tool. "Poach the Google AI Quest" starts from a competitor that is free and polished. You can't out-produce Google, only out-think it.
- **Keep** (all single-player):
  - puzzles instead of assignments, with a post-puzzle review
  - a count-up timer
  - a rating kept separate from XP, earned against bots
  - Write the Rule, Watch It Break
  - real case files and scenario chains

## The ChatGPT threads

- **It followed pressure, not evidence.** The ethics thread went Ship It or Kill It → Break the Algorithm → Leak Lab → Citation Contagion → The Same Essay → AI Mirror → Audit Room. Along the way it dropped one idea and then brought it back. Each "think harder" produced a new name for a similar loop.
- **Its research didn't change the plan.** It found Teach Bob, Reasonate, Prompt Wars, Gandalf and Google AI Quests, then kept features those products already have. A competitor list should kill ideas or reshape them.
- **Too big to judge.** Seven steps (Predict → Experiment → Break → Build → Explain → Compete → Review) spread over six tabs is the shape of a large product. For a judge, that's six places to look.
- **Keep:**
  - Audit Room's trace → challenge → repair
  - a mascot whose test score counts as yours
  - predict before reveal

## The August automated loops

- **Invented premises.** WIN_INJECTION.md claimed the "TSA rubric rewards POLISH over scope" and that judges see "30–50 entries in 2 hours".
  - No line on the form says the first. The 2027–28 Webmaster form rewards "additional related elements", and past winners such as Maitso are broad sites.
  - The second no longer applies, because Webmaster judging now happens remotely before the conference.
- **The prompt produced the outputs.** Your own postmortem found that the injected instructions asked for metaphor-first ideas, so the loops produced forges, shredders and UV lights. It also found the AI judges were easy to game.
- **Blacklight Files breaks a stated requirement.** It promises "No XP, badges, chat tutor, accounts, or multiplayer", but the Webmaster challenge requires gamification and progress tracking. It also pushes all three required learning sections through one gesture, and its "model" is fixed case data with scripted output swaps.
- **Keep** the postmortem's tests:
  - start from a learner's problem
  - build a loop that a worksheet or chatbot can't replace
  - show evidence of mastery
  - be honest about what's simulated

## Lessons for whatever comes next

1. **Read the rating form first.** Several plans optimized things no line scores and missed things that are required or heavily weighted.
2. **Design for the judging room.** Anything that needs other users, a login or the internet scores nothing in front of a judge.
3. **Own the hard part.** If the impressive piece is someone else's API, you can't earn the 30 points for explaining it.
4. **Don't grade with a chatbot.** You can't test it or explain it line by line, which costs points in both events.
5. **New behavior, not a new skin.** If swapping the nouns leaves the same loop, it's the same idea.
6. **Let competitors kill ideas.** If a product already exists, say what yours does that it can't, or drop the idea.
7. **Evidence beats adjectives.** A small pilot with real learners beats any claim on a slide.

---

Sources:
- the team planning doc "TSA Web + SD 2026"
- the ChatGPT project "TSA Webmaster 26-27"
- the August automated idea loops: `WIN_INJECTION.md`, `ideas/overnight_postmortem.md` and `ideas/build_direction.md`
- the 2027–28 Webmaster and Software Development guides
- [Maitso](https://maitso.vercel.app/) (2025 Nationals 1st, Webmaster)
