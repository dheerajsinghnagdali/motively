import { defineConfig } from "tsdown";

export default defineConfig({
  // One entry per capability: importing a subpath does not pull in the rest.
  // e.g. `@motively/core/mutation` ships only mutation (+ key/list/store ports).
  entry: [
    "src/index.ts",
    "src/store.ts",
    "src/key.ts",
    "src/list.ts",
    "src/mutation.ts",
    "src/query.ts",
    "src/reorder.ts",
    "src/selection.ts",
    "src/collection.ts",
  ],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  treeshake: true,
  target: "es2022",
});
