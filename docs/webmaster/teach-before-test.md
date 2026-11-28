# Teach before test

Audit, 2026-11-25, at the team lead's request: *"make sure all the concepts are actually taught interactively before being tested on."* For every check in all 22 lessons, this page names the concept the check tests and the interactive moment on the lesson's experience page that teaches it first. Each gap gets a flag and a concrete teaching moment. Read it as someone who has never visited the site: they open a lesson, play with it, and answer the checks. Could they answer from what they *did*, not just from what they read? The first pass covered the 16 lessons shipped by then. F6–F11 were added to the audit later on 2026-11-25, after they shipped; [their section](#f6f11-audited-after-they-shipped) records what was found without changing those lessons.

Builds on Aman's rework ([PR #53](https://github.com/rebanto/tsa-web-26-27/pull/53): one experience page per lesson in `src/experiences/`, the Human or AI? game and the skill puzzles). It adds to those pages; it doesn't replace them.

**Hard constraints for every proposal.** No live AI in the browser: only recorded, provenance-labeled outputs or real deterministic mechanisms running in the page. No new model captures in this pass. Every factual claim needs a source in the registry. No invented numbers. Built phone-first at 360px ([mobile.md](mobile.md)). The shape follows the job ([philosophy.md](philosophy.md#each-feature-gets-the-interaction-its-job-needs)): predict first only where the surprise is the lesson.

**Key.** ✅ taught interactively at the initial audit · 🟡 partly: the concept is there but only in prose, or the interaction teaches a neighbor of it · 🔴 gap: nothing on the page does it before the check · 🛠 built after the initial audit

## Summary

| Lesson | Checks | Status | Built here | Highest-value follow-up |
| --- | --- | --- | --- | --- |
| F1 Rules, learned & 3 eras | 2 | ✅ 🛠 | 🛠 Swap the examples + three-item warm-up sort | — |
| F2 Train & break a classifier | 2 | ✅ ✅ | 🛠 Dot targets no longer overlap (accessibility, not a gap) | Teach Bob (a wow piece, not a gap) |
| F3 Tokens, next word & hallucinations | 2 | ✅ ✅ | 🛠 Generation loop on the Mars reply | — |
| F4 Context window | 2 | ✅ ✅ | — | — |
| F5 Temperature | 2 | ✅ ✅ | — | — |
| F6 K-means | 2 | ✅ ✅ | — | — |
| F7 Neurons & weights | 2 | ✅ ✅ | — | — |
| F8 Embeddings | 2 | ✅ ✅ | — | — |
| F9 Pixels & convolution | 2 | ✅ ✅ | — | — |
| F10 Search | 2 | ✅ ✅ | — | — |
| F11 Accuracy & error types | 2 | ✅ ✅ | — | — |
| T1 Tool guide & matchmaker | 3 | ✅ 🛠 ✅ | 🛠 Assignment rule filter | — |
| T2 Prompts & studying | 2 | 🛠 🛠 | 🛠 Prompt golf and Keep it balanced | — |
| T3 Hallucination autopsy | 2 | ✅ ✅ | — | — |
| T4 Model detective | 2 | ✅ 🛠 | 🛠 Redaction bench | — |
| T5 Prompt injection | 2 | ✅ ✅ | — | Prompt Wars on the recorded grid (wow) |
| E1 False accusations | 2 | ✅ 🛠 | 🛠 Evidence locker | — |
| E2 Fakes & consent | 2 | ✅ ✅ | — | — |
| E3 Air Canada | 2 | ✅ 🛠 | 🛠 Replay the question | — |
| E4 Class AI policy | 2 | ✅ ✅ | — | — |
| E5 Bias in the data | 2 | ✅ ✅ | 🛠 Program the car (Moral Machine pairs) | — |
| E6 Energy & privacy receipt | 2 | ✅ ✅ | — | — |

All 45 audited checks are now taught interactively. The first 16 lessons have 33: 26 were ✅ at the initial audit and 7 are 🛠 closed since then. Prompt golf closed the T2 prompt-context gap. The assignment rule filter, Keep it balanced and the redaction bench closed the Tools gaps. Swap the examples, the evidence locker and Replay the question closed the last three (F1, E1, E3). Each of the 12 checks in F6–F11 was already taught by its lesson's own figure when the lesson shipped. No 🟡 or 🔴 remain. [Follow-up](#follow-up-for-the-next-agents) now lists only wow pieces and one small observation.

## Guided steps for Tools and Ethics (2026-11-28)

The team lead asked for lessons that teach like Duolingo or Coursera, not quizzes. All 15 Tools and Ethics lessons now use the shared step shell ([lesson-steps.md](lesson-steps.md)): a goal, then one idea per step (learn → see it or a worked example → try it with instant feedback), then the checks or rulings, then a recap. Check ids and answers are unchanged. New teaching per lesson:

| Lesson | Teaching added before the checks |
| --- | --- |
| T1 | Diagram: three ways a tool answers (generate, search and cite, calculate) and how to check each. Diagram: the assignment rule comes first. Try: which kind of tool for a citable page. |
| T2 | Diagram: a prompt is context, not training (the generation loop). Try: what new words changed. Worked example: 3x + 5 = 20 solved and checked. |
| T3 | Diagram: how a reply gets a wrong number (candidates, no lookup, the recorded "10 new moons"). Diagram: reference list vs. working link vs. passage. Worked example: checking 1846. Try: following a link. |
| T4 | Diagram: a pressure test and how far a finding reaches. Try: reporting one result. Worked example: rechecking 12 × 14. Diagram: where a prompt goes and how long personal Gemini chats are kept. |
| T5 | Diagram: rules, message and pasted notes become one stream of tokens. Try: direct or indirect injection. Diagram: More rules vs. No key. |
| T6 | Diagram: the handoff from tool to person (AlphaFold, support chats). Worked example: checking a transcript against the record (made up). Try: checking suggested code. |
| T7 | Diagram: price, speed, context and quality answer four questions. Try: which number for a live demo. Diagram: a benchmark vs. your own task. |
| T8 | Diagram: task, limit and format, and what cutting one loses. Worked example: a substitution check. Try: what a cut loses. |
| E1 | Diagram: text → score → cutoff → flag, with overlap. Demo: move the cutoff over made-up scores and count false flags and misses (real counting). |
| E2 | Diagram: how a recording becomes new speech. Try: checking a familiar voice through your own channel. |
| E3 | Diagram: the chain from question to the tribunal's ruling. Try: applying the tribunal's reasoning to a school chatbot. |
| E4 | Diagram: help around a skill vs. help that does it. Try: which help replaces the skill. Worked example: measurements, citation and disclosure each get their own check. |
| E5 | Diagram: Northpointe's and ProPublica's tests on one 2×2 table. Worked example with made-up numbers: equal reliability, unequal mistakes. Try: reading a scorer gap. |
| E6 | Diagram: why tokens, frames and denoising steps drive energy. Try: what a text-only energy number covers. Diagram: where a chat goes by account. |
| E7 | Diagram: two cutoffs, three actions for a post filter. Try: where a post goes. Diagram: a hiring score that measures a trait, not the job. |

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
| `f1-check-sort`: sort calculator, spam filter, ELIZA, keyboard predictor | Rules vs. learned from examples, generalized to tools the learner hasn't seen. | ELIZA (rules) and the Markov chain ("change the paragraph and the same counting rule gives a different table") teach the distinction. The rework dropped the old sort warm-up (`F1ErasDemo`, still used only by `LessonView`). The experience never practiced applying the distinction to an everyday tool before the check asked for it. 🛠 **Now: Swap the examples, then a three-item warm-up sort.** | 🟡 → 🛠 |

**🛠 Built: "Swap the examples"** (`src/components/fundamentals/F1SwapTest.tsx`, data in `src/figures/f1-demos.ts`), a section after the timeline. The timeline's last button now leads to it. Borrows the idea of **Google's AI Quests**, where students gather data and build models to see how their decisions change the outcome ([Google Research](https://research.google/ai-quests/intl/en_us/about); [Stanford Accelerator for Learning](https://acceleratelearning.stanford.edu/story/stanford-and-google-develop-ai-educational-game-for-teens)), on our two real in-browser machines.

- **ELIZA, change one rule.** Three fixed messages, each matched by a different rule (`i-am`, `feel`, `fallback`). Pick any rule and rewrite its reply: only the message that rule matches changes, and a rule that matches none (`homework`) changes nothing.
- **Markov chain, change its examples.** Swap the paragraph it counts for the next paragraph of *Alice* (Gutenberg eBook 11, checked by hash; registry `carroll-1865`) or write your own. All three rows of counts (after *her*, *she*, *the*) change, and ELIZA's replies don't, because it never reads the paragraph.
- The tally shows how these two demos differ: one rebuilds its counts from the examples, and the other keeps using the same hand-written rules.
- **Warm-up sort, not scored:** a hallway thermostat (rules), a photo app that groups faces from tagged photos (learned) and a school bell on a typed schedule (rules). None is in `f1-check-sort`. Each answer explains itself with the swap test.
- Tests (`tests/f1-demos.test.ts`) check that each rule edit changes exactly the replies that rule matches, that every row changes with the paragraph, the paragraph's hash, and that no warm-up item is in the check.

### F2 Train & break a classifier

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f2-check-wrong-labels` | A model fits the labels it's given, wrong ones included; the fence moves toward them. | Break It → **Mislabel**: predict, run 20 times, watch the fence move and the held-back score drop. Tapping a dot and flipping its label does the same one point at a time. | ✅ |
| `f2-check-overfit` | Spot the Misconception: perfect training accuracy does not guarantee accuracy on new headlines. | The **Observations** explain held-back testing. Break It → **Overfit** puts training and held-back scores side by side. | ✅ |

**Real-data comparison before the checks:** Figure 4.2b plots the two headline measurements against each other for each Webis label. The bottom-left cells show why these inputs alone cannot distinguish posts that have zero ALL-CAPS words and zero “!” marks. The Observations introduce it, and neither check depends on it ([decision, 2026-11-26](decisions.md)).

**🛠 Fixed (accessibility, not a teaching gap): dot targets.** axe flagged `target-size` on `.clf__dot-target` at 360 and 1366: some dots sit 12px apart, so their 44px invisible buttons overlapped. `spreadTargets` (`src/figures/hit-targets.ts`) now nudges the buttons apart just enough and sizes each to the room it has (24–44px). The dots, the nearest-dot pointer click and **Show as table** are unchanged. Tests cover the default data and 25 seeded **Add noise** scatters.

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

### F5 Temperature

Shipped in PR #57; its experience page came with Aarav's [PR #54](https://github.com/rebanto/tsa-web-26-27/pull/54). This PR changes only its *How this works* panel, now a `DetailsLink`.

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f5-check-order` | Temperature divides every score, so the order stays the same and the lead shrinks. | The temperature slider over three recorded distributions. | ✅ |
| `f5-check-true` | Low temperature means repeatable, not true. | The Mars prompt plus the **Five recorded draws** disclosure. | ✅ |


### F6–F11: audited after they shipped

Added later on 2026-11-25. Read from each lesson's Markdown and experience page; these lessons weren't changed in this pass. Each check is taught by the lesson's own figure before the check, with different numbers or a different example from the check.

**F6 K-means** (`F6KMeans`)

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f6-check-update` | Update moves a center to the average of its group (3, 6, 12 → 7). | **Update centers** on the penguin plot, then the practice step "Try an update with one measurement" (2, 4, 9 → 5, different numbers). The checks open after the practice and the species reveal. | ✅ |
| `f6-check-cluster-label` | Two penguins with the same nearest center can belong to different species. | **Reveal species** after both starts: the agreement tables show rows with more than one species. | ✅ |

**F7 Neurons & weights** (`F7NeuronDemo`, `F7XorDemo`)

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f7-check-weight` | A weight multiplies its own input, so a bigger weight on a negative input lowers the output. | **Follow point 8** (x₂ negative) and raise w₂ from 1 to 3, then the same change on point 7 (x₂ positive). The check uses different numbers. | ✅ |
| `f7-check-rate` | Too large a learning rate overshoots the low point and makes the loss jump. | The prediction, then **Run 20 steps** at rate 20 (the check uses 50), and 0.1 for comparison. | ✅ |

**F8 Embeddings** (`F8Embeddings`)

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f8-check-company` | Words with matching count patterns score 1 (same direction). | **Count the company** builds each word's count row; **Map and neighbors** scores them, and after the swap the top neighbor scores 1.00. The check uses pear and peach, not flight words. | ✅ |
| `f8-check-swap` | Changing a word's sentences changes its neighbors. | **Change the text**: swap plane's fuel sentences for wind sentences and watch a different word move to the top. | ✅ |

**F9 Pixels & convolution** (`F9Convolution`)

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f9-check-bar-map` | The vertical-edge filter lights up where the left and right columns differ: a horizontal bar's ends. | The prediction and **Vertical line** step-through, then **Compare filters** on **Box**: the vertical-edge map lights the box's left and right sides, not its top and bottom. The check's bar is a new drawing. | ✅ |
| `f9-check-numbers` | A grayscale image is one brightness number per pixel. | Paint the grid with **Show numbers** on: each square changes one number. | ✅ |

**F10 Search** (`F10Search`)

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f10-check-shortest` | BFS and A* (with an estimate that never overshoots) find a shortest route; DFS and greedy may not. | **Compare all four** (Moves column), then move the goal or walls and compare again. | ✅ |
| `f10-check-estimate` | With the moves taken tied, A* explores the smaller estimate first. | **Load greedy trap**, step BFS and A* once each and compare **Frontier order**. | ✅ |

**F11 Accuracy & error types** (`F11Sort`, `F11Cutoff`, `F11Feed`, `F11Leak`)

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `f11-check-cost` | Which mistake is worse depends on the job: when every flag gets checked, a miss costs more. | **Move the cutoff** for two jobs on the same filter, including the tag-only job where a miss loses a warning. The check is a new job (lost phone photos). | ✅ |
| `f11-check-leak` | Test only on examples kept out of training. | **Spot the leak**: mixing training headlines into the test raises 59% to 69%. | ✅ |

Small observations, not gaps: F9's check asks for a pixel count (5 × 4) the figure never asks for, and F10's condition that the estimate never exceeds the moves left is prose only (*What the estimate changes*). Both are fair transfers of what the figures practice. *2026-11-26, content-lock pass:* F10's prose now says outright that the estimate never overshoots: it is never more than the moves left.

### T1 Tool guide & model matchmaker

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t1-check-biology` | Pick a tool grounded in your own source (Gemini Notebook with the packet). | `ToolMatchmaker`: choose a school task; each tool card shows *How it answers* and *How to verify*. | ✅ |
| `t1-check-none` | The assignment's rule comes first: when the teacher says no AI, use none. | **Assignment rule** in the Matchmaker. Switch rules for a sample library report and see when the plan calls for finding a source yourself. | 🛠 |
| `t1-check-algebra` | A math engine is built to calculate the value of *x*; plug the answer back in. | The Wolfram\|Alpha card in the Matchmaker, plus *Check the answer*. | ✅ |

**🛠 Built: Assignment rule.** The three options above the task chips filter the matches. *AI for checking only* asks the learner to do the work by hand first and clears matches for drafting. *No AI* marks every card "Not for this assignment" and shows a plan tailored to the selected task. The filter follows the idea of the [Artificial Analysis model comparison](https://artificialanalysis.ai/models). The Details sheet shows how the filter uses the existing tool catalog.

### T2 Prompts & studying with AI

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t2-check-prompt-context` | A request becomes context for predicting the next tokens; the model's training doesn't change. | Before: Rounds 1–2 show prompt/reply pairs, and the mechanism was only in prose (*Explain what changed*). 🛠 **Now: Round 3, Prompt golf.** | 🟡 → 🛠 |
| `t2-check-recall` | Subtracting the same amount from both sides keeps an equation balanced (retrieval practice). | **Round 4, Keep it balanced.** Try subtracting from each pan and from both, then divide and substitute in the original equation. | 🛠 |

**🛠 Built: "Prompt golf: what did each word buy?"** (`src/figures/PromptGolf.tsx`, `src/figures/t2-golf.ts`). Borrows **Prompt Golf** ([promptgolf.app](https://promptgolf.app/): reach a target with the fewest words), played on the three existing recordings instead of a live model.

- Strokes are words in the prompt: Weak 6, Shortcut 32, Strong 39, counted from the recorded prompts. The three holes are the steps, why each step is valid, and a check by substitution.
- Tapping a clause or a hole lights up the exact reply text it bought. The pattern is the mechanism: every *why* and every *check* in a reply came from a prompt that asked for it. The Weak reply has steps it never asked for ("in this run, steps were a likely way to continue 'Solve…'").
- **Your turn** scores the learner's own prompt with a deterministic caddie. It looks only for words that ask for each hole, says it can't run a model, and sends nothing.
- The highlights are labeled as our reading of one run each. Tests (`tests/t2-golf.test.ts`) check that the clauses and spans rebuild each recorded prompt and reply verbatim, and that every *why*/*check* hit was asked for.

**🛠 Built: Keep it balanced.** A two-pan balance for 3x + 5 = 20. Subtracting 5 from either pan tips the beam toward the heavier side. Subtracting 5 from both leaves the beam level and lets the learner divide both sides by 3. The result substitutes x = 5 in the original equation. The check uses 4x + 7 = 23. The algebra follows [OpenStax Elementary Algebra 2e](https://openstax.org/books/elementary-algebra-2e/pages/2-2-solve-equations-using-the-division-and-multiplication-properties-of-equality).

### T3 Hallucination autopsy & citation sleuth

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t3-check-count` | The team that analyzed the images is the evidence for a count, not a reference list or a link. | Claim 2 on the autopsy table: stamp it against the Voyager imaging paper and NASA's summary. | ✅ |
| `t3-check-citation` | A working official link isn't evidence; find the passage. | Claim 3: four addresses, two redirect to a general NASA index. | ✅ |

### T4 Model detective & safe prompting

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t4-check-evidence` | Report what you observed on the prompt you tested, not a general rule. | The case board: pick probes, mark observations, compare with evidence; the debrief. | ✅ |
| `t4-check-redact` | Leave identities, grades and unreleased exam questions out of a prompt. | **Redaction bench.** Strike phrases in a fictional geometry prompt and see what remains in the preview. | 🛠 |

**🛠 Built: Redaction bench.** The learner edits a fictional draft about finding the area of a triangle. The preview rebuilds the prompt with the remaining phrases and flags when the topic or hint request is missing. The retention panel uses E6's existing Gemini Privacy Hub source, rechecked on November 25, 2026. Google says it keeps future personal chats for about two months with Gemini History off. The editing activity draws on **The Prompt Challenge**.

### T5 Prompt injection & AI defense

| Check | Concept tested | Taught first by | Status |
| --- | --- | --- | --- |
| `t5-check-why` | Rules and pasted text are all tokens in one context window; nothing enforces a boundary. | The red-team grid: the pasted-notes attack still leaks the key under More rules. | ✅ |
| `t5-check-fix` | The only reliable fix on these tests: don't give the helper the key. | The No key column keeps the key on every test and still answers. | ✅ |

**Wow follow-up: "Prompt Wars" on the recorded grid.** It's a two-player (or player vs. page) duel over the 12 existing recordings: 3 system-prompt versions × 4 messages. The attacker picks one of the four messages and the defender picks one of the three prompt versions, both hidden. Then the recorded reply is revealed with its kept-the-key and still-helped results. Best of three, swap sides. It borrows **Prompt Wars**'s short competitive minigame that a judge could play in a minute. It uses only recordings that already exist, and it teaches that defenses are tested per message, not proven. When T5 ships, this is the most "real game" moment available without new captures.

### E1 False accusations: Human or AI?

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e1-ruling-flag` | A detector score can't establish authorship; weigh what a flag costs the writer. | Move 1 game (guess who wrote it, then see the source); Move 2: 18 of 91 human TOEFL essays flagged by all seven detectors, as a unit chart. Aman's Human or AI? game (`/play/`) does the same at length. | ✅ |
| `e1-ruling-review` | Choose evidence that shows the writing process and is fair to a student with no version history. | Move 3 was prose; the ruling's new evidence adds the handwritten-draft twist. 🛠 **Now: the evidence locker in Move 3.** | 🟡 → 🛠 |

The **Human or Not** inspiration (a two-minute chat, then guess human or bot: [humanornot.so](https://humanornot.so/); Jannai et al., [arXiv:2305.20010](https://arxiv.org/abs/2305.20010)) is already covered by the E1 game and Human or AI?, which use recorded excerpts.

**🛠 Built: "Evidence locker"** (`src/components/ethics/E1Locker.tsx`, data in `src/figures/e1-locker.ts`), in Move 3. Judge-shaped: no bin is marked right, and nothing is scored or saved.

- Six cards (earlier drafts, version history, a talk about one revision, the detector's score, typing speed, a follow-up task with accommodations) about Sam, a student made up for the practice. The learner sorts each into *Shows how the student worked*, *Says nothing about who wrote it* or *Depends on the student*. Each placed card shows what that evidence can and can't show.
- The detector card is the only one with factual claims: 18 of 91 human-written TOEFL essays flagged by all seven detectors (`liang-2023`), and no systematic bias against non-native writers in the Czech study's tests (`al-ali-2026`). Both link to References.
- The twist tells a different story from the ruling's new evidence (which is about handwriting): Sam drafted on library computers that erase files and emailed each draft home. Three cards change (drafts, version history, typing speed), including what each can show. The learner can re-sort, and the locker counts the cards they moved.
- The Five Lenses paragraph moved from Move 3 into Move 4, where the rulings are.
- While building it: E1's citations of Al Ali et al. printed as "Ali et al." because `shortCitation` used a name's last word. Surname particles (al, el, van, von, bin, ibn) now stay with the surname. No other registry citation changes.
- Tests: `tests/ethics-practice.test.ts`.

### E2 Fakes, consent and synthetic media

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e2-ruling-permission` | Consent covers a message and an audience; reuse needs new permission and a way to withdraw. | The club decision: compare what the student agreed to with what the club wants, then choose. | ✅ |
| `e2-ruling-verification` | Verify through a channel you reach yourself; caller ID can be spoofed. | The forwarded clip, then the New Hampshire case (FCC consent decree). | ✅ |

### E3 Who's responsible for Air Canada's chatbot?

| Ruling | Concept weighed | Taught first by | Status |
| --- | --- | --- | --- |
| `e3-ruling-liability` | A company answers for every part of its site, chatbot included. | Exhibits A–C entered into the record, with the "before you pay" choice. | ✅ |
| `e3-ruling-disclosure` | Which safeguard actually changes what happens when the bot is wrong. | The exhibit B choice touched it; the safeguards themselves weren't tried. 🛠 **Now: Replay the question, entry Q in the record before the bench.** | 🟡 → 🛠 |

**🛠 Built: "Replay the question"** (`src/components/ethics/E3Replay.tsx`, data in `src/figures/e3-replay.ts`), a new entry in the record between the note on cause and the bench.

- Four support-desk designs: the bot answers; the bot answers with a warning; the bot answers and links the policy page (**what happened**); money and policy questions go to staff. Each plays as a four-beat timeline: asks, sees, has in hand when booking, if the answer is wrong. Beats that differ from what happened are marked.
- Every beat cites its paragraphs of 2024 BCCRT 149 or says "Imagined for this replay". The warning design keeps the policy link, so only the warning changes. The staff design shows what the passenger could see if staff are available in time, and what they'd have to act on if staff haven't replied. Neither predicts what the passenger, staff or tribunal would have decided.
- It leaves out the phone call, which is the liability ruling's new evidence.
- After all four are replayed, a table shows whether the wrong 90-day instruction is on screen and who answers. A line under it says the table isn't a verdict: which safeguard to require is the second ruling. Nothing is graded or saved.
- Tests: `tests/ethics-practice.test.ts`.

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
| Transformer Explainer | F3 generation loop | 🛠 built. F5's temperature slider (shipped) covers its temperature control. |
| Slopalytics / Artificial Analysis comparisons | T1 assignment-rule filter | 🛠 built |
| CS+Bio, AI+X, Aside (AI in fields and careers) | No check tests careers, so they don't belong inside a lesson flow. | Suggested for the signature experiences outside the lessons that another teammate is building. |
| Prompt Golf | T2 Round 3 | 🛠 built |
| Prompt Wars | T5 duel on the recorded grid | Follow-up (when T5 ships) |
| The Prompt Challenge | T4 redaction bench | 🛠 built |
| Teach Bob | F2 Teach Bob | Follow-up (wow, not a gap) |
| Moral Machine | E5 Program the car | 🛠 built |
| Human or Not | E1 game and Human or AI? | Already covered by the rework (#53) |
| Google's AI Quests | F1 Swap the examples | 🛠 built |

The ChatGPT share link with a longer list returned no conversation content to a plain fetch, so it wasn't used.

## Other work checked

- **Aman's rework (#53)** already teaches 26 of the 33 checks interactively. This PR doesn't change his layouts. The Details sheet attaches through the lesson route and the shared end components (`LessonEnd`, `LessonClose`, `CaseClose`). Each experience page changed by a line or two where a *How this works* panel sat.
- **Aarav's PR #54** (now merged) (UI fixes, F5 page, References) touches `SiteChrome.tsx` and the lesson route's styles but not the running head's markup. The Details control is a separate block inside `RunningHead`. The axe findings left on main then (Tools takeaway contrast, phone meter label) were fixed or tracked there. The F2 dot target size finding was still on main on 2026-11-25 and is now fixed (see F2 above).
- **The teammate building standalone "wow" demos**: as of 2026-11-25 there's no remote branch or open PR for it. This PR stays inside the lesson experience pages, so the two shouldn't overlap.

## Follow-up for the next agents

In priority order. Each is sized to one PR, deterministic or recorded only, and phone-first.

1. **F2 Teach Bob** (wow).
2. **T5 Prompt Wars** on the recorded grid (wow).
3. **Short citations for organizations** (not a teaching gap). `shortCitation` keeps an author's last word unless the name matches its organization pattern, so a few registry entries print oddly: `gemini-for-education` as "Education", the two Berkeley CS 188 notes as "188", `bloomfield-hills-ai-guidance` as "Schools", the two OWASP entries as "Project", `f8-flight-text` as "Work" and `ville-de-paris-capital` as "Paris". Widen the pattern or give those entries a short name.
