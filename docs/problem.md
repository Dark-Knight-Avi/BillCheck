# BillCheck — Visit settlement

## Problem statement

**Finding from the project owner (question 5)** — Nobody has time to recheck past settlements, so the error rate is unknown. The cost of any errors is also unknown.

The wholesaler needs a quick way to check each day’s settlements against the paper khata and see who owes whom in grams and rupees.

**Biggest risk — Will he enter bills daily?** If the wholesaler skips entries, the next settlement may start from an outdated balance.

## Stakeholders

- The wholesaler and staff check settlements and carry dues forward.
- Shops owe the wholesaler for purchases.
- The wholesaler owes suppliers for purchases.

## Current process and known limits

The project owner reports that shops pay with cash, old silver or both, and unpaid dues carry forward. The paper khata is the reference for checking a visit.

The khata handler determines all values. BillCheck records them as written and checks only the arithmetic. A mistake made before a value is written down cannot be detected.

## End-of-day entry

Staff enter bills for both shops and suppliers at the end of the day. Start each account with its current dues in grams and rupees. No past bills need to be entered.

**Entry must be fast.** Fill in the previous due automatically from the account’s latest balance. Ask staff only for what is written on the bill.

## Settlement and balance history

**Previous due + new items − cash − old silver credit = new due**

For each shop and supplier visit, recalculate the due separately in grams and rupees. Include each recorded conversion and rounding adjustment as its own visible step. Keep the units separate unless the handler explicitly records a conversion.

Compare each recalculated due with the new due written in the khata. For a mismatch, show the written due, recalculated due, difference and every step in plain words. Staff decide what to correct. BillCheck never overwrites the written due automatically.

Show who owes whom, current gram and rupee balances and each account’s history from its opening balances onward.

## Success measures

Use made-up visits. No targets have been set.

1. **Wrong steps found** — On visits with known arithmetic mistakes, count the incorrect steps staff correctly identify during review out of all incorrect steps present.
2. **Time to find a shop’s current due** — Start when staff receive the shop lookup task and stop when they correctly report both current balances.
3. **Time to enter one visit** — Start when staff begin entering the visit and stop when they finish recording all entries, including the written new due.

## Out of scope

Melting, purity-loss tracking, preorders, unsold stock, OCR, automatic explanations of mismatches, GST and profit reports.

## Interview decisions

Questions 1–4 are closed by scope decisions. These decisions do not establish how every paper khata is handled in practice.

1. **Old silver credit** — Accept the handler’s credit and unit as written. Do not calculate or question the credit.
2. **Visit process** — Use the recorded entries and written new due as the basis for the arithmetic check on both sides.
3. **Conversions and rounding** — Record the handler’s values separately. Never infer a rate or apply automatic rounding.
4. **Overpayment** — Carry the excess forward as an advance in the same unit. **ASSUMPTION** — This treatment fits staff practice and needs confirmation in use.

