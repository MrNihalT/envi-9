import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "android-chromium-emulated", testIgnore: /loop\.spec/, use: { ...devices["Pixel 7"], browserName: "chromium" } },
    { name: "ios-webkit-emulated", testIgnore: /loop\.spec/, use: { ...devices["iPhone 13"], browserName: "webkit" } },
    // The endless walk reads the WebGL canvases, so it asks for the real graphics card where there is one.
    { name: "desktop-chromium", testMatch: /loop\.spec/, use: { ...devices["Desktop Chrome"], launchOptions: { args: ["--enable-gpu", "--ignore-gpu-blocklist"] } } },
  ],
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort",
    url: baseURL,
    // Tests mock the card endpoints, so the certificate card feature is on for them.
    env: { VITE_ENABLE_CARDS: "true" },
  },
});
