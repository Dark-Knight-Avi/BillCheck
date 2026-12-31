import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const target = process.argv[2];
if (target !== "demo" && target !== "private") throw new Error("Expected demo or private");

const root = join("dist", target);
const config = JSON.parse(readFileSync(join(root, "worker", "wrangler.json"), "utf8"));
if (config.name !== "billcheck-" + target) throw new Error("Wrong Worker name for " + target);
if (config.main !== "index.js" || config.assets?.directory !== "../client" || config.assets.binding !== "ASSETS") {
  throw new Error("Unexpected Worker or asset location for " + target);
}
if (config.preview_urls !== false) throw new Error("Version URLs must be disabled");

if (target === "private") {
  if (config.assets?.run_worker_first !== true || config.observability?.logs?.invocation_logs !== false) {
    throw new Error("Private requests must run the Worker first with invocation logs off");
  }
} else {
  if (Object.keys(config.vars).length || config.d1_databases.length || config.r2_buckets.length ||
      config.services.length || config.secrets_store_secrets.length) {
    throw new Error("Unexpected demo settings or bindings");
  }

  // Check emitted server code, browser assets and config, including minified chunks
  const privateContent = [
    /PRIVATE_HOSTNAME|ACCESS_TEAM_DOMAIN|ACCESS_AUD|ALLOWED_EMAIL/,
    /Cf-Access-|cloudflareaccess\.com|X-BillCheck-Request/i,
    /billcheck-private|private-worker|Private access confirmed|node_modules\/jose\/|jwtVerify|createRemoteJWKSet/,
  ];
  for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = join(file.parentPath, file.name);
    const contents = readFileSync(path, "utf8");
    if (privateContent.some((pattern) => pattern.test(contents))) {
      throw new Error("Private content found in demo build at " + path);
    }
  }
}

console.log("Checked " + config.name);
