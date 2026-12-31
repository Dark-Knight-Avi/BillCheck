import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  build: { outDir: mode === "private" ? "dist/private" : "dist/demo" },
  plugins: [cloudflare({
    configPath: mode === "private" ? "wrangler.private.jsonc" : "wrangler.jsonc",
    viteEnvironment: { name: "worker" },
  })],
}));
