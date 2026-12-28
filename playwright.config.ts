import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";

export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  timeout: 90000,
  expect: { timeout: 15000 },
  webServer: process.env.E2E_URL ? undefined : {
    command: "npm run start -- -p 3205 -H 127.0.0.1",
    url: "http://localhost:3205/sign-in",
    env: {
      BETTER_AUTH_URL: "http://localhost:3205",
      BETTER_AUTH_SECRET: randomUUID() + randomUUID(),
      DATABASE_URL: "",
    },
  },
  use: {
    baseURL: process.env.E2E_URL || "http://localhost:3205",
    channel: process.env.CHROME_CHANNEL,
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 }, hasTouch: true } },
  ],
});
