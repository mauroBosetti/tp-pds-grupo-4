import 'dotenv/config'
import { defineConfig, devices } from '@playwright/test'

const DB_CTV = process.env.DATABASE_URL || 'postgresql://ctv:ctv@127.0.0.1:5432/ctv'
const DB_VUELOS = process.env.VUELOS_DATABASE_URL || 'postgresql://vuelos:vuelos@127.0.0.1:5433/vuelos'
export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
      },
    },
  ],
  webServer: [
    {
      // api-vuelos (Node, sin Docker)
      command: 'npm run dev',
      cwd: './packages/api-vuelos',
      port: 4000,
      stdout: 'pipe',
      env: { VUELOS_DATABASE_URL: DB_VUELOS, PORT: '4000' },
      reuseExistingServer: true,
      timeout: 120 * 1000,
    },
    {
      // ctv-backend: migra y arranca
      command: 'npx prisma migrate deploy && npm run dev',
      cwd: './packages/ctv-backend',
      port: 3000,
      stdout: 'pipe',
      env: {
        DATABASE_URL: DB_CTV,
        API_VUELOS_URL: 'http://127.0.0.1:4000',
        ADMIN1_NOMBRE: 'Admin Uno',
        ADMIN1_EMAIL: 'admin1@ctv.com',
        ADMIN1_PASSWORD: 'admin1234',
        ADMIN2_NOMBRE: 'Admin Dos',
        ADMIN2_EMAIL: 'admin2@ctv.com',
        ADMIN2_PASSWORD: 'admin1234',
        ADMIN3_NOMBRE: 'Admin Tres',
        ADMIN3_EMAIL: 'admin3@ctv.com',
        ADMIN3_PASSWORD: 'admin1234',
      },
      reuseExistingServer: true,
      timeout: 120 * 1000,
    },
    {
      // Vite
      command: 'npm run dev',
      cwd: './packages/ctv-frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: true,
      timeout: 120 * 1000,
    },
  ],
})