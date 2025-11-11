// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './playwright',

  // Run tests in files in parallel
  fullyParallel: true,

  // Fail the build on CI if accidentally using test.only
  forbidOnly: !!process.env.CI,

  // No retries
  retries: 0,

  // ✅ Force only one worker
  workers: 1,

  // ❌ Use simple console reporter
  reporter: 'list',

  use: {
    trace: 'on-first-retry',
  },

  projects: [
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
    {
      name: 'Microsoft Edge',
      use: { ...devices['Desktop Edge'], channel: 'msedge' },
    },
    // {
    //   name: 'firefox',
    //   use: { ...devices['Desktop Firefox'] },
    // },
  ],
})
