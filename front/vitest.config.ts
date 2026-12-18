import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    root: "..",
    environment: "jsdom",
    globals: true,
    setupFiles: ["./front/src/test-setup.ts"],
    include: [
      "front/src/**/*.spec.ts",
      "front/src/**/*.spec.tsx",
      "packages/shared/src/**/*.spec.ts",
    ],
    restoreMocks: true,
  },
});
