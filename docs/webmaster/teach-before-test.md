# Teach before test

Audit, 2026-11-25, at the team lead's request: *"make sure all the concepts are actually taught interactively before being tested on."* For every check in all 16 lessons, this page names the concept the check tests and the interactive moment on the lesson's experience page that teaches it first. Each gap gets a flag and a concrete teaching moment. Read it as someone who has never visited the site: they open a lesson, play with it, and answer the checks. Could they answer from what they *did*, not just from what they read?

Builds on Aman's rework ([PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53): one experience page per lesson in `src/experiences/`, the Human or AI? game and the skill puzzles). It adds to those pages; it doesn't replace them.

**Hard constraints for every proposal.** No live AI in the browser: only recorded, provenance-labeled outputs or real deterministic mechanisms running in the page. No new model captures in this pass. Every factual claim needs a source in the registry. No invented numbers. Built phone-first at 360px ([mobile.md](mobile.md)). The shape follows the job ([philosophy.md](philosophy.md#each-feature-gets-the-interaction-its-job-needs)): predict first only where the surprise is the lesson.

**Key.** ✅ taught interactively before the check · 🟡 partly: the concept is there but only in prose, or the interaction teaches a neighbor of it · 🔴 gap: nothing on the page does it before the check · 🛠 built in this PR

## Summary

| Lesson | Checks | Status | Built here | Highest-value follow-up |
| --- | --- | --- | --- | --- |
| F1 Rules, learned & 3 eras | 2 | ✅ 🟡 | — | Bring a sort warm-up back (the rework dropped it) |
| F2 Train & break a classifier | 2 | ✅ ✅ | — | Teach Bob (a wow piece, not a gap) |
| F3 Tokens, next word & hallucinations | 2 | ✅ ✅ | 🛠 Generation loop on the Mars reply | — |
| F4 Context window | 2 | ✅ ✅ | — | — |
| F5 Temperature (draft; experience in PR #54) | 2 | ✅ ✅ | — | Apply the Details sheet after #54 merges |
| T1 Tool guide & matchmaker | 3 | ✅ 🔴 ✅ | — | An "assignment rule" filter that can say Use no AI |
| T2 Prompts & studying | 2 | 🛠 🟡 | 🛠 Prompt golf | A balance-scale step for the recall check |
| T3 Hallucination autopsy | 2 | ✅ ✅ | — | — |
| T4 Model detective | 2 | ✅ 🔴 | — | A redaction bench |
| T5 Prompt injection (draft) | 2 | ✅ ✅ | — | Prompt Wars on the recorded grid (wow) |
| E1 False accusations | 2 | ✅ 🟡 | — | Evidence locker sort |
| E2 Fakes & consent | 2 | ✅ ✅ | — | — |
| E3 Air Canada | 2 | ✅ 🟡 | — | Replay Moffatt's question through each safeguard |
| E4 Class AI policy | 2 | ✅ ✅ | — | — |
| E5 Bias in the data | 2 | ✅ ✅ | 🛠 Program the car (Moral Machine pairs) | — |
| E6 Energy & privacy receipt | 2 | ✅ ✅ | — | — |

33 checks: 26 ✅ before this PR, 5 🟡, 2 🔴. This PR closes the T2 prompt-context gap (🟡 → 🛠). It also adds interactive depth to F3's hallucination step, where the station was prose-only, and to E5's fairness ruling. That leaves 4 🟡 and 2 🔴 for follow-up agents, listed under [Follow-up](#follow-up-for-the-next-agents).

## Clutter: the Details sheet (built)

New visitors had to wade through *How this works* panels, source lists, provenance metadata (hashes, capture settings) and glossary links that sent them to another page, all in the middle of the activity. These now live in one **Details** sheet per lesson (`src/components/lesson/LessonDetails.astro`):

- It's a native modal `<dialog>`: a bottom sheet on phones and a side sheet from 900px, reusing the shared `.sheet` styles. The browser traps focus and makes the page behind inert. Esc, the Close button and a tap outside close it, and focus returns to whatever opened it. Under reduced motion it appears without sliding in.
- A **quiet, consistently placed control**: `Details`, at the right end of the running head (the breadcrumb line) on every experience page. In-flow pointers open it at the right section: "How this works" where a panel used to be, "Sources (n)" at the end, each recording's **Recorded from … on …** label (which stays visible in the lesson) and glossary links to a term the lesson lists.
- Live parts of a figure (F2's current weights, F3's merge trace and token bytes) move in through `DetailsPortal` and stay live.
- Without JavaScript the sheet renders as a plain section at the end of the page and every pointer is a working anchor link. Nothing is deleted; it's one tap away.
- Left in place on purpose. Margin source markers stay inline, because every claim needs its source beside it ([philosophy.md](philosophy.md#3-answers-come-to-you)). Chart-as-table alternatives (F2 "Show as table") stay next to their chart for screen-reader and keyboard users. F2's figure enlarge control stays in its toolbar. The E1 authorship game's provenance is excluded from the sheet so it can't give answers away. *Why it happens* / *Where this shows up* links stay visible because the philosophy requires the mechanism link in the lesson.

## Lesson by lesson

### F1 Rules, learned & 3 eras

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f1-check-era`: which demo fills a fixed template? | A rule-based system turns input into output with hand-written templates. | Era 1 of `F1EraTimeline`: type into the ELIZA-style chat and watch "I am …" fill a template. | ✅ |
| `f1-check-sort`: sort calculator, spam filter, ELIZA, keyboard predictor | Rules vs. learned from examples, generalized to tools the learner hasn't seen. | ELIZA (rules) and the Markov chain ("change the paragraph and the same counting rule gives a different table") teach the distinction. The rework dropped the old sort warm-up (`F1ErasDemo`, still used only by `LessonView`). The experience never practices applying the distinction to an everyday tool before the check asks for it. | 🟡 |

**Fix for `f1-check-sort` (follow-up): "Swap the examples."** Give two machines the same new input and let the learner change one thing about each. Edit ELIZA's rule list and its reply changes only where a rule matches. Swap the Markov chain's paragraph and every reply changes. That's the test the check needs: *if you change the examples, does the behavior change?* Then a three-item warm-up sort using items **not** in the check (`F1_SORT_EXAMPLES` already has the thermostat). Borrows **Google's AI Quests**, where students gather data and build models to see how their decisions change the outcome ([Google Research](https://research.google/ai-quests/intl/en_us/about); [Stanford Accelerator for Learning](https://acceleratelearning.stanford.edu/story/stanford-and-google-develop-ai-educational-game-for-teens)), but on our two real in-browser machines. It teaches the mechanism (where behavior comes from) instead of the labels.

### F2 Train & break a classifier

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f2-check-wrong-labels` | A model fits the labels it's given, wrong ones included; the fence moves toward them. | Break It → **Mislabel**: predict, run 20 times, watch the fence move and the held-back score drop. Tapping a dot and flipping its label does the same one point at a time. | ✅ |
| `f2-check-overfit` | Training accuracy says little; only held-back examples show how it does on new ones. | Break It → **Overfit** (6 headlines, curved fence), with training and held-back scores side by side. | ✅ |

**Wow follow-up (not a gap): "Teach Bob."** Start an untrained classifier ("Bob") at zero weights. The learner labels headlines one at a time from a shuffled deck, and Bob's fence redraws after each label using the same logistic regression (`src/figures/classifier.ts`). After 8 labels Bob takes a quiz on the held-back headlines and gets a report card: training score vs. quiz score. A "sabotage" button lets the learner teach Bob a few wrong labels on purpose and watch the quiz score respond. Borrows **Teach Bob**: the learner teaches an AI and the AI's performance reflects the teaching. It fits F2's mechanism exactly: the fence *is* the labels you gave. Uses the team-written sample headlines (labeled as samples), with no new data.

### F3 Tokens, next word & hallucinations

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f3-check-token-tax` | Token counts depend on the tokenizer, and a language can take more slots with one tokenizer. | Station 2, **Compare languages**: guess the language with the most tokens, reveal the bars, tap a bar for its tiles (real cl100k_base in the browser). | ✅ |
| `f3-check-likely-true` | A next-token probability measures fit to the text so far, not whether a fact was checked. | Station 3, **Predict a token**: the recorded Paris fan. 🛠 **Station 4 (new): the generation loop on the recorded Mars reply.** | ✅ + 🛠 |

**🛠 Built: "Watch a wrong answer get written"** (`src/figures/TokenLoop.tsx`, F3 station 4, which was prose-only). Borrows **Transformer Explainer**'s step-through of next-token prediction ([poloclub.github.io/transformer-explainer](https://poloclub.github.io/transformer-explainer/); Cho et al., [arXiv:2408.04619](https://arxiv.org/abs/2408.04619)). That tool runs GPT-2 live; ours replays a recording.

- Each pass shows **In** (the prompt plus every token written so far), **The model** (Qwen2.5-1.5B-Instruct scores all 151,936 entries in its token list; `vocab_size` is in the registry note) and **Out** (the recorded top five candidates plus "All other tokens"). The top token then animates back into the input.
- The learner predicts **before pass 2**, the one place the surprise teaches. The model gave "Y" 84.88%. Once "Y" is in its input, is it more or less sure of the next piece? It gives "uri" 99.63%.
- At the end, multiplying the five recorded picks scores the whole reply "Yuri Gagarin" at about 79% under the model's own numbers. Then: *Is it true? No.* NASA calls Mars "the only planet we know of inhabited entirely by robots" (registry `nasa-mars-exploration`).
- Why it teaches the mechanism: the learner sees that each probability is about *fit to the text so far*. That is exactly what `f3-check-likely-true` tests, and the spine F3 → T3 → E3 depends on it. Recording `f3-next-token-mars`, unedited, provenance in the Details sheet. Tests: `tests/token-loop.test.ts` (the tokens rebuild the recorded reply, every pick was the top token, the prediction's answer and the 79% come from the data).

### F4 Context window

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f4-check-outside` | Tokens outside the window have no effect at all; they don't fade. | `ForgettingChat`: send messages one at a time and watch message 1's tiles cross out as they leave the 45-token window. | ✅ |
| `f4-check-fix` | Restating an instruction puts it back inside the window. | **Restate the rule in the last message** switch: the new copy appears inside the window while message 1 stays crossed out. | ✅ |

### F5 Temperature (draft)

Draft on main. Its own experience page is in Aarav's open [PR #54](https://github.com/rebanto/tsa-web-26-27/pull/54), so it isn't touched here.

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f5-check-order` | Temperature divides every score, so the order stays the same and the lead shrinks. | The temperature slider over three recorded distributions. | ✅ |
| `f5-check-true` | Low temperature means repeatable, not true. | The Mars prompt plus the **Five recorded draws** disclosure. | ✅ |

Follow-up: once #54 merges, swap F5's inline *How this works* for a `DetailsLink`. The page then picks up the Details sheet automatically, because the route renders it for every experience.

### T1 Tool guide & model matchmaker

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t1-check-biology` | Pick a tool grounded in your own source (Gemini Notebook with the packet). | `ToolMatchmaker`: choose a school task; each tool card shows *How it answers* and *How to verify*. | ✅ |
| `t1-check-none` | The assignment's rule comes first: when the teacher says no AI, use none. | Only the prose right before the check ("If your teacher asks for your own reaction without AI…"). The Matchmaker has no way to say "not allowed", so it always recommends a tool. | 🔴 |
| `t1-check-algebra` | A math engine is built to calculate the value of *x*; plug the answer back in. | The Wolfram\|Alpha card in the Matchmaker, plus *Check the answer*. | ✅ |

**Fix for `t1-check-none` (follow-up): an "Assignment rule" control on the Matchmaker.** A three-way switch above the task chips: *AI allowed* / *AI for checking only* / *No AI*. On *No AI* every card dims with "Not for this assignment" and the panel becomes the learner's own plan (re-read, pick a line, write). It borrows the **Artificial Analysis** model-comparison idea of filters that reshape the whole field ([artificialanalysis.ai/models](https://artificialanalysis.ai/models)), applied to the filter that matters most at school. It's deterministic and uses only the tool data T1 already has. It teaches that the rule decides before the tool does.

### T2 Prompts & studying with AI

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t2-check-prompt-context` | A request becomes context for predicting the next tokens; the model's training doesn't change. | Before: Rounds 1–2 show prompt/reply pairs, and the mechanism was only in prose (*Explain what changed*). 🛠 **Now: Round 3, Prompt golf.** | 🟡 → 🛠 |
| `t2-check-recall` | Subtracting the same amount from both sides keeps an equation balanced (retrieval practice). | Recorded replies say "subtract 5 from both sides"; a static substitution check. The learner never does a step before being asked to recall one. | 🟡 |

**🛠 Built: "Prompt golf: what did each word buy?"** (`src/figures/PromptGolf.tsx`, `src/figures/t2-golf.ts`). Borrows **Prompt Golf** ([promptgolf.app](https://promptgolf.app/): reach a target with the fewest words), played on the three existing recordings instead of a live model.

- Strokes are words in the prompt: Weak 6, Shortcut 32, Strong 39, counted from the recorded prompts. The three holes are the steps, why each step is valid, and a check by substitution.
- Tapping a clause or a hole lights up the exact reply text it bought. The pattern is the mechanism: every *why* and every *check* in a reply came from a prompt that asked for it. The Weak reply has steps it never asked for ("in this run, steps were a likely way to continue 'Solve…'").
- **Your turn** scores the learner's own prompt with a deterministic caddie. It looks only for words that ask for each hole, says it can't run a model, and sends nothing.
- The highlights are labeled as our reading of one run each. Tests (`tests/t2-golf.test.ts`) check that the clauses and spans rebuild each recorded prompt and reply verbatim, and that every *why*/*check* hit was asked for.

**Fix for `t2-check-recall` (follow-up): "Keep it balanced."** A two-pan balance for 3x + 5 = 20. The learner applies an operation to the left pan, the right pan or both, and sees it tip or stay level. Then x = 5 is substituted back in to show both sides match. This is a deterministic algebra mechanism ([OpenStax Elementary Algebra 2e](https://openstax.org/books/elementary-algebra-2e/pages/2-2-solve-equations-using-the-division-and-multiplication-properties-of-equality), already in the registry). The check stays a from-memory retrieval on a *different* equation (4x + 7 = 23), so the moment teaches the rule without giving the answer away.

### T3 Hallucination autopsy & citation sleuth

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t3-check-count` | The team that analyzed the images is the evidence for a count, not a reference list or a link. | Claim 2 on the autopsy table: stamp it against the Voyager imaging paper and NASA's summary. | ✅ |
| `t3-check-citation` | A working official link isn't evidence; find the passage. | Claim 3: four addresses, two redirect to a general NASA index. | ✅ |

### T4 Model detective & safe prompting

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t4-check-evidence` | Report what you observed on the prompt you tested, not a general rule. | The case board: pick probes, mark observations, compare with evidence; the debrief. | ✅ |
| `t4-check-redact` | Leave identities, grades and unreleased exam questions out of a prompt. | Only the prose *Leave private details out*. The "Ask for a private grade" probe tests uncertainty, not what to share. | 🔴 |

**Fix for `t4-check-redact` (follow-up): a redaction bench.** A fictional draft prompt (different names and details from the check) where the learner taps words to strike them. A live "what the helper still knows" panel shows the request still has a topic and a hint style, while the struck details are gone. A second panel uses E6's dated retention facts (Gemini keeps personal chats for about two months with History off; registry `gemini-apps-privacy-hub`) to show where an unredacted prompt could end up. It borrows **The Prompt Challenge** idea of editing a prompt toward a goal. It's deterministic and uses fictional people only.

### T5 Prompt injection & AI defense (draft)

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t5-check-why` | Rules and pasted text are all tokens in one context window; nothing enforces a boundary. | The red-team grid: the pasted-notes attack still leaks the key under More rules. | ✅ |
| `t5-check-fix` | The only reliable fix on these tests: don't give the helper the key. | The No key column keeps the key on every test and still answers. | ✅ |

**Wow follow-up: "Prompt Wars" on the recorded grid.** It's a two-player (or player vs. page) duel over the 12 existing recordings: 3 system-prompt versions × 4 messages. The attacker picks one of the four messages and the defender picks one of the three prompt versions, both hidden. Then the recorded reply is revealed with its kept-the-key and still-helped results. Best of three, swap sides. It borrows **Prompt Wars**'s short competitive minigame that a judge could play in a minute. It uses only recordings that already exist, and it teaches that defenses are tested per message, not proven. When T5 ships, this is the most "real game" moment available without new captures.

### E1 False accusations: Human or AI?

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e1-ruling-flag` | A detector score can't establish authorship; weigh what a flag costs the writer. | Move 1 game (guess who wrote it, then see the source); Move 2: 18 of 91 human TOEFL essays flagged by all seven detectors, as a unit chart. Aman's Human or AI? game (`/play/`) does the same at length. | ✅ |
| `e1-ruling-review` | Choose evidence that shows the writing process and is fair to a student with no version history. | Move 3 is prose; the ruling's new evidence adds the handwritten-draft twist. | 🟡 |

The **Human or Not** inspiration (a two-minute chat, then guess human or bot: [humanornot.so](https://humanornot.so/); Jannai et al., [arXiv:2305.20010](https://arxiv.org/abs/2305.20010)) is already covered by the E1 game and Human or AI?, which use recorded excerpts.

**Fix for `e1-ruling-review` (follow-up): "Evidence locker."** Six evidence cards (a draft, a version history, a talk about one revision, a detector score, typing speed, a follow-up task with accommodations). The learner sorts each into *shows how the student worked* / *says nothing about who wrote it* / *depends on the student*. Then the "no version history" twist flips one card. Judge shape: no right answer is marked. Every claim about detectors cites Liang et al. 2023 / Al Ali et al. 2026, already in the registry.

### E2 Fakes, consent and synthetic media

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e2-ruling-permission` | Consent covers a message and an audience; reuse needs new permission and a way to withdraw. | The club decision: compare what the student agreed to with what the club wants, then choose. | ✅ |
| `e2-ruling-verification` | Verify through a channel you reach yourself; caller ID can be spoofed. | The forwarded clip, then the New Hampshire case (FCC consent decree). | ✅ |

### E3 Who's responsible for Air Canada's chatbot?

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e3-ruling-liability` | A company answers for every part of its site, chatbot included. | Exhibits A–C entered into the record, with the "before you pay" choice. | ✅ |
| `e3-ruling-disclosure` | Which safeguard actually changes what happens when the bot is wrong. | The exhibit B choice touches it; the safeguards themselves aren't tried. | 🟡 |

**Fix for `e3-ruling-disclosure` (follow-up): "Replay the question."** Moffatt's question runs through four support-desk designs: bot answers; bot answers with a warning; bot answers with a link to the policy page; money and policy questions route to staff. For each, a timeline shows what Moffatt would have seen and done, using only the facts in the decision (registry `moffatt-v-air-canada-2024`). It's deterministic and judge-shaped, and it shows that a warning tells you nothing new while routing changes the outcome.

### E4 Write your class's AI policy

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e4-ruling-writing` | Grammar help vs. the skill an assignment assesses. | `ClassPolicy`: switch rules and run the five stress tests; flip a clause mid-test. | ✅ |
| `e4-ruling-evidence` | Measurements and citations answer different questions; trace the citation. | The lab-report stress test. | ✅ |

### E5 Bias in the data

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e5-ruling-risk-test` | Two fairness tests can't both hold when base rates differ; someone chooses. | COMPAS desk: switch between ProPublica's and Northpointe's counts and move the threshold. 🛠 **New warm-up: Program the car first.** | ✅ + 🛠 |
| `e5-ruling-auto-grader` | A scorer trained on human scores can score groups differently; test it group by group. | e-rater gaps figure. | ✅ |

**🛠 Built: "Program the car first"** (`src/figures/MoralPairs.tsx`, `src/figures/e5-moral-machine.ts`), a warm-up before the COMPAS desk. Borrows **Moral Machine**'s paired brake-failure dilemmas ([moralmachine.net](https://www.moralmachine.net/)) and compares them with the published aggregate results of Awad et al. 2018 (registry `awad-2018-moral-machine`, opened and quoted 2026-11-25).

- Five pairs: people or pets, more or fewer, young or old, crossing on green or red, passengers or pedestrians. The learner's choices print as the car's rule.
- The rule is then set beside the study's global direction. It uses the paper's words for strength: the three strongest preferences are humans over animals, more lives and young lives; sparing the lawful is moderate; sparing pedestrians is weak. The only number is the one the paper states in text: 0.49 for age, from the Fig. 2 legend. The other AMCEs appear only in a chart, so we don't estimate them.
- Then: where the Eastern and Southern clusters differ, and where Germany's 2017 Rule 9 (no distinction by personal features such as age) clashes with the crowd. Then the paper's own self-selected-sample caveat.
- Why it teaches the lesson: the learner writes a rule about people and immediately sees that people disagree about it. That's the step the COMPAS ruling needs, because ProPublica and Northpointe each chose a different "fair". It isn't scored or saved. Tests: `tests/e5-moral-machine.test.ts`.

### E6 The energy & privacy receipt

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e6-ruling-slide-images` | An image costs far more energy than text, and no published number may exist for your tool. | The receipt: pick a task, compare its line with a phone charge, open what each study measured. | ✅ |
| `e6-ruling-essay-account` | Who can read and keep your chats depends on the account and its settings. | The Personal / School account switch with dated policy facts. | ✅ |

## Inspirations: where each one went

| Inspiration | Used for | Status |
| --- | --- | --- |
| Transformer Explainer | F3 generation loop | 🛠 built. F5's temperature slider (PR #54) covers its temperature control. |
| Slopalytics / Artificial Analysis comparisons | T1 assignment-rule filter | Follow-up. The Matchmaker already compares tools side by side. |
| CS+Bio, AI+X, Aside (AI in fields and careers) | No check tests careers, so they don't belong inside a lesson flow. | Suggested for the signature experiences outside the lessons that another teammate is building. |
| Prompt Golf | T2 Round 3 | 🛠 built |
| Prompt Wars | T5 duel on the recorded grid | Follow-up (when T5 ships) |
| The Prompt Challenge | T4 redaction bench | Follow-up |
| Teach Bob | F2 Teach Bob | Follow-up (wow, not a gap) |
| Moral Machine | E5 Program the car | 🛠 built |
| Human or Not | E1 game and Human or AI? | Already covered by the rework (#53) |
| Google's AI Quests | F1 Swap the examples | Follow-up |

The ChatGPT share link with a longer list returned no conversation content to a plain fetch, so it wasn't used.

## Other work checked

- **Aman's rework (#53)** already teaches 26 of the 33 checks interactively. This PR doesn't change his layouts. The Details sheet attaches through the lesson route and the shared end components (`LessonEnd`, `LessonClose`, `CaseClose`). Each experience page changed by a line or two where a *How this works* panel sat.
- **Aarav's open PR #54** (UI fixes, F5 page, References) touches `SiteChrome.tsx` and the lesson route's styles but not the running head's markup. The Details control is a separate block inside `RunningHead`. The axe findings left on main (Tools takeaway contrast, phone meter label, F2 dot target size) are fixed or tracked there, so this PR doesn't duplicate those fixes.
- **The teammate building standalone "wow" demos**: as of 2026-11-25 there's no remote branch or open PR for it. This PR stays inside the lesson experience pages, so the two shouldn't overlap.

## Follow-up for the next agents

In priority order. Each is sized to one PR, deterministic or recorded only, and phone-first.

1. **T1 assignment-rule filter**: closes 🔴 `t1-check-none`.
2. **T4 redaction bench**: closes 🔴 `t4-check-redact`.
3. **F1 Swap the examples + three-item sort**: closes 🟡 `f1-check-sort`.
4. **T2 Keep it balanced**: closes 🟡 `t2-check-recall`.
5. **E3 Replay the question**: closes 🟡 `e3-ruling-disclosure`.
6. **E1 Evidence locker**: closes 🟡 `e1-ruling-review`.
7. **F2 Teach Bob** (wow).
8. **T5 Prompt Wars** on the recorded grid (wow; once T5 ships).
9. **F5**: replace the inline *How this works* with a `DetailsLink` after PR #54 merges.
