# Webmaster 2026–27

- [recording-pipeline.md](recording-pipeline.md): WP2.2 commands, provenance, validation and offline-test boundary.
- [design-references.md](design-references.md): researched 3D/UI inspiration and possible later applications.
- [rules-review.md](rules-review.md): the older attachment/newer repository guide distinction and remaining verification.
- [verification.md](verification.md): what automated checks establish and which human/device checks remain open.

Release boundaries are in [the roadmap](../roadmap.md); shared behavior is in [learning-rules.md](learning-rules.md). The full concept is retained beyond the first-release baseline. Dates and event-rule interpretations below still require the advisor checks listed at the end.

- [philosophy.md](philosophy.md): **read first.** The idea every feature serves, and how it's enforced
- [spec.md](spec.md): what we build
- [visual.md](visual.md): visual directions, section registers, and interactive figures
- [mobile.md](mobile.md): mobile-first rules, per-figure phone layouts, performance budget
- [presentation.md](presentation.md): how the site presents itself to remote judges, and the interview
- [work-packages/](work-packages/): the build as 9 stages of completion (WP1–WP9), each packed with dated milestones and claimable lanes
- [decisions.md](decisions.md): Week-1 decisions and their status (proposed / decided / open)
- [research.md](research.md): what each lesson still needs (sources, datasets, permissions, recordings)
- [plan-of-work-log.md](plan-of-work-log.md): the Plan of Work Log (required on the Reference Page)
- [../principles.md](../principles.md): how we decide, and the taste rules

## Release status · November 23, 2026

All 11 P0 lessons (F1–F3, T1–T4 and E1–E4) are shipped on main. [WP8](work-packages/wp8-release-and-state.md) tracks the [browser QA sweep](qa-log-2026-11.md), [rating-form walk](presentation.md#make-every-rating-line-findable), [Resources and AI Reflection draft](ai-reflection-draft.md) and [interview pack draft](interview-pack.md). The [completeness ledger (2026-11-24)](completeness-2026-11-24.md) classifies every open item as done, agent, in flight or people.

The team still needs to run WP7 with students and lock the check list, test real phones and a Chromebook, run blind judging, get the advisor's rules and paperwork sign-off, rehearse and submit in myGATSA. The final model calibration run waits for the WP7 lock. The production freeze, release tag and submission record follow those gates.

### Export the reflection draft for review

From the repository root with Python and Chrome installed, run the following:

```powershell
python -m pip install Markdown
python -m markdown -x tables -e utf-8-sig -f "$env:TEMP/tsa-ai-reflection.html" docs/webmaster/ai-reflection-draft.md
```

Open the HTML in Chrome. Press **Ctrl+P**, choose **Save as PDF**, set Letter paper and turn off headers and footers. Verify the PDF is at most four pages and check for clipped text. Use the official form and approved content for the submission PDF.

## The challenge (exact wording)

> You have been tasked with designing and developing an interactive Artificial Intelligence (AI) learning portal aimed at high school students (grades 9–12). The purpose of this site is to demystify AI by providing a foundational understanding of the technology, showcasing practical tools, and teaching techniques to leverage AI effectively and ethically in an academic setting.

Required:
- at least three distinct learning sections: fundamental AI concepts, practical AI tools and techniques, and ethical AI use
- "an interactive, gamified user interface (e.g., digital badges, experience points, or a progress dashboard) designed to engage students and visually track their completion of the learning modules"

## How it's actually judged, and what that means for us

Everything below comes from the *High School Competitive Events Guide for the 2027 & 2028 National TSA Conferences* and its rating form.

1. **The website alone gets you to the semifinal.**
   - Two or more judges score 150 of the 200 points remotely, from our URL, before the conference.
   - The 12 semifinalists are picked on that score alone. The 10-minute interview (50 points) happens only after that.
   - **So:** the site has to explain itself. Nobody will be there to walk a judge through it.
2. **A site behind a login is not judged.**
   - **So:** no account wall anywhere. Progress is saved in the browser and works from the first click.
3. **Each judge is alone.**
   - Leagues, friends, matchmaking, bots and spectating either show an empty screen or feel like off-theme clutter.
   - **So:** every interactive and gamified feature works natively for one visitor—completion bars, XP, Confidence Checks ("How sure are you?"), a visual topic grid, and hand-drawn skill badges. An "invite a friend" screen or fake Elo bot is a dead end.
4. **Theme Challenges is the heaviest line (×3, 30 points).**
   - The top score needs a solution that is "well researched", every expected component, plus "additional related elements that enhance the final product", and "no unrelated or distracting elements".
   - **So:** more features score more, but only if each one is visibly about learning AI. Off-theme extras cost points, and the research has to show on the page (sources on every lesson), not just exist in our notes.
5. **The theme has to show on every page (Theme, ×2).**
   - The top score: the theme "is reflected in the supporting pages."
   - **So:** no generic pages. Even the progress page and the 404 belong to an AI learning site.
6. **80 of the 150 website points are about how the site reads and looks.**
   - Theme, Content, Layout and Navigation, and Graphics and Color are each ×2.
   - **So:** taste is worth a lot here, unlike Software Development, where nothing on the form scores looks.
7. **The required structure isn't optional.**
   - Three distinct sections plus gamification, and the gamification has to "visually track their completion of the learning modules."
   - **So:** each section needs its own content, its own activities and its own proof of skill. One gimmick stretched across all three fails "distinct". Completion tracking is required. Completion tracking is required; XP and badges are implementation choices, not individually required by the supplied prompt. Confidence calibration does not replace completion.
8. **"Showcasing practical tools" is in the prompt.**
   - **So:** the practical section has to show real, named tools (what each is good for in school, what it costs, what it does with your data), not only prompting puzzles. A puzzle-only site would come up short here and on "well researched".
9. **Interactivity and mobile are scored.**
   - The top Graphics and Color score asks that "interactive elements effectively engage the user".
   - The top Function and Compatibility score needs no broken links or images, correct rendering in current Edge, Firefox and Chrome, and a site usable on mobile.
   - **So:** put interactive pieces in every section, run a link checker on every deploy, and test on a phone and in Firefox every week.
10. **The deadline freezes the site.**
    - **Georgia TSA State pre-conference freeze: Feb 12, 2027 (9:00 PM)** in `myGATSA` (State conference: **Mar 17–20, 2027**, Athens, GA).
    - **National TSA freeze: mid-May 2027** (Nationals: **June 23–27, 2027**, Orlando, FL).
    - Changes after a deadline aren't judged (and can disqualify), and the site must stay reachable 24/7.
    - **So:** the site runs completely unattended for months:
      - no API key that expires or runs out of credit
      - no free-tier database that pauses when idle (Supabase pauses idle free projects)
      - pinned dependencies
      - an uptime monitor
      - a domain, if we buy one, paid through the summer
11. **Live AI on a public site is a liability.**
    - It exposes keys, costs money, hits rate limits, has outages, and answers differently every time.
    - **So:** the site works without a live model:
      - Record real model outputs once and serve them as data, labeled with the model and the date.
      - Run small demos directly in the browser (real JS tokenizer, tiny 2D classifier, token-window visualizer).
      - If a server-side model appears anywhere, put it behind a proxy with a spending cap and a cached fallback.
12. **The paperwork and general rules have 20% traps.**
    - The repository's 2027–2028 event extract permits **individual entries, up to six participants**, one team per chapter. Confirm applicable attire requirements against the current General Rules; the event extract specifies TSA competition attire.
    - **Citations:** cite *every* outside image, font, quote, study, or library—even free ones—in MLA, APA, Chicago, or IEEE.
    - The Reference Page needs:
      - every source used (cited cleanly in MLA/APA)
      - written permission for any copyrighted material
      - the advisor-signed **Student Copyright Checklist** (PDF, 1 page)
      - the **Resources and AI Reflection** (PDF, 4 pages max)
      - our **Plan of Work Log** as a development record (date, task, time, initials); verify its submission role against the current forms/General Rules
      - every framework/library used
    - Website builders and CMS tools (Wix, Weebly, Squarespace, Webflow, WordPress) are a 20% rules violation. Multi-page real code only, built fresh this school year (don't reuse code from Zeit).
13. **The event guide permits GenAI subject to the General Rules.**
    - The Content line rewards original writing aligned with the site's purpose. The team lead authorized agent drafting and independent agent review.
    - The Plan of Work Log and reflection identify where agents contributed and which claims were checked. The team and advisor still confirm the applicable rules and sign off.
14. **The interview is about process and research.**
    - The guide stresses "web design methods and practices" and "research for the annual design topic."
    - The top engagement score describes the interview becoming "a conversation about the topic and solution."
    - **So:** start a design log, user-testing notes and a research file now. All team representatives should be able to discuss AI literacy and the site.
15. **The one past winner we studied closely was conventional and complete.**
    - Maitso, the 2025 Nationals first-place site, was a broad, polished restaurant site. It even had a box of test credentials labeled for TSA judges.
    - **So:** novelty isn't required, but completeness and polish are. That's two sites (with Roots and Routes), so it's a hint, not a law.

## Direction: an interactive AI learning workbench with Confidence Checks

**Foundational idea ([philosophy.md](philosophy.md)): every behavior has a mechanism, and you can see it.** Fundamentals teaches the mechanisms (*How does it actually work?*), Tools & Techniques applies them (*How do you use it well?*), and Ethics traces their consequences (*What does it change for people?*). Each interactive gets the shape its job needs (predict first only where the surprise teaches), every Tools and Ethics lesson links `Why it happens ←` to its mechanism, and the site shows its own workings. Built **mobile first** ([mobile.md](mobile.md)).

The first release uses exploration and **Confidence Checks ("How sure are you?")** where confidence judgment teaches something. Competition remains in the full roadmap, after the core learning experience works.

**The structure (lean P0 for Feb 12, 2027):**
- **11 tight P0 lessons (3 Fundamentals · 4 Tools · 4 Ethics):** each capped at ~250 words, **one** focused interactive, and 2 quick checks (~2 minutes to finish), plus inline sources and offline **"Spot the Misconception"** checks (the Feynman effect without a talking bot).
- **Confidence Checks** ask how sure you are (25%, about 33%, 50%, 75%, 95%; no default) on marked confidence checks, then plot your calibration on the Progress page.
- **Hands-on interactives (100% in-browser, zero live APIs):** 3 playable AI eras (`ELIZA` → `Markov` → `Transformer`), **Break It Mode** on our tiny Clickbait classifier, **Tokens & Token Tax**, **Tool Guide + Model Matchmaker**, **Hallucination Autopsy + Citation Sleuth**, offline **Model Detective**, **Human or AI?** specimen check, **Fakes & Consent** (2026–27 synthetic media literacy), and **Write Your Class's AI Policy**.
- **Five Ethical Lenses & Ethics Profile:** every Ethics case applies five lenses (*Who benefits/bears costs, Consent, Disclosure, Substitution, Verification*) and updates a personal **Ethics Profile** on Progress instead of an awkward Ethics score.
- **Progress (4 clean widgets—zero clutter):** Completion bars + XP, Confidence Calibration chart, Ethics Profile, and hand-drawn Skill Badges—plus a 1-click **Sample Student Profile** preview (P0) and a **1-page Student Cheat Sheet / Glossary (P0)**.
- **Mechanism links (formerly Connected Threads):** every Tools and Ethics lesson links `Why it happens ←` to the Fundamentals mechanism behind it; the spine is *Hallucinations*: next-word probability (F3) → Hallucination Autopsy (T3) → Air Canada ruling (E3). See [philosophy.md](philosophy.md#the-mechanism-map).

The full site map, first-release P0/P1 list, lesson table and gamification rules are in [spec.md](spec.md) and [visual.md](visual.md).

**From the 22-page master brainstorm (`TSA Web + SD 2026.pdf`) — sorted:**
- **In P0 (shipping by Feb 12):** Break It Mode, 3-Era Playable History, Model Matchmaker, offline Model Detective, Five Ethical Lenses + Ethics Profile, Write Your Class's AI Policy, static Human-or-AI opener, Fakes & Consent (synthetic media), offline Spot the Misconception, Confidence Calibration, mechanism links, and 1-page Glossary/Cheat Sheet.
- **Outside this first release; retained where applicable in [the roadmap](../roadmap.md):**
  - Competitive Arena (Prompt Golf, live Prompt Wars, Promptathon, Open/Engine Elo, Rush, Bots, Ghost Runs, Leagues, Friends, Spectator, Judge vs. Judge—requires separate service and population planning)
  - Live "Teach the Mascot" AI chatbot & dramatic Weekend Path
  - 11-subject AI + X missions & separate Careers portal (weave AP Bio, Algebra, History/English, CS directly into existing lessons instead)
  - Visual AI Workflow Builder (n8n clone) & 3D/Video/Image Gen Lab (Astra)
  - Onboarding commitment quiz (Extended/Focused/Weekend paths)
  - Additional dashboard views and broader model demonstrations; avoid duplicating existing activities without a learning reason
  - Isometric slab trails on section indexes

## Immediate Week-1 decisions (before coding)

- Pick our **framework/stack**, **working name**, and how the team claims work (no owners: anyone claims any lane and pushes often). See [WP1](work-packages/wp1-foundations.md).
- Verify our guide quotes against the advisor's official **2027 & 2028** High School Webmaster guide PDF + **Georgia SLC Quick Reference Guide** (`myGATSA`) to confirm exact Feb 12 upload rules.
- Confirm exact team size (2–6) for the interview role split.

---

Sources:
- [the 2027 & 2028 Webmaster guide and rating form](../rules/hs-webmaster-guide-2027-2028.pdf) (*High School Competitive Events Guide for the 2027 & 2028 National TSA Conferences*)
- [TSA Themes and Problems](https://tsaweb.org/competitions/themes-and-problems?hspage=3)
- [Maitso](https://maitso.vercel.app/) (2025 Nationals 1st) and [Roots and Routes](https://roots-and-routes-bothell.vercel.app/) (2026 Washington 1st)
