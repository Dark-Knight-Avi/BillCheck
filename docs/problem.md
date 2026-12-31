# BillCheck — Visit settlement

## Problem statement

**Finding from the project owner (question 5)** — Nobody has time to recheck past settlements, so the error rate is unknown. The cost of any errors is also unknown.

The wholesaler needs a quick way to check each day’s settlements against the paper khata and see who owes whom.

**ASSUMPTION** — Each shop and supplier tracks gold grams, silver grams and rupees separately. The project owner's father has yet to confirm this.

**Biggest risk — Will he enter bills daily?** If the wholesaler skips entries, the next settlement may start from an outdated balance.

## Stakeholders

- The wholesaler and staff check settlements and carry dues forward.
- Shops owe the wholesaler for purchases.
- The wholesaler owes suppliers for purchases.

## Current process and known limits

The project owner reports that shops pay with cash, old silver or both, and unpaid dues carry forward. The paper khata is the reference for checking a visit.

The khata handler determines all values. BillCheck records them as written and checks only the arithmetic. A mistake made before a value is written down cannot be detected.

## End-of-day entry

Staff enter bills for both shops and suppliers at the end of the day. Start each account with its current gold, silver and rupee balances. No past bills need to be entered.

**Entry must be fast.** Fill in the three previous dues automatically from the account’s latest balances. Ask staff only for what is written on the bill. Routine entry excludes subtotals.

## Settlement and balance history

For each balance, **previous due + new items − cash − old silver credit ± explicit conversions ± recorded adjustments = new due**.

For each shop and supplier visit, name the metal on every item and credit. Apply each amount to its written balance only. Cash reduces rupees. Never offset gold, silver or rupees against one another without an explicit conversion. Show the handler's conversion amounts and adjustments as separate steps. Use three decimal places for weights in [worked examples](analysis.md#six-made-up-visits).

Compare each recalculated due with the new due written in the khata. Carry a matching written due. Leave a blank due blank, mark it “not checked” and carry its recalculated amount. Treat explicit zero as written. For a mismatch, show the written due, recalculated due, difference and every step in plain words.

Only after a mismatch may staff enter written subtotals. Compare them with the running balances at the same steps in khata order. Show the first differing subtotal with both values. If none are supplied or all supplied subtotals match, the final mismatch still stands. Never claim to know the cause.

Carry the written dues forward while a mismatch is unresolved. Keep a warning visible until staff resolve it, even if a later visit balances. Staff decide what to correct. BillCheck never overwrites written values automatically.

To accept the written due, staff correct the saved visit by appending one signed adjustment per affected balance. Each needs a reason from rounding, discount, return or agreed correction. Preview the effect on later visits before confirming. Retain the original in history and keep any remaining discrepancy visible. Saving with a warning alone does not resolve it.

Show who owes whom, all three current balances and each account’s history from its opening balances onward.

## Success measures

Use made-up visits. No targets have been set.

1. **Wrong steps found** — On visits with known arithmetic mistakes, count the incorrect steps staff correctly identify during review out of all incorrect steps present.
2. **Time to find a shop’s current due** — Start when staff receive the shop lookup task and stop when they correctly report all three current balances.
3. **Time to enter one visit** — Start when staff begin entering the visit and stop when they finish recording all entries, including all new dues present on the bill. Exclude optional mismatch review.

## Out of scope

Melting, purity-loss tracking, preorders, unsold stock, OCR, automatic explanations of mismatches, GST and profit reports.

## Interview decisions

Questions 1–4 are closed by scope decisions. These decisions do not establish how every paper khata is handled in practice.

1. **Old silver credit** — Subtract the handler’s credit from silver grams or rupees only. Reject gold, missing amounts and both balances on one entry. Do not calculate or question the credit.
2. **Visit process** — Use the recorded entries and written new dues as the basis for the arithmetic check on both sides.
3. **Conversions and adjustments** — Record the handler’s values separately. Never infer a rate or apply automatic rounding.
4. **Overpayment** — Carry the excess forward as an advance in the same balance. **ASSUMPTION** — This treatment fits staff practice and needs confirmation in use.

