import { defineConfig, devices } from "@playwright/test";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: false,
  workers: 1,

  reporter: "list",

  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  webServer: [
    {
      command: "node scripts/e2e-services.mjs",
      url: "http://localhost:3000/api/health",
      reuseExistingServer: false,
      env: {
        MENTEMAPA_DATA_DIR: resolve(tmpdir(), `mentemapa-e2e-${process.pid}`),
      },
      timeout: 120_000,
    },
  ],
});
