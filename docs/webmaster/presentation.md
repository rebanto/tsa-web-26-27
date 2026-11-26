# Webmaster: presentation

Webmaster has two presentations. The site presents itself to judges who are alone (150 points), and then the team presents itself in a 10-minute interview (50 points, semifinalists only).

## Part 1: the site, judged remotely

Picture the judge: a rating form in one window, our site in the other, and a stack of other sites to get through. Every line on the form should be easy to find within the first few minutes.

### The first five minutes

1. **Home** (/): read the promise, inspect the recorded Paris example and start Lesson 1. The course list shows three parts with subtitles and live lesson counts. The warm-up below it gives a score after four cards.
2. **Follow the spine:** F3 shows the next-token distribution for Paris and Mars. T3 asks whether the model's Neptune claims hold up. E3 asks who should answer for an airline chatbot's advice and specifies what the tribunal record does not establish.
3. **Open Progress** (`/progress/`): view completion, XP, the Ethics profile and badges. Preview the labeled sample profile, then switch back to your own history.
4. **Open References** (`/references/`): find sources, frameworks, fonts, the Work Log and the paperwork status.

### Make every rating line findable

Official Webmaster rating form, [guide pp. 399–401](../rules/hs-webmaster-guide-2027-2028.pdf#page=3). The [QA log](qa-log-2026-11.md) distinguishes verified browser behavior from pending real-device and human checks.

| Official preliminary line | Max | Where to show it and what remains |
| --- | ---: | --- |
| Go/No Go · accessible and functional URL | Gate | [Production Home](https://tsa-web-26-27.vercel.app/) opens directly in a clean session. Use Start lesson 1 and follow Up next. Confirm the submitted URL and repeat the public check after deployment freeze. |
| Theme | 20 | Home introduces AI literacy. The three section pages keep the theme visible. Progress shows completion, XP and how Ethics judgments change, Cheat Sheet collects lesson takeaways, and 404 relates a wrong address to checking a generated link. |
| Theme Challenges | 30 | Home and the three section indexes establish the required progression. Try F2's classifier, T1's tool comparisons and E4's policy stress tests. Progress tracks completed modules and adds XP, skill badges and the Ethics Profile. WP7 still needs to test whether students learn and transfer the skills. |
| Content | 20 | F3 explains tokenization with one FLORES-200 example in four languages. T3 combines a recorded answer with NASA and paper evidence. E1 distinguishes two detector studies and E3 ties its scenario to the tribunal ruling. The Work Log and reflection disclose where agents wrote and revised content. |
| Layout and Navigation | 20 | Start and Continue on Home, shared numbered course rows on Home, section pages and Progress, running heads, Up next at the end of lessons, skip link and phone tabs. Try both spine paths with a first-time reader. |
| Graphics and Color Scheme | 20 | F2 displays a working decision boundary and F3 plots recorded probabilities. Color states are also named or marked with symbols. Check the tablet and phone layouts by hand. |
| Function and Compatibility | 10 | The production and local browser results, keyboard tests, link scan and mobile Lighthouse are recorded in the QA log. Physical iOS Safari, Android Chrome and school Chromebook checks are pending. |
| Spelling and Grammar | 10 | CI spell-checks lesson and site files. Read Home, the eleven lessons and the supporting pages for meaning, tone and awkward sentences during the WP7 content lock. |
| Reference Page | 10 | References groups lesson and site citations and documents frameworks, libraries and fonts. It links the Plan of Work Log. The signed one-page checklist, applicable written permissions and final reflection PDF are still pending. |
| Resources and AI Reflection | 10 | The [reflection draft](ai-reflection-draft.md) identifies tools, activities, checks, tradeoffs and outstanding human verification. The team and advisor must finalize the official form, export to PDF (four pages maximum) and publish the approved copy on References. |

The form records a 150-point preliminary subtotal and a 50-point semifinal subtotal, with any applicable rules deductions recorded by judges. Confirm the event edition, General Rules, GenAI use, paperwork, Georgia submission and interview attire with the advisor.

### What loses a remote judge

- a slow first load or a blank screen while scripts load
- a layout that breaks at their window size
- any broken link, image or 404
- a typo on the home page
- anything that looks like it needs a login, even a "Sign in" button that's optional
- a page that's obviously unfinished

Before the deadline, have three people who've never seen the site judge it with the actual rating form, alone and timed. Fix whatever they miss or misread.

## Part 2: the interview

The format, from the guide: up to 10 minutes, up to six team members, two or more judges.

| Official semifinal line | Max | Interview evidence |
| --- | ---: | --- |
| Knowledge | 20 | Walk the F3 → T3 → E3 spine and explain why XP counts only a correct first answer. Show the recording's provenance and name one limit of the evidence. |
| Articulation | 10 | Use the dated decisions and one-page summary in the [interview pack](interview-pack.md) to tell the sequence from research to build, review and testing. Add one documented change from WP7. |
| Delivery | 10 | Rehearse the 90-second opening, check time, record a mock and review whether speakers are clear, natural and make eye contact. |
| Engagement and Participation | 10 | Assign and rotate roles, hand off by name, have everyone explain one real design choice and give judges room to ask follow-ups. |

### Roles

Split these areas among whoever is in the room, so everyone has something substantive to say:
1. Fundamentals content
2. Tools & Techniques content
3. Ethics content
4. Engineering: architecture, performance, accessibility
5. Design: visual system, user testing
6. Research and process: sources, the AI reflection, how we planned

Everyone can still answer the basics about every area.

### The opening (90 seconds, if they invite one)

Who we are, the problem (students use AI every day without knowing how it works, so its behavior looks like magic, and so do its failures), the idea (every behavior has a mechanism: we teach the mechanism first, then show how good use and good judgment follow from it), what we built, and one thing user testing changed. End with a handoff, not a summary.

### Turning questions into a conversation

- Answer, then add one specific story from testing or research ("Three testers trusted the fake citation because it had a page number").
- Ask the judges something back now and then ("Does your school have an AI policy yet?").
- Be honest about tradeoffs: say what we cut and why.

### Questions to prepare

- What's the one idea behind the site, and how do the three sections connect?
- How is XP counted? Explain first attempts and the flat Ethics amount; never equate XP with model training.
- Why did you remove the "how sure are you?" questions and the calibration chart? (Retired Nov 24–25; see the [decisions](decisions.md).) Suggested answer: "Early versions asked you to rate how sure you were before each answer and charted your calibration. When we reworked the lessons to cut clutter, every check went down to one question about the mechanism, and the confidence step was the first thing to go. Predictions still make you commit before you see the answer, and XP depends only on whether you were right."
- Why the Ethics Profile instead of simple quizzes or Elo leaderboards?
- Why no login, and how is progress saved?
- How did you decide what to teach in each section?
- How did you design the Class AI Policy simulator and the Model Matchmaker?
- Why aren't there any live AI features?
- How do you know students actually learn?
- Why mobile first, and how did you test phones (`360`/`390px`, real devices), accessibility, and school Chromebooks (`1366×768`)?
- What was hardest to teach about AI ethics?
- What would you change with more time?

### Delivery

- **Official TSA dress code** (20% penalty if wrong): royal blue TSA shirt, gray or black dress pants/skirt (no jeans, leggings, cargo pockets, or shorts), black dress shoes + dark socks (no sneakers or boots).
- No reading. Short answers first, then detail if they want it.
- Hand off by name, and nobody answers twice in a row while others haven't spoken. Remap the 6 roles above if fewer than 6 students compete.
- Bring a **printed 1-page design-log and playtest summary** as backup alongside a laptop (confirm laptop permission with the coordinator—interview rooms often lack Wi-Fi).

### Rehearsal

- Mock interviews with teachers playing judges. Record them and watch them back.
- Rotate who answers each question so no one becomes the only voice on a topic.
- Run full ten-minute mocks, plus short ones where judges ask only two questions.
