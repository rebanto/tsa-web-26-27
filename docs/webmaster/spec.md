# Webmaster: feature spec

First-release working spec. The proposed name is *Show Your Work*; it is not yet signed off. The [roadmap](../roadmap.md) retains the full feature concept and governs release boundaries. [Shared learning rules](learning-rules.md) govern predictions, confidence, XP and saved-progress compatibility.

**Calibration retired (2026-11-25).** The 2026-11-24 rework removed the confidence dial and the Progress calibration chart, and the team lead retired calibration fully the next day ([decisions.md](decisions.md)). The Confidence Check, Confidence Calibration, Calibrated Thinker and calibration-math items below are kept, marked as retired, as a record of the original plan.

**Read [philosophy.md](philosophy.md) first.** Every feature below serves its idea (*every behavior has a mechanism, and you can see it*): Fundamentals teaches the mechanisms, Tools applies them, Ethics traces their consequences. Each interactive gets the shape its job needs ([philosophy.md](philosophy.md#each-feature-gets-the-interaction-its-job-needs)), and the craft rules there apply to every page. Everything is built **mobile first** ([mobile.md](mobile.md)).

Priorities:
- **P0:** without it the entry is incomplete or loses points outright.
- **P1:** what makes it win.
- **P2:** only if there's time.

Each feature lists the rating-form line it earns.

## Site map (sorted by priority)

| Page | What's on it | Priority |
| --- | --- | --- |
| Home | One plain sentence saying what this is, the three sections with their sub-question subtitles, a **15-second 4-card warm-up** ("Rules or Learned?", ending in a one-line readout) beside/above the 3-section foldout syllabus with live completion counts, and a 1-click preview of the Sample Student Profile. Never buries the three sections below the fold; on phones a compact three-section strip comes right after the opening sentence ([mobile.md](mobile.md#home-on-a-phone)). | P0 |
| Fundamentals, Tools & Techniques, Ethics | Each section's index in its own visual layout (Manual figures, Workbench table, Casebook docket) under its sub-question subtitle: shipped lessons in order and section completion. Fundamentals entries list `Where this shows up →`; Tools and Ethics entries show `Why it happens ←`. | P0 |
| Lesson | Tight ~250-word interactive explainer (max ~2 min), **one** focused interactive shaped for its job (predict-first only where the surprise teaches), inline sources, 2 quick checks, a `Why it happens ←` mechanism link (Tools, Ethics), `How this works` on in-browser demos, and a two-line takeaway (**How it works** / **So**). | P0 |
| Progress | **4 clean widgets only:** section completion bars + XP (correctness-based, with `How this works`), ~~Confidence Calibration chart (you vs. a recorded model)~~ (retired), Ethics Profile (Five Lenses), and hand-drawn Skill Badges (P1)—plus a 1-click Sample Student Profile toggle. | P0 |
| Sample profile | Full populated dashboard behind a persistent `Viewing Sample Progress · Switch back to yours` banner so solo judges see months of use without wiping their own clicks. | P0 |
| Cheat Sheet / Glossary | Clean 1-page quick reference: every lesson's takeaway in order first (the course in eleven pairs of sentences), then terms (Tokens, Hallucinations, Temperature, Context Window, Five Ethical Lenses, MLA/APA AI disclosure rules), auto-linked from every lesson. | P0 |
| About | Who we are, how we built it, our design process and playtest notes, and "How this site works" (provenance, sources, measured numbers only, no live AI). | P0 |
| References | Filterable bibliography (MLA/APA), permissions, embedded preview + download for the advisor-signed Student Copyright Checklist PDF, Plan of Work Log, and every framework used. | P0 |
| 404 | On theme ("This page doesn't exist" + a fake AI answer about the missing page marked with red fact-check strikethroughs) and a clear way back. | P0 |
| Mixed Practice | Quick mixed checks across all three sections. | P1 |

**Navigation:** all 3 sections, Progress, Glossary, About and References are one click from anywhere. *(Layout and Navigation ×2, Theme ×2)*

## The three sections (11 tight P0 lessons: 3 · 4 · 4)

**Strict lesson cap:** **1 lesson = 1 focused interactive**, ~250 words max, 2 quick checks, ~2 minutes to finish. Every lesson names its mechanism (or traces to one with `because`), gives its interactive the shape its job needs, and ends with its takeaway. The draft takeaways are [below](#every-lesson-mapped), and the mechanism map is in [philosophy.md](philosophy.md#the-mechanism-map). Every lesson listed on a live judged site must be finished and playable—the header denominator always equals the number of **shipped** lessons, never unbuilt placeholders. *(Theme Challenges ×3, Content ×2)*

### Fundamentals: *How does it actually work?* — the mechanisms (3 P0 · 2 P1)

| # | Lesson | Priority | The single focused interactive |
| --- | --- | --- | --- |
| 1 | Rules, learned & 3 eras of AI | P0 | Sort everyday tech into rules vs. learned behavior, then try **3 tiny in-browser eras** (`1966 ELIZA` 20-line regex → `Markov Chain` JS generator → `Transformer` probability fan) to feel why each era replaced the last. |
| 2 | Train & break a classifier (Break It Mode) | P0 | Select a Clickbait vs. Normal headline on a 2D chart (`ALL-CAPS` vs. `!`), flip its label and watch our classifier redraw the fence. Add a headline of your own, or predict the most common outcome across 20 **Break It Mode** draws (mislabel clickbait, drop half the data, inject noise, or overfit). Compare accuracy and log loss on held-back headlines. |
| 3 | Tokens, next word & hallucinations | P0 | **Flagship:** Type anything into a real JS tokenizer (tiles + IDs) with a 4-language **Token Tax** meter (English, Spanish, Hindi, Korean; Petrov et al., 2023), then click a recorded next-word probability fan showing why "sounds likely" causes hallucinations (`Where this shows up →` T2, T3, E1, E3). |
| 4 | Context window spotlight | P1 (first to promote: T2 and T4 lean on it) | Type or toggle turns in a short school chat inside a 45-token window and watch older rules slide out of memory (`"Forgotten — outside window"`). |
| 5 | Randomness (Temperature) | P1 | Move a temperature slider across recorded probability distributions and watch the bars flatten out. |

### Tools & Techniques: *How do you use it well?* — applying the mechanisms (4 P0 · 1 P1)

Every Tools lesson links `Why it happens ←` to the Fundamentals mechanism behind it.

| # | Lesson | Priority | The single focused interactive |
| --- | --- | --- | --- |
| 1 | Tool Guide & Model Matchmaker | P0 | Real named tools grouped by **school task** (General Chat, Cited Search, Study-from-Your-Notes, Math Help, Image Tools) with filterable cost/speed/privacy specs and `"checked on"` dates—plus **Model Matchmaker** (3 real school/club scenarios where you pick the best tool, including **"Use no AI"**). |
| 2 | Prompts & studying with AI | P0 | Before/after weak vs. strong prompt pairs, plus a 3-turn recorded **Coach ("quiz me with hints")** vs. **Shortcut ("write my summary")** chat on AP Bio / Algebra ending in a 1-question recall check. |
| 3 | Hallucination Autopsy & Citation Sleuth | P0 | **Flagship:** Inspect underlined claims in a recorded AI answer and a 4-source bibliography against **3 clickable evidence cards** right beside them, stamping each `Verified ✓`, `Made Up ✗`, or `Unsupported ~`. |
| 4 | Model Detective & safe prompting | P0 | Spend **4 test probes** from a deck of 10 structured inputs on a mystery flawed model (recorded outputs) to diagnose its hidden weakness (sycophancy, fake citations, arithmetic failure, or recency bias), plus a quick tap-to-redact privacy check (classmate names, grades, unreleased exam). |
| 5 | Prompt injection & AI defense | P1 | Offline security puzzle: inspect real recorded prompt-injection attacks and patch a leaky system prompt without breaking normal student help. |

### Ethics: *What does it change for people?* — the mechanisms' consequences (4 P0 · 2 P1)

Every Ethics case links `Why it happens ←` to the Fundamentals mechanism behind it (for example, E1 compares text classifiers, some of which use predictability, `← F2, F3`). Lesson 4 (Class AI Policy) is the capstone: its stress tests name the mechanisms they rest on.

Every Ethics lesson applies the **Five Ethical Lenses** (*1. Who benefits & who bears costs? 2. Consent 3. Disclosure 4. Substitution—is AI replacing the skill being assessed? 5. Verification*) and updates the student's **Ethics Profile** on Progress.

| # | Lesson | Priority | The single focused interactive |
| --- | --- | --- | --- |
| 1 | False accusations & "Human or AI?" | P0 | Open with a 6-excerpt **Human or AI?** specimen check with three attributed public-domain excerpts and three recorded model excerpts with Confidence Checks, then step through the Liang et al. (2023) case file (`What changed your mind`). |
| 2 | Fakes, consent & synthetic media | P0 | Investigate a fictional consent decision and the documented 2024 New Hampshire robocall case in text. Weigh Consent and Verification. |
| 3 | Who's responsible? (Air Canada) | P0 | Case file: the 2024 Air Canada chatbot ruling (`Why it happens ← F3`). Make your call through the Five Lenses, then see the tribunal's actual decision. |
| 4 | Write your class's AI policy | P0 | **Co-Flagship:** Toggle 5 realistic classroom rules (brainstorming, ESL/grammar polish, code debugging, summarizing, disclosure), run **5 school-year stress tests** against your policy, and generate a clean copyable MLA/APA disclosure line + printable 1-page policy. |
| 5 | Bias in the data | P1 | Case files: COMPAS risk scores and automated grading / multilingual bias (`Why it happens ← F3 Tokens`). |
| 6 | The energy & privacy receipt | P1 | Clean, sourced comparison of published estimates (with ranges) for text vs. image prompts vs. streaming video, plus what free vs. school accounts retain. |

Every case file links to its primary sources (the ruling, the study, the reporting).

## Every lesson, mapped

Every P0 lesson names its mechanism, what the learner does, and its takeaway, and Tools and Ethics lessons link back to the mechanism ([philosophy.md](philosophy.md#the-mechanism-map)). The takeaways below are **working drafts for planning only**. Whoever claims the lesson writes the shipped wording, and a second teammate reviews it. "Taught in place" means no P0 Fundamentals lesson covers it yet, so the lesson explains it in a sentence or two ([philosophy.md](philosophy.md#where-the-idea-stops)).

| Lesson | Mechanism (taught, or `←` traced to) | What you do → what you see | Takeaway draft: How it works / So |
| --- | --- | --- | --- |
| Home warm-up: Rules or Learned? | rules vs. learned (previews F1) | 4 cards, each with the dial → reveal → one-line readout ("You said Certain 3 times and were right 2") | — (previews the loop) |
| **F1** Rules, learned & 3 eras | rules vs. learned; generation by rules (ELIZA), by counts (Markov), by learned probabilities (Transformer, recorded) | which era wrote this reply? → chat with each → `How this works` shows ELIZA's rules and the Markov table | Each era generates text a different way, and the newest learns its patterns from data. / Sounding fluent isn't the same as understanding (people trusted ELIZA in 1966). |
| **F2** Train & break a classifier | a model learns a boundary from labeled examples | predict where the fence moves under each Break It option → run → see the update rule | It draws whatever line best fits the examples it was given. / The data decides what it learns, mistakes included. |
| **F3** Tokens, next word & hallucinations | text → tokens; the model scores every possible next token; next-word training rewards probability on what actually came next (log loss) | predict token counts across 4 languages and the likeliest next word → tokenizer + recorded probability fan | It picks a likely next token, one at a time. / Likely isn't the same as true, and some languages cost more tokens. |
| **T1** Tool Guide & Model Matchmaker | `← F1` how a tool gets its answer: generated (learned) vs. calculated (rules); *looked up* (search results the model reads and cites) is taught in place | predict the best tool per scenario + dial → spec sheets → `checked on` facts; sometimes "Use no AI" | Tools differ in *how* they produce an answer. / Pick the one whose method fits the task. |
| **T2** Prompts & studying | `← F3` output is the likely continuation of everything in the context; the context window is taught in place until F4 ships | predict which prompt gets the more useful answer → matched pairs → Coach vs. Shortcut + recall check | What you put in shapes what's likely to come out. / Ask for help that makes you think. |
| **T3** Hallucination Autopsy | `← F3` a fake citation is a plausible pattern, not a lookup | stamp each claim ✓ ✗ ~ + dial → evidence cards → verdicts | Plausible text can describe things that don't exist. / Check every claim that matters against a source you can open. |
| **T4** Model Detective | `← F2, F3` training data has a cutoff (recency); tokenization (arithmetic). Sycophancy comes from training on human approval, taught in place (Sharma et al., 2023) | name the hidden flaw + dial → spend 4 probes → reveal; redact before pasting | Failures follow from how it was built and trained. / Find how a tool fails before you rely on it. |
| **E1** False accusations & Human or AI? | `← F2, F3` detectors classify text. Lower perplexity accompanied the clearest false positives in the tested 2023 English samples. The tested Czech detectors showed a different pattern (Al Ali et al., 2026) | Human or AI? with dial → the study, step by step → what changed your mind | Predictability is one possible signal. / A detector flag should start a fair review of the writing process. |
| **E2** Fakes & consent | `← F2` a model learns from examples; how some voice generators match a reference recording is taught in place | fictional permission and verification clues → the New Hampshire robocall → a ruling | If it can be learned from examples, it can be imitated. / Realistic isn't real. Ask who consented. |
| **E3** Air Canada | `← F3` the chatbot stated a refund policy that didn't exist. Neither the ruling nor the airline says how the bot worked, and the lesson says so | your call + lenses → case facts → the tribunal's ruling | The bot's answer wasn't company policy, however it was produced. / Whoever deploys it answers for what it says. |
| **E4** Your class's AI policy (capstone) | `← F2, F3` for classification and text generation. Each stress test explains the relevant behavior and links to the lessons available in the build. | set the rules → 5 stress tests → what broke, and why | Good rules start from how the tools work and what the class values. / Say when you used AI, and for what. |
| 404 | `← F3` | a confident AI answer about the missing page → fact-check strikethroughs | — (the joke is the lesson) |

- The **Cheat Sheet** opens with all takeaways in order (the course in eleven pairs of sentences), then the glossary terms.
- **E4** is the capstone. Nothing is locked, so a judge who jumps straight to E4 still gets a complete lesson.
- If time allows, **F4 Context Window** is the first P1 to promote. T2 and T4 lean on it.

### What `How this works` shows

A shared toggle on every in-browser demo we built and on the scoring. It shows the real mechanism, short and readable, never a simplified fake:

- **F1:** ELIZA's actual rules (≈ 20 lines) and the Markov transition counts for the current text. The Transformer era is a recording, labeled with model and date.
- **F2:** the classifier's update rule and current weights, in plain math.
- **F3:** the tokenizer's merge steps for the typed word. The probability fan is recorded, so its panel says where the numbers came from (model + date) rather than how the model works.
- **Progress:** the XP formula.

## Interactive checks, Confidence Checks & Offline Protégé Effect

**Types** (stored as clean JSON data, zero custom page code per question):
- multiple choice / sorting
- ~~**Confidence Check:**~~ *(retired 2026-11-25)* on marked confidence checks, pick how sure you are (25%, about 33%, 50%, 75%, 95%; no default). One shared dial component, identical everywhere; it measures how well you understand the mechanism.
- **Spot the Misconception (offline Feynman effect):** read a classmate's *almost-right* 2-sentence explanation and tap the exact wrong assumption to fix it—zero live AI bot
- tap to mark a span in a passage (fact-checking & redaction)
- **Model Detective probe deck:** spend 4 of 10 structured probes on a mystery model (recorded outputs)
- ruling with a reveal + **Five Ethical Lenses** tag (Ethics—never graded right/wrong)

**Each check records:** `id`, `section`, `theme`, `type`, `prompt`, `payload`, `explanation`, `sources`, and—where a model was involved—`model` and `date`. Ethics rulings record the real outcome, applicable Lenses, and the strongest counter-argument—never right or wrong.

**After every check:** for factual checks, the right answer, one concise sentence of why, and the source. For Ethics rulings, what happened, the strongest counter-argument, and how it updates your **Ethics Profile**. Optional playtest splits (`"62% of 23 testers picked B, Jan 2027"`) show *only* when ≥10 real testers have answered that item.

## Gamification and progress (4 clean widgets—zero clutter)

| Feature | Rule | Priority | Line |
| --- | --- | --- | --- |
| Completion + XP | Finishing a lesson's checks completes it. Header + Progress show `done of shipped` bars for all 3 sections plus total XP. First factual answers earn 100 XP if correct and 0 if incorrect, independent of confidence. Distinct Ethics rulings earn flat 77 completion XP. Amounts are provisional. Completion is not a mastery certificate; retries add no XP. | P0 (required) | Theme Challenges, Content |
| ~~Confidence Calibration~~ (retired 2026-11-25) | Compares how sure you felt (25%, about 33%, 50%, 75%, 95%) against how often you were right, overlaid with a recorded model's answers to the same checks (model, date and `n` labeled; no cherry-picking). | P0 | Theme Challenges, Content, Graphics |
| Ethics Profile | Shows which of the **Five Ethical Lenses** you weight most heavily and how often new evidence shifted your call. | P0 | Theme Challenges, Content, Graphics |
| Skill Badges | 8–10 hand-drawn badges that reward understanding, not volume, each stating its criteria ("Time Traveler", "Model Breaker", "Token Counter", "Model Detective", "Citation Sleuth", "Policy Architect", "Calibrated Thinker", "Portal Complete"). Calibrated Thinker was retired with calibration on 2026-11-25. | P1 | Graphics, Theme Challenges |

**Sample profile (P0):** a full populated dashboard behind a persistent `Viewing Sample Progress · Switch back to yours` banner, so a solo judge sees months of use immediately without wiping their own clicks.

### XP and calibration math

See [learning-rules.md](learning-rules.md) for the complete behavior contract and saved-progress compatibility. The `scoreCalibration`, learner-calibration and model-overlay items below were retired on 2026-11-25 and are no longer in the code.

- `scoreFactual(correct)` awards correctness XP, independently of confidence. Ethics retains flat completion XP. The exact point amounts remain provisional.
- `scoreCalibration(confidence, correct)` keeps the earlier log calculation **separate from XP**: `100 × (1 + log₂₀ p)`, where `p` is confidence when right and `1 − confidence` when wrong. It describes the binary event that the selected answer was correct, not a full distribution over answer options. It is a teaching aid, not demonstrated mastery.
- Learner calibration uses only the first answer to each check and only explicit confidence reports. Missing confidence is not replaced with 50%. Display counts and avoid strong conclusions from small samples.
- The future recorded-model overlay uses the same eligible checks and confidence reports, with model/date/counts and omissions labeled. Never fabricate or cherry-pick results. Checks requiring an inaccessible live figure state are skipped and counted as omissions.
- F3 may explain the relationship between log scoring and probability training, with sources. XP is no longer that formula; do not say “the rule that scores your XP trained the model.”

## Technical plan

- **Static site** on a host that doesn't sleep. No server is needed for P0.
- **Mobile first:** base styles are the 360px phone layout; breakpoints only add. Per-figure phone layouts, touch rules and the performance budget are in [mobile.md](mobile.md).
- **Progress** is stored in the browser, with an export and import code so it can move between devices.
- **Recorded model outputs** are JSON files made by a script in the repo, run once. Each is labeled with the model and the date. (The model's answers to marked confidence checks, recorded for the calibration overlay, were archived off the site when calibration was retired on 2026-11-25.)
- **In the browser:**
  - a real tokenizer (a JavaScript port)
  - a tiny classifier we write ourselves, so it can be explained in the interview
  - precomputed embeddings
- **No live AI in P0.** If any is added later: a proxy with a spending cap and a cached fallback.
- **Framework:** to be decided, and listed on the References page whatever it is.

## Quality bar

These lines are easy points to lose. *(Function and Compatibility, Spelling and Grammar, Graphics and Color)*

- **Links:** an automated link and image checker runs on every deploy.
- **Mobile first:** every layout is designed at `360px` first, then enhanced. Chrome, Firefox, Edge and Safari (incl. iOS Safari), real phones weekly (one iPhone, one mid-range Android), `320`/`360`/`390`, and **school Chromebooks (`1366×768`)**. See [mobile.md](mobile.md#testing).
- **Accessibility:** WCAG AA contrast, everything usable from the keyboard, reduced motion respected, and labels for screen readers.
- **Speed:** Core Web Vitals "good" on a mid-range phone over throttled 4G, a per-page JS budget enforced in CI, and nothing loads that the page doesn't use. Every figure shows its worked state before its heavy code loads.
- **Writing:** we write the text, two people review every lesson, and every page gets a spelling and grammar pass. Aim for a ninth-grade reading level and max ~250 words per lesson.

## Outside the first-release baseline

Accounts, Arena and social play, live-model tutoring, the teaching mascot, wider AI + X missions, workflow builders, multimodal/3D experiments and personalized paths remain in [the full roadmap](../roadmap.md). They are not prerequisites for the eleven-lesson release. Older permanent-cut language is superseded by that roadmap.

## Milestones

The detailed plan is [work-packages/](work-packages/README.md): nine stages of completion (WP1 Foundations → WP9 Nationals), each with dated milestones and claimable lanes. Summary, working backwards from the real Georgia TSA freeze (**Feb 12, 2027, 9:00 PM** in `myGATSA`):

Compressed on 2026-11-22: everything below through the freeze is done by **Mon Nov 30, 2026**; the work-package dates govern.

1. **Setup (Nov 22–23, 2026):** lock working name, framework/stack, JSON lesson schema, and section owners.
2. **The skeleton (by Nov 24):** warm design system, check & Confidence Calibration engine, completion/XP, 1 lesson per section, 1-page Glossary, About, 404, References. Deployed with automated link checker.
3. **All 11 P0 lessons + Flagships (by Nov 28):** 3 Fundamentals + 4 Tools + 4 Ethics lessons, Sample Profile preview. First chapter playtest.
4. **Badges, polish, paperwork & blind judge test (Nov 28–30):** 8–10 hand-drawn badges, `320`–`390px` phones on real devices + `1366×768` Chromebook + browser QA, spellcheck, advisor-signed Copyright Checklist PDF, Plan of Work Log, and a 5-minute blind judge test with 2–3 teachers/parents.
5. **Site frozen Nov 30; submitted in `myGATSA` once it opens. Georgia TSA State deadline: Feb 12, 2027 (9:00 PM).** (State conference: **Mar 17–20, 2027**, Athens, GA.)
6. **Nationals polish (Apr – mid-May 2027):** add P1 lessons, apply State feedback, freeze before mid-May Nationals deadline (Conference: **June 23–27, 2027**, Orlando, FL).
