import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  resolve: { alias: { "@motively/core": path.resolve(__dirname, "../core/src/index.ts") } },
  test: { include: ["tests/**/*.test.ts?(x)"], environment: "jsdom" },
});
