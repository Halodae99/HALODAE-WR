import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const BUILD_ID = new Date().toISOString();

function emitBuildVersionPlugin(): Plugin {
  return {
    name: 'halodae-emit-build-version',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'build-version.json',
        source: JSON.stringify({ buildId: BUILD_ID }),
      });
    },
  };
}

export default defineConfig({
  base: '/HALODAE-WR/',
  define: {
    __APP_BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  plugins: [
    react(),
    tailwindcss(),
    emitBuildVersionPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      // Không precache data/*.json để dữ liệu tướng/trang bị luôn cập nhật tức thì qua mạng
      includeAssets: ['icon.svg'],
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
              cacheName: 'halodae-wr-data-v2',
              networkTimeoutSeconds: 4,
              fetchOptions: { cache: 'no-store' },
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
      },
    }),
  ],
});
