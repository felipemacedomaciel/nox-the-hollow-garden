const { defineConfig } = require("@playwright/test");
const fs = require("node:fs");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
module.exports = defineConfig({
  testDir: "./tests/browser",
  // Software-rendered GitHub runners advance fewer simulation frames per
  // wall-clock second. Keep every assertion, but allow animations to finish.
  timeout: process.env.CI ? 90000 : 30000,
  expect: { timeout: process.env.CI ? 30000 : 5000 },
  // One CI retry records intermittent browser timing rather than hiding the failure.
  retries: process.env.CI ? 1 : 0,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:8788",
    viewport: { width: 1440, height: 1080 },
    screenshot: "only-on-failure",
    launchOptions: {
      ...(process.env.NOX_BROWSER_PATH ? { executablePath: process.env.NOX_BROWSER_PATH } : fs.existsSync(chrome) ? { executablePath: chrome } : {}),
      args: ["--autoplay-policy=no-user-gesture-required"],
    },
  },
  webServer: {
    command: "node tools/serve.cjs",
    env: { PORT: "8788" },
    url: "http://127.0.0.1:8788",
    reuseExistingServer: false,
    timeout: 15000,
  },
});
