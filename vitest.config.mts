import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Unit tests for the maths. The browser test for the main flow comes later.
    include: ["tests/**/*.test.ts"],
    exclude: ["node_modules", "soupah-designs"],
  },
});
