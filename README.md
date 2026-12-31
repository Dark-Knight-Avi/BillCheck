# BillCheck

BillCheck helps a small jewellery wholesaler check khata settlements and track dues for shops and suppliers.

**Status** Stage 4: Build

[Open the live BillCheck demo](https://billcheck-demo.dark-knight-avi.workers.dev/)

PR 1 includes the public demo page and a health endpoint. It stores no data and requires no login.

## Local setup

Use Node.js 24 with npm. From the repository root, run

```sh
npm ci
npx playwright install chromium --only-shell
npm run dev
```

Open the local URL printed by Vite. Reload `/demo/visit` to check the page fallback.
`GET /api/health` returns `200 {"ok":true}`. Unknown API paths return `404 {"error":"Not found"}`.

## Checks

Run these in order. Playwright serves the built Worker and React assets on port 4173.

```sh
npm run typecheck
npm run build
npm test
```

On Linux, use `npx playwright install --with-deps chromium --only-shell` to install browser system dependencies as in CI.

## Deploy the public demo

After approval, sign in to the intended Cloudflare account and publish the demo.

```sh
npx wrangler login
npm run deploy
```

The deploy script rebuilds and publishes `billcheck-demo` to workers.dev with version preview URLs disabled.
Open the URL printed by Wrangler in a signed-out browser. Verify the page, reload and API responses above.
