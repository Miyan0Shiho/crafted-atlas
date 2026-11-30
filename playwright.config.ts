import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e', timeout: 120_000, fullyParallel: false, workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:4179', channel: process.env.CI ? undefined : 'chrome', trace: 'retain-on-failure' },
  webServer: process.env.CI ? { command: 'pnpm exec vite --host 127.0.0.1 --port 4179', url: 'http://127.0.0.1:4179', reuseExistingServer: false, env: { GITHUB_ACTIONS: '' } } : undefined,
});
