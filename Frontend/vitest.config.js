import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.js";

export default defineConfig(async (configEnv) => {
  const existingConfig =
    typeof viteConfig === "function"
      ? await viteConfig(configEnv)
      : await viteConfig;

  return mergeConfig(existingConfig, {
    test: {
      environment: "jsdom",
      setupFiles: ["./src/tests/setup.js"],
      include: ["src/**/*.test.{js,jsx}"],
      clearMocks: true,
      testTimeout: 10000,
    },
  });
});
