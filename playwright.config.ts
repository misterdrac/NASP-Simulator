import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end checks of the static site, served on 127.0.0.1:8090 under /NASP-Simulator/ exactly like a
 * GitHub Pages project site, against the extracted v21 reference on 127.0.0.1:8091.
 * `npm run test:e2e` builds the site and stages it before Playwright starts.
 */
export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'tests/e2e/.artifacts',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000, toHaveScreenshot: { maxDiffPixelRatio: 0.02 } },
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1440, height: 900 },
    locale: 'hr-HR',
    timezoneId: 'Europe/Zagreb',
    trace: 'retain-on-failure'
  },
  projects: [
    { name: 'desktop', testIgnore: /devices\.spec/ },
    { name: 'iphone-15', testMatch: /devices\.spec/, use: { ...devices['iPhone 15'] } },
    { name: 'galaxy-s24', testMatch: /devices\.spec/, use: { ...devices['Galaxy S24'] } },
    { name: 'ipad-pro', testMatch: /devices\.spec/, use: { ...devices['iPad Pro 11'] } },
    {
      name: 'safari-desktop',
      testMatch: /devices\.spec/,
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } }
    },
    {
      name: 'firefox-desktop',
      testMatch: /devices\.spec/,
      use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } }
    }
  ],
  webServer: [
    {
      command: 'node scripts/serve-reference.mjs build/pages-preview 8090',
      url: 'http://127.0.0.1:8090/NASP-Simulator/index.html',
      reuseExistingServer: false,
      timeout: 30_000
    },
    {
      command: 'node scripts/serve-reference.mjs',
      url: 'http://127.0.0.1:8091/index.html',
      reuseExistingServer: true,
      timeout: 30_000
    }
  ]
});
