# BillCheck — Stage 2 analysis

## From visit to carried-forward due

The [project owner reports](problem.md#current-process-and-known-limits) that shops pay with cash, old silver or both, and unpaid dues carry forward. The paper khata is the reference. The sequence below is a working account to verify with staff. The possible mistakes are assumptions.

**ASSUMPTION** — Each shop and supplier has three separate balances for gold grams, silver grams and rupees. The project owner's father has yet to confirm this. Never offset any two balances without an explicit conversion, including gold against silver.

| Step | What happens | Where a delay or mistake could enter |
| --- | --- | --- |
| 1. Start the visit | Find the previous gold, silver and rupee dues for the shop or supplier. | Looking through earlier entries may take time. A missed visit could leave an older balance in use. |
| 2. Record the exchange | The handler names the metal on each item and credit and records the amounts and cash paid. | An omitted item or silver weight copied into the gold balance changes the figures used for the calculation. |
| 3. Settle on paper | Apply the entries, including any explicit conversions and adjustments, and record the closing dues. | A subtraction error, a missed conversion entry or an adjustment applied twice could change the total. |
| 4. Check the totals if time permits | A review would compare the written dues with the arithmetic. | The owner reports too little time to recheck past settlements. A discrepancy could go unreviewed. |
| 5. Carry forward | Use the closing balances for that account as the next visit's starting dues. | Copying an older total or dropping an advance could affect later visits even if their arithmetic is correct. |

**Proposed end-of-day check.** Start each account with its three current balances, without entering past bills. At day's end, staff enter each shop and supplier bill, including the closing dues present on paper. A missing due stays blank and “not checked” while its calculated balance carries forward. BillCheck uses the account's latest balances as the previous dues and checks each balance. Whether staff can keep up with daily entry remains unverified.

Only if a due differs may staff enter written subtotals. Compare each supplied subtotal with the running balance at that step. Show the first difference in khata order without guessing why. Carry the written dues forward with a visible warning until staff resolve the mismatch, even if a later visit balances.

## Why a due could be wrong or outdated

| Evidence | Possible cause | Effect |
| --- | --- | --- |
| CONFIRMED | The [owner reports](problem.md#problem-statement) a lack of time for retrospective checks. | This limits review. Whether any wrong dues went unnoticed is unknown. |
| ASSUMPTION | A bill is skipped or entered late. | The latest recorded balance may exclude a visit. |
| ASSUMPTION | Staff copy the wrong opening due, item weight or old silver credit, or mix up gold and silver. | Correct arithmetic can give a wrong balance from wrong inputs. |
| ASSUMPTION | Staff add a payment, subtract incorrectly or count an adjustment twice. | The written due may disagree with the recorded steps. |
| ASSUMPTION | Staff drop an advance or offset it against a different balance without a conversion. | The next visit may start with incorrect balances. |

No specific cause of an actual wrong due has been confirmed. Error frequency and cost remain unknown.

## Six made-up visits

For each balance, **previous due + new items − cash − old silver credit ± explicit conversions ± recorded adjustments = new due**.

Each row shows the running balances. The handler writes the metal weight and rupee amount for each item independently. Cash reduces rupees. Subtract old silver credit only in silver grams or rupees, never both on one entry. Record each conversion separately. An adjustment has one signed amount in one balance and a required reason of rounding, discount, return or agreed correction.

A positive balance is owed by the shop to the wholesaler, or by the wholesaler to the supplier. A negative balance denotes an advance in that balance. Shop A's visits run in order **1 → 3 → 4 → 5**. Supplier B and Shop C have separate opening balances.

### 1. Normal shop visit — Shop A

| Step | Gold (g) | Silver (g) | Rupees (₹) |
| --- | ---: | ---: | ---: |
| Previous due | 2.125 | 12.505 | 400 |
| Add gold ring | 2.125 + 1.235 = 3.360 | 12.505 | 400 + 200 = 600 |
| Add silver chain | 3.360 | 12.505 + 7.245 = 19.750 | 600 + 150 = 750 |
| Subtract cash received | 3.360 | 19.750 | 750 − 500 = 250 |
| Written due | 3.360 | 19.750 | 250 |

All three match. Shop A owes the wholesaler **3.360 g of gold, 19.750 g of silver and ₹250**.

### 2. Supplier visit — Supplier B

| Step | Gold (g) | Silver (g) | Rupees (₹) |
| --- | ---: | ---: | ---: |
| Previous due | 4.810 | 30.075 | 1,200 |
| Add gold bracelet bought | 4.810 + 2.405 = 7.215 | 30.075 | 1,200 + 300 = 1,500 |
| Add silver bangle bought | 7.215 | 30.075 + 8.505 = 38.580 | 1,500 + 150 = 1,650 |
| Subtract cash paid to the supplier | 7.215 | 38.580 | 1,650 − 1,000 = 650 |
| Written due | 7.215 | 38.580 | 650 |

All three match. The wholesaler owes Supplier B **7.215 g of gold, 38.580 g of silver and ₹650**.

### 3. Old silver credit — Shop A

| Step | Gold (g) | Silver (g) | Rupees (₹) |
| --- | ---: | ---: | ---: |
| Due from visit 1 | 3.360 | 19.750 | 250 |
| Add silver anklet | 3.360 | 19.750 + 2.265 = 22.015 | 250 + 150 = 400 |
| Subtract cash received | 3.360 | 22.015 | 400 − 150 = 250 |
| Subtract old silver credit | 3.360 | 22.015 − 6.505 = 15.510 | 250 |
| Written due | 3.360 | 15.510 | 250 |

All three match. Shop A owes **3.360 g of gold, 15.510 g of silver and ₹250**. The handler's 6.505 g old silver credit reduces only the silver balance.

**Rupee alternative for visit 3.** Suppose the handler wrote ₹100 of old silver credit instead of the gram credit. After cash, gold stays 3.360 g, silver stays 22.015 g and ₹250 − ₹100 = ₹150. No conversion is inferred. Reject an entry containing both 6.505 g and ₹100, even if one field is changed to an explicit zero. Visits 4 and 5 below use the original silver credit.

### 4. Overpayment — Shop A

| Step | Gold (g) | Silver (g) | Rupees (₹) |
| --- | ---: | ---: | ---: |
| Due from visit 3 | 3.360 | 15.510 | 250 |
| Add gold pendant | 3.360 + 1.255 = 4.615 | 15.510 | 250 + 100 = 350 |
| Subtract cash received | 4.615 | 15.510 | 350 − 500 = −150 |
| Written due | 4.615 | 15.510 | −150 |

All three match. Shop A still owes **4.615 g of gold and 15.510 g of silver**. Its **₹150 advance** carries forward in rupees.

### 5. Explicit conversion and adjustment — Shop A

| Step | Gold (g) | Silver (g) | Rupees (₹) |
| --- | ---: | ---: | ---: |
| Due and advance from visit 4 | 4.615 | 15.510 | −150 |
| Add silver chain | 4.615 | 15.510 + 3.245 = 18.755 | −150 + 200 = 50 |
| Convert silver to rupees as written | 4.615 | 18.755 − 2.500 = 16.255 | 50 + 237.60 = 287.60 |
| Apply adjustment (reason “rounding”) | 4.615 | 16.255 | 287.60 + 0.40 = 288.00 |
| Written due | 4.615 | 16.255 | 288.00 |

All three match. Shop A owes **4.615 g of gold, 16.255 g of silver and ₹288.00**. The handler explicitly removed 2.500 g of silver, added ₹237.60 and then recorded a +₹0.40 adjustment for rounding. No rate or rounding rule is inferred.

### 6. Wrong written due — Shop C

| Step | Gold (g) | Silver (g) | Rupees (₹) |
| --- | ---: | ---: | ---: |
| Previous due | 1.250 | 8.405 | 320 |
| Add silver bangle | 1.250 | 8.405 + 3.350 = 11.755 | 320 + 80 = 400 |
| Subtract cash received | 1.250 | 11.755 | 400 − 200 = 200 |
| Subtract old silver credit | 1.250 | 11.755 − 2.505 = 9.250 | 200 |
| Add gold ring | 1.250 + 0.875 = 2.125 | 9.250 | 200 + 100 = 300 |
| Written due | 2.125 | 9.750 | 280 |
| Recalculated due | 2.125 | 9.250 | 300 |
| Difference (written − recalculated) | 2.125 − 2.125 = 0.000 | 9.750 − 9.250 = +0.500 | 280 − 300 = −20 |

Gold matches. The written due is **0.500 g of silver too high and ₹20 too low** against the recorded entries.

**Optional review after the mismatch.** Suppose staff enter these written subtotals. Compare each with the corresponding step above.

| After | Written gold (g) | Written silver (g) | Written rupees (₹) |
| --- | ---: | ---: | ---: |
| Silver bangle | 1.250 | 11.755 | 400 |
| Cash received | 1.250 | 11.755 | 180 |
| Old silver credit | 1.250 | 9.750 | 180 |

**First differing subtotal — after cash received.** The khata shows ₹180 and the recalculation gives ₹200, a difference of −₹20. This locates the first visible disagreement among the supplied subtotals. It cannot explain why the figures differ.

**Carry-forward while unresolved.** Shop C's next visit starts with the written **2.125 g of gold, 9.750 g of silver and ₹280**. Keep the warning visible until staff resolve the mismatch. Never substitute the recalculated dues automatically.

**Accepting the written dues.** Suppose staff agree to keep the amounts on paper. From the saved visit, they choose “Correct” and add two adjustments, each with reason “agreed correction”. Staff enter the amounts themselves.

1. Add +0.500 g of silver. The preview shows 9.250 + 0.500 = 9.750 g of silver. The ₹20 mismatch remains.
2. Add −₹20. The preview shows ₹300 − ₹20 = ₹280. Gold stays at 2.125 g. All three balances now match the unchanged written dues.

The preview shows no later visits for Shop C. Confirmation saves a new revision and clears the two warnings. The original working remains in history. Cancelling keeps the original warnings. Use the original visit for the manual baseline.

## What the arithmetic check can tell staff

- **Can detect** a discrepancy in any of the three final balances. For example, omitting the recorded ₹0.40 from the written total in visit 5 would leave it ₹0.40 low.
- **Can locate** the first differing subtotal supplied for a mismatched visit. If none are entered or all entered subtotals match, the final mismatch still stands. A skipped subtotal cannot be checked.
- **Cannot establish** the cause of a discrepancy, the correctness of a value chosen before writing, or whether a visit is missing. A wrong opening due used consistently or errors that cancel out can leave all three totals matching. Matching visits have no subtotal review.

### Settlement questions still open

- **Separate metals.** Does the project owner's father confirm that both khatas carry gold grams, silver grams and rupees separately?
- **Advance (visits 4–5).** The [scope decision](problem.md#interview-decisions) is to carry the excess in the same balance. Whether staff treat it this way in practice remains an **ASSUMPTION**.
- **Incomplete conversion or adjustment (variation on visit 5).** If the paper gives only one side of a conversion or only a rounded total, the missing adjustment is ambiguous. Staff would need to clarify the amounts, direction and reason for any adjustment. BillCheck cannot supply them.

## Manual baseline

Use the [measurement definitions](problem.md#success-measures). Give staff the made-up bills without recalculations or answers. For visit 6, keep the written subtotals available for optional review after a mismatch. The two deliberately incorrect steps for scoring are the cash subtraction and the old silver credit subtraction. Count each once, even if the discrepancy persists in later totals.

| Source | Measure | What to record | Manual result |
| --- | --- | --- | --- |
| Made-up visit 6 | Wrong steps found | Incorrect steps staff correctly identify out of all known incorrect steps. | |
| Made-up Shop A visits | Time to find the current due | Seconds from receiving the lookup task until staff correctly report all three balances after visit 5. | |
| Made-up visit 3 | Time to enter one visit | Seconds from starting entry through recording all new dues present on paper. Exclude optional mismatch review. | |
| Real khata | Wrong steps | Number of incorrect arithmetic steps in the manual recheck. | |
| Real khata | Total recheck time | Total elapsed time for the same recheck, in minutes and seconds. | |

For the [manual recheck](plan.md#measurement-plan), check about 30 real arithmetic steps privately. Record only the two aggregates above. Keep individual bills and account details out of the repository. The made-up mistakes say nothing about the real error rate.
