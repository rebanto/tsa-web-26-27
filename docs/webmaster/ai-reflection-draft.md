# Resources and AI Reflection

**DRAFT — Show Your Work, High School Webmaster. The team must rewrite this in its own voice, complete the applicable TSA form and sign off before publication.** The [Plan of Work Log](plan-of-work-log.md) records the work through November 23, 2026. It records contributors and tasks. Timing and exact agent model versions are missing from some entries.

Students wrote the lessons. An AI tool edited the wording across the lesson prose and checks.

## Tools and their roles

- **OpenAI Codex and Anthropic Claude** acted as coding, writing and review agents. They drafted lesson and check text, implemented interactions, checked primary sources, reviewed each other's lessons and repaired bugs. The team lead explicitly allowed agents to finalize prose and verify sources, and required independent philosophy review by a different agent.
- **Qwen2.5-1.5B-Instruct** generated the F1 and F3 next-token examples, including the Paris example on Home. Claude set up the local provider, captured the first batch and checked repeatability. Codex made the separate Mars capture with the same recorder. **Qwen2.5-7B-Instruct** produced the T2 algebra replies, T3 Neptune answer, T4 probe replies and three E1 excerpts. Codex integrated the pinned 7B provider and checked 18 original captures against their raw archives. The dates, prompts, model revisions and documented edits are in the [recording specifications](recording-specifications.md) and provenance cards.
- **Non-AI tools** checked different things. Astro builds a static site, Playwright exercised saved progress and browser navigation, axe checked common accessibility failures and Lighthouse measured lab performance. The team and advisor still need to evaluate learning, source rights and submission readiness.

## What the agents contributed

| Area | Work recorded in the log |
| --- | --- |
| F1 | Codex revised prose, takeaway, checks and figure copy and checked the ELIZA paper, Weizenbaum's account and the Carroll corpus. Claude did the independent philosophy check. |
| F2 | Claude drafted and finished prose, takeaway and check explanations and built the classifier around labeled sample headlines. Codex independently reviewed the lesson and checked the explanation of logistic regression and log loss against Jurafsky and Martin. |
| F3 | Codex wrote the final prose, prediction, takeaway, checks and figure copy and checked cited tokenizer and dataset material. Codex began the independent philosophy pass and Claude finished it. The review removed two recall checks and wording that gave away the prediction. |
| T1 | Codex drafted and revised the lesson, tool specs and checks, using official tool vendors' documentation. Claude independently checked philosophy. |
| T2 | Codex drafted and finalized prose, comparisons, takeaway and two checks, and checked the algebra, cited sources and four recorded replies. Claude independently checked philosophy. The plain-text math edits are documented. |
| T3 and T4 | Codex finished investigations, prose, takeaways, check copy and glossary entries. It rechecked NASA evidence, citation destinations, the sycophancy study and model and mechanism sources. Claude independently checked philosophy and confirmed shipment. |
| E1, E2 and E4 | Codex finished the figures, prose, checks and takeaways and verified case sources and public-domain excerpt rights. Claude independently checked philosophy, source coverage, origin of the E1 passages and the text-only E2 scenario. |
| E3 | Codex revised prose, takeaway, timeline and ruling scenarios and checked the tribunal decision and award. Claude independently checked philosophy. |
| Site and release | Agents built and reviewed the course path, Progress, keyboard behavior and provenance. Codex audited the 11-lesson build, reviewed the rating form and drafted this reflection and the interview pack. The QA log states which checks were automated. |

Claude's early metadata pass checked 41 links and corrected the Air Canada decision address, the NotebookLM name and five citations. Later source reviews checked the claims that the lessons depend on. The release link sweep checked which destinations opened.

## Decisions and tradeoffs

The decision log attributes the stack, name, domain, removal of fixed ownership and the shared learning rules to team lead Rebanto Nath. The lead selected the offline Qwen recording approach for T2–T4 and E1 and directed the calm-layout and single-course-path passes. The site uses demonstrations whose behavior visitors can inspect. Recorded outputs stay fixed across visitors and include provenance, so the class can check the same quotation or citation. Running the models locally also keeps visitors' input out of a model API.

Using AI accelerated implementation and editing. It also increased the need to verify what the outputs actually showed. T3's plausible Neptune bibliography is evidence of what that recorded model produced. Its claims are checked against separate evidence. F3's Paris and Mars recordings use the same loop, and a likely continuation can carry a false premise. E2 uses an original fictional text scenario and a paraphrased FCC case, avoiding the need to circulate impersonation media. E1 uses attributed public-domain passages and clearly labeled generated excerpts. The team must verify rights and document required permissions on References.

The log documents human direction and agent checks against primary material, test output and capture receipts. The log leaves learning outcomes and course completion using real phones or assistive technology unverified. It also leaves completion by a blind judge unverified. Add only verified human work and recorded WP7 results when revising this draft. Confirm the current General Rules and use the official Resources and AI Reflection form with the advisor.
