# BillCheck — First release design

**Build target — 13 January 2027.** One developer, one repository and one combined web deployment per environment. The private business and the public demo run separately. Start with the [six made-up visits](analysis.md#six-made-up-visits). The workflow and daily entry speed still need checking with staff.

**ASSUMPTION** — The owner's father still needs to confirm separate gold, silver and rupee balances. Keep advances in their own balance and transfer value only through an explicit conversion. Any written due may be blank under the updated [entry rules](#fast-entry).

## Technology decision

Use **Cloudflare Workers, Hono, React with Vite, TypeScript, D1 and Cloudflare Access**. One repository builds the browser assets and Worker together. Deploy that build twice with separate settings. Only the private deployment gets Access and scheduled backups. This avoids operating a password service or database server. The tradeoffs are tight CPU limits, account-wide quotas and dependence on Cloudflare for login and recovery.

### Feasibility and cost

Official terms checked 31 December 2026. **No documented blocker found for the shop's internal arithmetic checks.** The [self-serve agreement](https://www.cloudflare.com/terms/) covers companies and free services. I found no personal-use-only restriction for this workload in the [Developer Platform terms](https://www.cloudflare.com/service-specific-terms-developer-platform/) or [Workers Free offer](https://www.cloudflare.com/plans/developer-platform-pricing/). Do not collect or process credit card information on free services. The agreement allows free services to be withdrawn. Keep the paper khata as the reference.

| Service | Verified terms and limits | Design consequence |
| --- | --- | --- |
| Workers Free | [$0 and 100,000 requests per UTC day across scripts](https://www.cloudflare.com/plans/developer-platform-pricing/). [Limits](https://developers.cloudflare.com/workers/platform/limits/) include 100 Workers, 10 ms CPU per invocation, 128 MB memory and 50 external subrequests per invocation. | Two Workers fit the count. Budget for JWT verification, asset requests passing through the Worker and history replay. A busy demo can consume shared quotas. |
| D1 Free | [Pricing](https://developers.cloudflare.com/d1/platform/pricing/) includes 5 million rows read and 100,000 written daily across the account. Index work counts. [Capacity](https://developers.cloudflare.com/d1/platform/limits/) is 10 databases, 500 MB each and 5 GB total. | Use two databases. No fixed expiry or idle pause is stated in those limits. Daily quota exhaustion stops queries. Measure rows read and written using synthetic histories. |
| Cloudflare Access | [Zero Trust Free](https://www.cloudflare.com/plans/zero-trust-services/) is $0 for up to 50 users, without an uptime SLA. | Allow one private email address. The demo is public. |
| Recovery | [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) is automatic on current production storage, seven days on Free and 30 on Paid. [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) allow 10 restores per database per 10 minutes. | Use Time Travel for recent mistakes and retain separate daily SQL exports. |
| Scheduled jobs | [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/) run a scheduled handler in UTC. [Free limits](https://developers.cloudflare.com/workers/platform/limits/) allow five triggers per account, 10 ms CPU per trigger and 15 minutes elapsed per run. | Use one private trigger after closing. Time waiting for I/O is distinct from CPU. Verify export duration and CPU before relying on Free. |

**Expected platform cost is $0 within these allowances** and the [backup usage below](#daily-backup-and-restore). No domain purchase is required. Cloudflare [recommends a production domain](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) and describes `workers.dev` as intended for personal or hobby projects that are not business-critical. Use a [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) on an active zone when available. Without one, [Access can protect the private Worker's production workers.dev address](https://developers.cloudflare.com/workers/configuration/cloudflare-access/). Confirm the owner email and R2 subscription before deployment. Domain registration or renewal, if chosen, is separate.

### Rejected options

| Option | What it offers | Why it lost for this release |
| --- | --- | --- |
| Vercel | Convenient React deployments and previews. | [Hobby terms](https://vercel.com/legal/terms) limit use to personal or non-commercial work. A paid setup for the live business would still need database and access arrangements. |
| Render | A conventional Node web service with managed PostgreSQL. | [Free web sleeps after 15 idle minutes](https://render.com/docs/free). Free Postgres expires after 30 days and is deleted after a further 14 days without upgrade. [Free databases lack managed recovery](https://render.com/docs/postgresql-backups). Paid hosting is viable but adds recurring cost. |
| Express with PostgreSQL | Familiar server tooling, flexible transactions and stronger options for concurrent writes. | The earlier Heroku setup costs $24/month for two [Basic services](https://www.heroku.com/pricing/) and two [Essential-0 databases](https://elements.heroku.com/addons/heroku-postgresql). Running login and session storage ourselves adds work. D1 batches fit this single-user workflow. |
| Django | Built-in [login](https://docs.djangoproject.com/en/5.2/topics/auth/default/), [migrations](https://docs.djangoproject.com/en/5.2/topics/migrations/), [admin](https://docs.djangoproject.com/en/5.2/ref/contrib/admin/) and database tests could shorten a server-rendered build. | We give up those built-ins to keep a single TypeScript stack. Access and D1 migrations cover two needs. A general admin interface adds little to the required correction preview. |
| FastAPI | Strong [request validation and OpenAPI](https://fastapi.tiangolo.com/features/). | Keeping Python models aligned with TypeScript and maintaining two toolchains adds work for one developer. |

## One build per environment

- Use [Hono on Workers](https://hono.dev/docs/getting-started/cloudflare-workers) for same-origin `/api` routes. Serve the [Vite build](https://vite.dev/guide/build) through the Worker's static asset binding. Unknown API paths return JSON errors. Only browser navigation may fall back to the React entry page.
- The **server-only settlement module** accepts opening balances, ordered entries, optional written dues and subtotals. It returns running totals, comparisons, carried amounts and the first differing subtotal. Plain TypeScript only, with no Cloudflare, Hono, React or database imports, clock, text or I/O. Test it in isolation. Exclude it from the browser bundle.
- Keep **all database code in `src/db/`**, including D1 bindings, SQL, row validation, [Wrangler migrations](https://developers.cloudflare.com/d1/reference/migrations/), batch writes and export calls. Point the migration directory there. Apply migrations separately to the intended database and stop the release on failure. Hono handlers validate requests and call account operations. Use the same settlement module for reads, previews and saves.
- React uses local state, native controls and fetch. Format integer units and display [API results](data-model.md#api-contract). Never compute balances, differences or warnings in React. Keep screen text, accessible labels, validation errors and confirmations in one English catalog keyed by message ID. Use whole sentences with placeholders so Bengali can be added later. No state management or component library.

## Four phone-first screens

Use one column, labelled buttons, visible units and a consistent gold, silver, rupee order. State who owes whom in words, including advances. Keep warnings readable without relying on colour.

| Screen | What staff see and do |
| --- | --- |
| Account list | Search by name or filter shops and suppliers. Show three current balances, check status and open warnings per account. Tap the name for history or “Add visit” directly. Adding an account requires its kind, name and explicit opening balances. |
| Account history | Show current dues first, then visits newest first. Expand a visit for opening balances, ordered entries, written and recalculated dues, amounts carried forward and earlier versions. Link warnings to the original visit. Offer correction or deletion here. |
| Visit entry | Preselect the account and today's editable date. Show previous dues from the server. Start with an optional item row. Choose gold or silver, then enter the weight and any separately written rupee amount. Allow a payment-only visit. Add cash, old silver credit, another item, conversion or adjustment in paper order. |
| Mismatch review | Show written due, recalculated due, signed difference, carry-forward and every step in plain words. Only after a mismatch may staff enter subtotals beside the relevant steps. Show the first supplied disagreement in paper order with both values. Never assign a cause. Offer “Correct” and “Save with warning”. |

### Fast entry

From the list tap “Add visit”, choose the metal, enter numbers using the numeric keyboard and Next, tap “Cash” if needed, then enter only the closing dues shown on paper. Hide unused fields. For example, visit 3 needs one silver item, cash and old silver credit. Avoid opening-balance retyping, required descriptions, subtotal entry and an extra confirmation for routine saves.

For old silver credit, choose silver grams or rupees and enter the handler's amount once. Subtract only from that balance. Reject both amounts on one entry, any gold credit or a missing amount.

For an adjustment, select one balance, enter one signed amount and choose a required reason from rounding, discount, return or agreed correction. Show the sign and reason in the history and calculation. Never infer a sign or apply automatic rounding.

Leave all three written dues blank initially. Never prefill a calculated answer. Check **each balance independently**.

| Written on paper | Show | Carry forward |
| --- | --- | --- |
| Matches | “Matched” | Written due |
| Differs | “Mismatch” with a visible warning until staff resolve it | Written due |
| Blank | Blank written field and “not checked” beside the calculated amount | Recalculated balance |

Zero is an explicit amount. Save a routine matching or unchecked visit in one submission. A mismatch opens review before committing. Missing or matching subtotals leave it open. A backdated visit that changes later history also needs a preview. Keep the form on validation errors. If the connection fails during save, reload history to confirm whether it was recorded before retrying.

### Accepting a mismatch

“Save with warning” keeps the mismatch open. If staff decide to accept the written due, open the saved visit, choose “Correct” and append one adjustment per affected balance. Staff enter each amount and reason. Leave the written dues unchanged. Use the normal preview and confirmation below. Preserve the original revision and keep any remaining mismatches visible. There is no dismiss action. See [visit 6](data-model.md#accepting-c1-through-a-correction).

### Correcting or deleting a visit

Preview without writing. Show old and proposed current balances and list **new mismatches first**, identifying each later visit by date, sequence and affected balance. Show unchanged written due, previous calculation, proposed calculation and signed difference. Show changes to unchecked amounts and warnings that would clear. Say when there are no new mismatches.

Cancel leaves everything unchanged. Confirmation saves the reviewed revision and preserves the original. A concurrent save requires a new preview. [Worked correction and deletion](data-model.md#worked-correction-and-deletion) trace the effect on two later visits.

## Private login and isolated demo

| Deployment | Allowed resources | Access boundary |
| --- | --- | --- |
| Private Worker | Private D1 binding, private R2 Standard bucket, export secret, one Cron Trigger and private origin settings | Access covers the entire private hostname. The Worker authenticates every HTTP request before serving anything. |
| Demo Worker | Demo D1 binding, demo assets and public demo settings only | Public. No Access policy, private binding, backup bucket, private service binding, account API token or private deployment credentials. |

Use separate deployment manifests and narrowly scoped deploy permissions. Never select the database from a request. Check the binding IDs against the intended environment before publishing. Keep [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) outside Git and browser assets. Seed each temporary demo session with the six made-up visits, isolate changes by session and discard expired demo records. Never copy private data into the demo.

### Private request checks

1. In the [private Worker's Access tab](https://developers.cloudflare.com/workers/configuration/cloudflare-access/), choose “Protect this Worker behind Access” and “All traffic”. Scope it to that Worker so the demo stays public. Configure a single [Access Allow policy](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/) for the owner's exact email. Enable [one-time PIN login](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/). The emailed code expires ten minutes after the request. Access handles login. BillCheck stores no passwords or browser tokens and exposes no sign-up route.
2. Allow exactly one configured production hostname. With a custom domain set `workers_dev = false`. Without one set `workers_dev = true` and allow only the exact private [production workers.dev hostname](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/). Apply the same token checks in both modes. On both Workers explicitly set [`preview_urls = false`](https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/) to disable version URLs and aliases, turn off [preview builds](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/) and do not deploy [branch previews](https://developers.cloudflare.com/workers/previews/). Reject every other private host even with a valid token.
3. Set [`assets.run_worker_first`](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) to true for every private path. Run authentication before Hono routes, HTML, scripts, assets, fallback pages and database access. Do not rely on a hostname or an identity header alone.
4. Require `Cf-Access-Jwt-Assertion`. Follow [Cloudflare's Worker validation example](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/) using a maintained verifier such as `jose`. Verify the RS256 signature against the configured team's rotating keys at `https://<team>.cloudflareaccess.com/cdn-cgi/access/certs`. Cache keys with refresh for rotation. Require the exact team issuer, private application audience, valid expiry and applicable not-before time. Check the verified [application claims](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/application-token/) for type `app`, a user subject and the allowed email.
5. Fail closed for missing configuration, missing or invalid assertions, unavailable verification keys or another identity. Never return protected content on failure. For [CSRF protection](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), require the expected Origin, JSON and a custom request header on writes, with no cross-origin permissions. Do not cache private responses or log tokens, export URLs or bill contents.

## Daily backup and restore

**Daily capture.** Use one [scheduled handler](https://developers.cloudflare.com/workers/configuration/cron-triggers/) on the private Worker, separate from its HTTP routes. Set its UTC time after confirming closing time. No public backup endpoint. [Wrangler exports](https://developers.cloudflare.com/d1/best-practices/import-export-data/) support full SQL, a table, schema only or data only. Use a full schema-and-data export for recovery.

1. Call the [D1 export API](https://developers.cloudflare.com/api/d1/methods/export/) with the fixed private database ID and least-privileged export credentials held only as a private Worker secret. Poll using the returned bookmark until complete. Export can temporarily block queries and cancels without polling. Stay within the [Worker limits](https://developers.cloudflare.com/workers/platform/limits/) and fail visibly on timeout.
2. Download the signed result immediately. Pass a known-length response stream to [R2 put](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/) under a dated key. Verify the stored length against the nonempty export. Never buffer a full database in Worker memory. Treat unknown length or partial upload as failure. Preserve earlier successful copies.
3. Check the latest verified object daily. On a missing or failed capture, notify the owner and repeat with Wrangler from a trusted machine, uploading to the private bucket. Keep dumps outside the repository. Rebuild the demo from fixtures.

**Storage budget.** Enable an [R2 subscription](https://developers.cloudflare.com/r2/get-started/) and keep 30 daily copies using a [lifecycle rule](https://developers.cloudflare.com/r2/buckets/object-lifecycles/). Allow for delayed expiry. [R2 Standard pricing](https://developers.cloudflare.com/r2/pricing/) includes 10 GB-month, one million Class A and ten million Class B operations per month. For illustration, 30 exports of 50 MB each occupy about 1.5 GB. Even with an extra copy, about 30 uploads and 30 verification reads cost **$0** if other usage leaves room. Measure actual SQL export sizes.

For new pay-as-you-go subscriptions from 1 January 2027, [published overage prices](https://developers.cloudflare.com/r2/pricing/) are $0.0185 per GB-month, $4.50 per million Class A and $0.36 per million Class B operations, with usage rounded up to billing units. Earlier subscriptions keep $0.015 per GB-month until 15 March 2027. A sustained 15 GB-month with no other storage uses 5 billable GB-month, about $0.09 before taxes.

### Restore procedure

1. Pause private writes and scheduled exports. Record the affected database ID, last good UTC time and current bookmark. Preserve the current state and identify subsequent paper entries.
2. Within seven days on Free, use [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) to restore the confirmed private database to the chosen bookmark or timestamp. Retain the returned undo bookmark. For an older recovery or a rehearsal, retrieve the last verified export and [import the SQL](https://developers.cloudflare.com/d1/best-practices/import-export-data/) into a fresh isolated recovery database. Never target the demo or import over live records.
3. Check schema version, account and revision counts, entries, subtotals, warnings and replayed balances. Reconcile missing visits with the paper khata. If checks fail, undo Time Travel or keep the original binding and investigate.
4. After verification, switch the private binding and export target together if restoring to a replacement. Verify Access, demo isolation and history. Resume the schedule, verify a fresh backup and reopen entry. Keep the previous state available until recovery is confirmed.

Rehearse with synthetic data before private use. The bucket is a separate copy in the same provider. It does not cover loss of the entire Cloudflare account.

## Build order

Target 13 January 2027. Each row is one PR with planned checks. Run the plain module tests independently, [Workers Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/) against disposable local D1 for API tests, and a few Playwright tests at phone width. Use only synthetic data.

| Target | PR | Tests required |
| --- | --- | --- |
| 1 Jan | 1. Deploy a bare public demo page | Typecheck and build the combined Hono and Vite Worker. Deploy only the demo, with no data or private bindings. Record the live URL and check the page, assets, reload and API 404 without signing in. |
| 2 Jan | 2. Verify Cloudflare Access and measure CPU time for authenticated requests | Deploy a minimal protected response without bills. Verify owner PIN login and JWT checks for HTML, assets and API. Reject missing or expired tokens, invalid signatures and incorrect issuer, audience or user claims. Check both host configurations, disabled previews, key refresh and cross-origin writes. Record the CPU measurements below. |
| 3 Jan | 3. Plain settlement module | All six visits, mixed blank and zero, advances, conversions, all adjustment reasons and signs, both credit units, first differing subtotal and overflow. Reject missing reasons, multiple balances and dual-unit credits. Verify no settlement code in React. |
| 4 Jan | 4. D1 schema and atomic saves | Migrate empty local D1. Check range and entry constraints, competing revisions and rollback when the final entry fails. |
| 5 Jan | 5. Accounts and opening balances | API tests for account directions, zero, missing openings, decimal and unsafe inputs, integer responses and unchanged rejected writes. |
| 6–7 Jan | 6. Visit entry and history | Test ordering, both old silver credit options, rejection of combined credits, duplicate submission and stale versions. Browser test visit 3, blank versus zero and a carried advance. Return mismatches without saving. |
| 8 Jan | 7. Mismatch review | API tests for optional and out-of-order subtotals. Browser test visit 6, save with warning and reopen history. |
| 9–10 Jan | 8. Correction and deletion preview | Cancel, changed later warnings, retained originals, unchanged written dues and concurrent edits. Browser test accepting visit 6 through adjustment preview and confirmation. Check partial resolution and cancellation. |
| 11 Jan | 9. Populate the public demo | Check deployed bindings, two independent demo sessions, reset and absence of private credentials. Demo writes leave the private test database unchanged. |
| 12 Jan | 10. Scheduled export and recovery | Verify a scheduled run, failed capture handling, restore and replay. Measure CPU, rows and subrequests for login, long histories and backup. Reserve 13 January for fixes. |

**PR 2 measurement.** Keep Workers Logs and invocation logs off. Measure all authenticated requests to the private Worker together, including several to `/api/health` immediately after fresh deployments to cover key retrieval. Use [Workers Metrics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/) to record the request count, median CPU time, highest CPU percentile shown and CPU limit errors. This includes validation and request handling. The results do not separate key retrieval from cached verification. A percentile is not an exact maximum.

Compare with the [10 ms Free CPU limit](https://developers.cloudflare.com/workers/platform/limits/). Record no tokens or identifying data. If there is insufficient headroom, address it in PR 2 and repeat with real routes before launch.

**If behind schedule**, defer optional subtotal review first, then visit deletion. Keep mismatch detection, correction previews and history. Never cut settlement tests, Access or backups, including restore checks.

Before launch, verify both deployed hostnames and test a representative history on the actual plan. If the 10 ms budget or another limit is exceeded, keep private use on hold until the workload is reduced or a paid plan is approved. Never skip authentication or split a visit into partial saves to fit a limit.
