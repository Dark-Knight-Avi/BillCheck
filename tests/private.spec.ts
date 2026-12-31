import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { convertV4MiniflareOptions, Miniflare, Response } from "miniflare";

const worker = "dist/private/worker";
const config = JSON.parse(readFileSync(resolve(worker, "wrangler.json"), "utf8"));
const assets = resolve(worker, config.assets.directory);
const paths = ["/", "/nested", "/api/health", "/api/missing",
  ...readdirSync(resolve(assets, "assets")).map((name) => "/assets/" + name)];
const settings = {
  PRIVATE_HOSTNAME: "billcheck-private.sample.workers.dev",
  ACCESS_TEAM_DOMAIN: "synthetic-team.cloudflareaccess.com",
  ACCESS_AUD: "synthetic-app",
  ALLOWED_EMAIL: "owner@example.invalid",
};
const origin = "https://" + settings.PRIVATE_HOSTNAME;
const issuer = "https://" + settings.ACCESS_TEAM_DOMAIN;

async function signingKey(kid: string) {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  return { privateKey, jwk: { ...await exportJWK(publicKey), kid, alg: "RS256" } };
}

const first = await signingKey("first");
const second = await signingKey("second");

function token(claims = {}, key = first, kid = key.jwk.kid) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    iss: issuer, aud: [settings.ACCESS_AUD], sub: "owner", email: settings.ALLOWED_EMAIL,
    type: "app", exp: now + 300, nbf: now, ...claims,
  }).setProtectedHeader({ alg: "RS256", kid, typ: "JWT" }).sign(key.privateKey);
}

function assertion(jwt: string) {
  return { "Cf-Access-Jwt-Assertion": jwt };
}

// Run the built Worker and its static asset router. Only the public key endpoint is local.
let runtime: Miniflare;
let keys = [first.jwk];
let keyRequests: string[] = [];

function start(bindings: Partial<typeof settings> = settings) {
  return new Miniflare(convertV4MiniflareOptions({
    modules: true,
    scriptPath: resolve(worker, config.main),
    compatibilityDate: config.compatibility_date,
    assets: { ...config.assets, directory: assets, routerConfig: { has_user_worker: true } },
    bindings,
    outboundService(request) {
      keyRequests.push(request.url);
      if (request.url !== issuer + "/cdn-cgi/access/certs" || !keys.length) {
        return new Response(null, { status: 503 });
      }
      return Response.json({ keys });
    },
  }));
}

test.beforeEach(() => {
  keys = [first.jwk];
  keyRequests = [];
  runtime = start();
});
test.afterEach(async () => { await runtime.dispose(); });

test("owner can load the private page and assets, reload, and check health", async ({ page }) => {
  const headers = assertion(await token());
  await page.route(origin + "/**", async (route) => {
    const request = route.request();
    const response = await runtime.dispatchFetch(request.url(), {
      headers: { ...headers, "Sec-Fetch-Mode": request.isNavigationRequest() ? "navigate" : "cors" },
    });
    await route.fulfill({
      status: response.status,
      headers: Object.fromEntries(response.headers),
      body: Buffer.from(await response.arrayBuffer()),
    });
  });
  await page.goto(origin);
  await expect(page.getByText("Private access confirmed")).toBeVisible();
  await page.goto(origin + "/nested");
  await page.reload();
  await expect(page.getByRole("heading", { name: "BillCheck" })).toBeVisible();
  const health = await runtime.dispatchFetch(origin + "/api/health", { headers });
  expect(health.status).toBe(200);
  expect(await health.json()).toEqual({ ok: true });
  expect(health.headers.get("Cache-Control")).toBe("no-store");
  expect(keyRequests).toEqual([issuer + "/cdn-cgi/access/certs"]);
});

test("private assets and API errors are never cacheable or shared across origins", async () => {
  const headers = assertion(await token());
  for (const path of paths) {
    const response = await runtime.dispatchFetch(origin + path, { headers });
    const missing = path === "/nested" || path === "/api/missing";
    expect(response.status, path).toBe(missing ? 404 : 200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.has("Access-Control-Allow-Origin")).toBe(false);
    await response.text();
  }
});

test("every path requires an assertion even with an identity header", async () => {
  for (const path of paths) {
    const response = await runtime.dispatchFetch(origin + path, {
      headers: { "Cf-Access-Authenticated-User-Email": settings.ALLOWED_EMAIL, "Sec-Fetch-Mode": "navigate" },
    });
    expect(response.status, path).toBe(403);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.text()).toBe("Forbidden");
  }
  expect(keyRequests).toHaveLength(0);
});

test("owner email matches across different capitals and surrounding whitespace", async () => {
  await runtime.dispose();
  runtime = start({ ...settings, ALLOWED_EMAIL: "  Owner@EXAMPLE.invalid " });
  const headers = assertion(await token({ email: " oWNER@example.INVALID  " }));
  const response = await runtime.dispatchFetch(origin + "/api/health", { headers });
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
});

test("a whitespace-only allowed email denies access before fetching keys", async () => {
  await runtime.dispose();
  runtime = start({ ...settings, ALLOWED_EMAIL: "  \t " });
  const headers = assertion(await token({ email: " " }));
  const response = await runtime.dispatchFetch(origin + "/api/health", { headers });
  expect(response.status).toBe(403);
  expect(keyRequests).toHaveLength(0);
});

test("invalid signatures and claims never serve protected content", async () => {
  const now = Math.floor(Date.now() / 1000);
  const invalid = {
    malformed: "invalid",
    unsigned: "eyJhbGciOiJub25lIn0.e30.",
    signature: await token({}, second, first.jwk.kid),
    expired: await token({ exp: now }),
    missingExpiry: await token({ exp: undefined }),
    future: await token({ nbf: now + 120 }),
    issuer: await token({ iss: "https://other.cloudflareaccess.com" }),
    audience: await token({ aud: ["other"] }),
    type: await token({ type: "org" }),
    subject: await token({ sub: " " }),
    missingSubject: await token({ sub: undefined }),
    email: await token({ email: "someone@example.invalid" }),
    missingEmail: await token({ email: undefined }),
    missingKeyId: await token({}, first, ""),
  };
  for (const [reason, jwt] of Object.entries(invalid)) {
    for (const path of paths) {
      const response = await runtime.dispatchFetch(origin + path, { headers: assertion(jwt) });
      expect(response.status, reason + " at " + path).toBe(403);
      expect(await response.text()).toBe("Forbidden");
    }
  }
});

test("missing any setting denies every path before fetching keys", async () => {
  const headers = assertion(await token());
  for (const name of Object.keys(settings)) {
    const bindings = { ...settings };
    delete bindings[name as keyof typeof settings];
    await runtime.dispose();
    runtime = start(bindings);
    for (const path of paths) {
      const response = await runtime.dispatchFetch(origin + path, { headers });
      expect(response.status, name + " at " + path).toBe(403);
      expect(await response.text()).toBe("Forbidden");
    }
  }
  expect(keyRequests).toHaveLength(0);
});

test("only the configured HTTPS origin works in either hostname mode", async () => {
  const custom = "khata.example.invalid";
  const headers = assertion(await token());
  for (const other of ["https://" + custom, origin + ".example.invalid", origin + ":8443",
    "http://" + settings.PRIVATE_HOSTNAME, "https://preview-" + settings.PRIVATE_HOSTNAME]) {
    const response = await runtime.dispatchFetch(other + "/api/health", { headers });
    expect(response.status, other).toBe(403);
  }
  expect(keyRequests).toHaveLength(0);
  await runtime.dispose();
  runtime = start({ ...settings, PRIVATE_HOSTNAME: custom });
  expect((await runtime.dispatchFetch("https://" + custom, { headers })).status).toBe(200);
  expect((await runtime.dispatchFetch(origin, { headers })).status).toBe(403);
});

test("unavailable signing keys deny access and recover on retry", async () => {
  keys = [];
  const headers = assertion(await token());
  expect((await runtime.dispatchFetch(origin, { headers })).status).toBe(403);
  keys = [first.jwk];
  expect((await runtime.dispatchFetch(origin, { headers })).status).toBe(200);
  expect(keyRequests).toHaveLength(2);
});

test("an unknown key is refused until the key set refreshes after rotation", async () => {
  const old = assertion(await token());
  const rotated = assertion(await token({}, second));
  expect((await runtime.dispatchFetch(origin, { headers: old })).status).toBe(200);
  keys = [second.jwk];
  await expect.poll(async () => {
    const response = await runtime.dispatchFetch(origin, { headers: rotated });
    await response.text();
    return response.status;
  }, { timeout: 10000 }).toBe(200);
  expect(keyRequests).toHaveLength(2);
  expect((await runtime.dispatchFetch(origin, { headers: old })).status).toBe(403);
});

test("writes require the exact origin, JSON and custom header, with no CORS", async () => {
  const headers = {
    ...assertion(await token()), Origin: origin,
    "Content-Type": "application/json; charset=utf-8", "X-BillCheck-Request": "1",
  };
  for (const change of [{ Origin: "https://other.example.invalid" }, { Origin: "" },
    { "Content-Type": "text/plain" }, { "X-BillCheck-Request": "" }]) {
    const response = await runtime.dispatchFetch(origin + "/api/health", {
      method: "POST", headers: { ...headers, ...change },
    });
    expect(response.status).toBe(403);
    expect(response.headers.has("Access-Control-Allow-Origin")).toBe(false);
  }
  const preflight = await runtime.dispatchFetch(origin + "/api/health", {
    method: "OPTIONS", headers: { ...headers, Origin: "https://other.example.invalid" },
  });
  expect(preflight.headers.has("Access-Control-Allow-Origin")).toBe(false);
  const sameOrigin = await runtime.dispatchFetch(origin + "/api/health", { method: "POST", headers });
  expect(sameOrigin.status).toBe(404);
  expect(await sameOrigin.json()).toEqual({ error: "Not found" });
});
