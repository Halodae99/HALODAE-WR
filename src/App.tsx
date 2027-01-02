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
import { RankedToolsPage } from './features/ranked-tools/RankedToolsPage.tsx';
import { CommunityPage } from './features/community/CommunityPage.tsx';

const AppRoutes: React.FC = () => {
  const { loading, errorVi, reloadData } = useAppData();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#1cfb8c]/20 border-t-[#1cfb8c]" />
        <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#7f8e95]">
          Đang tải kho dữ liệu Tốc Chiến HALODAE WR...
        </p>
      </div>
    );
  }

  if (errorVi) {
    return (
      <div className="mx-auto max-w-md rounded border border-[#ff1c5c]/45 bg-[#0e1214] p-6 text-center">
        <p className="text-sm font-semibold text-[#ff1c5c]">{errorVi}</p>
        <button
          type="button"
          onClick={() => void reloadData()}
          className="mt-3 rounded bg-[#1cfb8c] px-4 py-2 font-mono text-xs font-black uppercase text-[#0c0f10]"
        >
          Thử tải lại
        </button>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<MatchAssistantPage />} />
      <Route path="/trong-tran" element={<MatchAssistantPage />} />
      <Route path="/meta" element={<MetaLabPage />} />
      <Route path="/ranked-tools" element={<RankedToolsPage />} />
      <Route path="/ranked-tools/:tool" element={<RankedToolsPage />} />
      <Route path="/tuong" element={<ChampionCatalogPage />} />
      <Route path="/tuong/:id" element={<ChampionDetailPage />} />
      <Route path="/bach-khoa" element={<EncyclopediaPage />} />
      <Route path="/cong-dong/builds" element={<CommunityPage mode="builds" />} />
      <Route path="/cong-dong/khac-che" element={<CommunityPage mode="counters" />} />
      <Route path="/random" element={<FunRandomPage />} />
      <Route path="/dong-bo" element={<SyncCenterPage />} />
      <Route path="*" element={<MatchAssistantPage />} />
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
