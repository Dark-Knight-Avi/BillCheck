import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  reporter: "list",
  use: { baseURL, viewport: { width: 360, height: 740 } },
  webServer: {
    command: "vite preview --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
    timeout: 120_000,
  },
});
