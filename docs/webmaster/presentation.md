# Webmaster: presentation

Webmaster has two presentations. The site presents itself to judges who are alone (150 points), and then the team presents itself in a 10-minute interview (50 points, semifinalists only).

## Part 1: the site, judged remotely

Picture the judge: a rating form in one window, our site in the other, and a stack of other sites to get through. Every line on the form should be easy to find within the first few minutes.

### The first five minutes

1. **The home page answers "what is this?" in one plain sentence**, with the three sections' sub-questions (*How does it actually work? · How do you use it well? · What does it change for people?*) visible as their subtitles, shows a **15-second 4-card warm-up** ("Rules or Learned?") right beside/above the **3-section foldout syllabus** with live completion counts (`0 of N` shipped lessons). Nothing buries the three sections below the fold.
2. **Finishing the 4-card warm-up visibly updates Fundamentals progress** within 30 seconds and invites the judge into the rest of Lesson 1—or straight into Tools & Techniques or Ethics in one click.
3. **The header always shows progress** across all three sections, and a running head on every page says where you are and the lesson's check count.
4. **The spine is one click deep.** From any Tools or Ethics lesson, `Why it happens ←` leads back to the mechanism. A judge who follows F3 → T3 → E3 sees the whole idea of the site ([philosophy.md](philosophy.md#the-mechanism-map)) in under five minutes.
5. **A 1-click Sample Student Profile preview (P0)** (`Viewing Sample Progress · Switch back to yours`) shows what months of use look like right away without wiping the judge's own progress.

### Make every rating line findable

| Line | Points | What the judge should find without looking hard |
| --- | --- | --- |
| Theme | 20 | AI on every page, including progress, about and 404 |
| Theme Challenges | 30 | three sections named as the prompt names them, completion tracking, sources on every lesson, extras that are clearly about AI |
| Content | 20 | our own writing, specific and sourced, with no filler |
| Layout and Navigation | 20 | everything one click from the header, and a clear next step on every page |
| Graphics and Color | 20 | interactive pieces in every lesson, drawn graphics, a calm palette with good contrast |
| Function and Compatibility | 10 | no broken links, works on the judge's browser and on a phone |
| Spelling and Grammar | 10 | none found |
| Reference Page | 10 | all four required items, linked in the footer and the header |
| Resources and AI Reflection | 10 | the PDF on the reference page, specific and honest |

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

| Line | Points | What earns it |
| --- | --- | --- |
| Knowledge | 20 | "a thorough understanding of their project and design procedure" |
| Articulation | 10 | a design process told clearly and in order |
| Delivery | 10 | well-spoken, natural, good posture and eye contact |
| Engagement and Participation | 10 | everyone contributes, and it becomes "a conversation about the topic and solution" |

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
- Why are correctness XP and confidence calibration separate? Explain the optional dial, first attempts and the separate confidence log score; never equate XP with model training.
- Why Confidence Checks (calibration) and the Ethics Profile instead of simple quizzes or Elo leaderboards?
- Why no login, and how is progress saved?
- How did you decide what to teach in each section?
- How did you design the Class AI Policy simulator and the Model Matchmaker?
- Why aren't there any live AI features?
- How do you know students actually learn or calibrate better?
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
