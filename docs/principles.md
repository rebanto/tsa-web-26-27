# Principles

These apply to both entries and should outlast any one plan. When a decision is unclear, check it against this page.

## How we decide

- **Familiar shape, done better.** A judge should recognize what kind of product it is within five seconds (a puzzle trainer, a course site), then find it deeper and more careful than anything else they see that day.
- **Premise last.** Clever premises (a metaphor, a story world, an "AI-powered" twist) are where the cringe comes from, and they break in demos. Pick a real skill and a familiar loop first.
- **Steelman before dropping.** Before cutting an idea, write down its strongest version. Drop it only if that version still fails.
- **Every feature names its points.** Each feature says which rating-form line it earns. If it earns none and isn't required, it waits.
- **Measure, don't claim.** No number on a screen, a slide or in an answer that we didn't measure. Small honest numbers ("9 of 14 testers") beat big vague ones.
- **Read the rule, don't guess it.** When a plan depends on a rule, quote the guide in the doc and link it.
- **Two events, two native shapes.** Webmaster and Software Development share taste, not game mechanics. Don't paste Elo ratings or speedruns into an event where they don't belong.

## Taste rules

- **Name it cleanly before building the UI system.** Use one plain word or phrase, with no "AI", Quest, Academy, Lab, Hub, Buddy, Genius or "-ify". Don't rush naming while brainstorming, but lock a working name before drawing logos, favicons, or start screens.
- **No visual clichés.** No robots, glowing brains, sparkles, circuit-board backgrounds or purple-to-blue gradients, and not the out-of-the-box look of a component library.
- **Warm, not sterile.** Restraint cuts clutter and clichés—not warmth, personality, or visual craft. We're designing for grades 9–12 and volunteer TSA judges, not an austere academic PDF. Think Desmos, Brilliant, or Teenage Engineering.
- **At most one mascot, and it stays quiet.**
  - It works as an identity: logo, favicon, empty states, the 404 page, loading screens, and maybe one small reaction on a results screen (pleased or unimpressed).
  - It never talks in the main interface, never cheers, and never guilt-trips. Duolingo's owl is the example of what not to do.
  - It is drawn by a person (one of us, or commissioned), not generated.
  - Good examples: Rust's Ferris, the Go gopher, GitHub's Octocat, Mailchimp's Freddie.
  - A mediocre mascot is worse than none. Show the drawing to five honest people—if it doesn't land right away, ship with crisp geometric icons and no mascot.
- **Plain, curious copy.** Keep it short, sharp, and human—like *3Blue1Brown* or *The Pudding*, not a dry manual. No "unlock", "empower", "journey" or "revolutionize", and no exclamation marks in the interface. Say what it does ("Click the line with the bug"), not what it is ("an innovative debugging experience").
- **Reward skill and honest judgment, not consumption.**
  - Ratings belong where there's an objective right answer and speed/skill growth (debugging).
  - Confidence checks (calibration) belong where the skill is judging whether an answer can be trusted (AI literacy).
  - Completion tracking is required in Webmaster. Show it plainly.
  - Badges mark things that took real skill or effort. No confetti for clicking Next.
- **Real content everywhere.** No placeholder text, fake testimonials, invented user counts or made-up statistics. Sample data is labeled as sample.
- **Speed is design.** Everything responds instantly, there are no spinners where the data is local, and the core practice loop works cleanly from both keyboard (`1`–`4`, `j`/`k`, `Enter`, `Space`) and touch.
- **Restraint.** One typeface family, a disciplined palette (one main accent plus clear green/red status colors always paired with `✓`/`✗` shapes), and motion only when it explains something or gives crisp tactile feedback.
- **Fonts follow content, not sections.** Headings and body use the same face on every page. Mono marks code, data and machine output wherever it appears. Different parts of a product never get different fonts or accent colors to look distinct; they differ by structure.
- **Screenshot test.** Would it look at home next to Lichess, Monkeytype, Linear or Desmos—while still inviting a ninth grader to click around? If it looks like generic ed-tech slop *or* a dry worksheet, start over.
