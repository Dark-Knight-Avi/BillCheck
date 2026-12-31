# BillCheck

BillCheck helps a small jewellery wholesaler check khata settlements and track dues for shops and suppliers.

**Status** Stage 4: Build

[Open the live BillCheck demo](https://billcheck-demo.dark-knight-avi.workers.dev/)

The demo is public. The private Worker requires Cloudflare Access on every request, including assets and health checks. Both serve a minimal page and API with no database or bills.

## Local setup

Use Node.js 24 with npm. From the repository root, run

```sh
npm ci
npx playwright install chromium --only-shell
npm run dev
```

Open the local demo URL printed by Vite. Reload `/demo/visit` to check the page fallback.
`GET /api/health` returns `200 {"ok":true}`. Unknown API paths return `404 {"error":"Not found"}`.

## Checks

Run these in order. The build creates separate `dist/private` and `dist/demo` outputs. Playwright runs Wrangler locally on port 4173 with `dist/demo/worker/wrangler.json`, regardless of build order. CI builds private last to check this. The private tests run the built Worker with Miniflare, generate local RSA keys and supply the public key endpoint inside the test process. No account, secrets or authentication bypass are needed.

```sh
npm run typecheck
npm run build
npm run check:demo
npm run check:private
npm test
```

On Linux, use `npx playwright install --with-deps chromium --only-shell` to install browser system dependencies as in CI.

## Deployment commands

After approval, sign in to the intended account with `npx wrangler login`. Run only the command for the approved target. Each command rebuilds that target, checks the Worker name in its generated config and passes that exact file to Wrangler. Avoid bare `wrangler deploy` because Vite [redirects Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/#generated-wrangler-configuration) to the last build.

| Command | Worker | Source config | Built config |
| --- | --- | --- | --- |
| `npm run deploy:demo` | `billcheck-demo` | `wrangler.jsonc` | `dist/demo/worker/wrangler.json` |
| `npm run deploy:private` | `billcheck-private` | `wrangler.private.jsonc` | `dist/private/worker/wrangler.json` |

The demo check also scans the generated config, Worker and browser files for private settings and authentication code. Verify the demo in a signed-out browser using the page, reload and API checks above.

## Private setup after approval

1. Deploy only `billcheck-private` with no secrets initially. Expect 403 on every path. The checked-in config uses the production workers.dev hostname. For a custom domain, set `workers_dev` to false and configure only the intended domain. Keep Version URLs disabled under **Settings → Domains & Routes** and preview builds off under **Settings → Build → Branch control** if connected. Do not publish branch previews.
2. Find the team domain under **Zero Trust → Settings → Team name and domain**. Check **Integrations → Identity providers** for [One-time PIN](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/). If absent, review the impact on other apps that accept all providers before choosing **Add new identity provider → One-time PIN**.
3. In **Zero Trust → Access controls → Policies → Add a policy**, create a dedicated **Allow** policy with one **Include → Emails** rule for the exact owner address.
4. Go to **Workers & Pages → billcheck-private → Access → Protect this Worker behind Access → All traffic**. Select only the owner policy and choose **Apply Access**. Use [single-Worker protection](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#protect-one-worker). Leave account-wide protection and all other Workers unchanged.
5. In **Zero Trust → Access controls → Applications**, edit that Worker's application, select only One-time PIN for login, keep RS256 and copy the [Application Audience (AUD) Tag](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/#get-your-aud-tag) from **Additional settings**.
6. On **billcheck-private → Settings → Variables and Secrets → Add**, choose [Secret](https://developers.cloudflare.com/workers/configuration/secrets/) for each value below. **Deploy** publishes the change. Keep the values out of Git, browser variables and logs.

| Secret | Value |
| --- | --- |
| `PRIVATE_HOSTNAME` | Exact production hostname without scheme, port or path |
| `ACCESS_TEAM_DOMAIN` | Team hostname ending in `.cloudflareaccess.com` without scheme or path |
| `ACCESS_AUD` | This application's AUD tag |
| `ALLOWED_EMAIL` | Exact email used in the owner policy |

Verify signed-out requests for the private page, a built asset and `/api/health` prompt for Access or are denied. Sign in with the owner's emailed PIN. Check the private label, reload, asset responses and health JSON. Confirm the demo still opens signed out.

### CPU measurement and privacy

Keep [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) and invocation logs off. Once owner login works, choose a quiet test interval. Send repeated authenticated requests to `/api/health`, including several immediately after fresh approved deployments to cover key retrieval.

Open **Workers & Pages → billcheck-private → [Metrics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)** and select the full interval across deployments. Measure all authenticated requests together. Record the request count, median **CPU time** (P50), highest CPU percentile shown (currently P99) and the count of **Exceeded CPU limit** errors under **Errors by outcome**. Compare with the [10 ms Free CPU limit](https://developers.cloudflare.com/workers/platform/limits/#cpu-time). The results do not separate key retrieval from cached verification. A percentile is not an exact maximum.
