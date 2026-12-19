// Parcours par profil d'utilisateur (facultatif) : npm install puis npm run test:ux.
// Si Playwright ne peut pas télécharger son navigateur (réseau filtré), utilisez un Chrome déjà installé :
// CHROME_PATH=/usr/bin/google-chrome npm run test:ux
import { defineConfig } from '@playwright/test';

const PORT = 3123;
export default defineConfig({
  testDir: 'tests/ux',
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    ...(process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {}),
  },
  webServer: { command: `node server/app.mjs`, env: { PORT: String(PORT) }, url: `http://localhost:${PORT}`, reuseExistingServer: !process.env.CI },
});
