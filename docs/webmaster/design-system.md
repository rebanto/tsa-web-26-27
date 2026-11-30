# Design system (v3)

One system, decided once. It keeps the restraint of Linear and Notion (precise type, whitespace, crisp edges, little decoration) and an identity of its own: **the working, shown**. The site reads like a well-made textbook that happens to run real models: ink on paper, a pen color for action, three part colors, oversized display type, plain headings, figures with plain captions.

v3 (2026-11-28) removed the devices the team lead called "vibecoded": the ruled section openers with mono indexes and two-tone headings, the pill-shaped Learn cluster with colored dots, "Fig. 0" mono captions and other decorative mono labels. It also applies **fluid functionalism** (fluidfunctionalism.com): function first, type that grows continuously, motion in three tiers that explains state, and a hover highlight that glides instead of blinking. See "Avoid" at the end.

Library: **shadcn/ui** (Tailwind CSS v4, Radix primitives, lucide icons). Tokens: `src/styles/tokens.css`. Tailwind setup: `src/styles/global.css`. Components: `src/components/ui/`.

If a rule here conflicts with an older doc (visual.md, mobile.md), this page wins for anything visual.

## 1. Identity

- **Concept.** "Show your work": the steps you write before the answer. The site shows the working behind AI the same way: the real mechanism, the real numbers, the sum printed out.
- **The mark.** A magnifying lens over a tiny network: three nodes in the three part colors (cyan Fundamentals on top, amber Tools left, magenta Ethics right), linked into a ∴, on the dark ink tile (#0f1020) with a hairline edge. It is line-drawn in the same style as the site's illustrations: a thin off-white ring and slim handle with round caps, fine grey links, and the three small node dots as the only color. It says what the course does, look inside AI and see how it works, and it carries the three parts and the ∴ motif. No gradients, glows, shadows or grid lines.
- **One file.** `public/favicon.svg` is the mark. The header and footer logo (`src/components/chrome/Logo.astro`) inline that same file, and `favicon.ico` (16/32/48), `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png` and `manifest.webmanifest` are rendered from it. Change the SVG, then re-render every icon from it. Never draw a second version.
- **The ∴ motif.** Three small dots in the part colors mark a conclusion: the takeaway heading, the "So" line of a worked lesson, the period of the Home headline. Use it only for conclusions.

## 2. Principles

1. **One job per screen.** One headline. One filled button. Everything else is quieter.
2. **Show, then tell.** The figure carries the lesson. Text sets it up in a few short paragraphs.
3. **Color has a job.** Ink and paper by default. Ultramarine means "you can act here" or "selected". A part color means "this belongs to Fundamentals / Tools / Ethics". Green means "you earned this". Nothing else gets color.
4. **Calm, not template.** Flush-left headlines, asymmetric 12-column grids, plain section headings with one line under them, captions in the text face. Never the centered-hero, pill-badge, three-equal-cards template, and none of the tells in "Avoid".
5. **Graph paper marks a working surface.** It appears where a mechanism runs (the Home board, lesson figure stages, the logo) and nowhere else: never behind a page, a hero, a card or a header. At most one gridded surface per view, unless a lesson has two figures.
6. **Disclose, don't dump.** Secondary material goes behind one control: the Details sheet, a tab, or an accordion.
7. **Design every state.** Empty, loading, error, done, sample student, no JavaScript.
8. **Motion explains state.** It shows what changed and where it came from: a menu grows from its trigger, a highlight slides to the item you point at, a check draws itself. Exits are quicker than entrances. Nothing loops forever.
9. **360px first, fluid after.** Build the phone layout, then add columns. Display type and big numbers grow continuously with `clamp()`, not in breakpoint jumps.
10. **Function first.** Every visual element does a job you can name: it shows where you are, what you can do, what something is, or what changed. If it only decorates, remove it. The same state never reflows the layout (no weight changes on hover or selection).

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
| Muted ink | `text-muted-foreground` | #565970 | #a4a6ba | secondary lines, meta, leads, captions |
| Hairline | `border-border` | #e3e3ea | #252634 | dividers between rows (never a strip above a heading) |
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
- **Where part color goes:** the icon tile of each part (Courses menu and sheet, Home contents, section index), the short current-place rule under Courses in the header and above Courses in the tab bar, the section index header (question, row numbers, progress bars), the lesson bar (icon, wash), the current check's ring and kicker, the takeaway rule and ∴. Helpers: `src/components/ui/section.ts` (`SECTION_ICON`, `SECTION_SHORT`, `sectionClass.tile`) and `badgeVariants({ variant: "section" })`. `sectionClass.dot` and `.chip` remain for older figures only; don't use them for nav or list bullets.
- **Progress bars** use the part color (they are the part's progress). Reward green stays for done check marks, XP and badges.
- **Never** put part color on body text, or two part colors in one component unless it shows all three parts (the logo, the ∴, the Home contents).

### The board

The always-dark "working board" (`.board`, tokens `--board`, `--board-foreground`, `--board-muted`, `--board-primary`, `--board-line`) is the same in both themes: the Home hero figure and the closing call (`.board--plain`, no grid). Only the board may glow, and only with its own cyan, while the model works.

### Type

| Face | Token / utility | Use |
| --- | --- | --- |
| **Bricolage Grotesque** (variable, optical size) | `font-display` | every h1–h3 (set in base CSS), big numbers, card titles, the takeaway's "So" line, Up next |
| **Atkinson Hyperlegible Next** | `font-sans` (default) | body, UI, buttons, labels |
| **Atkinson Hyperlegible Mono** | `font-mono` | real code, tokens, model output and data values only (`P(sister \| her) = 0.50`, token chips, timers). Never labels, captions, indexes, kickers or meta. |

All three are self-hosted, preloaded (latin) and `font-display: optional`.

One ladder of roles, in `src/components/ui/type.ts` (`typeClass`). Use the role, not raw sizes. Display sizes are fluid: `clamp()` grows them continuously between phone and desktop.

| Role | Helper | Size (360 → 1366) |
| --- | --- | --- |
| Home headline | `typeClass.display` | 48 → 116, fluid |
| Page title (h1) | `typeClass.title` (also `textClass.pageTitle`) | 44 → 72, fluid |
| Lesson title (h1) | `text-3xl sm:text-4xl font-bold tracking-[-0.025em]` | 30 → 36 |
| Section heading (h2 on a long page) | `typeClass.heading` + one `typeClass.lead` line under it | 28 → 44, fluid |
| Block (h2 in a page) | `typeClass.subheading` | 24 |
| Card title (h3) | `cardClass.title` | 18 |
| Lead | `typeClass.lead` | 18 |
| Body | `text-base` (lesson prose: `.prose`) | 16 → 17 |
| Caption (under a figure) | `typeClass.caption` / `.caption` | 14, text face, muted |
| Meta | `typeClass.meta` | 14 |

- Display tracking tightens with size: −0.02em at 24px, −0.035em at 48px, −0.05em at 96px+.
- **One tone per heading.** A heading is one short claim in ink. Supporting words go in the lead line under it, never as a grey second half of the heading.
- **Section headings are plain.** No rule above, no index number ("01"), no label strip beside it. Space separates sections: `gap-24 sm:gap-36` on Home, a heading block then `gap-6 sm:gap-8` to its content.
- **Captions are plain.** The regular text face, muted, 14px, up to 42rem wide. Say what the figure shows and how to use it. No "Fig. N" prefix unless the text actually refers to the figure by number.
- No tracked all-caps labels, no tiny labels above headings. `text-balance` on headings, `tabular-nums` on changing numbers.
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
- `shadow-glow` (name kept): the one filled button and Up next only. A lit top edge and a tight neutral shadow; no colored halo.
- The header and tab bar are translucent (`bg-background/85 backdrop-blur-xl`). No other glass.
- Never a card inside a card. Never blurred color blobs ("aurora") behind content.

### Motion

Three tiers (from fluid functionalism). Each exit is quicker than its entrance, so dismissing feels instant.

| Tier | Enter / exit | Use |
| --- | --- | --- |
| Fast `--motion-fast` | 120ms / 80ms | hover, press, color, focus, the glide fading in (`duration-[120ms]`) |
| Moderate `--motion-moderate` | 160ms / 120ms | menus, tabs, the glide moving, progress fills, small moves (`duration-[160ms]`) |
| Slow `--motion-slow` | 240ms / 160ms | sheets and dialogs |
| `--duration-4` | 640ms | Home entrances only |

`--duration-1/2/3` are older names for the three tiers.
| `ease-out` | cubic-bezier(0.23, 1, 0.32, 1) | almost everything |
| `ease-spring` | cubic-bezier(0.34, 1.56, 0.64, 1) | things that land: a word joining the sentence, a dot filling |
| `--ease-drawer` | cubic-bezier(0.32, 0.72, 0, 1) | sheets |
| `animate-pop` | 400ms, once | a reward: XP rising, a badge earned |
| `animate-fade-up` | 300ms | a new item appearing |

- Press: `active:scale-[0.97]` on buttons (0.98 on big rows). Link cards lift 2px on hover.
- **Fluid hover** (`src/scripts/glide.ts`): in a group of quiet items (the header places, the Courses menu rows), one `bg-accent` highlight glides to the item under the pointer instead of each item blinking on and off. It fades in fresh where the pointer enters, follows keyboard focus, and fades out on leave. Markup: `[data-glide-root]` > `[data-glide]` + items marked `[data-glide-item]`.
- **No reflow on state.** Hover, current and selected change color, background or a rule, never font weight or size.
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
| **Type roles** | `ui/type.ts` (`typeClass`) | display, title, heading, subheading, lead, caption, meta. A section opener is `heading` + one `lead` line in a `<header>`; nothing else. |
| **Logo** | `chrome/Logo.astro` | The mark (inlined favicon.svg) + name in the display face. `markOnly` for the mark alone. |
| **Section helpers** | `ui/section.ts` | `SECTION_ICON`, `SECTION_SHORT`, `sectionClass.tile/dot/chip`. |
| **Game rules** | `ui/game-rules.tsx` (`HowToPlay`, `RulesButton`), `ui/RulesSheet.astro`, text in `core/game-rules.ts` | Every game: 3–5 numbered steps of 15 words or fewer, shown before play, and a small **Rules** button that reopens them in a sheet mid-game. |
| Tabs, Sheet, Tooltip | Radix, islands only | As before. Static pages use `<dialog class="sheet">` + `src/scripts/sheet.ts`. |
| Icons | `lucide-react` | 16px in text, 20px in cards, ~21px in the tab bar. Stroke 1.75–2. `aria-hidden`. No emoji. |

Older classes (`.button`, `.chip`, `.option`, `.check-card`, `.sheet`, `.stage`, `.callout`) are restyled to match: `.stage` is the gridded figure surface, `.check-card` takes the part color for its kicker and current ring.

### Shell (`src/layouts/Base.astro`, `src/components/chrome/`)

Places live in one list, `chrome/nav.ts`:

- **Header** (translucent): the logo; from 900px three plain places in one size and weight: **Courses ▾**, **Labs**, **Arena**. No pill container, no dots, no label inside the group.
  - **Courses** is a disclosure button (`aria-expanded`, `aria-controls`) that opens a small panel (`bg-popover`, `shadow-float`, rows concentric with it) listing the three parts in order: part icon tile, name, its question, and the lesson count. It keeps the three parts together and apart from Labs and Arena. It opens on click, tap, Enter, Space or ArrowDown (focus moves to the first row) and, with a mouse, on hover after 80ms; ArrowUp/Down/Home/End move between rows; Escape closes it and returns focus to the button; a click outside or tabbing away closes it. A mouse leaving never closes it while a row has keyboard focus. It grows from its trigger (moderate tier) and leaves quicker.
  - **Where you are:** the current place gets ink text and a 2px rule on the header's bottom edge, in the part's color for Courses inside a part, ink for Labs and Arena. The current part's row in the panel is `bg-accent`. Links use `aria-current="page"` on the page itself and `"true"` inside it.
  - At the right, the account area (`AccountArea` island): XP links to `/profile/` and a green ring around the avatar shows lessons done. The avatar menu shows the name, lessons and XP, **Profile**, **Reset demo** and **Start fresh** (both reset actions confirm).
- **Phone tab bar** (below 900px): **Courses** (opens a sheet with the same three rows as the header menu), **Labs**, **Arena**, **Profile**, **More** (sheet). Icons 22px, labels 11px. The current tab is marked like the header: ink, and a 2px rule on the bar's top edge (part color for Courses inside a part). No pill behind the icon.
- **More sheet and footer** hold the secondary pages, each with one line in the sheet: Quest, About, Philosophy, TSA forms, References, Cheat sheet. The footer lists Courses, Play (Labs, Arena, Puzzles, Bench, Profile) and More as plain links.
- **Lesson bar** (lessons only): the part's wash, the part icon and name, "Lesson 3 of 11", and the one **Details** button.
- `[data-ui]` marks markup styled only by utilities; `.ui-isolate` protects new markup inside older pages.

## 5. Page templates

### Home (`src/pages/index.astro`)

1. **Hero:** flush-left fluid headline ("Make AI show its work∴", the ∴ as its period), a lead and the start button in a right column, then the **working board** with a plain caption. The board is a real next-word model (counts from two paragraphs of *Alice*): the sentence as tokens, a fan of curves to every next word (weight = share), and the sum printed (`P(sister | her) = 2/4 = 0.50`). It server-renders worked, auto-plays five real draws once when seen (not under reduced motion), then hands over.
2. **Contents** ("Three parts, one course"): the three parts as a table of contents: part icon tile, name, question in its ink, every lesson a dot (filled when done), progress, an arrow that fills with the part color on hover.
3. **Method** ("Every lesson shows its work"): a lesson as a worked problem: Given, Work, Check, ∴ So, then "Try lesson 1".
4. **Labs and Arena** ("Go further, then play"): two asymmetric cards (7/5) with drawn art (a loss landscape on the board; two game cards and "vs").
5. **Progress** ("Earn it as you go"): XP, each part's ring and badges; the warm-up to try.
6. **Proof:** one typographic statement whose numbers are links underlined in the part colors (its heading is for screen readers only).
7. **Closing call** on the plain board.

Each section opens with `typeClass.heading` and one `typeClass.lead` line. No rules, indexes or labels.

### Section index (`SectionIndex.astro`)

Part icon tile and "Part 1 of 3" in the part's ink, a fluid `typeClass.title`, the question in the part's ink + one sentence, and the progress card (part-colored bar, the one filled button). Fundamentals adds a plain **Topics** row of jump links with counts (no pills, no dots); each group opens with a `typeClass.subheading`; lesson rows number in the part's wash.

### Lesson page

**Short intro → the interactive figure (gridded stage) → 1–3 checks → takeaway (∴) → Up next.** Details live in the sheet. End every lesson with `LessonOutro`. Prose `max-w-[42rem]`; figures up to `max-w-[64rem]`. The figure's caption is its title in `.caption` (no "Fig. N").

#### Guided lessons (step by step)

Lessons are moving to a guided sequence (goal → small steps → try → check → recap). The system supports it with existing parts; don't invent new chrome:

- **Goal and hook:** the lesson title, then one `typeClass.lead` line: "By the end you can …".
- **Step progress:** "Step 2 of 5" in `text-sm text-muted-foreground tabular-nums` next to a `progressClass` bar in `bg-section`. Segmented bars are fine; no numbered pills.
- **One step per screen:** the step's heading in `typeClass.subheading`, at most three short paragraphs, then its visual (figure stage with a `.caption`) or demo.
- **Back / Next:** Back is `outline` or `ghost`, Next is the one filled button. Next is disabled until the step's required action is done, never hidden. Moving between steps uses the moderate tier (a short slide + fade in the direction of travel), off under reduced motion; focus moves to the new step's heading.
- **Feedback that re-teaches:** right/wrong use the status colors with ✓ ✗ ~ and always a "why" sentence; a hint is a `ghost` button that reveals one line. Checks only appear after the steps they test.
- **Recap:** the takeaway (∴) and Up next, as now.

### Utility pages

`[data-ui]` wrapper, a `typeClass.title` h1 and one lead line, then cards or hairline rows. Long pages open sections with `typeClass.heading` + one lead line. One filled button at most.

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
- [ ] Headings in the display face, one tone, from `typeClass`; part color inherited through `data-section`, never hard-coded per page.
- [ ] Nothing from "Avoid" below. Mono only for real code and data.
- [ ] Every control: hover, pressed, focus-visible, disabled. 44px on touch.
- [ ] Reduced motion leaves the end state. No layout shift when islands hydrate.
- [ ] `npm run ci` passes (contrast incl. part colors; budget 150 KB JS per page).

## Avoid

The generic AI-site tells. If a design needs one of these, it needs a different idea.

- Pill containers with tiny labels inside them ("Learn · Fundamentals · Tools · Ethics" in a capsule).
- Colored dot bullets in nav, lists or chips. (Lesson dots on Home are a progress map, not bullets.)
- Mono "01 / 02" section indexes, and mono used for labels, kickers, captions or meta.
- Hairline-rule label strips above headings ("──── 01 Contents").
- Two-tone headings whose grey second half is decoration.
- "Fig. 0"-style caption labels that nothing refers to.
- Gradient text. Glow on anything but the board while it works. Colored halos under buttons.
- Emoji as icons. Use lucide icons, `aria-hidden`.
- Over-decorated cards: badges stacked on badges, icon + eyebrow + pill + arrow on one card.

## Sources

v1 rules were drawn from linear.app, notion.com, duolingo.com (reward pattern only), ui.shadcn.com, impeccable.style (and its "slop" catalog), uizze.com/ai-ui-slop, fluidfunctionalism.com, and the skill repos vercel-labs/agent-skills, emilkowalski/skills, jakubkrehel/make-interfaces-feel-better, Leonxlnx/taste-skill, Nutlope/hallmark, benjitaylor/skills (read 2026-11-27). v2 kept those rules and replaced the gray, template look the team lead called "bland" with the identity above.

v3 (2026-11-28) follows the team lead's review of v2. The motion tiers, the gliding hover, no-reflow states, one type-role ladder and concentric corners come from fluidfunctionalism.com's docs (Introduction, Motion, Typography, Surfaces and Fluid hover pages, read 2026-11-28). The Courses menu follows the common product-site pattern of one menu trigger with described rows followed by plain links, as on Linear, Stripe and Vercel. It is built as a WAI-ARIA disclosure, not a `role="menu"`.
