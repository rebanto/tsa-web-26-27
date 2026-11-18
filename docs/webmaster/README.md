# Webmaster 2026–27

- [spec.md](spec.md): what we build
- [presentation.md](presentation.md): how the site presents itself to remote judges, and the interview
- [../principles.md](../principles.md): how we decide, and the taste rules

## The challenge (exact wording)

> You have been tasked with designing and developing an interactive Artificial Intelligence (AI) learning portal aimed at high school students (grades 9–12). The purpose of this site is to demystify AI by providing a foundational understanding of the technology, showcasing practical tools, and teaching techniques to leverage AI effectively and ethically in an academic setting.

Required:
- at least three distinct learning sections: fundamental AI concepts, practical AI tools and techniques, and ethical AI use
- "an interactive, gamified user interface (e.g., digital badges, experience points, or a progress dashboard) designed to engage students and visually track their completion of the learning modules"

## How it's actually judged, and what that means for us

Everything below comes from the 2027–28 guide and rating form.

1. **The website alone gets you to the semifinal.**
   - Two or more judges score 150 of the 200 points remotely, from our URL, before the conference.
   - The 12 semifinalists are picked on that score alone. The 10-minute interview (50 points) happens only after that.
   - **So:** the site has to explain itself. Nobody will be there to walk a judge through it.
2. **A site behind a login is not judged.**
   - **So:** no account wall anywhere. Progress is saved in the browser and works from the first click.
3. **Each judge is alone.**
   - Leagues, friends, matchmaking and spectating show one person an empty screen.
   - **So:** every competitive feature works for a single visitor. Use bots at fixed ratings, ghost runs (recorded attempts by real testers) and leaderboards seeded with those runs, labeled as such. An "invite a friend" screen is a dead end.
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
   - **So:** each section needs its own content, its own activities and its own proof of skill. One gimmick stretched across all three fails "distinct". Completion tracking is required. Our skill ratings come on top of it and don't replace it. The August plan, Blacklight Files, dropped XP and badges outright, which breaks this requirement.
8. **"Showcasing practical tools" is in the prompt.**
   - **So:** the practical section has to show real, named tools (what each is good for in school, what it costs, what it does with your data), not only prompting puzzles. A puzzle-only site would come up short here and on "well researched".
9. **Interactivity and mobile are scored.**
   - The top Graphics and Color score asks that "interactive elements effectively engage the user".
   - The top Function and Compatibility score needs no broken links or images, correct rendering in current Edge, Firefox and Chrome, and a site usable on mobile.
   - **So:** put interactive pieces in every section, run a link checker on every deploy, and test on a phone and in Firefox every week.
10. **The deadline freezes the site.**
    - Entries or changes after the mid-May deadline aren't judged, and the site must be reachable "24 hours a day, 7 days a week, 52 weeks per year."
    - **So:** the site has to run unattended for months:
      - no API key that expires or runs out of credit
      - no free-tier database that pauses when idle (Supabase pauses idle free projects)
      - pinned dependencies
      - an uptime monitor
      - a domain, if we buy one, paid through the summer
11. **Live AI on a public site is a liability.**
    - It exposes keys, costs money, hits rate limits, has outages, and answers differently every time.
    - **So:** the site works without a live model:
      - Record real model outputs once and serve them as data, labeled with the model and the date.
      - Run small models in the browser for the hands-on parts.
      - If a server-side model appears anywhere, put it behind a proxy with a spending cap and a cached fallback.
12. **The paperwork is scored and has traps.**
    - The reference page needs four items:
      - every source used
      - written permission for any copyrighted material
      - the Student Copyright Checklist (PDF, 1 page)
      - the Resources and AI Reflection (PDF, up to 4 pages)
    - Any framework used must be listed on that page.
    - Website builders and content management systems (Wix, Squarespace, Webflow, WordPress and similar) are a rules violation, which costs 20%.
    - All pages must be built during this school year.
    - **So:** keep the reference page and the reflection up to date from day one, and don't reuse code from Zeit.
13. **AI is allowed, but the content has to be ours.**
    - The lowest Content score is for content that "lacks originality". Spelling and Grammar is its own line.
    - **So:** write the lesson text ourselves. Generated filler reads as generic.
14. **The interview is about process and research.**
    - The guide stresses "web design methods and practices" and "research for the annual design topic."
    - The top engagement score describes the interview becoming "a conversation about the topic and solution."
    - **So:** start a design log, user-testing notes and a research file now. All six members should be able to discuss AI literacy, not just the site.
15. **The one past winner we studied closely was conventional and complete.**
    - Maitso, the 2025 Nationals first-place site, was a broad, polished restaurant site. It even had a box of test credentials labeled for TSA judges.
    - **So:** novelty isn't required, but completeness and polish are. That's two sites (with Roots and Routes), so it's a hint, not a law.

## Direction: a puzzle trainer with real lessons

Your notes already point here: puzzles instead of assignments, a count-up timer, a review after each puzzle, and a rating kept separate from XP. Keep that core, drop the parts that need live users or live AI, and give it a real content layer so it reads as a learning portal and not only a quiz game.

**The structure:**
- **Lessons** are short interactive explainers (predict → manipulate → reveal) with sources. Finishing a lesson's checks completes it.
- **Puzzles** are the basic unit of practice: short, self-contained, rated and reviewed.
- **The tool guide** in the practical section showcases real tools with recorded examples.
- **Progress** tracks completion (required) and skill (our addition) side by side.

The full site map, lesson list, puzzle types and gamification rules are in [spec.md](spec.md).

**From the earlier notes:**
- **Keep:** puzzles, the count-up timer, post-puzzle review, a rating separate from XP, case files and "write the rule".
- **Changed:** "write the rule" becomes a structured rule builder, since a free-text rule can't be checked without a live model.
- **Drop:**
  - the mascot that gets angry (a quiet mascot is allowed, see [principles](../principles.md))
  - leagues, friends and spectator mode, which need real users
  - grading by a live model
  - 3D generation that doesn't serve a lesson

## Open questions

- Do we put a small "three-minute tour" link on the home page for anyone, judges included? (Recommended: yes, see [presentation.md](presentation.md).)
- Who owns which section? Six members map well to three content sections plus engineering, design and research.
- Can we get 20 or more students to playtest? The bots, ghost runs and "how others answered" all need their data.
- We haven't read the General Rules section on AI or the Resources and AI Reflection form yet.
- What are our state conference's deadlines and format?

---

Sources:
- the 2027–28 Webmaster guide and rating form
- [TSA Themes and Problems](https://tsaweb.org/competitions/themes-and-problems?hspage=3)
- [Maitso](https://maitso.vercel.app/) (2025 Nationals 1st) and [Roots and Routes](https://roots-and-routes-bothell.vercel.app/) (2026 Washington 1st)
