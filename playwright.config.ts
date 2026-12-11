import { defineConfig } from '@playwright/test'

// Test de fumée sur la version de production (npm run build d'abord) : le site s'ouvre et les sections clés marchent.
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173', viewport: { width: 1366, height: 800 } },
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
})
