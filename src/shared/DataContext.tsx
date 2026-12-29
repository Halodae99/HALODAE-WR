import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type {
  BuildsWrMetaData,
  Champion,
  DictionaryData,
  Item,
  MechanicsWikiData,
  MetaCnData,
  PersonalGuideOverride,
  PersonalLabState,
  PersonalPlaybook,
  QuickGuidesData,
  Rune,
  SummonerSpell,
  SyncStatusData,
} from '../core/types/index.ts';
import {
  deletePlaybook,
  exportPersonalBackup,
  importPersonalBackup,
  loadPersonalLab,
  resetGuideOverride,
  saveGuideOverride,
  savePlaybook,
  type ImportResult,
} from '../core/storage/index.ts';

export interface AppDataContextValue {
  loading: boolean;
  errorVi: string | null;
  dictionary: DictionaryData | null;
  metaCn: MetaCnData | null;
  builds: BuildsWrMetaData | null;
  mechanics: MechanicsWikiData | null;
  quickGuides: QuickGuidesData | null;
  syncStatus: SyncStatusData | null;
  championMap: Map<string, Champion>;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
  personalLab: PersonalLabState;
  activeMatchChampionId: string | null;
  setActiveMatchChampionId: (id: string | null) => void;
  upsertPlaybook: (pb: PersonalPlaybook) => void;
  removePlaybook: (id: string) => void;
  upsertGuideOverride: (ov: PersonalGuideOverride) => void;
  restoreOriginalGuide: (championId: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => ImportResult;
  reloadData: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [errorVi, setErrorVi] = useState<string | null>(null);
  const [dictionary, setDictionary] = useState<DictionaryData | null>(null);
  const [metaCn, setMetaCn] = useState<MetaCnData | null>(null);
  const [builds, setBuilds] = useState<BuildsWrMetaData | null>(null);
  const [mechanics, setMechanics] = useState<MechanicsWikiData | null>(null);
  const [quickGuides, setQuickGuides] = useState<QuickGuidesData | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatusData | null>(null);
  const [personalLab, setPersonalLab] = useState<PersonalLabState>(() =>
    loadPersonalLab(window.localStorage),
  );
  const [activeMatchChampionId, setActiveMatchChampionId] = useState<string | null>(null);

  const reloadData = async () => {
    setLoading(true);
    setErrorVi(null);
    const base = import.meta.env.BASE_URL;
    const cacheBust = `?t=${Date.now()}`;
    try {
      const [dict, meta, blds, mech, guides, status] = await Promise.all([
        fetch(`${base}data/dictionary.json${cacheBust}`).then((r) => r.json() as Promise<DictionaryData>),
        fetch(`${base}data/meta-cn.json${cacheBust}`).then((r) => r.json() as Promise<MetaCnData>),
        fetch(`${base}data/builds-wrmeta.json${cacheBust}`).then((r) => r.json() as Promise<BuildsWrMetaData>),
        fetch(`${base}data/mechanics-wiki.json${cacheBust}`).then((r) => r.json() as Promise<MechanicsWikiData>),
        fetch(`${base}data/quick-guides.json${cacheBust}`).then((r) => r.json() as Promise<QuickGuidesData>),
        fetch(`${base}data/sync-status.json${cacheBust}`).then((r) => r.json() as Promise<SyncStatusData>),
      ]);
      setDictionary(dict);
      setMetaCn(meta);
      setBuilds(blds);
      setMechanics(mech);
      setQuickGuides(guides);
      setSyncStatus(status);
    } catch {
      setErrorVi(
        'Không thể tải dữ liệu hợp nhất. Hãy đảm bảo tệp dữ liệu trong public/data/ đã được đồng bộ.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reloadData();
  }, []);

  const championMap = useMemo(
    () => new Map((dictionary?.champions ?? []).map((c) => [c.id, c])),
    [dictionary],
  );
  const itemMap = useMemo(
    () => new Map((dictionary?.items ?? []).map((i) => [i.id, i])),
    [dictionary],
  );
  const runeMap = useMemo(
    () => new Map((dictionary?.runes ?? []).map((r) => [r.id, r])),
    [dictionary],
  );
  const spellMap = useMemo(
    () => new Map((dictionary?.spells ?? []).map((s) => [s.id, s])),
    [dictionary],
  );

  const value: AppDataContextValue = {
    loading,
    errorVi,
    dictionary,
    metaCn,
    builds,
    mechanics,
    quickGuides,
    syncStatus,
    championMap,
    itemMap,
    runeMap,
    spellMap,
    personalLab,
    activeMatchChampionId,
    setActiveMatchChampionId,
    upsertPlaybook: (pb) => setPersonalLab(savePlaybook(window.localStorage, pb)),
    removePlaybook: (id) => setPersonalLab(deletePlaybook(window.localStorage, id)),
    upsertGuideOverride: (ov) => setPersonalLab(saveGuideOverride(window.localStorage, ov)),
    restoreOriginalGuide: (champId) =>
      setPersonalLab(resetGuideOverride(window.localStorage, champId)),
    exportBackupJson: () => exportPersonalBackup(window.localStorage),
    importBackupJson: (raw) => {
      const res = importPersonalBackup(window.localStorage, raw);
      if (res.ok) {
        setPersonalLab(loadPersonalLab(window.localStorage));
      }
      return res;
    },
    reloadData,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData phải được dùng bên trong AppDataProvider');
  return ctx;
}
