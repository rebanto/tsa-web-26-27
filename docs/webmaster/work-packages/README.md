# Webmaster: work packages

The Webmaster build is split into **nine work packages that track progress toward a finished, submitted site**, not who does the work. Each package is a **stage of completion**: a state the product reaches, with dated milestones packed inside it and a clear exit test. Packages close in order. Work inside a later package can start as soon as its entry conditions are met.

**Two documents govern every package. Read them before any code:**
- [philosophy.md](../philosophy.md): *every behavior has a mechanism, and you can see it.* Fundamentals teaches the mechanisms, Tools applies them, Ethics traces their consequences. Each interactive gets the shape its job needs, and the craft rules (reasons over precedents, designed states, emphasis by contrast, undo over confirm) apply everywhere. It's enforced by schema, the PR template and a steward gate.
- [mobile.md](../mobile.md): everything is built at **360px first**, then enhanced. It includes a phone layout for every P0 figure and a performance budget.

Release scope comes from [the roadmap](../../roadmap.md); first-release details come from [spec.md](../spec.md), [visual.md](../visual.md) and [presentation.md](../presentation.md). [Shared learning rules](../learning-rules.md) supersede earlier blanket prediction/dial and log-XP requirements.

**Schedule (2026-11-22):** every build and paperwork package, WP1–WP8, finishes by **Mon Nov 30, 2026**. Only outside dates stay where they are: the `myGATSA` submission deadline (Fri Feb 12, 2027, 9:00 PM), the State conference (Mar 17–20) and Nationals (WP9). See [schedule risks](#schedule-risks).

**Dependency correction:** WP2 names E3, which depends on F3. Start WP3/F3 early and ship it before E3; WP2 cannot close before that dependency and its actual exit test pass.

## The packages

| WP | Stage reached when it closes | Milestones inside | Window | Closes |
| --- | --- | --- | --- | --- |
| [WP1](wp1-foundations.md) | **Foundations:** decisions made, repo deploys, contracts frozen, design tokens exist | 1.1 decisions · 1.2 repo + CI · 1.3 contracts · 1.4 tokens · 1.5 research list | Nov 22 – Nov 23 | **Mon Nov 23** |
| [WP2](wp2-walking-skeleton.md) | **Walking skeleton:** a judge can finish one lesson per section on a phone and a Chromebook, and progress updates | 2.1 chrome + engine · 2.2 recording pipeline · 2.3 three lessons + indexes · 2.4 site pages v1 | Nov 23 – Nov 24 | **Tue Nov 24** |
| [WP3](wp3-mechanisms.md) | **Mechanisms complete:** all of Fundamentals shipped; every mechanism the site links to exists; platform hardened | 3.1 classifier · 3.2 tokenizer + Token Tax · 3.3 next-word fan · 3.4 platform hardening | Nov 23 – Nov 25 | **Wed Nov 25** |
| [WP4](wp4-application.md) | **Application complete:** all of Tools & Techniques shipped | 4.1 Hallucination Autopsy · 4.2 Model Detective · 4.3 Prompts · 4.4 recordings + tool facts | Nov 24 – Nov 27 | **Fri Nov 27** |
| [WP5](wp5-consequences.md) | **Consequences complete:** all of Ethics shipped, including the capstone | 5.1 lenses + Ethics Profile · 5.2 Human or AI? · 5.3 Fakes · 5.4 Class AI Policy | Nov 24 – Nov 28 | **Sat Nov 28** |
| [WP6](wp6-site-and-progress.md) | **Feature complete:** every P0 page and widget done; the whole site tells one story | 6.1 Home · 6.2 Progress + Sample Profile · 6.3 Cheat Sheet, About, References, 404 · 6.4 brand + mechanism audit | Nov 24 – Nov 28 | **Sat Nov 28** |
| [WP7](wp7-playtest-and-lock.md) | **Content locked:** tested on real students, findings fixed, prose final | 7.1 playtest · 7.2 fixes · 7.3 content lock | Nov 28 – Nov 30 | **Mon Nov 30** |
| [WP8](wp8-release-and-state.md) | **Submitted and interview-ready:** release candidate passes QA and blind judges, paperwork done, submitted, team rehearsed | 8.1 RC · 8.2 QA + blind test · 8.3 frozen + submission-ready · 8.4 interview ready | Nov 28 – Nov 30 | **Mon Nov 30** (submit in `myGATSA` once it opens; deadline Feb 12, 9:00 PM) |
| [WP9](wp9-nationals.md) | **Nationals version:** P1 lessons, State feedback applied, refrozen | 9.1 feedback · 9.2 P1 lessons · 9.3 re-verify · 9.4 Nationals freeze | Mar 21 – mid-May | **mid-May (Nationals freeze)** |

```
Sun 22  Mon 23  Tue 24  Wed 25  Thu 26  Fri 27  Sat 28  Sun 29  Mon 30   (Nov 2026)
|-WP1--|
        |--WP2--|
        |------WP3------|
                |---------WP4-----------|
                |---------WP5-------------------|
                |---------WP6-------------------|
                                                |------WP7-----|
                                                |------WP8-----|   then: submit by Feb 12 · State Mar 17–20 · WP9
```

WP3–WP6 overlap on purpose: that's where most of the work is, and it's where the team spreads out. Each package still closes on its own date, in order. WP7 and WP8 overlap only on the last weekend: QA and paperwork run on what is already locked while the playtest fixes land.

### Schedule risks

Eight days leaves no slack, so these are the things most likely to break it. Raise them early, not on the day.

- **Lesson prose is the bottleneck.** All 11 lessons need prose, checks and takeaways, each read by a teammate who didn't write it before it ships. That's about two lessons a day from Mon Nov 23.
- **Thanksgiving is Thu Nov 26.** Plan that day as light or off.
- **The playtest (WP7.1) and the blind judges (WP8.2)** need real students, teachers or parents over the holiday weekend. Book them by Tue Nov 24.
- **Outside sign-offs:** the advisor's Copyright Checklist signature, written permissions for student writing (E1) and media (E2), and the rule check. Ask for these by Tue Nov 24.
- **Badge art (WP8.1)** is drawn by a teammate; start it by Wed Nov 25.
- **`myGATSA` may not accept a submission yet.** Nov 30 means frozen and ready; the upload happens as soon as the portal opens, and no later than Feb 12, 9:00 PM.

## How a package works

- **Lanes, not owners.** Each package lists its **lanes**: independent streams of work that can run at the same time, each sized for one developer and their agents. Anyone can claim any lane by writing their initials in the lane table. When a lane is done, claim another, in the same package or the next one that's open. The number of lanes, not the number of people, sets how wide a package can go.
- **Entry conditions.** A package says what must already be true before its lanes can start. If they're met early, start early.
- **Milestones.** Each package packs several dated milestones (`3.1`, `3.2`, …), each with a checklist and a "done when." A milestone is done only when its checklist is done, not when its date arrives.
- **Exit test.** Each package ends with a test that says the stage is reached. A package isn't closed until the exit test passes, and the next one in order can't close before it.
- **Handoff log.** Each package ends with a handoff log. Update it at every milestone so any lane can change hands without a meeting: what's done, what's half done, the next step, links to branches or PRs.
- **Late work rolls forward, visibly.** If a milestone slips, move it into the next open package's checklist with a note in both handoff logs. Never mark a package closed with open P0 items.

## Nobody owns an area

Decided 2026-11-22: there are no content owners or fixed roles. **Anyone can pick up any lane, lesson or fix.** To avoid two people doing the same work:

1. **Claim it before you start.** Write your name and the date in the lane's `Claimed by` cell (or the handoff log), then commit and push that one-line change straight away, so everyone sees the claim.
2. **Push often.** Small commits, pushed at least every working session, so nobody loses work and the PR preview stays current. Open a draft PR early.
3. **Release it if you stop.** Clear your claim, or leave a handoff-log row saying where you got to.

**Reviews** come from any teammate who didn't do the work: a second person reads every PR, and every lesson before it ships (see [Definition of "shipped"](#definition-of-shipped-for-any-lesson)). For the interview, split the speaking parts when you rehearse ([presentation.md](../presentation.md#roles)).

## Shared contracts (defined in WP1, frozen Nov 23)

These let many lanes run at once. WP1 writes them as code (types + JSON schema + stub components). This list is the minimum they must cover. Any change after Nov 23 needs a second teammate's review, and the PR notes which open lanes it affects.

1. **Lesson content file.** One file per lesson: `id`, `section` (`fundamentals` | `tools` | `ethics`), `order`, `title`, `status` (`shipped` | `draft`), human-written prose blocks, the figure to mount, its checks, `sources` (ids), glossary terms used, and the **philosophy fields** (validation fails without them):
   - `takeaway: { howItWorks, so }`: human-written, optional source ids
   - `figure.interaction`: explore, experiment, investigate, compare, judge or build
   - `predict`: required for experiments; optional elsewhere
   - Fundamentals: `mechanisms`, the mechanism ids it teaches. The ids are fixed at contract freeze so later lessons can reference them early: `rules-vs-learned`, `learning-from-data`, `tokens`, `next-token-probability`.
   - Tools and Ethics: `because`, at least one mechanism id. A **shipped** lesson may only point at a mechanism taught by a **shipped** Fundamentals lesson. Drafts may point at drafts.

   **Only `status: shipped` lessons count in any denominator or appear in navigation.**
2. **Check record.** `id`, `section`, `theme`, `type`, `prompt`, `payload`, `explanation`, `sources`, and `model` + `date` where a model was involved. Factual checks opt in with `confidence: true`; only those checks require the dial. Ordinary checks omit it. Ethics rulings also carry `outcome`, `lenses` and `counterArgument`, and are never graded right or wrong.
3. **Check type registry.** Generic types (multiple choice, sort into bins, tap-to-mark span, confidence dial wrapper, Spot the Misconception, ruling-with-reveal). New types (for example the probe deck in WP4) register without editing engine code.
4. **Progress events and store.** Events: `check.answered` (correctness, optional reported confidence), `lesson.completed`, `ethics.ruling` (lenses picked, initial vs. final call), `badge.earned`. `localStorage` with `mine` and `sample` profiles and export/import codes. Selectors: completion per section, XP, calibration buckets; the `ethicsProfile` selector is built in WP5 on the same events. **XP comes only from the scoring function:** first factual answers earn 100 if right, 0 if wrong, independent of confidence; Ethics rulings retain flat 77 completion XP. The log calculation is a separate confidence score; amounts are provisional ([spec.md](../spec.md#xp-and-calibration-math)).
5. **Recorded model output.** `{ id, model, date, prompt, output, edits?, logprobs? }`, rendered only through the provenance card so "Highlight AI Examples" finds every one. **Model check answers** `{ checkId, model, date, answer, confidence }` feed the calibration overlay.
6. **Shared lesson pieces.** One component each, identical everywhere: confidence dial + check bar, `How this works` panel, `Why it happens ←` / `Where this shows up →` links, takeaway card.
7. **Source registry.** MLA/APA-ready fields, `usedIn` lesson ids, `checkedOn` for tool facts. One file per section plus `sources/site`, so parallel lanes don't conflict.
8. **Glossary terms.** `{ term, short, long, seeAlso, lessons }`. Lessons mark terms with the shared `Term` component.
9. **Sample fixtures.** A labeled sample progress dataset covering every event type, so Progress can be built before every lesson exists.

## Rules for every lane

- **Pass the philosophy test.** Every PR that adds or changes a lesson, figure, check or page answers the seven questions in the [PR template](../../../.github/pull_request_template.md). A feature that can't name the mechanism it teaches or traces to doesn't ship.
- **Build at 360px first.** Phone layout first, desktop as enhancement, per [mobile.md](../mobile.md). Every UI PR includes a 360px and a `1366×768` screenshot.
- **Show the workings.** Every in-browser demo ships with its `How this works` panel showing the real mechanism, never a simplified fake.
- **Prose is reviewed and disclosed.** Anyone, teammate or agent, can draft lesson text (~250 words), case write-ups and takeaways. A teammate who didn't draft it reads and edits it before it ships, and checks every claim against its source. Agent-drafted text is logged in the Plan of Work Log so the Resources and AI Reflection can say exactly where AI was used. The AI Reflection itself is written by the team. Since 2026-11-23 agents may also verify sources and do the philosophy check (a different agent from the author), always logged ([decisions.md](../decisions.md)).
- **Drawings are human-made.** Badges, the optional mascot and any illustration are drawn by a teammate.
- **No live AI on the site.** Everything model-generated is recorded once and served as data with its model and date.
- **No placeholders on the live site.** Unfinished lessons stay `status: draft` and are invisible. The production URL is judgeable at all times from WP2 on.
- **Cite as you go.** Every outside image, font, library, quote and study goes into the source registry the day it's used. Missing citations cost 20%.
- **Log your time.** Every working session gets a Plan of Work Log line (date, task, time, initials).
- **Review by someone else.** Every PR gets a second teammate's review. Shipping a lesson needs the philosophy check below from a teammate who didn't write it.
- **Test where judges and students are.** Check your own work in Firefox and on a real phone every week, not only at the end.

## Definition of "shipped" for any lesson

A lesson can flip to `status: shipped` only when all of these hold, **and a teammate who didn't write it has done the philosophy check** ([philosophy.md](../philosophy.md#how-the-philosophy-is-enforced)):

- [ ] prose ≤ ~250 words, read and edited by a teammate who didn't draft it, spell-checked; agent drafting logged
- [ ] exactly one focused interactive with a declared learning job and meaningful worked starting state; experiments require a prediction before Run
- [ ] its mechanism: declared (`mechanisms`, Fundamentals) or traced (`because` → `Why it happens ←`, Tools and Ethics)
- [ ] `How this works` panel on any in-browser demo
- [ ] 2 checks, the confidence dial only on checks marked `confidence: true` (Ethics: rulings with lenses instead)
- [ ] takeaway card (**How it works** / **So**), reviewed like the prose
- [ ] every claim sourced inline; every source in the registry
- [ ] glossary terms marked
- [ ] works by keyboard (`1`–`4`, `Enter`, `Space`) and touch (tap alternative for every drag); WCAG AA contrast; reduced-motion fallback; text/table fallback behind any chart
- [ ] **built at 360px first** and matches its row in [mobile.md](../mobile.md#every-p0-figure-on-a-phone); checked at `320`/`360`/`390`, on a real phone, and at `1366×768`, in Chrome and Firefox
- [ ] finishing it updates header completion, XP and the relevant Progress widget
- [ ] link checker passes
