# BillCheck

BillCheck is a solo project in Stage 1: Understand. This scope replaces earlier product scopes. The technology stack and data schema remain undecided.

## What BillCheck does

The khata handler decides every value, including old silver credit, conversions and rounding. BillCheck records these values exactly as written. It never derives or challenges them.

### Check visit arithmetic

**Previous due + new items − cash − old silver credit = new due**

Recalculate each shop and supplier settlement separately in grams and rupees. Apply each conversion and rounding adjustment as a separate visible entry, exactly as recorded. Only an explicit conversion can move value between units.

Compare the recalculated due with the new due written in the khata. If they differ, show both amounts, the difference and every step in plain words. Staff decide what to correct. Never change a value automatically.

**Known limit** — BillCheck cannot detect a mistake made before a value was written down.

### Track dues

Show each shop’s and supplier’s current gram and rupee balances, who owes whom and the full history of both balances. Carry an overpayment forward as an advance in its own unit. This design choice needs confirmation in use.

## First release

- **Shop khata** — Track what each shop owes the wholesaler.
- **Supplier khata** — Track what the wholesaler owes each supplier.
- **Visit settlement** — Apply the same settlement rule on both sides.
- **Balance history** — Show how each visit changes each balance over time.
- **Private login** — Require sign-in to access private records.
- **Public demo** — Use only made-up data and keep private records inaccessible.

## Rules and open assumptions

- Store weights and money exactly. Never round automatically.
- Use only made-up data for examples, development, testing and the demo. Exclude real names, places and travel details.
- **ASSUMPTION** — The frequency and cost of settlement errors remain unverified.

## Success measures

Track wrong arithmetic steps found, time to find a shop’s current due and time to enter one visit. No targets are set. See [the measurement definitions](problem.md).

## Out of scope

Melting, purity-loss tracking, preorders, unsold stock, OCR, automatic explanations of mismatches, GST and profit reports.

## Project milestones

- Provide a live URL and target submission on 27 January 2027.
- Follow the eight stages in order — Understand, Analyze, Design, Build, Test, Deploy, Monitor and Automate.
