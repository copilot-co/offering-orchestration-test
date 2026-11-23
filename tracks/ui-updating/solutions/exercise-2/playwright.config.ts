import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT ?? 3000);
const desktopChrome = devices["Desktop Chrome"];

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  // Screenshots render differently per operating system, so baselines carry the platform in
  // their name. The team approves and commits the Linux ones, which CI compares against.
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{projectName}/{arg}-{platform}{ext}",
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" },
  },
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  // The three breakpoints from the redesign board.
  projects: [
    { name: "mobile", use: { ...desktopChrome, viewport: { width: 375, height: 812 }, hasTouch: true } },
    { name: "tablet", use: { ...desktopChrome, viewport: { width: 768, height: 1024 } } },
    { name: "desktop", use: { ...desktopChrome, viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    command: "npm start",
    url: `http://localhost:${port}/api/health`,
    reuseExistingServer: !process.env.CI,
  },
});
