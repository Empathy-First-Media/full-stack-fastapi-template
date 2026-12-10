import { defineConfig, devices } from "@playwright/test"
import "dotenv/config"

const host = process.env.LOCALHOST
if (!process.env.PLAYWRIGHT_BASE_URL && !host) {
  throw new Error("LOCALHOST or PLAYWRIGHT_BASE_URL must be set")
}
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://${host}:5173`

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? "blob" : "html",
  use: { baseURL, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: "bun run dev", url: baseURL, reuseExistingServer: !process.env.CI,
  },
})
