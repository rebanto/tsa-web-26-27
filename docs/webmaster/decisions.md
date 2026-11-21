# Webmaster: decisions (WP1.1)

Every Week-1 decision, with its status. **Proposed** means it's built in so work can start, but the team still has to sign off. Changing a proposed item is cheap now and expensive after WP2.

| Decision | Status | Choice | Why | Where it lives |
| --- | --- | --- | --- | --- |
| Framework / stack | **Proposed** | Astro 7 (static output) + React 19 islands + TypeScript + Zod content contracts | Multi-page real HTML that works before scripts load, so it's fast on phones; React only where a figure is interactive; content validated at build time, which is how the philosophy is enforced. No CMS or site builder (a 20% rule). Explainable in the interview. | `package.json`, `astro.config.mjs` |
| Host | **Proposed** | Vercel, static deploy from `main`, previews on PRs | Static hosting never sleeps; free tier fits; previews per PR. **Not connected yet:** someone with the team account links the repo. | — |
| Working name | **Proposed** | *Show Your Work* | From [philosophy.md §The name](philosophy.md#the-name). A school phrase with a double meaning: the site shows its own workings. | `src/config/site.ts` (the only place it's written) |
| Text face | **Proposed** | Atkinson Hyperlegible Next (variable) | Designed by the Braille Institute for legibility; warm, not the default component-library look; free (OFL). | `src/styles/base.css`, `content/sources/site.yaml` |
| Mono face | **Proposed** | Atkinson Hyperlegible Mono (variable) | Same family as the text face, so mono reads as "machine output" without clashing. | same |
| Palette | **Proposed** | Warm paper `#f6f1e7`, ink `#1c1a16`, one accent (cobalt `#2346c4`), status green/red/amber always with ✓ ✗ ~ | Blue accent stays distinct from both green and red status colors. Every text pair passes WCAG AA (tested). | `src/styles/tokens.css`, `tests/contrast.test.ts` |
| Flat XP for an Ethics step | **Proposed** | 77, equal to an honest "Guess 50%" | Ethics is never scored right or wrong. A ruling is worth exactly what an honestly unsure factual answer is worth. | `src/core/scoring.ts` |
| Factual XP formula | **Decided** (2026-11-21, philosophy.md) | `XP = 100 × (1 + log₂₀ p)` | Proper scoring rule; the rule that trained the model. | `src/core/scoring.ts` |
| People roles | **Open** | content owner × 3, platform reviewer, philosophy steward, research & paperwork lead | — | [work-packages/README.md](work-packages/README.md#people-roles-separate-from-packages) |
| Rule verification | **Open** | Check the guide quotes against the official 2026–27 Webmaster PDF + Georgia SLC Quick Reference (upload rules, deadline time, team size) | — | [README.md](README.md) |
| Domain | **Open** | Buy one (paid through the summer) or use the host's subdomain | — | — |

To decide an item: change its status to **Decided (date)**, keep or change the choice, and update the file listed under "Where it lives."
