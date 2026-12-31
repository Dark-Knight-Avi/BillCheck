import { Hono } from "hono";
import { createRemoteJWKSet, jwtVerify } from "jose";

type Bindings = {
  PRIVATE_HOSTNAME?: string;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ALLOWED_EMAIL?: string;
  ASSETS: { fetch(request: Request): Promise<Response> };
};

// Reuse public keys within an isolate, never across different team issuers
let keySet: { issuer: string; keys: ReturnType<typeof createRemoteJWKSet> } | undefined;

async function isOwner(request: Request, env: Bindings) {
  const { PRIVATE_HOSTNAME, ACCESS_TEAM_DOMAIN, ACCESS_AUD, ALLOWED_EMAIL } = env;
  const assertion = request.headers.get("Cf-Access-Jwt-Assertion");
  const allowedEmail = ALLOWED_EMAIL?.trim().toLowerCase();
  if (!assertion || !PRIVATE_HOSTNAME || !ACCESS_TEAM_DOMAIN || !ACCESS_AUD?.trim() ||
      !allowedEmail || !env.ASSETS) return false;
  if (new URL(request.url).origin !== `https://${PRIVATE_HOSTNAME}`) return false;
  if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(ACCESS_TEAM_DOMAIN)) return false;

  const issuer = `https://${ACCESS_TEAM_DOMAIN}`;
  if (keySet?.issuer !== issuer) {
    const url = new URL("/cdn-cgi/access/certs", issuer);
    keySet = { issuer, keys: createRemoteJWKSet(url, { cooldownDuration: 5000 }) };
  }

  try {
    const { payload, protectedHeader } = await jwtVerify(assertion, keySet.keys, {
      algorithms: ["RS256"],
      issuer,
      audience: ACCESS_AUD,
      requiredClaims: ["exp", "sub"],
    });
    return typeof protectedHeader.kid === "string" && !!protectedHeader.kid.trim() &&
      payload.type === "app" && typeof payload.sub === "string" && !!payload.sub.trim() &&
      typeof payload.email === "string" && payload.email.trim().toLowerCase() === allowedEmail;
  } catch {
    // Invalid assertions and unavailable keys both deny access without logging claims
    return false;
  }
}

function isAllowedMethod(request: Request) {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return true;
  const headers = request.headers;
  return headers.get("Origin") === new URL(request.url).origin &&
    headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() === "application/json" &&
    headers.get("X-BillCheck-Request") === "1";
}

const app = new Hono<{ Bindings: Bindings }>();

app.get("/api/health", (context) => context.json({ ok: true }));
app.all("/api/*", (context) => context.json({ error: "Not found" }, 404));

app.get("*", async (context) => {
  // Only pass the URL to the asset binding, never identity headers or cookies
  const url = new URL(context.req.url);
  const asset = await context.env.ASSETS.fetch(new Request(url));
  if (asset.status !== 404 || context.req.header("Sec-Fetch-Mode") !== "navigate") return asset;
  return context.env.ASSETS.fetch(new Request(new URL("/", url)));
});

app.onError(() => new Response("Internal server error", { status: 500 }));

export default {
  async fetch(request: Request, env: Bindings) {
    if (!await isOwner(request, env) || !isAllowedMethod(request)) {
      return new Response("Forbidden", { status: 403, headers: { "Cache-Control": "no-store" } });
    }

    const result = await app.fetch(request, env);
    const response = new Response(result.body, result);
    response.headers.set("Cache-Control", "no-store");
    response.headers.delete("Access-Control-Allow-Origin");
    return response;
  },
};
