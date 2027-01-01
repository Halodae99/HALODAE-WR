import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  UpcomingChampion,
  UpcomingChampionsData,
} from '../core/types/index.ts';
import type { GameEncyclopediaData } from '../core/types/encyclopedia.ts';
import type { WrMetaHistory30dData, WrMetaRankedData } from '../core/ranked-tools/types.ts';
import type { RuneSpellFingerprintsData } from '../core/types/tactics.ts';
import type { MatchupsData } from '../core/types/matchups.ts';
import type { DeepGuidesData } from '../core/types/deep-guide.ts';
import type {
  DevicePresetId,
  GridCalibration,
  ItemFingerprintsData,
  MatchTelemetryRecord,
  PostMatchFeedback,
  ScanCorrectionEntry,
  VisualFingerprintsData,
} from '../core/types/scanner.ts';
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
import {
  applyMatchCorrection,
  loadTelemetryStore,
  saveDeviceCalibration,
  saveTesterName,
  submitPostMatchFeedback,
  upsertMatchTelemetry,
  type TelemetryStoreState,
} from '../core/storage/match-history.ts';
import { type TelemetrySyncSummary } from '../core/storage/github-telemetry-sync.ts';
import { flushPendingTelemetryToSupabase } from '../core/storage/supabase-telemetry-sync.ts';

export const GITHUB_TOKEN_STORAGE_KEY = 'halodae_wr_github_pat_local';

export interface AppDataContextValue {
  loading: boolean;
  errorVi: string | null;
  dictionary: DictionaryData | null;
  metaCn: MetaCnData | null;
  builds: BuildsWrMetaData | null;
  mechanics: MechanicsWikiData | null;
  quickGuides: QuickGuidesData | null;
  syncStatus: SyncStatusData | null;
  visualFingerprints: VisualFingerprintsData | null;
  itemFingerprints: ItemFingerprintsData | null;
  runeSpellFingerprints: RuneSpellFingerprintsData | null;
  encyclopedia: GameEncyclopediaData | null;
  wrmetaRanked: WrMetaRankedData | null;
  wrmetaHistory30d: WrMetaHistory30dData | null;
  matchups: MatchupsData | null;
  deepGuides: DeepGuidesData | null;
  upcomingChampions: UpcomingChampion[];
  upcomingChampionMap: Map<string, UpcomingChampion>;
  championMap: Map<string, Champion>;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
  personalLab: PersonalLabState;
  telemetryStore: TelemetryStoreState;
  pendingTelemetryCount: number;
  telemetrySyncing: boolean;
  lastTelemetrySyncVi: string | null;
  activeMatchChampionId: string | null;
  setActiveMatchChampionId: (id: string | null) => void;
  feedbackModalOpen: boolean;
  feedbackModalContext: { matchId?: string; presetId?: DevicePresetId };
  openFeedbackModal: (ctx?: { matchId?: string; presetId?: DevicePresetId }) => void;
  closeFeedbackModal: () => void;
  upsertPlaybook: (pb: PersonalPlaybook) => void;
  removePlaybook: (id: string) => void;
  upsertGuideOverride: (ov: PersonalGuideOverride) => void;
  restoreOriginalGuide: (championId: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => ImportResult;
  updateTesterName: (name: string) => void;
  saveCalibration: (cal: GridCalibration) => void;
  recordMatchTelemetry: (record: MatchTelemetryRecord) => void;
  recordMatchCorrection: (matchId: string, correction: ScanCorrectionEntry) => void;
  sendPostMatchFeedback: (
    input: Omit<PostMatchFeedback, 'id' | 'submittedAt' | 'syncState'>,
  ) => { ok: boolean; errorVi?: string; feedback?: PostMatchFeedback };
  flushTelemetryNow: () => Promise<TelemetrySyncSummary>;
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
  const [visualFingerprints, setVisualFingerprints] = useState<VisualFingerprintsData | null>(null);
  const [itemFingerprints, setItemFingerprints] = useState<ItemFingerprintsData | null>(null);
  const [runeSpellFingerprints, setRuneSpellFingerprints] = useState<RuneSpellFingerprintsData | null>(null);
  const [encyclopedia, setEncyclopedia] = useState<GameEncyclopediaData | null>(null);
  const [wrmetaRanked, setWrmetaRanked] = useState<WrMetaRankedData | null>(null);
  const [wrmetaHistory30d, setWrmetaHistory30d] = useState<WrMetaHistory30dData | null>(null);
  const [matchups, setMatchups] = useState<MatchupsData | null>(null);
  const [deepGuides, setDeepGuides] = useState<DeepGuidesData | null>(null);
  const [upcomingChampions, setUpcomingChampions] = useState<UpcomingChampion[]>([]);
  const [personalLab, setPersonalLab] = useState<PersonalLabState>(() =>
    loadPersonalLab(window.localStorage),
  );
  const [telemetryStore, setTelemetryStore] = useState<TelemetryStoreState>(() =>
    loadTelemetryStore(window.localStorage),
  );
  const [telemetrySyncing, setTelemetrySyncing] = useState(false);
  const [lastTelemetrySyncVi, setLastTelemetrySyncVi] = useState<string | null>(null);
  const [activeMatchChampionId, setActiveMatchChampionId] = useState<string | null>(null);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [feedbackModalContext, setFeedbackModalContext] = useState<{
    matchId?: string;
    presetId?: DevicePresetId;
  }>({});

  const reloadData = async () => {
    setLoading(true);
    setErrorVi(null);
    const base = import.meta.env.BASE_URL;
    const cacheBust = `?t=${Date.now()}`;
    const noCache: RequestInit = { cache: 'no-store' };
    try {
      const [dict, meta, blds, mech, guides, status, fps, itemFps, enc, rsFps, mch, deepG, upcoming, wrRanked, wrHist30d] = await Promise.all([
        fetch(`${base}data/dictionary.json${cacheBust}`, noCache).then((r) => r.json() as Promise<DictionaryData>),
        fetch(`${base}data/meta-cn.json${cacheBust}`, noCache).then((r) => r.json() as Promise<MetaCnData>),
        fetch(`${base}data/builds-wrmeta.json${cacheBust}`, noCache).then((r) => r.json() as Promise<BuildsWrMetaData>),
        fetch(`${base}data/mechanics-wiki.json${cacheBust}`, noCache).then((r) => r.json() as Promise<MechanicsWikiData>),
        fetch(`${base}data/quick-guides.json${cacheBust}`, noCache).then((r) => r.json() as Promise<QuickGuidesData>),
        fetch(`${base}data/sync-status.json${cacheBust}`, noCache).then((r) => r.json() as Promise<SyncStatusData>),
        fetch(`${base}data/visual-fingerprints.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<VisualFingerprintsData>) : null))
          .catch(() => null),
        fetch(`${base}data/item-fingerprints.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<ItemFingerprintsData>) : null))
          .catch(() => null),
        fetch(`${base}data/game-encyclopedia.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<GameEncyclopediaData>) : null))
          .catch(() => null),
        fetch(`${base}data/rune-spell-fingerprints.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<RuneSpellFingerprintsData>) : null))
          .catch(() => null),
        fetch(`${base}data/matchups.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<MatchupsData>) : null))
          .catch(() => null),
        fetch(`${base}data/deep-guides.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<DeepGuidesData>) : null))
          .catch(() => null),
        fetch(`${base}data/upcoming-champions.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<UpcomingChampionsData>) : null))
          .catch(() => null),
        fetch(`${base}data/wrmeta-ranked.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<WrMetaRankedData>) : null))
          .catch(() => null),
        fetch(`${base}data/wrmeta-history-30d.json${cacheBust}`, noCache)
          .then((r) => (r.ok ? (r.json() as Promise<WrMetaHistory30dData>) : null))
          .catch(() => null),
      ]);
      setDictionary(dict);
      setMetaCn(meta);
      setBuilds(blds);
      setMechanics(mech);
      setQuickGuides(guides);
      setSyncStatus(status);
      setVisualFingerprints(fps);
      setItemFingerprints(itemFps);
      setEncyclopedia(enc);
      setRuneSpellFingerprints(rsFps);
      setMatchups(mch);
      setDeepGuides(deepG);
      setUpcomingChampions(upcoming?.champions ?? []);
      setWrmetaRanked(wrRanked);
      setWrmetaHistory30d(wrHist30d);
    } catch {
      setErrorVi(
        'Không thể tải dữ liệu hợp nhất. Hãy đảm bảo tệp dữ liệu trong public/data/ đã được đồng bộ.',
      );
    } finally {
      setLoading(false);
    }
  };

  const flushTelemetryNow = useCallback(async (): Promise<TelemetrySyncSummary> => {
    setTelemetrySyncing(true);
    try {
      const res = await flushPendingTelemetryToSupabase({
        storage: window.localStorage,
      });
      setTelemetryStore(loadTelemetryStore(window.localStorage));
      if (res.pushedMatches > 0 || res.pushedFeedbacks > 0) {
        setLastTelemetrySyncVi(
          `Đã tự động gửi ${res.pushedMatches} trận & ${res.pushedFeedbacks} góp ý thẳng lên Server Web cho Antigravity!`,
        );
      } else if (res.failedCount > 0) {
        setLastTelemetrySyncVi(
          `Tạm chưa gửi được ${res.failedCount} mục do mất mạng — đã lưu hàng đợi tự gửi bù.`,
        );
      }
      return res;
    } finally {
      setTelemetrySyncing(false);
    }
  }, []);

  useEffect(() => {
    void reloadData();
    void flushTelemetryNow();
    const onOnline = () => {
      void flushTelemetryNow();
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [flushTelemetryNow]);

  const championMap = useMemo(
    () => new Map((dictionary?.champions ?? []).map((c) => [c.id, c])),
    [dictionary],
  );
  const upcomingChampionMap = useMemo(
    () => new Map(upcomingChampions.map((c) => [c.id, c])),
    [upcomingChampions],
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

  const pendingTelemetryCount = useMemo(() => {
    const pm = telemetryStore.matches.filter((m) => m.syncState !== 'synced').length;
    const pf = telemetryStore.feedbacks.filter((f) => f.syncState !== 'synced').length;
    return pm + pf;
  }, [telemetryStore]);

  const value: AppDataContextValue = {
    loading,
    errorVi,
    dictionary,
    metaCn,
    builds,
    mechanics,
    quickGuides,
    syncStatus,
    visualFingerprints,
    itemFingerprints,
    runeSpellFingerprints,
    encyclopedia,
    wrmetaRanked,
    wrmetaHistory30d,
    matchups,
    deepGuides,
    upcomingChampions,
    upcomingChampionMap,
    championMap,
    itemMap,
    runeMap,
    spellMap,
    personalLab,
    telemetryStore,
    pendingTelemetryCount,
    telemetrySyncing,
    lastTelemetrySyncVi,
    activeMatchChampionId,
    setActiveMatchChampionId,
    feedbackModalOpen,
    feedbackModalContext,
    openFeedbackModal: (ctx) => {
      if (ctx) setFeedbackModalContext(ctx);
      setFeedbackModalOpen(true);
    },
    closeFeedbackModal: () => setFeedbackModalOpen(false),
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
    updateTesterName: (name) =>
      setTelemetryStore(saveTesterName(window.localStorage, name)),
    saveCalibration: (cal) =>
      setTelemetryStore(saveDeviceCalibration(window.localStorage, cal)),
    recordMatchTelemetry: (record) => {
      setTelemetryStore(upsertMatchTelemetry(window.localStorage, record));
      void flushTelemetryNow();
    },
    recordMatchCorrection: (matchId, correction) => {
      applyMatchCorrection(window.localStorage, matchId, correction);
      setTelemetryStore(loadTelemetryStore(window.localStorage));
      void flushTelemetryNow();
    },
    sendPostMatchFeedback: (input) => {
      const res = submitPostMatchFeedback(window.localStorage, input);
      if (res.ok) {
        setTelemetryStore(loadTelemetryStore(window.localStorage));
        void flushTelemetryNow();
      }
      return res;
    },
    flushTelemetryNow,
    reloadData,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData phải được dùng bên trong AppDataProvider');
  return ctx;
}
