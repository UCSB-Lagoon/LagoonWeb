import { defineConfig, devices } from "@playwright/test";

/**
 * Joining a "When are we free?" group from the web, on a phone, against a
 * stand-in for Supabase. Its own config because the Supabase URL is baked in
 * at build time. FREE_GROUP_API points it at another backend instead.
 */
const api = process.env.FREE_GROUP_API ?? "http://localhost:3115";

export default defineConfig({
  testDir: "./e2e", testMatch: /free-group\.spec\.ts/, workers: 1, reporter: "list",
  use: { baseURL: "http://localhost:3114", trace: "on-first-retry" },
  projects: [{
    name: "phone",
    use: { ...devices["Desktop Chrome"], viewport: { width: 393, height: 660 }, hasTouch: true, deviceScaleFactor: 2,
      channel: process.env.PW_CHANNEL },
  }],
  webServer: [
    ...(process.env.FREE_GROUP_API ? [] : [{
      command: "node e2e/stubs/free-group.mjs", port: 3115, reuseExistingServer: false,
    }]),
    {
      command: "npm run build && npx next start --port 3114",
      url: "http://localhost:3114", reuseExistingServer: false, timeout: 300_000,
      env: { NEXT_PUBLIC_SUPABASE_URL: api, NEXT_PUBLIC_SUPABASE_ANON_KEY: "placeholder-anon-key", NEXT_TELEMETRY_DISABLED: "1" },
    },
  ],
});
