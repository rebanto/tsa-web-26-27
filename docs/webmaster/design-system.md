# Design system (v2)

One system, decided once. v2 keeps the restraint of Linear and Notion (precise type, whitespace, crisp edges, little decoration) and adds an identity of its own: **the working, shown**. The site reads like a well-made textbook that happens to run real models: ink on paper, a pen color for action, three part colors, oversized display type, numbered sections, figures with captions.

Library: **shadcn/ui** (Tailwind CSS v4, Radix primitives, lucide icons). Tokens: `src/styles/tokens.css`. Tailwind setup: `src/styles/global.css`. Components: `src/components/ui/`.

If a rule here conflicts with an older doc (visual.md, mobile.md), this page wins for anything visual.

## 1. Identity

- **Concept.** "Show your work": the steps you write before the answer. The site shows the working behind AI the same way: the real mechanism, the real numbers, the sum printed out.
- **The mark.** The "therefore" sign (∴) you write before a conclusion, drawn as three connected nodes in the three part colors (cyan Fundamentals on top, amber Tools left, magenta Ethics right) on a small ink tile with graph-paper lines. It is a ∴, a tiny network, and the course's three parts at once.
- **One file.** `public/favicon.svg` is the mark. The header and footer logo (`src/components/chrome/Logo.astro`) inline that same file, and `favicon.ico` (16/32/48), `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png` and `manifest.webmanifest` are rendered from it. Change the SVG, then re-render every icon from it. Never draw a second version.
- **The ∴ motif.** Three small dots in the part colors mark a conclusion: the takeaway heading, the "So" line of a worked lesson, the period of the Home headline. Use it only for conclusions.

## 2. Principles

1. **One job per screen.** One headline. One filled button. Everything else is quieter.
2. **Show, then tell.** The figure carries the lesson. Text sets it up in a few short paragraphs.
3. **Color has a job.** Ink and paper by default. Ultramarine means "you can act here" or "selected". A part color means "this belongs to Fundamentals / Tools / Ethics". Green means "you earned this". Nothing else gets color.
4. **Editorial, not template.** Flush-left headlines, asymmetric 12-column grids, numbered section openers, figure captions, hairline rules. Never the centered-hero, pill-badge, three-equal-cards template.
5. **Graph paper marks a working surface.** It appears where a mechanism runs (the Home board, lesson figure stages, the logo) and nowhere else: never behind a page, a hero, a card or a header. At most one gridded surface per view, unless a lesson has two figures.
6. **Disclose, don't dump.** Secondary material goes behind one control: the Details sheet, a tab, or an accordion.
7. **Design every state.** Empty, loading, error, done, sample student, no JavaScript.
8. **Motion confirms.** It shows that something changed. Nothing loops forever.
9. **360px first.** Build the phone layout, then add columns.

## 3. Tokens

Use Tailwind utilities. Never hard-code a color, font, radius or shadow in new code (the board's fixed colors in `home.css` are the one exception).

### Color

| Role | Utility | Light | Dark | Use for |
| --- | --- | --- | --- | --- |
| Page | `bg-background` | #f8f8fa | #0a0b11 | the page (cool paper) |
| Card | `bg-card` | #ffffff | #12131b | cards, sheets, inputs |
| Sunk | `bg-muted` | #f1f1f5 | #181923 | figure stages, stat tiles, code |
| Hover | `bg-accent` | #ebebf0 | #1f202c | hover/pressed on quiet controls |
| Ink | `text-foreground` | #0f1020 | #f1f1f6 | body and headings |
| Muted ink | `text-muted-foreground` | #565970 | #a4a6ba | secondary lines, meta, the muted half of a heading |
| Hairline | `border-border` | #e3e3ea | #252634 | dividers |
| Ink rule | `border-foreground/85` | | | section openers only |
| Control edge | `border-input` | #858799 | #777a90 | borders that alone identify a control (3:1) |
| Pen (brand) | `bg-primary` / `text-primary` | #3b3ff0 | #9599ff | links, the one filled button, selection, focus ring |
| Pen wash | `bg-primary-wash` | #ececff | #1c1e45 | selected rows and chips |
| Reward | `bg-reward` / `text-reward-ink` on `bg-reward-wash` | #149a43 · #14743a / #e7f6ec | #4ade80 · #86efac / #10291b | XP, done marks, badges. Earned only |
| Status | `text-ok` `text-bad` `text-unsure` (+ `-wash`) | | | answer results only, always with ✓ ✗ ~ |

### Section colors

| Part | Fill (`bg-fundamentals` …) | Ink (`text-fundamentals-ink` …) | Wash (`bg-fundamentals-wash` …) | Icon |
| --- | --- | --- | --- | --- |
| Fundamentals | #0092c0 / #22bdf0 | #0a6c92 / #6fd6f6 | #e3f4fb / #0c2632 | `Network` |
| Tools & Techniques | #d66f00 / #ffb020 | #a04f00 / #ffc75a | #fff1dc / #2e2210 | `PencilRuler` |
| Ethics | #e0368c / #ff5aa5 | #b3186a / #ff98c8 | #fde7f1 / #35152a | `Scale` |

(light / dark). Fills are at least 3:1 on page and card (dots, bars, rules, rings); inks are at least 4.5:1 on page, card, muted and their wash.

- **Inherit, don't pick.** `Base.astro` puts `data-section` on `<body>` (the URL's first segment). Any element can set its own `data-section="tools"`. Inside it, `bg-section`, `text-section-ink`, `bg-section-wash` and `border-section` take that part's color; outside a part they fall back to the pen blue. Shared components use the `section` utilities, so a lesson in Ethics is magenta everywhere without any per-page code.
- **Where part color goes:** the nav dot and active pill, section index header (icon tile, question, group numbers, row numbers, progress bars), the lesson bar (2px top rule, icon, wash), the current check's ring and kicker, the takeaway rule and ∴, part cards on Home, footer dots, phone tab pill. Helpers: `src/components/ui/section.ts` (`SECTION_ICON`, `SECTION_SHORT`, `sectionClass.tile/dot/chip`) and `badgeVariants({ variant: "section" })`.
- **Progress bars** use the part color (they are the part's progress). Reward green stays for done check marks, XP and badges.
- **Never** put part color on body text, or two part colors in one component unless it shows all three parts (the logo, the ∴, the Home contents).

### The board

The always-dark "working board" (`.board`, tokens `--board`, `--board-foreground`, `--board-muted`, `--board-primary`, `--board-line`) is the same in both themes: the Home hero figure and the closing call (`.board--plain`, no grid). Only the board may glow, and only with its own cyan, while the model works.

### Type

| Face | Token / utility | Use |
| --- | --- | --- |
| **Bricolage Grotesque** (variable, optical size) | `font-display` | every h1–h3 (set in base CSS), big numbers, card titles, the takeaway's "So" line, Up next |
| **Atkinson Hyperlegible Next** | `font-sans` (default) | body, UI, buttons, labels |
| **Atkinson Hyperlegible Mono** | `font-mono` | code, tokens, model output, data, section indexes ("01"), figure captions ("Fig. 0"), small labels on the board |

All three are self-hosted, preloaded (latin) and `font-display: optional`.

| Role | Classes | Size (phone → desktop) |
| --- | --- | --- |
| Home headline | `font-display text-[3rem] sm:text-[5.5rem] lg:text-[6.5rem] xl:text-[7.25rem] font-bold leading-[0.94] tracking-[-0.05em]` | 48 → 116 |
| Page title (h1) | `font-display text-5xl sm:text-7xl font-bold leading-[0.95] tracking-[-0.045em]` | 48 → 72 |
| Lesson title (h1) | `text-3xl sm:text-4xl font-bold tracking-[-0.025em]` | 30 → 36 |
| Section opener (h2) | `SectionHead` | 30 → 48 |
| Block (h2 in a page) | `font-display text-2xl font-bold tracking-[-0.025em]` | 24 |
| Card title (h3) | `cardClass.title` | 18 |
| Lead | `text-lg leading-relaxed text-muted-foreground` | 18 |
| Body | `text-base` (lesson prose: `.prose`) | 16 → 17 |
| Small / meta | `text-sm`; mono meta `font-mono text-xs` | 14 / 12 |

- Display tracking tightens with size: −0.02em at 24px, −0.035em at 48px, −0.05em at 96px+.
- **Two-tone headings:** a section opener states the claim in ink and continues in muted ink at the same size ("Three parts. How AI works, how to use it well…").
- No tracked all-caps labels. `text-balance` on headings, `tabular-nums` on changing numbers.
- Prose measure about 65 characters (`max-w-[42rem]`).
- `::selection` is a highlighter stroke (yellow), the student's own mark.

### Spacing and grid

Tailwind's 4px scale: **1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 36**.

- Page gutter: 16px phone, 24px from 640px, 32px from 1024px (`.page`, max-width 72rem).
- Wide layouts use a 12-column grid (`lg:grid-cols-12`) and asymmetric spans (8/4, 7/5, 3/9). Avoid equal thirds for content.
- Between Home sections: `gap-24 sm:gap-36`. Section opener to content: `gap-8 sm:gap-10`. Inside a card: `p-5 sm:p-6` (big cards `sm:p-8`).

### Radius

`--radius` 10px. Pills `rounded-full`; buttons, inputs, rows `rounded-md`/`rounded-lg`; cards `rounded-xl`; sheets, big panels and the board `rounded-2xl`/`rounded-3xl`. Inner radius = outer radius − padding.

### Elevation

- `shadow-card`: hairline ring + a breath of shadow. Cards at rest.
- `shadow-card-hover`: link cards on hover (with a 2px lift).
- `shadow-float`: sheets, popovers, the account menu, the sticky check bar.
- `shadow-glow`: the one filled button and Up next only (lit top edge + pen-colored light).
- The header and tab bar are translucent (`bg-background/85 backdrop-blur-xl`). No other glass.
- Never a card inside a card. Never blurred color blobs ("aurora") behind content.

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `duration-[120ms]` | 120ms | hover, press, color |
| `duration-200` | 200ms | tabs, progress fills, small moves, exits |
| `--duration-3` | 300ms | a sheet entering |
| `--duration-4` | 640ms | Home entrances only |
| `ease-out` | cubic-bezier(0.23, 1, 0.32, 1) | almost everything |
| `ease-spring` | cubic-bezier(0.34, 1.56, 0.64, 1) | things that land: a word joining the sentence, a dot filling |
| `--ease-drawer` | cubic-bezier(0.32, 0.72, 0, 1) | sheets |
| `animate-pop` | 400ms, once | a reward: XP rising, a badge earned |
| `animate-fade-up` | 300ms | a new item appearing |

- Press: `active:scale-[0.97]` on buttons (0.98 on big rows). Link cards lift 2px on hover.
- Animate only `transform`, `opacity`, stroke offsets and progress widths. Never `transition: all`.
- **Home** may move more: a staggered entrance, the board's lines flowing *while the model works* (then they rest), sections rising in once on scroll (`src/scripts/home-reveal.ts`). Nothing loops forever.
- `prefers-reduced-motion`: global CSS cuts durations to ~0 and Home shows its still, worked state. No auto-play.

### Hit targets and focus

- Touch 44px minimum (`h-11`); 40px with a fine pointer. 8px between targets.
- Focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring` (cyan on the board).
- Icon-only controls need an `aria-label`.

## 4. Components

All in `src/components/ui/` (plus `chrome/` and `lesson/`). React components for islands; `.astro` uses the exported class helpers so static pages ship no React.

| Component | Helper | Rules |
| --- | --- | --- |
| **Button** | `buttonVariants({ variant, size })` | `default` (filled pen blue + glow): one per view. `outline`, `ghost`, `link`. Sizes `default` (44/40px), `sm` (36px), `lg` (48px). Verb + object. |
| **Badge** | `badgeVariants({ variant })` | One or two words. `reward` for earned things, `section` for the part a thing belongs to. |
| **Card** | `cardClass.root` / `.link` / `.stretched` | One level only. Link cards lift on hover. |
| **Progress** | `progressClass.track` / `.fill` | Part progress: `bg-section`. XP/reward: `bg-reward`. Always with a text count. |
| **SectionHead** | `SectionHead.astro` | Full ink rule, mono index + label, two-tone display heading. One per major section of a long page. |
| **Logo** | `chrome/Logo.astro` | The mark (inlined favicon.svg) + name in the display face. `markOnly` for the mark alone. |
| **Section helpers** | `ui/section.ts` | `SECTION_ICON`, `SECTION_SHORT`, `sectionClass.tile/dot/chip`. |
| **Game rules** | `ui/game-rules.tsx` (`HowToPlay`, `RulesButton`), `ui/RulesSheet.astro`, text in `core/game-rules.ts` | Every game: 3–5 numbered steps of 15 words or fewer, shown before play, and a small **Rules** button that reopens them in a sheet mid-game. |
| Tabs, Sheet, Tooltip | Radix, islands only | As before. Static pages use `<dialog class="sheet">` + `src/scripts/sheet.ts`. |
| Icons | `lucide-react` | 16px in text, 20px in cards, ~21px in the tab bar. Stroke 1.75–2. `aria-hidden`. No emoji. |

Older classes (`.button`, `.chip`, `.option`, `.check-card`, `.sheet`, `.stage`, `.callout`) are restyled to match: `.stage` is the gridded figure surface, `.check-card` takes the part color for its kicker and current ring.

### Shell (`src/layouts/Base.astro`, `src/components/chrome/`)

Places live in one list, `chrome/nav.ts`:

- **Header** (translucent): the logo; from 900px the **Learn** cluster (exactly Fundamentals · Tools · Ethics, each with its color dot; the active one is a card-colored pill in its part ink), then **Labs**, **Arena**; at the right the account area (`AccountArea` island), where XP links to `/profile/` and a green ring around the avatar shows lessons done. The avatar menu shows the name, lessons and XP, **Profile**, **Reset demo** and **Start fresh** (both reset actions confirm).
- **Phone tab bar** (below 900px): **Learn** (opens a sheet with the three parts in their colors), **Labs**, **Arena**, **Profile**, **More** (sheet). The current tab's icon sits in a pill tinted with the page's part color.
- **More sheet and footer** hold the secondary pages: About, Philosophy, TSA forms, References, Cheat sheet. The footer also lists Learn (with color dots) and Play (Labs, Arena, Puzzles, Bench, Profile).
- **Lesson bar** (lessons only): the part's wash, a 2px rule in its color, the part icon and name, "Lesson 3 of 11", and the one **Details** button.
- `[data-ui]` marks markup styled only by utilities; `.ui-isolate` protects new markup inside older pages.

## 5. Page templates

### Home (`src/pages/index.astro`)

1. **Hero:** flush-left headline ("Make AI show its work∴", the ∴ as its period), a lead and the start button in a right column, then the **working board** as Fig. 0 with a mono caption. The board is a real next-word model (counts from two paragraphs of *Alice*): the sentence as tokens, a fan of curves to every next word (weight = share), and the sum printed (`P(sister | her) = 2/4 = 0.50`). It server-renders worked, auto-plays five real draws once when seen (not under reduced motion), then hands over.
2. **01 Contents:** the three parts as a table of contents: big colored numerals, name, question in its ink, every lesson a dot, progress, an arrow that fills with the part color on hover.
3. **02 Method:** a lesson as a worked problem on a notebook sheet with a margin rule: Given, Work, Check, ∴ So.
4. **03 Labs · Arena:** two asymmetric cards (7/5) with drawn art (a loss landscape on the board; two game cards and "vs").
5. **04 Progress:** XP, each part's ring and badges; the warm-up to try.
6. **05 Proof:** one typographic statement whose numbers are links underlined in the part colors.
7. **Closing call** on the plain board.

### Section index (`SectionIndex.astro`)

Part icon tile and "Part 1 of 3" in the part's ink, a 48–72px display title, the question in the part's ink + one sentence, and the progress card (part-colored bar, the one filled button). Group chips with part dots; each group opens with a mono number in the part's ink; lesson rows number in the part's wash.

### Lesson page

**Short intro → the interactive figure (gridded stage) → 1–3 checks → takeaway (∴) → Up next.** Details live in the sheet. End every lesson with `LessonOutro`. Prose `max-w-[42rem]`; figures up to `max-w-[64rem]`.

### Utility pages

`[data-ui]` wrapper, a display h1 and one lead line, then cards or hairline rows. Long pages may use `SectionHead` openers. One filled button at most.

## 6. Writing

- Sentences of 20 words or fewer. Everyday words. Define a term in one line the first time.
- Paragraphs: one idea, three sentences at most. A lesson has about 120–250 words of prose.
- Headings: sentence case, a claim not a category ("Three parts." not "Features"). The muted continuation may run longer.
- Buttons: verb + object, three words or fewer. One label per action across the site.
- Status words: Not started, In progress, Up next, Done, Planned, Draft.
- Numbers as numerals. Made-up examples are labeled as made up.

## 7. Checklist before you open a PR

- [ ] 360×800, 768, 1366×768 and 1920, light and dark (headless Chrome).
- [ ] One filled button per view. Color only for action, part, or reward.
- [ ] No graph paper behind pages, heroes or cards. No blurred color blobs. No centered pill-badge hero.
- [ ] Headings in the display face; part color inherited through `data-section`, never hard-coded per page.
- [ ] Every control: hover, pressed, focus-visible, disabled. 44px on touch.
- [ ] Reduced motion leaves the end state. No layout shift when islands hydrate.
- [ ] `npm run ci` passes (contrast incl. part colors; budget 150 KB JS per page).

## Sources

v1 rules were drawn from linear.app, notion.com, duolingo.com (reward pattern only), ui.shadcn.com, impeccable.style (and its "slop" catalog), uizze.com/ai-ui-slop, fluidfunctionalism.com, and the skill repos vercel-labs/agent-skills, emilkowalski/skills, jakubkrehel/make-interfaces-feel-better, Leonxlnx/taste-skill, Nutlope/hallmark, benjitaylor/skills (read 2026-11-27). v2 keeps those rules and replaces the gray, template look the team lead called "bland" with the identity above.
