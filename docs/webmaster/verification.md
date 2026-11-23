# Verification status and remaining checks

Updated 2026-11-21. This is an engineering handoff, not evidence of student learning, a complete browser audit, or a closed work package.

## Automated coverage

Run `npm run ci` under Node 24. It validates content and code rules, lints, type-checks, runs unit/rendering tests, spell-checks site text, builds production pages, checks internal links and enforces the initial JavaScript budget.

Meaningful regression cases now include:

- Check IDs must be unique across lessons, preventing one lesson's events from satisfying another lesson's checks.
- A damaged UTF-8 backup is rejected before changing progress, storage, active profile or subscribers. Existing valid backups remain supported.
- Sample-profile viewing does not change which personal history gets exported; rejected events do not notify or persist.
- Malformed source/glossary YAML and a missing glossary produce file-specific validation errors rather than stopping with a parser stack. Other files are still checked.
- Concurrent attempts to capture one recording ID invoke the transport once. Failure receipts prevent an automatic retry.
- Probability records reconstruct Unicode across byte-fragment boundaries; text-only captures do not invent probabilities.
- Incomplete/refused captures, invalid probabilities, duplicates, changed request metadata and edited-output hashes are rejected.
- An interrupted manual edit leaves the original record intact. Changed text cannot retain stale original probabilities.
- CLI execution is opt-in; contradictory live/dry-run flags fail. Offline tests use temporary workspaces and stubbed transports.
- Every proposed recording manifest validates, with no duplicate IDs across batches. This does not approve prompts or prove model compatibility.
- Mobile audit configuration rejects unexpected remote origins, credentials, ports and URL suffixes. See [performance checks](performance-checks.md) for workflow triggers and measurement limits.

The production build excludes draft lessons. Passing production link/budget checks therefore does **not** establish that draft lesson pages or their full interactive flows work. Server-rendering tests check initial markup; they do not replace interaction tests in a browser.

## Manual/device checks still open

- [ ] Keyboard-only completion of every shipped activity, with focus and announcements checked.
- [ ] Chrome, Firefox, Edge and real-phone testing of the lesson-to-progress flow.
- [ ] Tokenizer vocabulary loading and failure recovery on a phone/slow connection.
- [ ] Backup/import behavior exercised through the interface, including failure and recovery states.
- [ ] First live model capture, raw artifact review and F1/F3 probability-display integration.
- [ ] Human review of lesson prose/checks, factual sources, permissions and tool details.
- [ ] Review design references visually against the user's supplied benchmark before recommending or adopting them.
- [ ] Hosted-preview Lighthouse integration and the WP1 teammate handoff test. Local automation is implemented; actual deployment events and results still need verification.

Ready-to-use advisor, real-phone and independent-setup procedures are in [the WP1 handoff checklist](wp1-handoff-checklist.md). Primary-source candidates now cover all 11 lessons in [research](research.md), with human review and specimen permissions still pending.

## Local evidence from 2026-11-21

- Full `npm run ci` passed under Node 24: 164 tests in 12 files; content, lint, type, spelling, build, internal links and initial JS budget passed. The build still emits the known lazy-tokenizer chunk-size warning.
- All five recording manifests passed offline dry runs: 20 proposed requests, maximum 7,424 output tokens. No provider was contacted, no receipt created and no real recording published.
- Lighthouse CI 0.16.1 completed 15 mobile lab runs, three each for Home, Fundamentals, Tools, Ethics and Progress. All assertions passed. Performance was 100/100 in each run; median LCP ranged from 754 to 757ms, and CLS stayed below 0.002. Local shell/empty-state results are not draft-lesson or real-phone results.
- Full local Lighthouse JSON/HTML reports are in ignored `reports/lighthouse/`; raw reports are in ignored `.lighthouseci/`. GitHub workflow execution and hosted-preview results remain pending.

WP1 and WP2 remain open. WP3 engineering may overlap as documented, but no draft lesson becomes shipped based only on these automated checks. See [rules-review.md](rules-review.md) for the guide-version issue and [recording-pipeline.md](recording-pipeline.md) for capture provenance and execution boundaries.

## Selected UI verification from 2026-11-22

- Full local CI passed under Node 24: 175 tests in 13 files, content/rules validation, lint, Astro checks, spelling, production build, internal links and initial JavaScript budget.
- A draft-preview build produced 14 routes and passed internal-link and JavaScript-budget checks. Production still excludes draft lessons.
- Built-preview browser checks completed the Home example, Tools category/search/reset, concept-map selection, figure enlargement with Escape and focus restoration, token playback and keyboard scrubbing, and the sample Progress grid/chart. No runtime exceptions or console errors were captured.
- Five routes were checked at a 360px viewport with no horizontal page overflow. Desktop and phone-sized captures were visually reviewed. These are browser viewport checks; physical-phone and student testing remain pending.
- Local Lighthouse completed 15 mobile lab runs across Home, Fundamentals, Tools, Ethics and Progress. All assertions passed. Reports remain in ignored `reports/lighthouse/` and `.lighthouseci/`; this run covers the production pages, not draft lesson performance.
- The selected UI reference mapping and deferred specimen/artwork requirements are recorded in [design references](design-references.md). No additional lesson was marked shipped by this work.
