# Webmaster 2026–27

## The challenge (exact wording)

> You have been tasked with designing and developing an interactive Artificial Intelligence (AI) learning portal aimed at high school students (grades 9–12). The purpose of this site is to demystify AI by providing a foundational understanding of the technology, showcasing practical tools, and teaching techniques to leverage AI effectively and ethically in an academic setting.

Required:
- at least three distinct learning sections: fundamental AI concepts, practical AI tools and techniques, and ethical AI use
- a gamified interface with progress tracking (for example badges, XP or a progress dashboard)

## How it's actually judged, and what that means for us

1. **The website alone gets you to the semifinal.**
   - Two or more judges score 150 of the 200 points remotely, from your URL, before the conference.
   - The 12 semifinalists are picked on that score alone. The 10-minute interview (50 points) happens only after that.
   - **So:** the site has to explain itself. Nobody will be there to walk a judge through it.
2. **A site behind a login is not judged.**
   - **So:** no account wall anywhere. Progress is saved in the browser and works from the first click.
3. **Each judge is alone.**
   - Leagues, friends, matchmaking and spectating show one person an empty screen.
   - **So:** every competitive feature has to work for a single visitor. Use bots at fixed ratings, ghost runs (recorded attempts by real testers) and leaderboards seeded with those runs, labeled as such. An "invite a friend" screen is a dead end.
4. **Theme Challenges is the heaviest line (×3, 30 points).**
   - The top score needs every required component plus "additional related elements that enhance the final product", with "no unrelated or distracting elements".
   - **So:** more features score more, but only if each one is visibly about learning AI. Off-theme extras cost points.
5. **The required structure isn't optional.**
   - Three distinct sections plus gamification and progress tracking.
   - **So:** each section needs its own content, its own activity and its own proof of skill. One gimmick stretched across all three fails "distinct". The August plan, Blacklight Files, dropped XP and badges outright, which breaks this requirement.
6. **Interactivity and mobile are scored.**
   - The top Graphics and Color score asks that "interactive elements effectively engage the user".
   - The top Function and Compatibility score needs no broken links, correct rendering in current Edge, Firefox and Chrome, and a site usable on mobile.
   - **So:** put interactive pieces in every section, and test on a phone and in Firefox every week.
7. **The deadline freezes the site.**
   - Entries or changes after the mid-May deadline aren't judged, and judging happens some time after it.
   - **So:** the site has to run unattended for weeks:
     - no API key that expires or runs out of credit
     - no free-tier database that pauses when idle (Supabase pauses idle free projects)
     - pinned dependencies
     - an uptime monitor
8. **Live AI on a public site is a liability.**
   - It exposes keys, costs money, hits rate limits, has outages, and answers differently every time.
   - **So:** the core works without a live model:
     - Record real model outputs once and serve them as data, labeled with the model and date.
     - Run small models in the browser for playgrounds.
     - If a server-side model appears anywhere, put it behind a proxy with a spending cap and a cached fallback.
9. **The paperwork is scored and has traps.**
   - The reference page needs four items:
     - every source used
     - written permissions for any copyrighted material
     - the Student Copyright Checklist (PDF, 1 page)
     - the Resources and AI Reflection (PDF, up to 4 pages)
   - Any framework used must be listed on that page.
   - Website builders and content management systems (Wix, Squarespace, Webflow, WordPress and similar) cost a 20% deduction.
   - All pages must be built during this school year.
   - **So:** keep the reference page and the reflection as living documents from day one, and don't reuse code from Zeit.
10. **AI is allowed, but Content is scored on originality.**
    - **So:** write the lesson text yourselves. Generated filler reads as generic, and Spelling and Grammar is its own line.
11. **The interview is about process and research.**
    - The guide stresses "web design methods and practices" and "research for the annual design topic".
    - The top engagement score describes the interview becoming "a conversation about the topic".
    - **So:** start a design log, user-testing notes and a research file now. All six members should be able to discuss AI literacy, not just the site.
12. **Past winners are conventional and complete.**
    - Maitso, the 2025 Nationals first-place site, was a broad, polished restaurant site. It even had a box of test credentials labeled for TSA judges.
    - **So:** novelty isn't required, but completeness and polish are. Taste is what winners usually lack, which makes it our opening.

## How we were thinking wrong

- **We tried to win with a clever premise.** Premise-first ideas turn into metaphors, mascots and "AI-powered" gimmicks. That is where the cringe comes from, and they're fragile in a demo.
- **What wins is a familiar shape done better.** A judge should recognize the kind of product in five seconds. Then it has to be built more completely and with more care than anyone else's.
- **Our approach:** pick a familiar, well-loved shape, make it deep, make it beautiful, and make every feature earn its place on the theme.
- **Steelman before dropping.** Before cutting any idea, write down its strongest version. Drop it only if that version still fails.

## Taste rules

- **Name it last.** Use one plain word or phrase, with no "AI", Quest, Academy, Lab, Hub, Buddy, Genius or "-ify".
- **No visual clichés.** No mascot with feelings, no robots, no sparkles, no purple-to-blue gradients, and not the default look of a component library.
- **Plain copy.** Keep it short and confident. No "unlock", "empower", "journey" or "revolutionize", and no exclamation marks in the interface.
- **Reward skill, not consumption.**
  - Do: ratings that go up and down, personal bests, streaks for practice.
  - Don't: badges for reading a page, confetti for clicking Next.
- **Real content everywhere.** No placeholder text, fake testimonials or invented user counts.
- **Speed is design.** Navigation is instant, every action has a keyboard shortcut, and there are no spinners where the data is local.
- **Restraint.** One typeface family, a restrained palette, and motion only when it explains something.
- **Screenshot test.** Would it look at home next to Lichess, Monkeytype, Linear or Desmos, or next to a school-district portal?

## Direction: your Chess.com idea, done properly

Your notes already point here: puzzles instead of assignments, a count-up timer, a review after each puzzle, and a rating kept separate from XP. Keep that core and drop the parts that need live users or live AI.

**The structure:**
- The puzzle is the basic unit: short, self-contained, scored and reviewed.
- Lessons are short interactive explainers that set up the puzzles. They use Idea 1's predict → manipulate → reveal.

**Fundamentals puzzles:**
- **Next word:** guess a model's most likely next word, then see the real probabilities, recorded from a real model.
- **Tokens:** guess how a word gets split into tokens. A real tokenizer runs in the page.
- **Settings:** tell which outputs came from a low or a high randomness ("temperature") setting.
- **Training data:** train a tiny classifier in the page on examples you choose, then find the example that breaks it.
- **Similarity:** guess which sentences a model considers closest in meaning (precomputed real embeddings).

**Practical puzzles:**
- Pick which prompt produced a given answer (recorded outputs).
- Fix a prompt: choose the edit that produced the better recorded output.
- Spot the made-up citation among real ones.
- Check an AI's math or facts against a source.
- Decide what should never be pasted into a chatbot.
- Choose the right tool for a task: search, a chatbot, a calculator, or none.

**Ethics puzzles:**
- **Case files from real incidents:**
  - COMPAS risk scores
  - Amazon's recruiting tool
  - the Air Canada chatbot ruling
  - AI detectors flagging non-native English writers

  The student makes a ruling, then sees what actually happened.
- **Scenario chains:** facts arrive one at a time and the student re-rates after each one, then sees which fact changed their mind.
- **Write a rule, watch it break:** a class AI policy the student writes is run against a fixed set of cases.

**Gamification and progress (required):**
- a rating for each section that goes up and down, and a rating on every puzzle
- a daily puzzle with a shareable result, streaks, a timed rush mode and personal bests
- a review after each puzzle: the answer, why it's right, and how others answered
- competition for one person: race ghost runs, or play bots at fixed ratings
- a progress page showing rating history, mastery by topic, weakest themes and what to do next

**The judge's path:**
- The first screen hands the judge a puzzle straight away, with no splash page and no sign-up.
- A clearly labeled sample profile shows a full dashboard. The judge's own progress starts empty and fills as they play.
- The top navigation reaches each section, the progress page and the reference page in one click.

**From the earlier notes:**
- **Keep:** puzzles, the count-up timer, post-puzzle review, a rating separate from XP, case files and "write the rule".
- **Drop:**
  - the mascot that gets angry
  - leagues, friends and spectator mode that need real users
  - grading by a live model
  - 3D generation that doesn't serve a lesson

## Open questions

- We haven't read the General Rules section on AI use or the Resources and AI Reflection form yet.
- What are our state conference's deadlines and format?
- Who owns which section?
