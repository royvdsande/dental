import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  timeout: 45000,
  expect: { timeout: 10000 },
  use: { channel: 'chrome', baseURL: process.env.TEST_BASE_URL || 'http://localhost:3000' },
  workers: 1,
})
