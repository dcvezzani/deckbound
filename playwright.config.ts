import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3100);
const CI = !!process.env.CI;
// These tests rewrite client/dist/sw.js, which every local server shares; scripts/e2e-shards.mjs runs them on their own.
const SW_TESTS = ['**/app-update.spec.ts', '**/backfill.spec.ts'];

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  // Shards split by test, not by file; each shard still runs its tests one at a time against one server.
  fullyParallel: true,
  workers: 1,
  testIgnore: process.env.E2E_SKIP_SW ? SW_TESTS : [],
  reporter: [['list']],
  use: { baseURL: `http://localhost:${PORT}`, 
    // CI keeps evidence for failed tests (uploaded with test-results); local runs stay trace-free.
    trace: CI ? 'retain-on-failure' : 'off',
    screenshot: CI ? 'only-on-failure' : 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `node e2e/start-server.mjs`,
    port: PORT,
    reuseExistingServer: false,
    env: { PORT: String(PORT) },
  },
});
