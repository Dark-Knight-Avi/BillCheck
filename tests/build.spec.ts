import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { expect, test } from "@playwright/test";

function expectRejected(target: string, cwd: string, reason: string) {
  const result = spawnSync(process.execPath, [resolve("scripts/check-build.mjs"), target], {
    cwd, encoding: "utf8",
  });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(reason);
}

test("both deployment checks stop on a swapped Worker name", async ({}, info) => {
  for (const target of ["demo", "private"]) {
    const directory = join("dist", target, "worker");
    const path = info.outputPath(directory, "wrangler.json");
    cpSync(directory, info.outputPath(directory), { recursive: true });
    const config = JSON.parse(readFileSync(path, "utf8"));
    config.name = target === "demo" ? "billcheck-private" : "billcheck-demo";
    writeFileSync(path, JSON.stringify(config));
    expectRejected(target, info.outputDir, "Wrong Worker name");
  }
});

test("the demo check rejects private settings, server code and browser assets", async ({}, info) => {
  const demo = info.outputPath("dist/demo");
  for (const path of ["worker/wrangler.json", "worker/index.js", "client/index.html"]) {
    cpSync("dist/demo", demo, { recursive: true });
    const file = join(demo, path);
    if (path.endsWith(".json")) {
      const config = JSON.parse(readFileSync(file, "utf8"));
      config.vars.ACCESS_AUD = "synthetic-app";
      writeFileSync(file, JSON.stringify(config));
      expectRejected("demo", info.outputDir, "Unexpected demo settings");
    } else {
      writeFileSync(file, path.endsWith(".js") ? readFileSync("dist/private/worker/index.js") : "PRIVATE_HOSTNAME");
      expectRejected("demo", info.outputDir, "Private content found");
    }
  }
});
