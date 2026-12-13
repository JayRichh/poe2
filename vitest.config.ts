import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  // tsconfig sets jsx: "preserve" for Next; transform JSX for the test runner.
  oxc: { jsx: { runtime: "automatic" } },
  resolve: {
    alias: {
      // Match the tsconfig path alias "~/*" -> "./src/*"
      "~": resolve(__dirname, "./src"),
    },
  },
});
