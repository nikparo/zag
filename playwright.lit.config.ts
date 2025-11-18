import { defineConfig } from "@playwright/test"
import baseConfig, { getWebServer } from "./playwright.config"

// Set default Lit framework
process.env.FRAMEWORK = process.env.FRAMEWORK || "lit"
const webServer = getWebServer()

export default defineConfig({
  ...baseConfig,

  webServer,
  use: {
    baseURL: webServer.url,
  },

  // Only test implemented Lit components
  testMatch: [
    "**/accordion.e2e.ts",
    "**/checkbox.e2e.ts",
    "**/collapsible.e2e.ts",
    "**/dialog.e2e.ts",
    "**/menu.e2e.ts",
    "**/menu-nested.e2e.ts",
    "**/menu-option.e2e.ts",
    "**/popover.e2e.ts",
    "**/radio-group.e2e.ts",
    "**/slider.e2e.ts",
    "**/switch.e2e.ts",
    "**/tabs.e2e.ts",
    "**/toggle-group.e2e.ts",
    "**/toggle.e2e.ts",
  ],
})
