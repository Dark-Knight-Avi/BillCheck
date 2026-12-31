# BillCheck project plan

**Current stage** — 3. Design · **First release target** — 13 January 2027 · **Submission goal** — A few days before 27 January 2027

BillCheck checks the arithmetic of shop and supplier settlements and tracks dues. The main risk is whether the wholesaler will enter bills every day. Use the [project scope](context.md) and [problem statement](problem.md) to guide decisions.

**ASSUMPTION** — Accounts keep gold grams, silver grams and rupees separate. Confirmation from the project owner's father is still pending.

## Four-week schedule

| Week | Stages | Planned work |
| --- | --- | --- |
| 1 | 1–3 · Understand, Analyze, Design | Finish repository setup and `AGENTS.md`. Validate the problem, establish baselines and document the design. Deploy a bare public demo in PR 1. In PR 2 verify private Access and measure CPU time for authenticated requests. |
| 2 | 4–6 · Build, Test, Deploy | Build and test visit settlement and due tracking for shops and suppliers. Verify private access and the public demo, then release the first version. |
| 3 | 7 · Monitor | Invite a few real users. Observe daily entry and balance lookup, collect feedback, fix issues they encounter and verify the fixes. |
| 4 | 8 · Automate | Verify an unattended job run. Assemble the evidence pack, check the live URL and evidence links, and submit a few days early. |

## Eight stages

Work through the stages in order. Effort levels are recommendations for Codex tasks. Record actual work and known metadata in the [evidence log](evidence-log.md) after each significant task.

| Stage | Evidence to produce | How to use Codex | Suggested effort |
| --- | --- | --- | --- |
| 1. Understand | `docs/problem.md` and anonymized notes from 2–3 short user conversations in `docs/user-interviews.md`. Record who checks the khata, what slows them down and what remains unverified. | Interview the project owner, challenge vague claims and separate findings from assumptions. | Medium |
| 2. Analyze | [Visit analysis](analysis.md) with the end-of-day workflow, made-up shop and supplier bills, possible delays and errors distinguished from findings, and manual baselines. Manually recheck about 30 real khata steps. Record only the number wrong and total time taken. | Independently check all three balances in each example and summarize aggregate results when available. | High |
| 3. Design | [First release design](design.md) and [data model](data-model.md) covering technology and hosting decisions, phone entry, exact amounts, history, private access, demo isolation and recovery. | Trace the six visits, missing dues and historical corrections through the model. | High |
| 4. Build | Follow the [small PRs and tests](design.md#build-order) in dependency order. Use Cloudflare Workers, Hono, React, Vite, TypeScript and D1. | Keep settlement arithmetic independent. Verify atomic saves, Access and the two deployments separately. | Low to medium |
| 5. Test | Automated test results and `docs/test-report.md` with edge cases, bugs, fixes and retest outcomes. | Write regression tests and review PRs against independently checked examples. | Medium, high for hard bugs |
| 6. Deploy | Live URL, release notes, deployment instructions and rollback steps in `docs/deployment.md`. Verify the public demo cannot access private records. | Prepare deployment configuration, CI checks and release verification steps. | Low to medium |
| 7. Monitor | `docs/monitoring.md` with anonymized errors, usage, feedback and comparisons with baselines and agreed targets. Check whether daily entry continues. | Summarize observations and turn recurring problems into issues. | Low |
| 8. Automate | A scheduled or triggered job and evidence of an unattended run, such as a weekly report of recurring errors. | Configure the job and verify its output contains no private bill or account details. | Low |

## First release priorities

[PR 1](design.md#build-order) deploys the bare demo and records the public URL. PR 2 protects the private Worker, tests both hostname modes and checks CPU usage against the Free budget. Both precede settlement and database work.

Keep Workers Logs and invocation logs off. Measure all authenticated requests together, including several immediately after fresh deployments to cover key retrieval. Record the request count, median CPU time, highest CPU percentile shown and CPU limit errors. The results combine key retrieval and cached verification. A percentile is not an exact maximum.

If behind, defer subtotal review first, then visit deletion. Keep correction previews, history and mismatch warnings. Never cut settlement tests, Access or backups and restore checks.

## Stage 1 checklist

- [x] Document the project owner’s account of the problem and the limits of arithmetic checking.
- [x] Define three success measures and identify daily entry as the biggest risk.
- [ ] Record 2–3 short conversations with people who handle or check settlements. Ask how they managed the last day’s bills and what happens when entry is delayed.
- [ ] Review the findings and identify which assumptions still need testing.
- [ ] Obtain project owner approval and a commit before starting Stage 2.

## Measurement plan

No numerical targets are set. In Stage 2, use made-up visits and the [measurement definitions](problem.md#success-measures) to establish a baseline. Repeat comparable tasks in Stage 7.

| Measure | What to record |
| --- | --- |
| Wrong steps found | Incorrect arithmetic steps staff identify out of all known mistakes in the examples. |
| Time to find a shop’s current due | Elapsed time from receiving the task until staff correctly report gold grams, silver grams and rupees. |
| Time to enter one visit | Elapsed time from starting entry through recording the dues present on the bill, excluding optional mismatch review. |

**Manual recheck (Stage 2)** — Recheck about 30 arithmetic steps in the real paper khata. Record only the number of incorrect steps and the total time taken. Keep individual entries private.

The overall error rate remains unknown. Synthetic examples measure detection performance. Set targets only after reviewing baseline evidence.

## Checks for the first release

- Start each account at its three current dues. Carry balances forward automatically without requiring old bills.
- Ask only for what is written on the bill. Name the metal on each item and credit. Use three-decimal weights in examples. Subtract old silver credit from silver grams or rupees only. Reject both on one entry. Never offset any two balances without an explicit conversion.
- Require one signed amount in one balance per adjustment and one reason from rounding, discount, return or agreed correction. Accept a written mismatch only through an adjustment in the normal correction preview. Verify cancellation, retained originals and partial resolution.
- Check each balance independently. Carry a matching written due. Leave an unwritten due blank, show “not checked” and carry the recalculated amount. Check explicit zero. On a mismatch show both figures, the difference and each step. Leave corrections to staff.
- Only on a mismatch, let staff optionally enter written subtotals. Show the first differing subtotal in khata order among those entered, without attributing a cause. Check cases with missing or matching subtotals.
- Verify that unresolved mismatches carry the written dues forward with a visible warning until staff resolve them, even across a later matching visit.
- Preview corrections and deletions, including newly mismatched later visits. Preserve the original history and every later written due.
- Test whole milligrams and paise in the server-only TypeScript module and API. Reject fractions, unsafe numbers and out-of-range database values. Run phone-sized browser tests for entry and mismatch review.
- Verify that each Worker serves its own app and API with a separate D1 database. Require Cloudflare Access email PIN login and Worker JWT validation for all private requests. Allow the exact Access-protected production `workers.dev` address if no custom domain is available. Keep preview addresses disabled. Reject other private hosts. Check that the public demo has no private binding or secret.
- Save each visit in one atomic D1 batch. Verify conflict handling and rollback on a failed entry. Keep all database code in `src/db/`.
- Check [free-plan limits and costs](design.md#feasibility-and-cost) against measured CPU and database usage. Verify the private scheduled SQL export to R2 and rehearse [Time Travel and export recovery](design.md#restore-procedure) before private use.
- Check that overpayments carry forward as advances in the same balance. Confirm this treatment with the handler in use.
- Use only made-up data for examples, tests and the demo. Keep real bills, names, places and travel details out of the repository.
