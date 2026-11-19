# Webmaster: feature spec

Draft. No name yet (it comes last, see [principles](../principles.md)).

Priorities:
- **P0:** without it the entry is incomplete or loses points outright.
- **P1:** what makes it win.
- **P2:** only if there's time.

Each feature lists the rating-form line it earns.

## Site map

| Page | What's on it | Priority |
| --- | --- | --- |
| Home | One sentence saying what this is, the starter lesson ("What counts as AI") playable right there, the three sections as the foldout syllabus with your completion, and a link to the sample profile once it exists (P1). Not a marketing splash page. | P0 |
| Fundamentals, Tools & Techniques, Ethics | Each section's index: lessons in order, its puzzles, its rating and completion | P0 |
| Lesson | An interactive explainer with sources, ending in two or three check puzzles | P0 |
| Puzzles | The rated trainer across all sections: rated, daily and rush | P0 rated, P1 others |
| Progress | The dashboard (see below) | P0 |
| Tool guide | Real tools, compared (inside Tools & Techniques) | P0 |
| Sample profile | A full, clearly labeled example dashboard | P1 |
| About | Who we are, how we built it, our design process and user testing | P1 |
| References | Sources, permissions, the copyright checklist PDF, the AI reflection PDF and every framework used | P0 |
| 404 | On theme, with a way back | P1 |

**Navigation:** every section, Progress and References are one click from anywhere. *(Layout and Navigation ×2, Theme ×2)*

## The three sections

Each section needs its own lessons, its own kind of activity and its own rating, so "distinct" is obvious. **P0 is the first four lessons in each section.** The rest are P1. *(Theme Challenges ×3, Content ×2)*

### Fundamentals: how AI actually works

| Lesson | The interactive part |
| --- | --- |
| What counts as AI | Sort everyday things (a spam filter, a calculator, autocomplete, a thermostat) into rules and learned behavior. |
| Learning from examples | Train a tiny classifier in the page on examples you pick, then find the example that breaks it. |
| Predicting the next word | Guess a model's most likely next word, then see the real probabilities, recorded from a real model. |
| Tokens | Type anything and watch a real tokenizer split it, running in the page. Then guess the splits. |
| Randomness | Move a temperature slider across recorded outputs, then tell low from high temperature. |
| Meaning as distance | Guess which sentences a model considers closest, using precomputed real embeddings, and explore a 2D map of them. |
| Why models make things up | Leads into the checking lessons in Tools & Techniques. |

### Tools & Techniques: using AI well at school

| Lesson | The interactive part |
| --- | --- |
| The tool guide | Real, named tools (general chatbots, search with citations, tools that answer from your own notes, math tools, writing assistants, image generators): what each is good for in school, cost, data use, and a recorded example of each. Then pick the right tool for a task, including "none". |
| Prompts that work | Pick which prompt produced a recorded answer, then choose the edit that improves a weak one. |
| Studying with AI, not instead of it | Compare "write my summary" with "quiz me on this" using recorded outputs, and decide which one helps you learn. |
| Checking the output | Spot the made-up citation among real ones, and check an answer's math or facts against a source. |
| What not to paste | Decide which of a set of messages are unsafe to send to a chatbot. |
| Citing and disclosing AI use | Build a correct citation using MLA and APA's published guidance, and decide what a teacher's disclosure rule requires. |

### Ethics: real cases, your call

| Lesson | The interactive part |
| --- | --- |
| Bias in the data | Case files: COMPAS risk scores and Amazon's recruiting tool. Make a ruling, then see what happened. |
| Who's responsible | Case file: the Air Canada chatbot ruling (2024). |
| False accusations | Case file: AI detectors flagging non-native English writers (Liang et al., 2023). Scenario chain: facts arrive one at a time and you re-rate after each. |
| Where's the line at school | Scenario chains on academic integrity: which uses are fine, which aren't, and which depend on the class. |
| Fakes and consent | Case file: the 2024 New Hampshire robocall that faked a candidate's voice. |
| Write your class's AI policy | A structured rule builder: choose what's allowed, for which tasks, with what disclosure. Your policy is run against a fixed set of cases, and you see which ones it handles badly. |

Every case file links to its primary sources (the ruling, the study, the reporting).

## Puzzles

**Types** (stored as data, with no code per puzzle):
- multiple choice
- ranking
- estimate on a slider
- click the sentence in a passage
- ruling with a reveal
- scenario chain

**Each puzzle records:** id, section, theme, type, prompt, payload, explanation, sources, and, where a model was involved, which model and when. Factual checks also record the answer and a rating. Ethics rulings record the real outcome and the strongest counter-argument instead, and aren't rated.

**After every puzzle:** for factual checks, the answer, why it's right and the source. For Ethics rulings, what actually happened and the strongest argument against the student's ruling, with no right or wrong; Ethics completion and rating come from its factual checks. Factual checks also show how testers answered ("62% of 23 testers picked B, March 2027"). These answer splits come from playtests with chapter members and friends, are shipped with the site, and are labeled with the count and the date. A puzzle answered by fewer than 10 people shows no split. A live database would add nothing for a judge who's alone, and it's one more thing that can break.

## Gamification and progress

| Feature | Rule | Priority | Line |
| --- | --- | --- | --- |
| Completion | A lesson is complete when its checks are passed. Each section shows a count out of its full lesson count ("1 of 7") with a bar, and the header shows all three. | P0 (required) | Theme Challenges |
| XP | Earned by completing lessons and solving puzzles. It measures how much you've done. | P0 | Theme Challenges |
| Section ratings | Glicko-2, moving up and down. They measure skill, separately from XP. | P0 | Theme Challenges, Content |
| Badges | About 15, each for something real ("finished Fundamentals", "1600 in Ethics", "10 fake citations caught", "beat the 1800 bot", "7-day streak"). Drawn by hand in the site's style. | P1 | Graphics, Theme Challenges |
| Daily puzzle | One a day, with a shareable text result | P1 | |
| Rush | Three minutes, as many as you can | P1 | |
| Bots | Opponents at fixed ratings. A bot's chance of answering correctly comes from its rating against the puzzle's rating. | P1 | |
| Ghost runs | Recorded rush runs by us and chapter members, labeled as such | P2 | |
| Progress page | Completion by section, XP, rating history, mastery by theme, weakest themes, badges, and what to do next | P0 | Theme Challenges, Graphics |

**Sample profile:** a full dashboard, clearly labeled as sample data, so a judge sees what months of use look like. The judge's own progress starts empty and fills as they play.

## Technical plan

- **Static site** on a host that doesn't sleep. No server is needed for P0.
- **Progress** is stored in the browser, with an export and import code so it can move between devices.
- **Recorded model outputs** are JSON files made by a script in the repo, run once. Each is labeled with the model and the date.
- **In the browser:**
  - a real tokenizer (a JavaScript port)
  - a tiny classifier we write ourselves, so it can be explained in the interview
  - precomputed embeddings
- **No live AI in P0.** If any is added later: a proxy with a spending cap and a cached fallback.
- **Framework:** to be decided, and listed on the References page whatever it is.

## Quality bar

These lines are easy points to lose. *(Function and Compatibility, Spelling and Grammar, Graphics and Color)*

- **Links:** an automated link and image checker runs on every deploy.
- **Browsers:** Chrome, Firefox, Edge and Safari, plus a phone, every week.
- **Accessibility:** WCAG AA contrast, everything usable from the keyboard, reduced motion respected, and labels for screen readers.
- **Speed:** the first page loads fast on school Wi-Fi, and nothing loads that the page doesn't use.
- **Writing:** we write the text, two people review every lesson, and every page gets a spelling and grammar pass. Aim for a ninth-grade reading level.

## Not building

- accounts or a login of any kind
- leagues, friends or spectating
- grading by a live model
- a chatbot "tutor"
- a mascot that talks or gets angry
- 3D that doesn't serve a lesson

## Milestones

Dates depend on the Georgia state conference, which we still need to look up.

1. **The skeleton:** site map, design system, the puzzle engine, completion and XP, one lesson per section. Deployed, with the link checker running.
2. **All P0 lessons and the tool guide.** First playtest with chapter members.
3. **Ratings, badges, the progress page and the sample profile.** A second chapter playtest, collecting answer splits.
4. **Georgia state conference.**
5. **P1 lessons, a polish pass, the reflection and the reference page finished.** Freeze before the mid-May deadline.
