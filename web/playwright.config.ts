import { defineConfig, devices } from '@playwright/test';

// 개발 서버(3000, 3001)와 개발 DB를 건드리지 않게 포트와 DB를 따로 쓴다
export const API_URL = 'http://localhost:4310';
const WEB_URL = 'http://localhost:4311';
const DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://app:app@localhost:5432/study_cafe_test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true, // 테스트마다 날짜가 달라 동시에 실행해도 됨
  forbidOnly: !!process.env.CI,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL: WEB_URL,
    locale: 'ko-KR',
    timezoneId: 'Asia/Seoul',
    // 통과한 테스트도 증적으로 남긴다
    screenshot: 'on',
    video: 'on',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], locale: 'ko-KR', timezoneId: 'Asia/Seoul' } }],
  webServer: [
    {
      command: 'npm run start:test',
      cwd: '../server',
      url: `${API_URL}/health`,
      env: { DATABASE_URL, PORT: '4310', WEB_ORIGIN: WEB_URL },
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: 'npx next build && npx next start -p 4311',
      url: WEB_URL,
      env: { NEXT_PUBLIC_API_URL: API_URL },
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
