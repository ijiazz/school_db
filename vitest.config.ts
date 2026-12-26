import type { ViteUserConfig } from "vitest/config";

export default {
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    globalSetup: ["./test/setup/global_setup.ts"],
  },
} satisfies ViteUserConfig;
