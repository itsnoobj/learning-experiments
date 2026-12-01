import { defineConfig } from '@playwright/test';

const isCI = !!process.env.CI;

/**
 * E2E config for a running server (default http://localhost:3000; override with
 * E2E_BASE_URL). In CI it targets the static export served from `out/`.
 *
 * The bundled Playwright Chromium could not be downloaded in this environment,
 * so we drive the locally-installed Google Chrome via `channel: 'chrome'`.
 * The web server is assumed to already be running (webServer is left unset).
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : 1,
  reporter: isCI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: isCI ? 'retain-on-failure' : 'off',
    headless: true,
    channel: 'chrome',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  // Server already running (see E2E_BASE_URL).
  webServer: undefined,
});
