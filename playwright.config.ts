import { defineConfig, devices } from "@playwright/test";

// The full story in a real browser, on desktop and on a phone.
// It builds the app and serves it on port 3124, so it never touches the
// dev server on 3200. PW_CHANNEL=msedge (or chrome) uses an installed browser;
// otherwise run `npx playwright install chromium` once.
const channel = process.env.PW_CHANNEL;
// BASE_URL=https://… runs the same test against the live site instead.
const live = process.env.BASE_URL;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { baseURL: live ?? "http://localhost:3124", channel },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel, viewport: { width: 1440, height: 900 } } },
    {
      name: "phone",
      use: { ...devices["Desktop Chrome"], channel, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
  ],
  webServer: live
    ? undefined
    : {
        command: "npm run build && npm run start -- -p 3124",
        url: "http://localhost:3124",
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
      },
});
