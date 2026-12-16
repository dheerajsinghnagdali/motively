import type { KnipConfig } from "knip";

const config: KnipConfig = {
  workspaces: {
    "packages/*": {
      project: ["src/**/*.{ts,tsx}", "tests/**/*.{ts,tsx}"],
    },
  },
};

export default config;
