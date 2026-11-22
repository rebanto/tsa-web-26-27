# WP1 checks requiring a teammate or advisor

Prepared 2026-11-21. Blank results are pending, not passes. This is a ready-to-use checklist; no advisor message, student test, permission request or competition submission has been sent by the agent.

## Advisor source check

Bring [rules review](rules-review.md) and the [repository event guide](../rules/hs-webmaster-guide-2027-2028.pdf). The user's older attachment has a different guide year and different AI/framework requirements.

| Confirm with advisor | Record as evidence |
| --- | --- |
| Applicable national guide edition and any updates | Official file/URL, edition, page, date checked |
| Current General Rules for AI assistance and authorship documentation | Exact section/page and how agent work must be disclosed |
| Actual Copyright Checklist and Resources and AI Reflection forms | Current blank forms, page limits, signing requirements and submission location |
| Georgia SLC modifications for Webmaster | Current Quick Reference Guide file from myGATSA, relevant page |
| Submission timing and method | Full date, clock time, timezone, upload fields and whether a freeze applies |
| Team eligibility and interview requirements | Participants, registrations and who must attend |
| Work log role and remaining penalty claims | Applicable source/page; reconcile older planning assertions |

Advisor confirmation: **pending**. Student records only the answer received; do not fill gaps from last year's dates. The public Georgia search did not establish the current Webmaster deadline. See [rules review](rules-review.md) for what is already known from the supplied extracts.

## Real-phone check

Tester: **pending**. Device/OS/browser: **pending**. Commit and date: **pending**. Connection: **pending**.

Use the hosted preview when available. For draft activities before hosting is connected, run `npm run dev -- --host 0.0.0.0` on the computer and open `http://COMPUTER_LAN_IP:4321` from a phone on the same network. `localhost` on the phone refers to the phone. Stop the local server when testing finishes.

| Task | Pass condition | Result/evidence |
| --- | --- | --- |
| Home and navigation at phone width | Three sections accessible; no clipped controls or horizontal page scroll | Pending |
| Component page `/dev/components/` | Legible type, clear focus/pressed/disabled states, usable targets, symbols alongside status colors | Pending; dev only |
| F3 `/fundamentals/f3-tokens-next-word/` | Load tokenizer, edit text, inspect token IDs/bytes, try emoji/non-Latin text; input and controls remain usable with keyboard open | Pending; draft in dev only |
| Slow/reloaded connection | Useful starting state visible before heavy tokenizer loads; any load failure gives a usable recovery path | Pending |
| Factual check | First answer persists after reload; feedback matches correctness; retries cannot farm XP | Pending; completion rules need full-flow review |
| Marked vs. ordinary confidence check | Only marked check requires confidence; no preselected confidence report | Pending |
| Ethics interaction | Reasoning recorded without grading the ethical position as right/wrong | Pending; current draft completeness may block this |
| Progress backup and sample profile | Export own history while sample profile is displayed; valid backup restores; damaged backup changes nothing | Pending |
| Rotation, zoom and reduced motion | Portrait/landscape and enlarged text stay usable; reduced-motion preference respected | Pending |

Record actual screenshots/issues against the commit, then retest fixes. Do not tick an unavailable draft interaction as passing. Production currently omits draft lesson routes, so a production empty-state audit does not test the lessons above.

## Independent teammate setup test (under one hour)

Participant: **pending**. Start/end times: **pending**. Commit: **pending**.

1. Follow [CONTRIBUTING](../../CONTRIBUTING.md) from a fresh clone/branch using Node 24 and npm 11. Use `npm ci` for the committed lockfile.
2. Start development and open the component page plus one existing draft lesson.
3. Add a temporary draft lesson using the documented template, a unique lesson/check ID, and existing source IDs. Do not edit a real lesson's ID or pretend the test text is reviewed curriculum.
4. Run validation and the normal CI checks. Note confusing instructions and errors without asking the platform owner to do the setup for you.
5. Open a PR and inspect its deployed preview once Git integration is connected. **Current limitation:** ordinary production builds intentionally omit drafts. A content-owner-approved review-build strategy is still needed before claiming a draft rendered in a hosted preview. Do not mark a draft `shipped` just to pass this test.
6. Log elapsed time, preview URL, visible result and any assistance. The WP1 exit test remains open until a teammate completes the required hosted-preview handoff.

## Decisions to record, without inventing votes

Use [decisions.md](decisions.md). Record the name, stack rationale, host/account, domain, provisional rewards, visual direction and role assignments. One teammate can hold several roles. No role is assigned by this document.

| Role | Person |
| --- | --- |
| Fundamentals content owner | Pending |
| Tools & Techniques content owner | Pending |
| Ethics content owner | Pending |
| Platform reviewer | Pending |
| Learning/philosophy reviewer | Pending |
| Research and paperwork lead | Pending |

Keep [work log](plan-of-work-log.md) entries truthful: actual student sessions, time and initials; agent work is labeled separately. Maintain the development record while the advisor confirms its submission role.
