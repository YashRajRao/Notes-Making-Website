import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Only the public application shell is precached; no Firebase/API responses.
    VitePWA({
      manifest: false,
      registerType: 'prompt',
      workbox: {
        globPatterns: ['**/*.{js,css,html}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/__\//, /^\/api(?:\/|$)/],
        cleanupOutdatedCaches: true,
        // Exclude recovery even if the app's regular precache glob settings change.
        manifestTransforms: [async (entries) => ({
          manifest: entries.filter((entry) => !/(?:^|\/)api\/app-update\./.test(entry.url)),
          warnings: [],
        })],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
  optimizeDeps: {
    include: ['jspdf', 'date-fns'],
  },
})
