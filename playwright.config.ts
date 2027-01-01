import { defineConfig, type Project } from '@playwright/test';

const PORT = 4173;
const browsers = ['chromium', 'firefox', 'webkit'] as const;
const screens = [
  { name: 'portrait', viewport: { width: 390, height: 844 }, hasTouch: true },
  { name: 'landscape', viewport: { width: 844, height: 390 }, hasTouch: true },
  { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];

const projects: Project[] = browsers.flatMap((browserName) =>
  screens.map(({ name, viewport, hasTouch }) => ({
    name: `${browserName}-${name}`,
    use: { browserName, viewport, hasTouch },
  })),
);

export default defineConfig({
  testDir: './e2e',
  timeout: 150_000,
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${PORT}`, locale: 'ru-RU' },
  projects,
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
