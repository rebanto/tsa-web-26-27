# Design system

One system, decided once. Calm and plain like Linear and Notion. Friendly like Duolingo only where it rewards progress (XP, streaks, badges, a finished lesson). Everything else stays quiet.

Library: **shadcn/ui** (Tailwind CSS v4, Radix primitives, lucide icons). Tokens: `src/styles/tokens.css`. Tailwind setup: `src/styles/global.css`. Components: `src/components/ui/`.

Research behind these rules is listed at the end. If a rule here conflicts with an older doc (visual.md, mobile.md), this page wins for anything visual.

## 1. Principles

1. **One job per screen.** One headline. One filled button. Everything else is quieter.
2. **Show, then tell.** The figure carries the lesson. Text sets it up in a few short paragraphs.
3. **Gray by default.** Highlighter yellow means "you can act here" or "this is selected". Green means "you earned this". Blue is only for chart series. Nothing else gets color.
4. **Disclose, don't dump.** Secondary material goes behind one control: the Details sheet, a tab, or an accordion. Never a wall of text.
5. **Design every state.** Empty, loading, error, done, sample student, no JavaScript.
6. **Motion confirms.** It shows that something changed. It never decorates or loops.
7. **360px first.** Build the phone layout, then add columns.

## 2. Tokens

Use Tailwind utilities. Never hard-code a color, font, radius or shadow in new code.

### Color

Palette (2026-11-27): **Studio White & Highlighter** in light, **Pitch Black & Pure Canary** in dark, taken from the team's Jarvis app. White paper, slate ink, one highlighter yellow. No gradients, glows or grid backdrops.

| Role | Utility | Light | Dark | Use for |
| --- | --- | --- | --- | --- |
| Page | `bg-background` | #ffffff | #050505 | the page |
| Card | `bg-card` | #ffffff | #101010 | cards, sheets, inputs |
| Sunk | `bg-muted` | #f6f7f9 | #191919 | stat tiles, code, chips, the thing you manipulate |
| Stage | `bg-stage` + hairline | #f6f7f9 | #0b0b0b | the frame a lesson figure sits in (`.stage`, Fundamentals figures). Dark sits below cards so cards on it stay raised |
| Hover | `bg-accent` | #f1f3f6 | #222222 | hover/pressed on quiet controls |
| Text | `text-foreground` | #0f172a | #ffffff | body and headings |
| Muted text | `text-muted-foreground` | #5e6a7e | #999999 | secondary lines, meta |
| Hairline | `border-border` | #e5e7eb | #292929 | dividers |
| Control edge | `border-input` | #7c8799 | #808080 | borders that alone identify a control (3:1) |
| Accent ink | `text-primary` / `border-primary` | #785a00 | #ffe135 | links, accent text, selected borders, focus ring |
| Highlighter | `bg-highlight` + `text-highlight-foreground` | #fde047 / #0f172a | #ffe135 / #050505 | the one filled button, "Up next", the next-up marker |
| Accent wash | `bg-primary-wash` | #fef9c3 | #28240c | selected rows and chips, text selection |
| Chart series | `--viz` / `--viz-wash` | #2f5da8 / #eaf0fa | #8fb0f0 / #171b22 | chart lines, plotted regions, heat cells. Never for UI |
| Reward | `bg-reward` | #3f7a53 | #6ec28b | progress fills, done marks. Earned progress only |
| Reward text | `text-reward-ink` on `bg-reward-wash` | #36694a / #e5f1e9 | #6ec28b / #14201a | XP, "Done", badges |
| Status | `text-ok` `text-bad` `text-unsure` (+ `-wash`) | #36694a · #b23a2b · #9c4a00 | #6ec28b · #f28b7d · #f5a35c | answer results only, always with ✓ ✗ ~ |

- **Ink and fill are two tokens.** Highlighter yellow fails contrast as text or a thin line on white, so `--primary` is the readable accent *ink* and `--highlight` is the yellow *fill*, always under `--highlight-foreground`. In dark mode both are canary. `bg-primary` (a solid ochre mark with white text) is only for small filled keys and dots.
- **Brand note:** in this repo `--accent` is the accent ink (= `--primary`, kept for older CSS). shadcn's `bg-accent` utility maps to `--subtle`, the hover gray.
- **Charts don't turn yellow.** Series and plotted regions use `--viz`; the accent marks what is selected or chosen inside a chart.
- **Color budget:** at most about 5% of a screen is yellow or green. Sections never get their own colors.
- **Nothing is green or red until you've answered.** Reward green and status green are different jobs. Don't use reward green for correctness.
- Dark mode follows the system (`prefers-color-scheme`). Every token has a dark value. Check both.
- `tests/contrast.test.ts` checks every pair. Keep system colors as `#rrggbb` (dark washes are the 14% tints written out as hex).

### Type

One family: **Atkinson Hyperlegible Next** (legibility for every reader, already preloaded). Mono: Atkinson Hyperlegible Mono, only for code, tokens, model output and data. Three weights: 400, 600 (`font-semibold`), 700 (`font-bold`).

| Role | Classes | Size (phone → desktop) |
| --- | --- | --- |
| Hero (Home only) | `text-[2.5rem] sm:text-6xl lg:text-[4.25rem] font-bold leading-[1.05] tracking-[-0.035em]` | 40 → 68 |
| Page title (h1) | `text-4xl sm:text-5xl font-bold leading-[1.05] tracking-[-0.03em]` | 36 → 48 |
| Lesson title (h1) | `text-3xl sm:text-4xl font-bold tracking-[-0.025em]` | 30 → 36 |
| Section (h2) | `text-2xl sm:text-3xl font-bold tracking-[-0.02em]` | 24 → 30 |
| Block (h2 in a page) | `text-xl font-bold tracking-[-0.015em]` | 20 |
| Card title (h3) | `text-lg font-semibold` | 18 |
| Lead | `text-lg text-muted-foreground` | 18 |
| Body | `text-base` (lesson prose: `.prose`) | 16 → 17 |
| Small / meta | `text-sm` | 14 |
| Badge | `text-xs font-semibold` | 12. Badges only |

- No tracked all-caps labels. No small label above every heading.
- `text-balance` on headings, `tabular-nums` on changing numbers (XP, counts, %).
- Prose measure: about 65 characters (`max-w-[42rem]` for a lesson column).

### Spacing

Tailwind's 4px scale. Use these steps only: **1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 28** (4 → 112px).

- Page gutter: 16px phone, 24px from 640px, 32px from 1024px (the `.page` container does this; `max-width: 72rem`).
- Inside a card: `p-5 sm:p-6`. Between cards: `gap-3` or `gap-4`.
- Between page sections: `gap-12 sm:gap-16` (indexes) or `gap-20 sm:gap-28` (Home).
- Heading to its content: `gap-2` (with a lead) then `gap-4`–`gap-6` to the content.

### Radius

`--radius` is 10px. Badges and pills `rounded-full`; buttons, inputs, rows `rounded-md` (8px) or `rounded-lg` (10px); cards `rounded-xl` (14px); sheets and the hero demo `rounded-2xl` (18px). Inner radius = outer radius − padding.

### Elevation

Two levels, nothing else:

- `shadow-card`: a hairline ring plus a quiet, low shadow (`0 1px 3px`, `0 10px 28px -16px`, slate at 6–14%; dark: the ring only). Cards at rest. No glows.
- `shadow-float`: sheets, popovers, tooltips, the sticky check bar.

Borders are for dividers and inputs. Never a card inside a card. Never a shadow on a button.

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `duration-[120ms]` | 120ms | hover, press, color |
| `duration-200` | 200ms | tabs, progress fills, small moves, exits |
| `--duration-3` | 300ms | a sheet entering |
| `ease-out` (`--ease-out`) | cubic-bezier(0.22, 1, 0.36, 1) | almost everything |
| `--ease-drawer` | cubic-bezier(0.32, 0.72, 0, 1) | sheets |
| `animate-pop` | 400ms, once | a reward: XP rising, a badge earned |
| `animate-fade-up` | 300ms | a new item appearing |

- Press: `active:scale-[0.97]` on buttons (0.98 on large rows). Never below 0.95. Never `scale(0)`.
- Animate only `transform` and `opacity` (and width on progress fills). Never `transition: all`.
- No loops, parallax, scroll reveals or bounce. Keyboard-triggered changes don't animate.
- **Home motion (the one exception).** The hero sits on plain paper (no grid, glow or traveling tokens since 2026-11-27) and arrives in stages, the demo plays up to five real draws once when it's in view and untouched, and sections rise in once as they scroll into view (`src/components/home/home.css`, `src/scripts/home-reveal.ts`). Transform and opacity only. Reduced motion shows the still version. Everything is visible without JavaScript.
- `prefers-reduced-motion`: global.css cuts durations to ~0. Keep the end state.

### Hit targets and focus

- Touch: 44px minimum (`h-11`). With a fine pointer, 40px (`pointer-fine:h-10`). Keep 8px between targets.
- Focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`. Never remove it without a replacement.
- Icon-only controls need an `aria-label`; add a Tooltip in islands.

## 3. Components

All in `src/components/ui/`. React components for islands; for `.astro` use the exported class helpers so static pages ship no React.

| Component | Astro helper | Rules |
| --- | --- | --- |
| **Button** | `buttonVariants({ variant, size })` | `default` (highlighter fill, dark ink): one per view. `outline` for secondary, `ghost` for tertiary, `link` inline. Sizes `default` (44/40px), `sm` (36px, desktop toolbars only), `lg` (48px, hero). Label = verb + object. Arrow icon only on "go somewhere" actions. |
| **Badge** | `badgeVariants({ variant })` | One or two words: Done, Up next, Draft, Planned. `reward` for earned things only. |
| **Card** | `cardClass.root` / `.link` / `.stretched` | One level only. A whole-card link uses `cardClass.link` on the card and `cardClass.stretched` on its one `<a>`. |
| **Progress** | `progressClass.track` / `.fill` | `reward` tone for lessons done and XP, `primary` for position in a flow. Always has a text count next to it. |
| **Tabs** (Radix) | islands only | Switch between peers (course-map branches). Phones scroll the tab list sideways. Not for steps. |
| **Sheet** (Radix Dialog) | islands only | Bottom sheet on phones, right panel from 768px. Static pages use `<dialog class="sheet">` + `src/scripts/sheet.ts` (same look, no React): the lesson Details sheet, the phone More menu. |
| **Tooltip** (Radix) | islands only | Labels for icon-only controls. Never the only place information lives. |
| **Separator** | `h-px bg-border` | Between groups, not around them. |
| Accordion | native `<details>` | Optional detail in a list (the Ethics five questions). Chevron rotates 180°. |
| Icons | `lucide-react` | 16px (`size-4`) in text and buttons, 20px in cards, 22px in the tab bar. Stroke 1.75–2. `aria-hidden="true"`. No emoji as icons. |

Older classes (`.button`, `.chip`, `.option`, `.mc-option`, `.check-card`, `.sheet`, `.stage`, `.callout`) are restyled to match and still work. New code doesn't use them, and never mixes them with utilities on the same element.

### Shell (`src/layouts/Base.astro`, `src/components/chrome/`)

- **Header** (static): wordmark, five places from 900px (Fundamentals, Tools, Ethics, Bench, Puzzles), and the progress chip (ring of lessons done + XP, links to Progress).
- **Account menu** (island, next to the progress chip): initials avatar. A first visit is the browser-local Demo Student (`src/core/demo-progress.ts`, seeded only when the browser has no saved progress). The menu shows the name, View progress, Reset demo and Start fresh (both confirm first).
- **Phone tab bar** (static, below 900px): Learn, Bench, Puzzles, Progress, More. More opens a sheet with Cheat sheet, References, About.
- **Lesson bar**: only on lessons. Breadcrumb ("Fundamentals / Lesson 3 of 11") and the one **Details** button.
- **Footer**: one sentence on how the site was made, two short link lists, the "Outline AI-written examples" switch.
- `.ui-isolate`: put it on a wrapper when new `[data-ui]` markup sits inside an older page whose unlayered CSS would override utilities (the lesson outro uses it).
- `[data-ui]` marks markup styled only by utilities. Outside it (and inside `.prose`) element defaults for headings, paragraphs, lists and links still apply, so older pages and lesson prose keep their rhythm.

## 4. Page templates

### Home (`src/pages/index.astro`)
1. Hero: a pill with the lesson count, headline (≤ 6 words), one line, **Start learning** (the one filled button), a quiet "See a sample student" link, and the live next-word model you can touch within two seconds.
2. The whole course, at a glance: four counts (lessons, parts, puzzles, checked sources, all counted from content), then the three parts as cards where every lesson is a dot (Fundamentals by branch). Dots turn green as lessons are finished.
3. Every lesson, four steps: setup, work the model, check yourself, takeaway.
4. Earn it as you go: XP, lessons, badges, plus the four-card warm-up.
5. More ways to practice: today's puzzle and three link cards.
6. Made to be checked: sources, no live AI, made by students.
7. Closing call: one heading and the start button again.

### Section index (`src/components/sections/SectionIndex.astro`)
Title, question + one sentence, a progress card with the one filled button (start or continue), then every lesson as a compact row in one card (number or ✓, title, one line, a status badge only when there's a status, the practice-puzzle count). Fundamentals groups its rows by the course map's seven branches (`groups`): a jump list of branches with counts, then each branch with its goal and its own progress bar. That grouping replaces the separate course map. Extras go below the lessons: Ethics' five questions (accordion).

### Lesson page
Reads top to bottom: **short intro → the interactive figure → 1–3 short checks → takeaway → up next.**
- The lesson bar's **Details** button opens one sheet with How this works, recordings, terms and sources. In the page, link to it with `<DetailsLink to="details-how">`. Don't put How this works, source lists or glossaries in the column.
- End every lesson with `LessonOutro` (or its wrappers `LessonEnd`, `LessonClose`, `CaseClose`): checks, takeaway, the filled **Up next** card, then quiet links (why it happens, the Bench, Details).
- Prose column `max-w-[42rem]`; a figure may go wider (up to `max-w-[64rem]`).
- Figures sit on `bg-muted` (`.stage`) and open in a worked state.

### Utility pages (Progress, Bench, Puzzles, Practice, Cheat sheet, References, About, 404)
`[data-ui]` wrapper. Page title (h1 `text-4xl sm:text-5xl`) and one lead line. Then cards in a grid or a single column of sections with `text-xl` headings. Long reference lists use rows with hairlines, not cards. One filled button at most.

## 5. Writing

- **Sentences:** 20 words or fewer. Everyday words. Define any term in one line the first time.
- **Paragraphs:** one idea, three sentences at most (about 60 words). A lesson has about 120–250 words of prose.
- **Headings:** sentence case, six words or fewer, no period. Say what the reader gets ("Three parts, in order"), not a category ("Features").
- **Buttons:** verb + object, three words or fewer: Start learning, Check answer, Next lesson, Let it pick. Never Submit, Click here or OK when something specific fits. One label per action across the site.
- **Status words:** Not started, In progress, Up next, Done, Planned, Draft.
- **Empty states:** what's empty, what will fill it, one action. "Nothing yet. Answer a check right the first time to earn XP."
- **Errors:** what happened and what to do. No "Oops", no exclamation marks.
- Numbers as numerals. Prefer periods over dashes. Made-up examples are labeled as made up.

## 6. Checklist before you open a PR

- [ ] 360×800 and 1366×768, light and dark (headless Chrome).
- [ ] One filled button per view; color only on action, selection or reward.
- [ ] Every control: hover, pressed, focus-visible, disabled. 44px on touch.
- [ ] Secondary material is behind Details, a tab or an accordion.
- [ ] Reduced motion leaves the end state. No layout shift when islands hydrate.
- [ ] `npm run ci` passes (contrast, budget: 150 KB JS per page).

## Pages still on the older look

The lesson experience bodies in `src/experiences/**` still need migration. Their shared ending already uses `LessonOutro`.

## Sources

Rules above were drawn from, and checked against: linear.app, notion.com, duolingo.com (client-rendered; only its reward pattern is used), ui.shadcn.com (theming, Astro install), impeccable.style (and its "slop" catalog), uizze.com/ai-ui-slop, fluidfunctionalism.com (Micka's component registry: spring tiers 80/160/240ms, exits faster than enters), and these skill repos: vercel-labs/agent-skills (web-design-guidelines), emilkowalski/skills, jakubkrehel/make-interfaces-feel-better, Leonxlnx/taste-skill, Nutlope/hallmark, benjitaylor/skills. All read 2026-11-27.
