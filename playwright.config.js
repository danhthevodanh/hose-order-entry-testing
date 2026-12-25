import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // The app keeps one in-memory account, so tests must not overlap.
  workers: 1,
  reporter: [['list'], ['json', { outputFile: 'results.json' }], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:3100',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node app/server.js',
    url: 'http://127.0.0.1:3100/api/stocks',
    env: { PORT: '3100' },
    reuseExistingServer: false,
  },
});
