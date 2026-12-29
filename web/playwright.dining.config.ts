import { defineConfig, devices } from "@playwright/test";

/** Dining pages and /2027 on a phone, against saved UCSB pages: no test calls UCSB. */
export default defineConfig({
  testDir: "./e2e", testMatch: /(dining|incoming)\.spec\.ts/, workers: 1, reporter: "list",
  use: { baseURL: "http://localhost:3116", trace: "on-first-retry" },
  projects: [{
    name: "phone",
    use: { ...devices["Desktop Chrome"], viewport: { width: 393, height: 852 }, hasTouch: true, deviceScaleFactor: 2,
      channel: process.env.PW_CHANNEL },
  }],
  webServer: [
    { command: "node e2e/stubs/ucsb-dining.mjs", port: 3117, reuseExistingServer: false },
    {
      command: "npm run build && npx next start --port 3116",
      url: "http://localhost:3116", reuseExistingServer: false, timeout: 300_000,
      env: {
        UCSB_MENU_SOURCE: "http://localhost:3117/menu/day",
        NEXT_PUBLIC_SUPABASE_URL: "https://placeholder.supabase.co",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "placeholder-anon-key", NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
});
