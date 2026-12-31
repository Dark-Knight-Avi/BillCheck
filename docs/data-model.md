# BillCheck — First release data model

Use a separate D1 database for each [deployment](design.md#private-login-and-isolated-demo). Only the private Worker has a binding to the private ledger. One private user owns one business. A shop account records what the shop owes the wholesaler. A supplier account records what the wholesaler owes that supplier. A negative balance is an advance in that balance.

**ASSUMPTION** — The owner's father has yet to confirm the three separate balances. Use the same calculation for shops and suppliers. Never offset gold against silver, or either against rupees, without an explicit conversion.

## Amounts and boundaries

Use the same three names in the API and rows. A balance triple below always means **(gold_mg, silver_mg, rupees_paise)**.

| Field | Stored and transmitted | Display example |
| --- | --- | --- |
| `gold_mg` | Whole milligrams of gold | 2,125 → 2.125 g gold |
| `silver_mg` | Whole milligrams of silver | 9,750 → 9.750 g silver |
| `rupees_paise` | Whole paise | −15,000 → −₹150.00 |

1. **Phone.** Treat a typed weight or rupee amount as display text. Split digits and pad the fractional part to three places for grams or two for rupees. Reject extra places, malformed signs and exponents. Never multiply a floating-point value or round. Convert back by placing the decimal point in the digit string. This is unit formatting only. An empty written field becomes `null`, never 0.
2. **JSON.** Send and return amounts as safe integer numbers or permitted nulls. Validate original [JSON number tokens](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse) before a normal parser can lose precision. Accept only signed whole-number syntax without decimal points or exponents. Reject quoted numbers, booleans, fractions, non-finite values and magnitudes above **9,007,199,254,740,991**. Check exact digits with `BigInt` before converting to a [safe integer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger). TypeScript annotations provide no runtime validation.
3. **D1.** Use SQLite INTEGER columns with checks for integer storage and the same safe range, allowing null only where specified. [D1 stores 64-bit integers but its Worker binding does not accept JavaScript BigInt](https://developers.cloudflare.com/d1/worker-api/). Bind only checked safe integer numbers or permitted nulls. Validate returned amounts before using them. Reject unsafe reads and writes without rounding or truncating.
4. **Settlement.** Use exact integer operations in the server module. Check every running value and signed difference against the safe range, including replay after edits. Return only checked JSON numbers, never raw JavaScript bigint values. Reject overflow before any write. Test both limits, one past each limit, decimal tokens such as 1.0 and 1.25, and a difference that overflows even though its inputs fit.

## Records

Keep all D1 access, row mapping, export calls and [versioned migrations](https://developers.cloudflare.com/d1/reference/migrations/) in `src/db/`. Use opaque IDs, foreign keys and unique ordering within each parent. Each database has an environment marker checked against its Worker settings. Never let a request select a binding.

| Record | Fields and rules |
| --- | --- |
| Identity | Private requests use the [verified Access subject](design.md#private-request-checks) as actor. No password or Access token in D1. The demo uses an expiring, server-issued opaque session cookie and session scope stored only in demo D1. |
| Account | `id`, `kind` (shop or supplier), `name`, three required opening amounts. Derive `version` from the highest account revision number, starting at 0. Scope each demo account to its demo session. Opening zero must be explicit. No old bills required. |
| Visit | `id`, `account_id`, immutable `sequence` unique within the account. The sequence breaks ties on the same date. |
| Visit revision | `id`, `account_id`, `visit_id`, `account_version`, `visit_date`, `action` (create, correct, delete), `recorded_at` and actor. Append a complete snapshot on creation or correction. A deletion adds a marker. Require a unique pair of account ID and account version, and a foreign key matching the visit to the same account. Never overwrite an original. |
| Entry | `revision_id`, unique `position` in paper order, `kind`, optional item description, `metal` for items and credits, three nullable signed changes and `reason` required for adjustments only. Each entry belongs to exactly one revision. |
| Written due | One triple per non-deleted revision, stored as three independently nullable fields on that revision. Keep explicit zero, negative advances and blank values distinct. |
| Written subtotal | `revision_id`, `position` referencing an entry of that revision, and a nullable triple after that entry. At least one supplied value. At most one row per position. Optional and accepted only on a due mismatch. |
| Warning | Derived from the active history. Key by visit and balance, with source revision, written amount, recalculated amount and signed difference. Keep each open warning visible on the account and linked to its source. No editable warning flag. |

For a given account version take the latest revision of each visit up to that version, omit deletion markers and order by visit date then sequence. This also reproduces older history, including what staff saw before a correction. Keep old entries, written dues and subtotals attached to their original revisions. If steps change, require staff to confirm any resupplied subtotal against its new position.

### Entry rules

Amounts are signed effects on the debt. The handler supplies all amounts. Apply a missing component of an entry as no change. Preserve the distinction between an absent component and a written zero.

| Kind | Allowed effect |
| --- | --- |
| Item | Name gold or silver. Add weight only to that metal and any independently written rupee charge to rupees. Require at least one amount. |
| Cash | Subtract the cash paid in rupees only, on either side of the khata. |
| Old silver credit | Set `metal` to silver. Subtract the written credit in exactly one of `silver_mg` or `rupees_paise`. Leave the other and `gold_mg` null. Reject both fields, even if one is zero, neither field or any gold amount. Never derive a conversion. |
| Conversion | A single ordered row with two explicit opposite-signed amounts in different balances. Require both legs. Never infer a rate. |
| Adjustment | Set `kind` to `adjustment`. Supply exactly one signed amount in gold, silver or rupees. Leave the other two fields null. Require one `reason` from `rounding`, `discount`, `return` or `agreed correction`. The sign comes from staff, never from the reason. |

Enforce these entry shapes in the API and D1 constraints. Count non-null fields, not nonzero amounts. Reject a missing or unknown adjustment reason, a wrong metal, inconsistent sign, incomplete conversion, duplicate position or missing required amount before saving. A payment-only visit needs no invented item.

## Settlement and carry-forward

The server-only TypeScript module, independent of Cloudflare, Hono, React and database code, applies the signed rows in order to the previous carried triple. After each row retain the running triple for review. For each balance apply this rule independently.

| Written due | Status | Difference | Carried amount |
| --- | --- | --- | --- |
| Equal to calculation | matched | 0 | Written |
| Different | mismatch | Written minus recalculated | Written, with warning |
| Null | not checked | Null | Recalculated |

An explicit zero participates in comparison. A blank never becomes a written value. A mismatch in any balance permits optional subtotal review. Compare only supplied values after their corresponding entries, in paper order. Return the first differing position and all differing supplied balances there. If none differ, return no subtotal finding. Do not infer the cause or modify the final warning.

Replay from the account opening for the first release. Derive current balances and all open warnings from this history instead of storing another editable total. A matching later visit never cancels an earlier warning. Only a staff-confirmed correction or deletion that removes the disagreement can clear it. Include every warning that would clear in the preview, including when staff correct a copied value that was actually blank on paper.

To accept a mismatched written due, use the normal correction preview and confirmation. Append a staff-entered adjustment with its reason and keep the written due unchanged. Never generate an adjustment from the difference or store a separate “accepted” flag. Preserve the original revision and clear only differences that the confirmed change resolves.

## API contract

All routes below are under `/api`. Require the validated Access identity before any private operation and enforce the current demo session on demo records. Check origin and CSRF protection on every write. No application login route. Use the same checked integer fields in requests and responses.

| Operation | Input | Server result and effect |
| --- | --- | --- |
| GET /accounts and GET /accounts/{id} | Optional name or kind filter for list, account ID for detail | Current balances, statuses, version and open warnings. Detail includes visits, steps and revision history. |
| POST /accounts | Kind, name and opening triple | Create an account at version 0 and return it. |
| POST /accounts/{id}/visits | Expected account version, date, ordered entries and written triple. Optional reviewed subtotals and confirmation. | Recalculate. Save routine matches and unchecked visits directly. A mismatch or insertion before later visits returns a preview without writing. Resubmit with confirmation to save and return the new version and account results. |
| POST /accounts/{id}/visits/{visit_id}/preview | Expected version and proposed correction snapshot or deletion | Return the affected visits, old and new results, new and clearing warnings and proposed current balances. No writes. |
| POST /accounts/{id}/visits/{visit_id}/confirm | Same reviewed change, version and explicit confirmation | Recheck and append the revision or deletion. Return updated history and warnings. |

Each visit result includes opening, ordered steps, written, recalculated, difference, check status, carried amounts and optional first differing subtotal. To check optional subtotals before saving, resubmit the proposed visit for review without confirmation. Show the returned finding. Return field-specific error codes for invalid input. No endpoint accepts client-computed totals as authoritative.

### Preview and save

1. Read the account and its history in one consistent [D1 read batch](https://developers.cloudflare.com/d1/worker-api/d1-database/). Check account scope and expected version. Compute the before and proposed histories outside the database using the same settlement module. A backdated insertion also needs a preview if it affects later visits. Reorder by date and sequence, including both positions if a date moves.
2. Compare warnings by visit and balance. Show new mismatches first, then changed differences, cleared warnings and changes to unchecked carry-forwards. Preserve every later written due and subtotal. Preview and cancel make no ledger writes.
3. Return the reviewed proposal, account version and effects. Hold them in page memory only. On confirmation require the same proposal and version. Revalidate, replay and compare with the reviewed effects. Return a fresh preview if anything differs. The server alone determines the values to save.
4. Generate IDs before writing. For a new visit use the next account version as its stable sequence. Submit **one prepared D1 batch** containing the new visit if needed, the revision with its written dues at expected version + 1, every ordered entry and any subtotals. A deletion writes only a new revision marker. Do not write derived balances in a second request.
5. The unique account-version constraint ensures that only one competing save can claim the next version, even if both passed the earlier read. A conflict must raise a database error. Never ignore or replace the conflicting row. A conditional update affecting zero rows would not force rollback. On conflict reload and require review. If a response is lost, reload before retrying.

[D1 batch semantics](https://developers.cloudflare.com/d1/worker-api/d1-database/) commit the statements together in order or roll back the entire batch on failure. D1 owns transaction control. Do not issue BEGIN or COMMIT or try to hold a transaction across Worker calls.

[D1 limits](https://developers.cloudflare.com/d1/platform/limits/) allow 100 bound parameters and 100 KB of SQL per statement, 30 seconds for the whole batch and 1,000 D1 queries per Free Worker invocation. A batch counts as one query against that invocation limit. Use short prepared statements per row. Reject a visit that cannot be saved as one batch. Test rollback with an invalid final entry and verify no visit, revision, subtotal or version change remains.

## Six visits through the records

These are [the six made-up visits](analysis.md#six-made-up-visits). A, B and C stand for the three accounts. A1 through A4 denote Shop A's visit sequence. Each visit starts with a create revision. Amounts below are integer milligrams of gold, milligrams of silver and paise, in that order. Unlisted entry components are absent. Entry order is left to right.

| Visit | Opening triple | Ordered entry rows with signed effects |
| --- | --- | --- |
| 1 · A1 | (2125, 12505, 40000) | Gold ring +1235 gold +20000 paise → silver chain +7245 silver +15000 paise → cash −50000 paise |
| 2 · B1 | (4810, 30075, 120000) | Gold bracelet +2405 gold +30000 paise → silver bangle +8505 silver +15000 paise → cash −100000 paise |
| 3 · A2 | (3360, 19750, 25000) | Silver anklet +2265 silver +15000 paise → cash −15000 paise → old silver credit −6505 silver |
| 4 · A3 | (3360, 15510, 25000) | Gold pendant +1255 gold +10000 paise → cash −50000 paise |
| 5 · A4 | (4615, 15510, −15000) | Silver chain +3245 silver +20000 paise → conversion −2500 silver +23760 paise → adjustment (rounding) +40 paise |
| 6 · C1 | (1250, 8405, 32000) | Silver bangle +3350 silver +8000 paise → cash −20000 paise → old silver credit −2505 silver → gold ring +875 gold +10000 paise |

| Visit | Written triple | Recalculated triple | Carried triple | Review |
| --- | --- | --- | --- | --- |
| 1 · A1 | (3360, 19750, 25000) | (3360, 19750, 25000) | (3360, 19750, 25000) | All match |
| 2 · B1 | (7215, 38580, 65000) | (7215, 38580, 65000) | (7215, 38580, 65000) | All match, wholesaler owes supplier |
| 3 · A2 | (3360, 15510, 25000) | (3360, 15510, 25000) | (3360, 15510, 25000) | All match |
| 4 · A3 | (4615, 15510, −15000) | (4615, 15510, −15000) | (4615, 15510, −15000) | Rupee advance matches |
| 5 · A4 | (4615, 16255, 28800) | (4615, 16255, 28800) | (4615, 16255, 28800) | All match after the rounding adjustment |
| 6 · C1 | (2125, 9750, 28000) | (2125, 9250, 30000) | (2125, 9750, 28000) | Gold matches. Warn on silver +500 mg and rupees −2000 paise. |

**Alternative A2 credit.** Replace only the old silver credit with −10000 paise, leaving silver and gold fields on the credit null. After cash the triple is (3360, 22015, 25000). Subtracting 10000 paise gives (3360, 22015, 15000). This alternative is independent of A3 and A4.

Only C1 in the six original visits needs review. Its optional written subtotal rows are position 1 (1250, 11755, 40000), position 2 (1250, 11755, 18000) and position 3 (1250, 9750, 18000). Position 1 matches. **Position 2 after cash** is the first difference, 18000 written versus 20000 calculated paise. Position 3 also differs in silver. No cause is inferred.

**Blank and zero check.** In a variation of C1 let the written triple be (2125, null, 28000). Carry (2125, 9250, 28000). Gold matches, silver stays blank and “not checked”, and rupees retain the warning. If the silver due is explicitly 0 instead, its difference is −9250 mg. Carry 0 silver with a warning.

### Accepting C1 through a correction

Start with the saved C1 mismatch at version 1. Suppose staff choose two adjustments, both with reason “agreed correction”. The written triple stays (2125, 9750, 28000).

- Position 5 adds +500 silver mg. The calculation becomes (2125, 9750, 30000). The rupee difference is still −2000 paise.
- Position 6 adds −2000 paise. The calculation becomes (2125, 9750, 28000). All differences are zero.

The normal preview shows both warnings clearing and no later visits. Confirming appends version 2 in one batch with both adjustments. Keep version 1, including its original subtotals, in history. Cancelling saves nothing. A warning cannot be dismissed just by supplying a reason.

## Worked correction and deletion

Start from Shop A after A4, account version 4. Suppose staff check the khata and find that A2's old silver credit was 6005 mg and its written silver due was 16010 mg. They correct both copied values. The original credit of 6505 mg and written due of 15510 mg remain in revision history.

| Preview | Previous silver calculation (mg) | Proposed silver calculation (mg) | Written silver after proposal (mg) | Carry and warning |
| --- | ---: | --- | ---: | --- |
| A2 · corrected visit 3 | 15510 | 19750 + 2265 − 6005 = 16010 | 16010 | Carry 16010. Matches. |
| A3 · later visit 4 | 15510 | 16010 + 0 = 16010 | 15510 | **New mismatch −500 mg.** Carry written 15510. |
| A4 · later visit 5 | 16255 | 15510 + 3245 − 2500 = 16255 | 16255 | Matches. The A3 warning remains visible. |

Before save, show A3's new warning even though the current triple stays (4615, 16255, 28800). Gold and rupee calculations are unchanged. Confirming adds A2's correction at account version 5. A3 and A4 keep their original written amounts. Cancelling leaves version 4 intact.

**Deletion instead of correction.** From the same version 4, preview deleting A2. A3 would start from A1's silver balance of 19750 mg, producing a new difference of 15510 − 19750 = −4240 mg. It still carries 15510 mg, so A4 still closes at 16255 mg of silver. Gold and rupees are unchanged because A2 had no net effect on either. Only confirmation appends the deletion marker. The original visit remains readable in history.
