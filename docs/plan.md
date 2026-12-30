# BillCheck project plan

**Current stage** — 2. Analyze · **Submission goal** — A few days before 27 January 2027

BillCheck checks the arithmetic of shop and supplier settlements and tracks dues. The main risk is whether the wholesaler will enter bills every day. Use the [project scope](context.md) and [problem statement](problem.md) to guide decisions.

**ASSUMPTION** — Accounts keep gold grams, silver grams and rupees separate. Confirm this with the project owner's father during analysis.

## Four-week schedule

| Week | Stages | Planned work |
| --- | --- | --- |
| 1 | 1–3 · Understand, Analyze, Design | Finish repository setup and `AGENTS.md`. Validate the problem, establish baselines and document the design. Deploy a bare page to verify hosting. |
| 2 | 4–6 · Build, Test, Deploy | Build and test visit settlement and due tracking for shops and suppliers. Verify private access and the public demo, then release the first version. |
| 3 | 7 · Monitor | Invite a few real users. Observe daily entry and balance lookup, collect feedback, fix issues they encounter and verify the fixes. |
| 4 | 8 · Automate | Verify an unattended job run. Assemble the evidence pack, check the live URL and evidence links, and submit a few days early. |

## Eight stages

Work through the stages in order. Effort levels are recommendations for Codex tasks. Record actual work and known metadata in the [evidence log](evidence-log.md) after each significant task.

| Stage | Evidence to produce | How to use Codex | Suggested effort |
| --- | --- | --- | --- |
| 1. Understand | `docs/problem.md` and anonymized notes from 2–3 short user conversations in `docs/user-interviews.md`. Record who checks the khata, what slows them down and what remains unverified. | Interview the project owner, challenge vague claims and separate findings from assumptions. | Medium |
| 2. Analyze | [Visit analysis](analysis.md) with the end-of-day workflow, made-up shop and supplier bills, possible delays and errors distinguished from findings, and manual baselines. Manually recheck about 30 real khata steps. Record only the number wrong and total time taken. | Independently check all three balances in each example and summarize aggregate results when available. | High |
| 3. Design | `docs/design.md` and `docs/data-model.md` covering architecture, exact amounts, separate gold, silver and rupee balances, balance history, private access and demo isolation. Explain rejected options. | Compare approaches and trace a visit from opening dues to the next visit before writing code. | High |
| 4. Build | One small PR per feature with automated tests. Cover shop and supplier khatas, visit settlement, history, private login and a public demo with made-up data. | Split independent tasks for parallel work. Keep shared settlement rules consistent across both khatas. | Low to medium |
| 5. Test | Automated test results and `docs/test-report.md` with edge cases, bugs, fixes and retest outcomes. | Write regression tests and review PRs against independently checked examples. | Medium, high for hard bugs |
| 6. Deploy | Live URL, release notes, deployment instructions and rollback steps in `docs/deployment.md`. Verify the public demo cannot access private records. | Prepare deployment configuration, CI checks and release verification steps. | Low to medium |
| 7. Monitor | `docs/monitoring.md` with anonymized errors, usage, feedback and comparisons with baselines and agreed targets. Check whether daily entry continues. | Summarize observations and turn recurring problems into issues. | Low |
| 8. Automate | A scheduled or triggered job and evidence of an unattended run, such as a weekly report of recurring errors. | Configure the job and verify its output contains no private bill or account details. | Low |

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
| Time to enter one visit | Elapsed time from starting entry through recording all three written new dues, excluding optional mismatch review. |

**Manual recheck (Stage 2)** — Recheck about 30 arithmetic steps in the real paper khata. Record only the number of incorrect steps and the total time taken. Keep individual entries private.

The overall error rate remains unknown. Synthetic examples measure detection performance. Set targets only after reviewing baseline evidence.

## Checks for the first release

- Start each account at its three current dues. Carry balances forward automatically without requiring old bills.
- Ask only for what is written on the bill. Name the metal on each item and credit. Use three-decimal weights in examples. Record old silver credit exactly as written. Never offset any two balances without an explicit conversion. Show conversions and rounding as separate entries.
- Compare the written and recalculated dues in all three balances. Show both figures, the difference and each step when they disagree. Leave corrections to staff.
- Only on a mismatch, let staff optionally enter written subtotals. Show the first differing subtotal in khata order among those entered, without attributing a cause. Check cases with missing or matching subtotals.
- Verify that unresolved mismatches carry the written dues forward with a visible warning until staff resolve them, even across a later matching visit.
- Check that overpayments carry forward as advances in the same balance. Confirm this treatment with the handler in use.
- Use only made-up data for examples, tests and the demo. Keep real bills, names, places and travel details out of the repository.
