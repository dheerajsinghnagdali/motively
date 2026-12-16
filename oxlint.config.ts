import { defineConfig } from "oxlint";

export default defineConfig({
  ignorePatterns: ["**/dist/**", "**/node_modules/**", "**/coverage/**"],
  rules: {
    "no-unused-vars": "warn",
    "no-console": "warn",
    eqeqeq: "error",
    "prefer-const": "warn",
    "prefer-template": "warn",
    "no-implicit-coercion": "warn",
    "no-var": "warn",
  },
});
