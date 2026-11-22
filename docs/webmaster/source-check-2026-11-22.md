# Source check, 2026-11-22 (WP1.5)

An agent pass over all 41 entries in `content/sources/`. For each one: does the link open the right thing, and do the title, authors, venue and year match an authoritative record (Crossref, arXiv API, ACL Anthology metadata, publisher page or the PDF itself)?

**This is not sign-off.** Every entry stays `verified: false`. A teammate still has to check the specific claim each lesson makes against the source (see [research.md](research.md)). This pass makes that review faster, and it caught four problems.

## Problems found and fixed

| Entry | Problem | Fix |
| --- | --- | --- |
| `moffatt-v-air-canada-2024` | **The link opened a different case** (*0955824 BC Ltd. v. BC Pallets Inc.*). E3's primary source was unreachable from the site. | Corrected to item 525448. Read the 9-page decision PDF and confirmed: file SC-2023-005609, issued Feb. 14, 2024, Tribunal Member Christopher C. Rivers; para. 44 orders $812.02 = $650.88 damages + $36.14 pre-judgment interest + $125 CRT fees. The seeded figures were right. |
| `tool-notebooklm-2026` | **Product renamed.** Google renamed NotebookLM to **Gemini Notebook** on July 16, 2026 ([Google blog](https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/), [Workspace Updates](https://workspaceupdates.googleblog.com/2026/07/notebooklm-now-gemini-notebook.html)). The old help URL redirects. | Entry and T1 now say "Gemini Notebook (formerly NotebookLM)". Only the name changed; T1's other claims about it are still unchecked. |
| `tool-*-2026` (all five) | **Titles described pages that don't exist** (e.g. "Claude Free Plan Usage and Privacy Center" on a help-center home page). `tool-perplexity-2026` pointed at Perplexity's blog hub, not its help center. | Titles now match the real pages; Perplexity points to its Help Center; Claude and OpenAI URLs updated to where they now redirect. **The plan limits, free-tier and privacy claims in these notes and in T1 are still unverified.** Each needs a specific help article, checked on a date. |
| `gneiting-raftery-2007`, `liang-2023`, `al-ali-2026`, `truthfulqa`, `petrov-2023` | Incomplete citations (no DOI, volume, pages; Czech diacritics dropped; venue too vague). | Filled from Crossref / ACL Anthology: JASA 102(477):359–378, DOI 10.1198/016214506000001437; *Patterns* 4(7):100779; EACL 2026 SRW pp. 277–291 (Jindřich Helcl, Jindřich Libovický); ACL 2022 pp. 3214–3252, DOI 10.18653/v1/2022.acl-long.229; NeurIPS 36 (2023). |

The FCC entry's note said the PDF returned 403. It opened today, so the note now records what the decree says: adopted and released Aug. 21, 2024; file EB-TCD-24-00036425; 47 CFR 64.6301(a) (caller-ID authentication); $1,000,000 civil penalty.

## Everything else

| Result | Entries |
| --- | --- |
| Link opens; metadata matches an authoritative record | `liang-2023`, `al-ali-2026`, `fcc-lingo-2024`, `nist-genai-profile-2024` (final July 26, 2024 PDF), `weizenbaum-1966` (Crossref: CACM 9(1):36–45, 1966), `petrov-2023`, `sharma-2023` (arXiv, 19 authors), `truthfulqa`, `qwen25-report-2024` |
| Link opens to the named page | `unesco-student-ai-framework-2024`, `openai-key-concepts`, `openai-tiktoken`, `webis-clickbait-17`, `flores-200`, `openstax-elementary-algebra-2e`, `nasa-neptune-facts`, `nasa-voyager-2`, `openai-data-controls`, `wolfram-algebra-examples`, `qwen25-1-5b-instruct` (Apache-2.0 LICENSE confirmed in the pinned commit), all `site` software and fonts |
| Couldn't check online | `carroll-1865`: Project Gutenberg returned 503 "Temporarily Down for Maintenance" all day; recheck. `weizenbaum-1976`, `jurafsky-martin-slp`: books with no URL; a teammate checks the edition in hand. |
| Opens, but it's a blocked publisher page | `weizenbaum-1966`: ACL Digital Library returns 403 to scripts; metadata verified via Crossref instead. |

## Not done by this pass

- Checking that each **lesson claim** is supported by the cited passage. That's the content owners' sign-off.
- **Permissions** (F2 dataset, F3 FLORES row, E1/E2 specimens): unchanged; see [research.md](research.md#permissions-before-importing-material).
- **T1 tool facts** (free tiers, limits, age rules, privacy): still need one dated help article per claim.
