import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  reporter: "list",
  use: { baseURL, viewport: { width: 360, height: 740 } },
  webServer: {
    command: "wrangler dev --local --config dist/demo/worker/wrangler.json --ip 127.0.0.1 --port 4173",
    url: baseURL,
    timeout: 120_000,
  },
});
