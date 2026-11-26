import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  // Both targets are shared public demo services (restful-booker runs on Heroku and,
  // per its home page, resets its data every 10 minutes), so one retry in CI absorbs
  // infrastructure hiccups.
  // A test that only passes on retry is reported as "flaky" in the HTML report.
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'results/junit.xml' }],
  ],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'ui',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
        // saucedemo exposes stable data-test attributes on every element we need
        testIdAttribute: 'data-test',
      },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
        // Content-Type is set by Playwright automatically when `data` is passed.
        // Accept is pinned on purpose: POST /booking answers "418 I'm a Teapot" to an
        // Accept header that excludes JSON (checked with Accept: text/plain).
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
