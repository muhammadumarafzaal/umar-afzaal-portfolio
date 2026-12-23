import { defineConfig, devices } from "@playwright/test";

const ci = Boolean(process.env.CI);
const e2e = /e2e\/site\.spec\.ts/;
// Local runs use your installed Chrome. CI installs Playwright's Chromium.
const chrome = { ...devices["Desktop Chrome"], channel: ci ? undefined : "chrome" };

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  workers: 2,
  timeout: 45_000,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:3100", trace: "retain-on-failure" },
  projects: [
    { name: "unit", testMatch: /unit\/.*\.spec\.ts/ },
    { name: "api", testMatch: /e2e\/(api|live)\.spec\.ts/ },
    { name: "desktop", testMatch: e2e, use: { ...chrome, viewport: { width: 1440, height: 900 } } },
    { name: "tablet", testMatch: e2e, use: { ...chrome, viewport: { width: 820, height: 1180 } } },
    { name: "mobile", testMatch: e2e, use: { ...chrome, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: [
    {
      // No keys: the assistant answers from its knowledge base.
      command: "npx next start -p 3100",
      url: "http://localhost:3100",
      reuseExistingServer: !ci,
      env: { ANTHROPIC_API_KEY: "", RESEND_API_KEY: "" },
    },
    { command: "node tests/mock-provider.mjs", url: "http://127.0.0.1:3199/health", reuseExistingServer: !ci },
    {
      // A fake key and a local stand-in for the Claude API exercise the live path.
      command: "npx next start -p 3101",
      url: "http://localhost:3101",
      reuseExistingServer: !ci,
      env: { ANTHROPIC_API_KEY: "test-key", ANTHROPIC_BASE_URL: "http://127.0.0.1:3199" },
    },
  ],
});
