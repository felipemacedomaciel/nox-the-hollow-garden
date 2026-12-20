const { defineConfig } = require("@playwright/test");
const fs = require("node:fs");
const chrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
module.exports = defineConfig({
  testDir: "./tests/browser",
  timeout: 30000,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:8788",
    viewport: { width: 1440, height: 1080 },
    screenshot: "only-on-failure",
    launchOptions: {
      ...(fs.existsSync(chrome) ? { executablePath: chrome } : {}),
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
