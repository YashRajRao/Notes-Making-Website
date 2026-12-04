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
        globIgnores: ['**/jspdf*', '**/html2canvas*', '**/purify*'],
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
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('firebase') || id.includes('@firebase')) return 'vendor-firebase';
          if (id.includes('framer-motion') || id.includes('motion-dom')) return 'vendor-motion';
          if (id.includes('react-icons')) return 'vendor-icons';
          return undefined;
        },
      },
    },
  },
})
