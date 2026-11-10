import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // Console output, a self-contained HTML report, and a Markdown table listing
  // every test in the run (pass/fail plus timings, retries and errors).
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['./tests/reporters/markdown-reporter.js', { outputFile: 'playwright-report/test-report.md' }],
  ],
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    actionTimeout: 10_000,
    trace: 'retain-on-failure',
  },
  // Start the Vite dev server for local runs. All data is fetched live from
  // the TMDB API — no seeding or mocked responses.
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
