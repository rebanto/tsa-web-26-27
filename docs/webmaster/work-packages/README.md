# Webmaster: work packages

The Webmaster P0 scope ([spec.md](../spec.md), [visual.md](../visual.md), [presentation.md](../presentation.md)) is split into five work packages. Each package is one **milestone** with one owner (a developer plus their agents). Each package is written so that anyone can pick it up cold: scope, the contracts it uses and provides, the paths it owns, dated checkpoints, a definition of done, and a handoff log.

**Two documents govern every package. Read them before any code:**
- [philosophy.md](../philosophy.md): *every behavior has a mechanism, and you can see it.* Fundamentals teaches the mechanisms, Tools applies them, Ethics traces their consequences. Every interactive runs **predict → run it → see the mechanism → update**. It's enforced by schema, the PR template and a steward gate.
- [mobile.md](../mobile.md): everything is built at **360px first**, then enhanced. It includes a phone layout for every P0 figure and a performance budget.

| WP | Milestone | What it delivers | Interview role | Owner |
| --- | --- | --- | --- | --- |
| [WP1](wp1-platform.md) | **Platform & design system** | stack, deploy, CI, design tokens, shared chrome, the 6 figure compositions, check engine, progress store | Engineering | TBD |
| [WP2](wp2-fundamentals.md) | **Fundamentals section** | Manual index + 3 P0 lessons (eras, classifier + Break It, tokens + next-word fan) + 2 P1 | Fundamentals content | TBD |
| [WP3](wp3-tools.md) | **Tools & Techniques section** | Workbench index + 4 P0 lessons (Tool Guide, prompts, Hallucination Autopsy, Model Detective) + 1 P1, and the recorded-output pipeline | Tools & Techniques content | TBD |
| [WP4](wp4-ethics.md) | **Ethics section** | Casebook index + 4 P0 cases (Human or AI?, Fakes, Air Canada, Class AI Policy) + 2 P1, Five Lenses + Ethics Profile logic | Ethics content | TBD |
| [WP5](wp5-site-progress-launch.md) | **Site pages, progress & launch** | Home, Progress (4 widgets), Sample Profile, Glossary, About, References, 404, badges, QA sweep, paperwork, blind judge test | Design, research & process | TBD |

The sixth interview role (if a sixth student competes) splits off WP5: one person takes design and user testing, the other takes research, sources and the AI reflection.

## Dependency shape

```
          WP1 contracts v1 (Dec 1)
         /      |       |        \
      WP2     WP3     WP4      WP5
        \      |       |        /
         \  WP3 recorded outputs (feeds WP2 fan, WP4 specimens, WP5 calibration overlay)
          \    |       |      /
     WP5 integrates: Home syllabus, Progress, Sample Profile, References, QA
```

- **Only WP1 blocks everyone, and only on contracts, not on finished code.** WP1 publishes the contracts below as typed interfaces plus stub components by **Dec 1**. Section packages build against the stubs and swap in the real components as they land.
- **Flagship interactives don't wait for anything.** The tokenizer, classifier, ELIZA/Markov demos, Hallucination Autopsy and Policy Simulator are self-contained and can start on day one.
- **WP5 is last to finish by design.** It consumes every section's data. Until sections ship, it builds against the sample fixtures WP1 provides.

## Shared timeline (Georgia State freeze)

| Date | Checkpoint | Who |
| --- | --- | --- |
| **Mon Nov 23 – Fri Nov 27** | Week-1 decisions: working name, framework/stack, owners for each WP, verify guide quotes against the official 2026–27 PDF + Georgia SLC Quick Reference. Start the Plan of Work Log. | whole team |
| **Tue Dec 1** | **Contracts v1 frozen** (see below). Repo scaffold builds and deploys. | WP1 |
| **Fri Dec 11** | **Skeleton live:** chrome, check engine, progress store, **one lesson per section** (Fundamentals 1, Tools 1, Ethics 3), Glossary, About, 404 and References (first real versions). Link checker on every deploy. | WP1 + all |
| Dec 14 – Jan 3 | Holiday stretch: section lessons 2–4, Progress widgets, recorded outputs. | WP2–5 |
| **Fri Jan 15, 2027** | **All 11 P0 lessons playable**, Sample Profile, Home syllabus live with real counts. | WP2–5 |
| Week of Jan 18 | First chapter playtest (WP5 runs it, every WP fixes its findings). | all |
| **Fri Jan 29** | **Content lock:** all prose final, two-person review done, every source in the bibliography. | WP2–4 |
| Mon Feb 1 – Wed Feb 3 | Record the model's answers to the final factual checks (calibration overlay). | WP3 |
| Mon Feb 1 – Mon Feb 8 | Badges, QA sweep (phones `320`/`360`/`390` on real devices, Chromebook `1366×768`, Chrome/Firefox/Edge/Safari incl. iOS), paperwork, blind judge test. Only bug fixes merge. | WP5 leads |
| **Fri Feb 12, 9:00 PM** | **Georgia TSA State freeze** in `myGATSA`. Nothing merges after this. | — |
| Apr – mid-May | Nationals: P1 lessons, State feedback, second freeze. | each WP owns its P1 |

## Shared contracts (owned by WP1, frozen Dec 1)

These are what lets five people work at once. WP1 writes them as code (types + JSON schema + stub components) in the repo; this list is the minimum they must cover. Any change after Dec 1 goes through a PR that tags every affected WP owner.

1. **Lesson content file.** One file per lesson: `id`, `section` (`fundamentals` | `tools` | `ethics`), `order`, `title`, `status` (`shipped` | `draft`), human-written prose blocks, the figure to mount, its checks, `sources` (ids), glossary terms used, and the **philosophy fields** (validation fails without them):
   - `takeaway: { howItWorks, so }`: human-written, optional source ids
   - Fundamentals: `mechanisms`, the mechanism ids it teaches (starting set: `rules-vs-learned`, `learning-from-data`, `tokens`, `next-token-probability`)
   - Tools and Ethics: `because`, at least one mechanism id taught by a **shipped** Fundamentals lesson. This generates `Why it happens ←` here and `Where this shows up →` on the Fundamentals side.
   - `predict`: the figure's opening prediction (what the learner commits to before running it)

   **Only `status: shipped` lessons count in any denominator or appear in navigation.**
2. **Check record.** The spec's fields: `id`, `section`, `theme`, `type`, `prompt`, `payload`, `explanation`, `sources`, and `model` + `date` where a model was involved. Factual checks must use the confidence dial (validation fails otherwise). Ethics rulings also carry `outcome`, `lenses`, and `counterArgument`, and are never graded right or wrong.
3. **Check type registry.** WP1 ships the generic types (multiple choice, sort into bins, tap-to-mark span, Confidence Check wrapper, Spot the Misconception, ruling-with-reveal). A section package can register a new type (for example WP3's probe deck) without editing WP1's code.
4. **Progress events and store.** Figures and checks emit events (`check.answered` with confidence and correctness, `lesson.completed`, `ethics.ruling` with lenses picked and initial vs. final call, `badge.earned`). The store persists to `localStorage`, supports two profiles (`mine` and `sample`) so the sample never overwrites the judge's progress, and has export/import codes. Selectors: completion per section, XP, calibration buckets. (The Ethics Profile selector is WP4's, built on the same events.) **XP comes only from the scoring function** `XP = 100 × (1 + log₂₀ p)` for factual checks, plus flat completion XP for Ethics steps ([philosophy.md](../philosophy.md#xp-is-scored-the-way-language-models-are-trained)).
5. **Recorded model output.** `{ id, model, date, prompt, output, edits? , logprobs? }`. Rendered only through the shared provenance card so the "Highlight AI Examples" switch finds every one. A second kind, **model check answers** `{ checkId, model, date, answer, confidence }`, feeds the calibration overlay.
6. **Shared lesson pieces.** One component each, used identically everywhere: confidence dial + check bar, `How this works` panel, `Why it happens ←` / `Where this shows up →` links, takeaway card.
7. **Source registry.** One entry per source with MLA/APA-ready fields, `usedIn` lesson ids, and `checkedOn` for tool facts. One file per section (`sources/fundamentals`, `sources/tools`, `sources/ethics`, `sources/site`) so packages don't conflict.
8. **Glossary terms.** `{ term, short, long, seeAlso, lessons }`. Lessons mark terms with the shared `Term` component; WP5 owns the glossary page and data file, section owners add their terms by PR.
9. **Sample fixtures.** WP1 ships a fake-but-labeled progress dataset covering every event type, so WP5 can build Progress before any section ships.

## Rules for every package

- **Pass the philosophy test.** Every PR that adds or changes a lesson, figure, check or page answers the six questions in the [PR template](../../../.github/pull_request_template.md). A feature that can't name the mechanism it teaches or traces to doesn't ship.
- **Build at 360px first.** Phone layout first, desktop as enhancement, per [mobile.md](../mobile.md). Every UI PR includes a 360px and a `1366×768` screenshot.
- **Show the workings.** Every in-browser demo ships with its `How this works` panel showing the real mechanism, never a simplified fake.
- **Prose is human-written.** Agents build figures, data plumbing, layout and tests. Lesson text (~250 words), case write-ups, About and the AI reflection are written by a teammate and reviewed by a second one ([spec.md](../spec.md), rule 13 in [README](../README.md)). Agents may outline and fact-check, not author the shipped prose.
- **Drawings are human-made.** Badges, the optional mascot, and any illustration are drawn by a teammate.
- **No live AI on the site.** Everything model-generated is recorded once and served as data with its model and date.
- **No placeholders on the live site.** Unfinished lessons stay `status: draft` and are invisible. The live URL is judgeable at all times.
- **Cite as you go.** Every outside image, font, library, quote and study goes into the source registry the day it's used. Missing citations cost 20%.
- **Log your time.** Every working session gets a Plan of Work Log line (date, task, time, initials).
- **Own your paths.** Each WP doc lists the paths it owns. Edit another package's paths only by PR reviewed by that owner.
- **Test where judges and students are.** Each owner checks their own pages in Firefox and on a real phone every week, not only at the end.
- **Keep the handoff log current.** Each WP doc ends with a handoff log. Update it at every checkpoint so the package can change hands without a meeting.

## Definition of "shipped" for any lesson

A lesson can flip to `status: shipped` only when all of these hold, **and the philosophy steward (WP5 owner) has signed off**:

- [ ] prose ≤ ~250 words, human-written, reviewed by a second teammate, spell-checked
- [ ] exactly one focused interactive that **opens with a prediction**, with a meaningful worked starting state
- [ ] its mechanism: declared (`mechanisms`, Fundamentals) or traced (`because` → `Why it happens ←`, Tools and Ethics)
- [ ] `How this works` panel on any in-browser demo
- [ ] 2 checks, the confidence dial on factual ones (Ethics: rulings with lenses instead)
- [ ] takeaway card (**How it works** / **So**), human-written
- [ ] every claim sourced inline; every source in the registry
- [ ] glossary terms marked
- [ ] works by keyboard (`1`–`4`, `Enter`, `Space`) and touch (tap alternative for every drag); WCAG AA contrast; reduced-motion fallback; text/table fallback behind any chart
- [ ] **built at 360px first** and matches its row in [mobile.md](../mobile.md#every-p0-figure-on-a-phone); checked at `320`/`360`/`390`, on a real phone, and at `1366×768`, in Chrome and Firefox
- [ ] finishing it updates header completion, XP and the relevant Progress widget
- [ ] link checker passes
