import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/HALODAE-WR/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'data/*.json'],
      manifest: {
        name: 'HALODAE WR — Trạm Nghiên Cứu & Trợ Lý Tốc Chiến',
        short_name: 'HALODAE WR',
        description:
          'Nghiên cứu sâu Chuẩn Meta & Hay Nhưng Độc Lạ, Trợ lý Cấm/Chọn & Trong trận, Cẩm nang dạy chơi 30 giây và Random Giải trí 100% Tiếng Việt.',
        theme_color: '#090d16',
        background_color: '#090d16',
        display: 'standalone',
        lang: 'vi',
        start_url: '/HALODAE-WR/',
        scope: '/HALODAE-WR/',
        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,svg}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/data\/.*\.json/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'halodae-wr-data-v1',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
      },
    }),
  ],
});
