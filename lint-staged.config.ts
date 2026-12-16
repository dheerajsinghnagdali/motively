import type { Configuration } from "lint-staged";

const config: Configuration = {
  "*.{js,jsx,ts,tsx,mjs,cjs,json,md,yaml,yml}": ["oxfmt"],
  "*.{js,jsx,ts,tsx,mjs,cjs}": ["oxlint --fix"],
};

export default config;
