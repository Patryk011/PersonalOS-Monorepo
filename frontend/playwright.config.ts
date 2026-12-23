import { defineConfig, devices } from '@playwright/test'

const port = 4173

export default defineConfig({
  forbidOnly: Boolean(process.env.CI),
  globalTeardown: './e2e/globalTeardown.ts',
  projects: [
    { name: 'chromium', outputDir: 'test-results/chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', outputDir: 'test-results/firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', outputDir: 'test-results/webkit', use: { ...devices['Desktop Safari'] } },
  ],
  reporter: process.env.CI ? [['list'], ['junit', { outputFile: 'test-results/junit.xml' }]] : 'list',
  retries: process.env.CI ? 2 : 0,
  testDir: 'e2e',
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: { slowMo: 500 },
    trace: 'on-first-retry',
    video: 'on',
  },
  webServer: {
    command: `pnpm build && pnpm start --port ${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    url: `http://localhost:${port}`,
  },
})
