import { defineConfig, devices } from "@playwright/test";

// Port berbeda dari `pnpm dev` (3000) supaya keduanya bisa jalan bersamaan.
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "e2e",
  reporter: "list",
  retries: 0,
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  // Build produksi sungguhan: NEXT_PUBLIC_* ditanam saat build, jadi diisi di sini.
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: BASE_URL,
    timeout: 300_000,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_WHATSAPP_NUMBER: "6281234567890",
      NEXT_PUBLIC_STORE_NAME: "Bumbu Rempah GenZ",
      NEXT_PUBLIC_SITE_URL: BASE_URL,
    },
  },
  projects: [
    {
      name: "hp-360",
      use: { ...devices["Pixel 5"], viewport: { width: 360, height: 740 } },
    },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
    },
  ],
});
