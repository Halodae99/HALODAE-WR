import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App.tsx';
import './index.css';

// Kiểm tra ngay bản build mới nhất (vượt qua cache 10 phút của GitHub Pages & PWA Service Worker)
async function checkAndApplyLatestBuild(): Promise<void> {
  if (import.meta.env.DEV) return;
  try {
    const res = await fetch(
      `${import.meta.env.BASE_URL}build-version.json?t=${Date.now()}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return;
    const data = (await res.json()) as { buildId?: string };
    const remoteBuildId = data.buildId;
    if (!remoteBuildId || remoteBuildId === __APP_BUILD_ID__) return;

    const alreadyReloaded = window.sessionStorage.getItem('halodae_wr_reloaded_for');
    if (alreadyReloaded === remoteBuildId) return;
    window.sessionStorage.setItem('halodae_wr_reloaded_for', remoteBuildId);

    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
    }
    if ('caches' in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
    }
    window.location.reload();
  } catch {
    // Mất mạng thì dùng tiếp bản offline đã lưu
  }
}

// Tự động làm mới trang ngay khi có bản cập nhật PWA mới
if ('serviceWorker' in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });
}

void checkAndApplyLatestBuild();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    void checkAndApplyLatestBuild();
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
