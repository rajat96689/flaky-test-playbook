import { defineConfig, devices } from '@playwright/test';

const PORT = 3000;

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // No retries on purpose: the fixed suite must pass on the first attempt, every time.
  retries: 0,
  workers: process.env.CI ? 4 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  webServer: {
    command: 'node app/server.mjs',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'fixed', testDir: './tests/fixed' },
    // Deliberately flaky examples. Short timeout so failures show up fast.
    { name: 'flaky', testDir: './tests/flaky', timeout: 5_000 },
  ],
});
