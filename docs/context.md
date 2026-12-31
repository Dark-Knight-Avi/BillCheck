# BillCheck

BillCheck is a solo project in Stage 3: Design. See the [first release design](design.md) and [data model](data-model.md).

## What BillCheck does

The khata handler decides every value, including old silver credit, conversions and adjustments. BillCheck records these values exactly as written. It never derives or challenges them.

### Check visit arithmetic

**ASSUMPTION** — Each shop and supplier has three separate balances for gold grams, silver grams and rupees. This needs confirmation from the project owner's father. Never offset any two balances without an explicit conversion, even when both are measured in grams.

For each balance, **previous due + new items − cash − old silver credit ± explicit conversions ± recorded adjustments = new due**.

Name the metal on each item and credit. Apply each amount only to its written balance. Cash reduces rupees. Subtract old silver credit in silver grams or rupees, exactly as written. Reject both on one entry. Show both sides of a conversion together.

An adjustment changes one balance by one signed amount. Require one reason from rounding, discount, return or agreed correction. Show each adjustment separately. Use three decimal places for example weights.

Compare each recalculated due with its written due. Leave a blank due blank, mark it “not checked” and carry the recalculated amount. Check explicit zero. For a mismatch, show the written due, recalculated due, difference and every step in plain words. Only then may staff enter written subtotals. Check the supplied subtotals in khata order and show the first that differs from its recalculated value. Never infer why or change a value automatically.

**Known limit** — BillCheck cannot detect a mistake made before a value was written down.

### Track dues

Show who owes whom, all three current balances and their full history for each shop and supplier. Carry an overpayment forward as an advance in the same balance. This treatment needs confirmation in use.

For an unresolved mismatch, carry the written dues forward and keep a warning visible until staff resolve it. To accept the written due despite a mismatch, staff add an adjustment through the normal correction preview. Keep the original visit in history. Never dismiss a warning without resolving the difference.

## First release

- **Shop khata** — Track what each shop owes the wholesaler.
- **Supplier khata** — Track what the wholesaler owes each supplier.
- **Visit settlement** — Apply the same settlement rule on both sides.
- **Balance history** — Show how each visit changes each balance over time.
- **Private login** — Use Cloudflare Access on the private custom domain or the configured production `workers.dev` hostname. Validate the token on every request. Keep preview addresses disabled.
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
