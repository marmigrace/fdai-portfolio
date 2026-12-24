import { defineConfig } from "@playwright/test";

// Uses the Chrome already on GitHub runners and developer machines, so CI needs no browser download.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:4173", channel: "chrome" },
  webServer: {
    command: "node scripts/serve-out.mjs",
    url: "http://127.0.0.1:4173/",
    reuseExistingServer: false,
  },
});
