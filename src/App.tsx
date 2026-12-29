import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppDataProvider, useAppData } from './shared/DataContext.tsx';
import { Layout } from './shared/Layout.tsx';
import { MatchAssistantPage } from './features/match-assistant/MatchAssistantPage.tsx';
import { MetaLabPage } from './features/meta-lab/MetaLabPage.tsx';
import { ChampionCatalogPage } from './features/champion-guide/ChampionCatalogPage.tsx';
import { ChampionDetailPage } from './features/champion-guide/ChampionDetailPage.tsx';
import { FunRandomPage } from './features/fun-random/FunRandomPage.tsx';
import { EncyclopediaPage } from './features/encyclopedia/EncyclopediaPage.tsx';
import { SyncCenterPage } from './features/sync-center/SyncCenterPage.tsx';

const AppRoutes: React.FC = () => {
  const { loading, errorVi, reloadData } = useAppData();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-400/20 border-t-amber-400" />
        <p className="text-sm font-semibold text-slate-300">
          Đang tải kho dữ liệu Tốc Chiến HALODAE WR...
        </p>
      </div>
    );
  }

  if (errorVi) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-rose-500/35 bg-rose-500/10 p-6 text-center">
        <p className="text-sm font-semibold text-rose-200">{errorVi}</p>
        <button
          type="button"
          onClick={() => void reloadData()}
          className="mt-3 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950"
        >
          Thử tải lại
        </button>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<MatchAssistantPage />} />
      <Route path="/meta" element={<MetaLabPage />} />
      <Route path="/tuong" element={<ChampionCatalogPage />} />
      <Route path="/tuong/:id" element={<ChampionDetailPage />} />
      <Route path="/bach-khoa" element={<EncyclopediaPage />} />
      <Route path="/random" element={<FunRandomPage />} />
      <Route path="/dong-bo" element={<SyncCenterPage />} />
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <HashRouter>
      <AppDataProvider>
        <Layout>
          <AppRoutes />
        </Layout>
      </AppDataProvider>
    </HashRouter>
  );
};

export default App;
