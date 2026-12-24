import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "android-chromium-emulated", use: { ...devices["Pixel 7"], browserName: "chromium" } },
    { name: "ios-webkit-emulated", use: { ...devices["iPhone 13"], browserName: "webkit" } },
  ],
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
    // Tests mock the card endpoints, so the certificate card feature is on for them.
    env: { VITE_ENABLE_CARDS: "true" },
  },
});
