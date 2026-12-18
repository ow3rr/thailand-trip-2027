import { defineConfig } from '@playwright/test'

const baseURL = process.env.TRIP_URL || 'http://127.0.0.1:4173/thailand-trip-2027/'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  retries: 0,
  timeout: 45_000,
  reporter: 'list',
  use: {
    baseURL, channel: process.env.TRIP_BROWSER || 'chrome',
    locale: 'ru-RU', timezoneId:'Europe/Moscow', reducedMotion: 'reduce', screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: {width:1440, height:920} } },
    { name: 'mobile', use: { viewport: {width:390, height:844}, isMobile:true, hasTouch:true } },
  ],
  globalSetup: process.env.TRIP_URL ? undefined : './tests/preview.ts',
})
