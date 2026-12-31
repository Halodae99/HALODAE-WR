import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import type { ChampionRole, LaneId, ThreatTag } from '../../core/types/index.ts';
import type { LiveMatchState, ScannedPlayerStats } from '../../core/types/tactics.ts';
import type { AutoTestMatrixResult } from '../../core/types/combat-sim.ts';
import { isChampionTaken, recommendDraftPicks } from '../../core/draft-engine/index.ts';
import { recommendInGameCounters } from '../../core/counter-engine/index.ts';
import { evaluateStaticMatchScorecard } from '../../core/static-scorer/index.ts';
import {
  determineGamePhase,
  inferEnemyPlaystyleDirections,
} from '../../core/tactics-engine/live-state-parser.ts';
import { detectDeviceKind } from '../../core/storage/match-history.ts';
import { searchChampions, searchItems } from '../../core/search/index.ts';
import type {
  DevicePresetId,
  GridCalibration,
  MatchTelemetryRecord,
  ScanCorrectionEntry,
  ScreenshotScanResult,
} from '../../core/types/scanner.ts';
import { ScreenshotScannerPanel } from './ScreenshotScannerPanel.tsx';
import { StaticScorecardView } from './StaticScorecardView.tsx';
import { TacticalSimulatorPanel } from './TacticalSimulatorPanel.tsx';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import {
  ITEM_CLASS_VI,
  LANE_MAP_VI,
  LANES_VI,
  ROLES_VI,
  THREAT_OPTIONS_VI,
} from '../../shared/constants-vi.ts';

type AssistantTab = 'draft' | 'ingame';

export const MatchAssistantPage: React.FC = () => {
  const {
    dictionary,
    metaCn,
    builds,
    matchups,
    itemFingerprints,
    championMap,
    itemMap,
    activeMatchChampionId,
    setActiveMatchChampionId,
    telemetryStore,
    recordMatchTelemetry,
    recordMatchCorrection,
    openFeedbackModal,
  } = useAppData();

  const [tab, setTab] = useState<AssistantTab>('draft');
  const [currentMatchId, setCurrentMatchId] = useState<string | undefined>(undefined);
  const [activePresetId, setActivePresetId] = useState<DevicePresetId>('ipad_landscape');

  // === TRẠNG THÁI CẤM / CHỌN ===
  const [userLane, setUserLane] = useState<LaneId>('mid');
  const [allyIds, setAllyIds] = useState<string[]>([]);
  const [enemyIds, setEnemyIds] = useState<string[]>([]);
  const [enemyLaneId, setEnemyLaneId] = useState<string | undefined>(undefined);
  const [pickerTarget, setPickerTarget] = useState<'ally' | 'enemy' | 'mychamp' | null>(null);
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerLane, setPickerLane] = useState<LaneId | 'all'>('all');

  // === TRẠNG THÁI TRONG TRẬN & HIỆN TRẠNG TRẬN ĐẤU ===
  const [selectedRole, setSelectedRole] = useState<ChampionRole | null>(null);
  const [selectedThreats, setSelectedThreats] = useState<ThreatTag[]>([]);
  const [dismissedAutoThreats, setDismissedAutoThreats] = useState<ThreatTag[]>([]);
  const [enemyItemIds, setEnemyItemIds] = useState<string[]>([]);
  const [allyScannedItemIds, setAllyScannedItemIds] = useState<string[]>([]);
  const [scannedEnemyItemNames, setScannedEnemyItemNames] = useState<string[]>([]);
  const [liveState, setLiveState] = useState<LiveMatchState | null>(null);
  const [liveStateFromScan, setLiveStateFromScan] = useState(false);
  const [latestAutoMatrix, setLatestAutoMatrix] = useState<AutoTestMatrixResult | null>(null);
  const [itemQuery, setItemQuery] = useState('');

  const draftResult = useMemo(() => {
    if (!dictionary || !metaCn || !builds) return null;
    return recommendDraftPicks({
      input: {
        userLane,
        allyChampionIds: allyIds,
        enemyChampionIds: enemyIds,
        enemyLaneChampionId: enemyLaneId,
        rankTier: 'diamond_plus',
      },
      champions: dictionary.champions,
      metaCn,
      builds,
      matchups,
      limit: 8,
    });
  }, [dictionary, metaCn, builds, matchups, userLane, allyIds, enemyIds, enemyLaneId]);

  const activeChampion = activeMatchChampionId
    ? championMap.get(activeMatchChampionId) ?? null
    : null;

  const staticScorecard = useMemo(() => {
    if (!dictionary || !metaCn || !builds) return null;
    const fullAllies =
      activeMatchChampionId && !allyIds.includes(activeMatchChampionId) && allyIds.length < 5
        ? [activeMatchChampionId, ...allyIds]
        : allyIds;
    return evaluateStaticMatchScorecard({
      allyChampionIds: fullAllies,
      enemyChampionIds: enemyIds,
      champions: dictionary.champions,
      metaCn,
      builds,
      matchups,
      rankTier: 'diamond_plus',
    });
  }, [dictionary, metaCn, builds, matchups, allyIds, enemyIds, activeMatchChampionId]);

  const handleScanApplied = ({
    result,
    calibration,
  }: {
    result: ScreenshotScanResult;
    calibration: GridCalibration;
  }) => {
    setActivePresetId(calibration.presetId);
    const scannedAllies =
      result.screenMode === 'champ_select'
        ? result.allyChampionIds.slice(0, 4)
        : result.allyChampionIds.slice(0, 5);
    const scannedEnemies = result.enemyChampionIds.slice(0, 5);
    setAllyIds(scannedAllies);
    setEnemyIds(scannedEnemies);

    if (result.screenMode === 'scoreboard' && result.allyChampionIds[0]) {
      setActiveMatchChampionId(result.allyChampionIds[0]);
    }

    const rawScannedItems = result.detectedEnemyItemIds ?? [];
    const knownScannedItemIds = rawScannedItems.filter((id) => itemMap.has(id));
    setEnemyItemIds(knownScannedItemIds);
    setAllyScannedItemIds(result.detectedAllyItemIds ?? []);
    const scannedNames = Array.from(
      new Set(
        (result.enemyItemRows ?? []).flatMap((row) => row.items.map((it) => it.nameVi)),
      ),
    );
    setScannedEnemyItemNames(scannedNames);
    setSelectedThreats([]);
    setDismissedAutoThreats([]);
    setLatestAutoMatrix(null);

    if (result.liveState) {
      setLiveState(result.liveState);
      setLiveStateFromScan(true);
    } else {
      setLiveState(null);
      setLiveStateFromScan(false);
    }

    if (dictionary && metaCn && builds) {
      const card = evaluateStaticMatchScorecard({
        allyChampionIds: result.allyChampionIds,
        enemyChampionIds: scannedEnemies,
        champions: dictionary.champions,
        metaCn,
        builds,
        matchups,
      });

      const nowIso = new Date().toISOString();
      const matchId = `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setCurrentMatchId(matchId);

      const record: MatchTelemetryRecord = {
        id: matchId,
        createdAt: nowIso,
        updatedAt: nowIso,
        patch: dictionary.patch,
        testerName: telemetryStore.testerName || 'HaloDae',
        deviceKind: detectDeviceKind(navigator.userAgent, navigator.maxTouchPoints ?? 0),
        screenResolution: `${window.screen.width}x${window.screen.height}`,
        screenMode: result.screenMode,
        calibration,
        userLane,
        userChampionId: activeMatchChampionId ?? result.allyChampionIds[0] ?? null,
        rawScannedAllyIds: result.allyChampionIds,
        rawScannedEnemyIds: scannedEnemies,
        allyChampionIds: result.allyChampionIds,
        enemyChampionIds: scannedEnemies,
        enemyItemIds: rawScannedItems.length > 0 ? rawScannedItems : enemyItemIds,
        scanCorrections: [],
        averageScanConfidence: result.averageConfidence,
        scorecard: card,
        matchOutcome: 'unknown',
        syncState: 'pending',
      };
      recordMatchTelemetry(record);
    }
  };

  const handleEnemyItemsUpdated = (
    detectedItemIds: string[],
    _inferredThreats: ThreatTag[],
  ) => {
    setEnemyItemIds(detectedItemIds.filter((id) => itemMap.has(id)));
    setLiveState((prev) => {
      if (!prev) return prev;
      const keepSet = new Set(detectedItemIds);
      return {
        ...prev,
        players: prev.players.map((p) =>
          p.team === 'enemy'
            ? { ...p, itemIds: p.itemIds.filter((id) => keepSet.has(id)) }
            : p,
        ),
      };
    });
  };

  const handleSlotManualCorrected = (
    correction: ScanCorrectionEntry,
    nextAllyIds: string[],
    nextEnemyIds: string[],
  ) => {
    setAllyIds(nextAllyIds);
    setEnemyIds(nextEnemyIds);
    setLiveState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        players: prev.players.map((p) =>
          p.team === correction.team && p.slotIndex === correction.slotIndex
            ? { ...p, championId: correction.toChampionId }
            : p,
        ),
      };
    });
    if (currentMatchId) {
      recordMatchCorrection(currentMatchId, correction);
    }
  };

  // Tổng hợp Hiện Trạng Trận Đấu: dùng dữ liệu quét thật nếu có, hoặc dựng sẵn từ đội hình vừa chọn tay
  const effectiveLiveState = useMemo<LiveMatchState | null>(() => {
    if (liveState) return liveState;
    const fullAllies =
      activeMatchChampionId && !allyIds.includes(activeMatchChampionId) && allyIds.length < 5
        ? [activeMatchChampionId, ...allyIds]
        : allyIds;
    if (fullAllies.length === 0 && enemyIds.length === 0) return null;

    const players: ScannedPlayerStats[] = [];
    for (let i = 0; i < 5; i++) {
      players.push({
        team: 'ally',
        slotIndex: i,
        championId: fullAllies[i] ?? null,
        level: fullAllies[i] ? 8 : null,
        kills: fullAllies[i] ? 0 : null,
        deaths: fullAllies[i] ? 0 : null,
        assists: fullAllies[i] ? 0 : null,
        gold: fullAllies[i] ? 5000 : null,
        keystoneId: null,
        spellIds: fullAllies[i] ? ['flash'] : [],
        itemIds: [],
      });
    }
    for (let i = 0; i < 5; i++) {
      players.push({
        team: 'enemy',
        slotIndex: i,
        championId: enemyIds[i] ?? null,
        level: enemyIds[i] ? 8 : null,
        kills: enemyIds[i] ? 0 : null,
        deaths: enemyIds[i] ? 0 : null,
        assists: enemyIds[i] ? 0 : null,
        gold: enemyIds[i] ? 5000 : null,
        keystoneId: null,
        spellIds: enemyIds[i] ? ['flash'] : [],
        itemIds: [],
      });
    }

    const { phase, phaseLabelVi } = determineGamePhase(null, 8, 5000);
    return {
      matchTimeSec: null,
      matchTimeText: null,
      phase,
      phaseLabelVi,
      allyTotalKills: 0,
      enemyTotalKills: 0,
      allyTotalGold: fullAllies.length * 5000,
      enemyTotalGold: enemyIds.length * 5000,
      goldDiff: (fullAllies.length - enemyIds.length) * 5000,
      players,
    };
  }, [liveState, allyIds, enemyIds, activeMatchChampionId]);

  // 2A TỰ ĐỘNG PHÂN TÍCH HƯỚNG ĐÁNH CỦA ĐỊCH từ chất tướng + trang bị + ngọc + KDA!
  const hasEnemyContext =
    enemyIds.length > 0 ||
    enemyItemIds.length > 0 ||
    Boolean(effectiveLiveState?.players.some((p) => p.team === 'enemy' && p.championId));

  const autoInferredThreats = useMemo(() => {
    if (!dictionary || !hasEnemyContext) return [];
    const enemyPlayers =
      effectiveLiveState?.players.filter((p) => p.team === 'enemy') ?? [];
    return inferEnemyPlaystyleDirections({
      enemyChampionIds: enemyIds,
      enemyItemIds,
      enemyPlayers,
      champions: dictionary.champions,
      items: dictionary.items,
      itemFingerprints: itemFingerprints?.items ?? [],
    });
  }, [dictionary, hasEnemyContext, enemyIds, enemyItemIds, effectiveLiveState, itemFingerprints]);

  const autoThreatMap = useMemo(
    () => new Map(autoInferredThreats.map((x) => [x.threat, x])),
    [autoInferredThreats],
  );

  const effectiveSelectedThreats = useMemo(() => {
    const activeAuto = autoInferredThreats
      .map((x) => x.threat)
      .filter((t) => !dismissedAutoThreats.includes(t));
    return Array.from(new Set([...selectedThreats, ...activeAuto]));
  }, [selectedThreats, autoInferredThreats, dismissedAutoThreats]);

  const counterResult = useMemo(() => {
    if (!dictionary) return null;
    return recommendInGameCounters(
      {
        userChampion: activeChampion,
        userRole: activeChampion ? null : selectedRole,
        selectedThreats: effectiveSelectedThreats,
        enemyItemIds,
      },
      dictionary.items,
    );
  }, [dictionary, activeChampion, selectedRole, effectiveSelectedThreats, enemyItemIds]);

  const filteredPickerChampions = useMemo(() => {
    if (!dictionary) return [];
    const byQuery = searchChampions(dictionary.champions, pickerQuery);
    if (pickerLane === 'all') return byQuery;
    return byQuery.filter((c) => c.primaryLanes.includes(pickerLane));
  }, [dictionary, pickerQuery, pickerLane]);

  const enemyThreatItems = useMemo(() => {
    if (!dictionary) return [];
    const signalItems = dictionary.items.filter(
      (i) => i.category === 'completed' && i.enemyThreatSignals && i.enemyThreatSignals.length > 0,
    );
    return itemQuery.trim() ? searchItems(signalItems, itemQuery) : signalItems;
  }, [dictionary, itemQuery]);

  if (!dictionary || !metaCn || !builds) {
    return (
      <div className="rounded border border-[#263036] bg-[#0e1214]/60 p-6 text-center text-sm text-slate-400">
        Đang tải dữ liệu trận đấu...
      </div>
    );
  }

  const handlePickChampion = (champId: string) => {
    if (pickerTarget === 'mychamp') {
      setActiveMatchChampionId(champId);
      setSelectedRole(null);
      setPickerTarget(null);
      setPickerQuery('');
      return;
    }
    if (isChampionTaken(champId, allyIds, enemyIds)) return;
    if (pickerTarget === 'ally' && allyIds.length < 4) {
      setAllyIds((prev) => [...prev, champId]);
    } else if (pickerTarget === 'enemy' && enemyIds.length < 5) {
      setEnemyIds((prev) => [...prev, champId]);
      if (!enemyLaneId) {
        const c = championMap.get(champId);
        if (c?.primaryLanes.includes(userLane)) {
          setEnemyLaneId(champId);
        }
      }
    }
    setPickerTarget(null);
    setPickerQuery('');
  };

  const toggleThreat = (t: ThreatTag) => {
    if (autoThreatMap.has(t)) {
      if (dismissedAutoThreats.includes(t)) {
        setDismissedAutoThreats((prev) => prev.filter((x) => x !== t));
      } else {
        setDismissedAutoThreats((prev) => [...prev, t]);
        setSelectedThreats((prev) => prev.filter((x) => x !== t));
      }
      return;
    }
    setSelectedThreats((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
    );
  };

  const toggleEnemyItem = (id: string) => {
    setEnemyItemIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <div className="space-y-4">
      {/* Thanh tiêu đề & chuyển nhanh Cấm/Chọn <-> Trong Trận chuẩn WR-Meta HUD */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-col gap-3 border-b border-[#263036] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              01 / CHIẾN THUẬT TRỰC TIẾP · CẤM CHỌN &amp; TRONG TRẬN
            </div>
            <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
              Trợ Lý <span className="text-[#1cfb8c]">Vào Trận</span> Tốc Chiến
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Cấm/Chọn tìm tướng vừa khắc chế địch vừa hợp đội hình — vào trận đọc đồ địch để lên đồ counter &amp; giả lập 3D/2D ngay.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openFeedbackModal({ matchId: currentMatchId, presetId: activePresetId })
            }
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-3 py-2 font-mono text-xs font-bold uppercase text-[#1cfb8c] transition hover:bg-[#1cfb8c]/20 sm:self-center"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span>Góp ý sau trận</span>
          </button>
        </div>

        <div className="wrm2-tab-rail grid grid-cols-2 bg-[#0c0f10] font-mono">
          <button
            type="button"
            onClick={() => setTab('draft')}
            className={`flex items-center justify-center gap-2 border-r border-[#263036] px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider transition sm:text-sm ${
              tab === 'draft'
                ? 'wrm2-neon-tab-active bg-[#1cfb8c]/12 text-[#1cfb8c]'
                : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
            }`}
          >
            <Swords className="h-4 w-4" />
            <span>Cấm / Chọn</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('ingame')}
            className={`flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider transition sm:text-sm ${
              tab === 'ingame'
                ? 'wrm2-neon-tab-active bg-[#60f0ff]/12 text-[#60f0ff]'
                : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Trong Trận (Counter)</span>
          </button>
        </div>
      </section>

      {/* Khung Quét Ảnh Tự Động (iPad / PC) + Bảng Chấm Điểm Tĩnh 5 Trục */}
      <ScreenshotScannerPanel
        onScanApplied={handleScanApplied}
        onSlotManualCorrected={handleSlotManualCorrected}
        onEnemyItemsUpdated={handleEnemyItemsUpdated}
      />

      {staticScorecard && (allyIds.length > 0 || enemyIds.length > 0) && (
        <StaticScorecardView
          scorecard={staticScorecard}
          onApplyThreatsToCounter={(threats) => {
            setDismissedAutoThreats((prev) => prev.filter((t) => !threats.includes(t)));
            setSelectedThreats((prev) => Array.from(new Set([...prev, ...threats])));
            setTab('ingame');
          }}
        />
      )}

      {/* Hiện Trạng Trận Đấu & Sân Đấu Giả Lập Giao Tranh 2D */}
      {effectiveLiveState && (
        <TacticalSimulatorPanel
          liveState={effectiveLiveState}
          isFromScan={liveStateFromScan}
          onAutoMatrixChange={setLatestAutoMatrix}
        />
      )}

      {/* Khối gợi ý đồ khắc chế TỨC THÌ ngay dưới Bảng Điểm khi ảnh đọc được trang bị địch */}
      {counterResult &&
        scannedEnemyItemNames.length > 0 &&
        counterResult.recommendedItems.length > 0 &&
        tab === 'draft' && (
          <div className="space-y-2.5 rounded border border-amber-400/40 bg-[#0e1214] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-amber-300">
                  Khắc Chế Tức Thì Theo Đồ Địch Vừa Đọc Từ Ảnh
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-300">
                  Địch đang lên: {scannedEnemyItemNames.slice(0, 8).join(', ')}
                  {scannedEnemyItemNames.length > 8 ? '...' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('ingame')}
                className="rounded bg-teal-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:brightness-110"
              >
                Mở bảng Trong Trận (Counter) →
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {counterResult.recommendedItems.slice(0, 3).map((rec, idx) => (
                <div
                  key={rec.item.id}
                  className="rounded border border-[#263036] bg-[#0c0f10]/85 p-2.5"
                >
                  <div className="flex items-center gap-2">
                    {rec.item.iconUrl && (
                      <img
                        src={rec.item.iconUrl}
                        alt={rec.item.nameVi}
                        className="h-8 w-8 rounded-lg border border-amber-400/40 object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-extrabold text-white">
                          #{idx + 1} {rec.item.nameVi}
                        </span>
                        {allyScannedItemIds.includes(rec.item.id) && (
                          <span className="shrink-0 rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                            Đội ta đã có
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-amber-300">{rec.item.cost} vàng</div>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-300">{rec.reasonVi}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* ========================================================= */}
      {/* TAB 1: CẤM / CHỌN                                         */}
      {/* ========================================================= */}
      {tab === 'draft' && draftResult && (
        <div className="space-y-4">
          {/* Chọn đường của bạn (hỗ trợ ngay Chọn Đầu Theo Lane - C2) */}
          <div className="rounded border border-[#263036]/90 bg-[#0e1214] p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                1. Chọn Đường bạn đánh (hỗ trợ Chọn Đầu Theo Lane)
              </span>
              {(allyIds.length > 0 || enemyIds.length > 0) && (
                <button
                  type="button"
                  onClick={() => {
                    setAllyIds([]);
                    setEnemyIds([]);
                    setEnemyLaneId(undefined);
                    setLiveState(null);
                    setLiveStateFromScan(false);
                    setDismissedAutoThreats([]);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#263036] px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Làm mới bàn chọn
                </button>
              )}
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {LANES_VI.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setUserLane(l.id)}
                  className={`rounded border px-2 py-2 text-center text-xs font-bold transition sm:text-sm ${
                    userLane === l.id
                      ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                      : 'border-[#263036] bg-[#0e1214]/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="sm:hidden">{l.shortLabel}</span>
                  <span className="hidden sm:inline">{l.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2 cánh Đội hình ta & Đội hình địch */}
          <div className="grid gap-3 md:grid-cols-2">
            {/* Đội hình ta */}
            <div className="rounded border border-teal-500/25 bg-[#0e1214] p-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-sm font-bold text-teal-300">
                  Đội hình đồng minh ({allyIds.length}/4)
                </h2>
                {allyIds.length < 4 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPickerTarget('ally');
                      setPickerLane('all');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-500/15 px-2.5 py-1 text-xs font-semibold text-teal-200 ring-1 ring-teal-400/35 hover:bg-teal-500/25"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Thêm đồng minh
                  </button>
                )}
              </div>
              {allyIds.length === 0 ? (
                <p className="rounded border border-dashed border-[#263036]/80 py-4 text-center text-xs text-slate-400">
                  Chưa chọn đồng minh — nếu bạn chọn đầu (First Pick), xem ngay bảng Gợi ý Chọn Đầu Theo Đường bên dưới.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {allyIds.map((id) => {
                    const c = championMap.get(id);
                    if (!c) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-2 rounded border border-teal-500/30 bg-[#0e1214]/90 py-1.5 pl-1.5 pr-2.5"
                      >
                        <ChampionAvatar champion={c} size="xs" />
                        <span className="text-xs font-semibold text-white">{c.nameVi}</span>
                        <button
                          type="button"
                          onClick={() => setAllyIds((p) => p.filter((x) => x !== id))}
                          className="text-slate-400 hover:text-rose-400"
                          aria-label={`Bỏ ${c.nameVi}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Cảnh báo cấu trúc đội hình ta */}
              {draftResult.teamGaps.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-[#263036] pt-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Đội hình ta đang thiếu:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {draftResult.teamGaps.map((g) => (
                      <span
                        key={g.code}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-200"
                      >
                        {g.labelVi}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Đội hình địch */}
            <div className="rounded border border-rose-500/25 bg-[#0e1214] p-3.5">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-sm font-bold text-rose-300">
                  Đội hình đối thủ ({enemyIds.length}/5)
                </h2>
                {enemyIds.length < 5 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPickerTarget('enemy');
                      setPickerLane('all');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-200 ring-1 ring-rose-400/35 hover:bg-rose-500/25"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Thêm tướng địch
                  </button>
                )}
              </div>
              {enemyIds.length === 0 ? (
                <p className="rounded border border-dashed border-[#263036]/80 py-4 text-center text-xs text-slate-400">
                  Chạm "Thêm tướng địch" ngay khi thấy đối thủ khóa tướng (bấm vào tướng địch để đánh dấu kèo cùng đường).
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {enemyIds.map((id) => {
                    const c = championMap.get(id);
                    if (!c) return null;
                    const isLaneOpp = enemyLaneId === id;
                    return (
                      <div
                        key={id}
                        className={`flex items-center gap-2 rounded border py-1.5 pl-1.5 pr-2.5 ${
                          isLaneOpp
                            ? 'border-amber-400 bg-amber-400/15'
                            : 'border-rose-500/30 bg-[#0e1214]/90'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setEnemyLaneId(isLaneOpp ? undefined : id)}
                          className="flex items-center gap-2 text-left"
                          title="Bấm để đánh dấu đối thủ đi cùng đường với bạn"
                        >
                          <ChampionAvatar champion={c} size="xs" />
                          <div className="leading-tight">
                            <div className="text-xs font-semibold text-white">{c.nameVi}</div>
                            <div className="text-[10px] text-amber-300">
                              {isLaneOpp ? 'Cùng đường' : 'Bấm gắn cùng đường'}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEnemyIds((p) => p.filter((x) => x !== id));
                            if (enemyLaneId === id) setEnemyLaneId(undefined);
                          }}
                          className="text-slate-400 hover:text-rose-400"
                          aria-label={`Bỏ ${c.nameVi}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Bảng Gợi Ý Tướng Tối Ưu */}
          <div className="rounded border border-[#263036]/90 bg-[#0e1214] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-extrabold text-white sm:text-base">
                  {draftResult.mode === 'blind_pick'
                    ? `Top Tướng Chọn Đầu An Toàn — ${LANE_MAP_VI[userLane]}`
                    : `Top Tướng Khắc Chế & Hợp Đội Hình — ${LANE_MAP_VI[userLane]}`}
                </h2>
              </div>
              <span className="rounded-lg border border-[#263036] bg-[#0e1214] px-2.5 py-1 text-[11px] text-slate-300">
                {draftResult.noticeVi}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {draftResult.suggestions.map((s, idx) => (
                <div
                  key={s.champion.id}
                  className="flex flex-col justify-between gap-3 rounded border border-[#263036] bg-[#0c0f10]/75 p-3.5 transition hover:border-amber-400/40"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      <ChampionAvatar champion={s.champion} size="md" />
                      <span className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-extrabold text-slate-950">
                        {idx + 1}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-white">{s.champion.nameVi}</div>
                          <div className="text-[11px] text-slate-400">{s.champion.titleVi}</div>
                        </div>
                        <div className="rounded border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-right">
                          <div className="text-sm font-extrabold text-amber-300">
                            {s.totalScore}
                          </div>
                          <div className="text-[9px] font-semibold uppercase text-amber-200/70">
                            Điểm tổng
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 grid grid-cols-3 gap-1.5 text-[10px]">
                        <div className="rounded-lg bg-[#0e1214] px-2 py-1 text-slate-300">
                          {draftResult.mode === 'blind_pick' ? 'An toàn' : 'Khắc chế'}:{' '}
                          <strong className="text-rose-300">{s.counterScore}</strong>
                        </div>
                        <div className="rounded-lg bg-[#0e1214] px-2 py-1 text-slate-300">
                          Hợp đội: <strong className="text-teal-300">{s.synergyScore}</strong>
                        </div>
                        <div className="rounded-lg bg-[#0e1214] px-2 py-1 text-slate-300">
                          Meta CN: <strong className="text-amber-300">{s.metaScore}</strong>
                        </div>
                      </div>

                      <ul className="mt-2 space-y-1 text-xs text-slate-300">
                        {s.reasonsVi.map((r, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 border-t border-[#263036]/80 pt-2.5">
                    <Link
                      to={`/tuong/${s.champion.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded border border-[#263036] bg-[#0e1214] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50 hover:text-amber-200"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Dạy chơi 30 giây
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMatchChampionId(s.champion.id);
                        setTab('ingame');
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded bg-teal-500/20 px-3 py-1.5 text-xs font-bold text-teal-200 ring-1 ring-teal-400/40 hover:bg-teal-500/30"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Chốt → Sang Trong Trận
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: KHẮC CHẾ TRONG TRẬN                                */}
      {/* ========================================================= */}
      {tab === 'ingame' && counterResult && (
        <div className="space-y-4">
          {/* Bước 1: Tướng hoặc Chất tướng bạn đang cầm */}
          <div className="rounded border border-[#263036]/90 bg-[#0e1214] p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                1. Tướng hoặc Chất tướng bạn đang cầm
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPickerTarget('mychamp');
                    setPickerLane('all');
                  }}
                  className="rounded-lg border border-teal-400/40 bg-teal-500/15 px-2.5 py-1 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
                >
                  {activeChampion ? 'Đổi tướng khác' : 'Chọn đúng tên tướng'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMatchChampionId(null);
                    setSelectedRole(null);
                  }}
                  aria-pressed={!activeChampion && !selectedRole}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                    !activeChampion && !selectedRole
                      ? 'border-teal-400 bg-teal-400/20 text-teal-100 shadow-sm'
                      : 'border-[#263036] bg-[#0e1214]/70 text-slate-300 hover:border-teal-400/50 hover:text-white'
                  }`}
                >
                  Xem đủ mọi hệ
                </button>
              </div>
            </div>

            {activeChampion ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-teal-400/35 bg-teal-500/10 p-3">
                <div className="flex items-center gap-3">
                  <ChampionAvatar champion={activeChampion} size="sm" />
                  <div>
                    <div className="text-sm font-bold text-white">{activeChampion.nameVi}</div>
                    <div className="text-xs text-teal-200/80">
                      Đang tự động lọc đồ khắc chế chuẩn hệ sát thương của {activeChampion.nameVi}
                    </div>
                  </div>
                </div>
                <Link
                  to={`/tuong/${activeChampion.id}`}
                  className="inline-flex items-center gap-1.5 rounded bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200 ring-1 ring-amber-400/40 hover:bg-amber-400/25"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Mở dạy chơi 30 giây
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {ROLES_VI.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(selectedRole === r.id ? null : r.id)}
                    className={`rounded border px-2 py-2 text-xs font-bold transition ${
                      selectedRole === r.id
                        ? 'border-teal-400 bg-teal-400/20 text-teal-200'
                        : 'border-[#263036] bg-[#0e1214]/80 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bước 2: Chạm tình huống địch & đồ địch đang lên */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded border border-[#263036]/90 bg-[#0e1214] p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                  2A. Địch đang đánh kiểu gì?
                </span>
                {(selectedThreats.length > 0 ||
                  enemyItemIds.length > 0 ||
                  dismissedAutoThreats.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedThreats([]);
                      setDismissedAutoThreats([]);
                      setEnemyItemIds([]);
                    }}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Đặt lại
                  </button>
                )}
              </div>

              {/* Trạng thái thông minh: chưa có thông tin -> bấm tay; có tướng/đồ -> tự phân tích hướng đánh địch */}
              <div
                className={`mb-2.5 rounded border px-3 py-2 text-[11px] font-semibold ${
                  hasEnemyContext && autoInferredThreats.length > 0
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                    : 'border-[#263036]/80 bg-[#0e1214]/80 text-slate-300'
                }`}
              >
                {hasEnemyContext && autoInferredThreats.length > 0
                  ? `Đã tự nhận diện ${autoInferredThreats.length} hướng đánh của địch từ chất tướng, trang bị, ngọc & KDA (bạn vẫn có thể bấm thêm/bỏ tùy ý).`
                  : hasEnemyContext
                    ? 'Đã có tướng địch nhưng chưa có dấu hiệu áp đảo rõ rệt — bạn có thể chạm thêm hướng đánh bên dưới.'
                    : 'Chưa có thông tin tướng/đồ địch — hãy bấm chọn nhanh hướng đánh địch bên dưới.'}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {THREAT_OPTIONS_VI.map((t) => {
                  const autoInfo = autoThreatMap.get(t.id);
                  const isDismissed = dismissedAutoThreats.includes(t.id);
                  const active = counterResult.resolvedThreats.includes(t.id);
                  const manual = selectedThreats.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleThreat(t.id)}
                      className={`rounded border p-2.5 text-left transition ${
                        active
                          ? autoInfo?.severity === 'high'
                            ? 'border-rose-400 bg-rose-500/20 text-white shadow-sm'
                            : 'border-rose-400/70 bg-rose-500/15 text-white'
                          : 'border-[#263036] bg-[#0e1214]/70 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs font-bold">
                        <span>{t.label}</span>
                        {active && autoInfo && !isDismissed ? (
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                              autoInfo.severity === 'high'
                                ? 'bg-rose-400/25 text-rose-200'
                                : 'bg-amber-400/20 text-amber-200'
                            }`}
                          >
                            {autoInfo.severity === 'high' ? 'Tự nhận · Cao' : 'Tự nhận'}
                          </span>
                        ) : active && !manual ? (
                          <span className="shrink-0 rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] text-amber-200">
                            Từ đồ địch
                          </span>
                        ) : active && manual ? (
                          <span className="shrink-0 rounded bg-teal-400/20 px-1.5 py-0.5 text-[10px] text-teal-200">
                            Bạn chọn
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{t.desc}</p>
                      {autoInfo && !isDismissed && autoInfo.reasonsVi.length > 0 && (
                        <p className="mt-1 text-[10px] font-semibold text-amber-200/95">
                          ↳ {autoInfo.reasonsVi.join(' · ')}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded border border-[#263036]/90 bg-[#0e1214] p-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                2B. Hoặc chạm món đồ chủ lực địch đang lên
              </span>
              <div className="relative mt-2">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={itemQuery}
                  onChange={(e) => setItemQuery(e.target.value)}
                  placeholder="Gõ tên món đồ địch (VD: Huyết Kiếm, Giáp Gai, Trái Tim...)"
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400/60"
                />
              </div>
              <div className="mt-2.5 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
                {enemyThreatItems.map((it) => {
                  const chosen = enemyItemIds.includes(it.id);
                  return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => toggleEnemyItem(it.id)}
                      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition ${
                        chosen
                          ? 'border-amber-400 bg-amber-400/20 text-amber-100'
                          : 'border-[#263036] bg-[#0e1214] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {it.iconUrl && (
                        <img
                          src={it.iconUrl}
                          alt={it.nameVi}
                          className="h-4 w-4 rounded-sm object-cover"
                        />
                      )}
                      <span>{it.nameVi}</span>
                    </button>
                  );
                })}
              </div>
              {enemyItemIds.length > 0 && (
                <div className="mt-2.5 text-[11px] text-amber-300">
                  Đang phân tích {enemyItemIds.length} món đồ địch:{' '}
                  {enemyItemIds.map((id) => itemMap.get(id)?.nameVi).join(', ')}
                </div>
              )}
            </div>
          </div>

          {/* Bước 3: Kết quả Đồ Counter & Mẹo Xử Lý (Đồng bộ thống nhất với Quét Tự Động 2D — R11) */}
          <div className="rounded border border-teal-500/30 bg-[#0e1214] p-4">
            <h2 className="text-sm font-extrabold text-white sm:text-base">
              3. Đồ Khắc Chế Ưu Tiên &amp; Cách Xử Lý Ngay Trong Trận
            </h2>

            {(() => {
              const simTopItemRank =
                latestAutoMatrix?.rankings.find((r) => Boolean(r.extraItemId)) ?? null;
              const simTopItem = simTopItemRank?.extraItemId
                ? itemMap.get(simTopItemRank.extraItemId) ?? null
                : null;
              const simItemId = simTopItem?.id ?? null;

              if (counterResult.resolvedThreats.length === 0 && !simTopItem) {
                return (
                  <p className="mt-3 rounded border border-dashed border-[#263036] py-6 text-center text-xs text-slate-400">
                    Hãy chạm ít nhất 1 lối đánh hoặc 1 món đồ địch ở trên (hoặc bấm Chạy Quét Tự Động ở Sân Đấu 2D) để nhận gợi ý trang bị khắc chế ngay tức thì.
                  </p>
                );
              }

              return (
                <div className="mt-3 space-y-4">
                  {/* Đồng bộ Phương án #1 đã kiểm chứng trực tiếp từ Quét Tự Động 2D */}
                  {simTopItemRank && simTopItem && (
                    <div className="rounded border border-amber-400/60 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-teal-500/10 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                          <Sparkles className="h-4 w-4 text-amber-300" />
                          <span>
                            ★ Khuyên mua #1 — Đã kiểm chứng bằng Giả Lập 2D
                            {simTopItemRank.flippedToWin ? ' (LẬT KÈO THẮNG)' : ''}
                          </span>
                        </span>
                        <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-[11px] font-extrabold text-amber-200">
                          {simTopItem.cost}g
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-start gap-3">
                        {simTopItem.iconUrl && (
                          <img
                            src={simTopItem.iconUrl}
                            alt={simTopItem.nameVi}
                            className="h-12 w-12 shrink-0 rounded border border-amber-400/60 object-cover shadow-md"
                          />
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="text-sm font-extrabold text-white">
                            {simTopItem.nameVi}
                          </div>
                          <div className="text-[11px] font-semibold text-teal-300">
                            {simTopItem.statsSummaryVi}
                          </div>
                          <p className="text-xs font-bold text-amber-100">
                            Kết quả mô phỏng 2D: {simTopItemRank.summaryVi}
                          </p>
                          {simTopItemRank.counterReasonVi && (
                            <p className="text-xs text-slate-200">
                              ↳ {simTopItemRank.counterReasonVi}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Mẹo xử lý giao tranh */}
                  {counterResult.tacticalTipsVi.length > 0 && (
                    <div className="rounded border border-amber-400/30 bg-amber-400/10 p-3">
                      <div className="text-xs font-bold text-amber-200">
                        Mẹo xử lý nhanh khi biến về &amp; vào giao tranh:
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-amber-100/90">
                        {counterResult.tacticalTipsVi.map((tip, i) => (
                          <li key={i}>• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Phù phép giày khuyến nghị */}
                  {counterResult.recommendedEnchants.length > 0 && (
                    <div>
                      <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
                        Phù phép giày khuyến nghị
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {counterResult.recommendedEnchants.slice(0, 2).map((enc) => (
                          <div
                            key={enc.item.id}
                            className="rounded border border-purple-500/30 bg-purple-500/10 p-3"
                          >
                            <div className="flex items-center justify-between text-xs font-bold text-purple-200">
                              <span>{enc.item.nameVi}</span>
                              <span>{enc.item.cost} vàng</span>
                            </div>
                            <p className="mt-1 text-xs text-slate-300">{enc.reasonVi}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Trang bị khắc chế bổ trợ (đã lọc bỏ món #1 của Giả Lập 2D để không trùng lặp) */}
                  {counterResult.groupedByClass ? (
                    <div className="space-y-3">
                      {(['physical', 'magic', 'tank', 'support'] as const).map((cls) => {
                        const list = (counterResult.groupedByClass?.[cls] ?? []).filter(
                          (rec) => rec.item.id !== simItemId,
                        );
                        if (list.length === 0) return null;
                        return (
                          <div key={cls}>
                            <div className="mb-1.5 text-xs font-bold text-teal-300">
                              Dành cho: {ITEM_CLASS_VI[cls]}
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              {list.slice(0, 4).map((rec, idx) => (
                                <div
                                  key={`${cls}-${rec.item.id}`}
                                  className="rounded border border-[#263036] bg-[#0c0f10]/80 p-3"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      {rec.item.iconUrl && (
                                        <img
                                          src={rec.item.iconUrl}
                                          alt={rec.item.nameVi}
                                          className="h-7 w-7 rounded-lg border border-[#263036] object-cover"
                                        />
                                      )}
                                      <span className="text-sm font-bold text-white">
                                        #{idx + 1} {rec.item.nameVi}
                                      </span>
                                    </div>
                                    <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                      {rec.item.cost}g
                                    </span>
                                  </div>
                                  <div className="mt-1 text-[11px] text-teal-300">
                                    {rec.item.statsSummaryVi}
                                  </div>
                                  <p className="mt-1.5 text-xs text-slate-300">{rec.reasonVi}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {counterResult.recommendedItems
                        .filter((rec) => rec.item.id !== simItemId)
                        .slice(0, 6)
                        .map((rec, idx) => (
                          <div
                            key={rec.item.id}
                            className={`rounded border p-3.5 ${
                              idx === 0 && !simItemId
                                ? 'border-amber-400/60 bg-amber-400/10'
                                : 'border-[#263036] bg-[#0c0f10]/80'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {rec.item.iconUrl && (
                                  <img
                                    src={rec.item.iconUrl}
                                    alt={rec.item.nameVi}
                                    className="h-8 w-8 rounded-lg border border-amber-400/40 object-cover"
                                  />
                                )}
                                <span className="text-sm font-extrabold text-white">
                                  {idx === 0 && !simItemId
                                    ? '★ Ưu tiên #1: '
                                    : `#${simItemId ? idx + 2 : idx + 1} `}
                                  {rec.item.nameVi}
                                </span>
                              </div>
                              <span className="text-xs font-semibold text-amber-300">
                                {rec.item.cost}g
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {rec.matchedThreats.map((t) => (
                                <span
                                  key={t}
                                  className="rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200"
                                >
                                  {THREAT_OPTIONS_VI.find((o) => o.id === t)?.label}
                                </span>
                              ))}
                            </div>
                            <p className="mt-1.5 text-[11px] text-teal-300">
                              {rec.item.statsSummaryVi}
                            </p>
                            <p className="mt-1 text-xs text-slate-200">{rec.reasonVi}</p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Nút nổi 1 chạm mở Tab Góp Ý giữa màn hình từ bất cứ vị trí cuộn nào (A1) */}
      <button
        type="button"
        onClick={() =>
          openFeedbackModal({ matchId: currentMatchId, presetId: activePresetId })
        }
        className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded border border-[#1cfb8c]/65 bg-[#0e1214]/95 px-3.5 py-2 font-mono text-xs font-black uppercase tracking-wider text-[#1cfb8c] shadow-[0_0_24px_rgba(28,251,140,0.22)] backdrop-blur-md transition hover:bg-[#1cfb8c] hover:text-[#0c0f10] active:scale-95 lg:bottom-5 lg:right-5"
      >
        <MessageSquarePlus className="h-4 w-4" />
        <span>Góp ý sau trận</span>
      </button>

      {/* Modal chọn tướng siêu tốc (chống chọn trùng C1) */}
      {pickerTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-2 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setPickerTarget(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded border border-[#263036] bg-[#0e1214] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#263036] px-4 py-3">
              <h3 className="text-sm font-bold text-white">
                {pickerTarget === 'ally'
                  ? 'Chọn tướng đồng minh'
                  : pickerTarget === 'enemy'
                    ? 'Chọn tướng đội địch'
                    : 'Chọn tướng bạn đang cầm'}
              </h3>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-[#12181b] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 border-b border-[#263036] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Gõ tên tướng tiếng Việt hoặc không dấu..."
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-amber-400"
                />
              </div>
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setPickerLane('all')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    pickerLane === 'all'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-[#0e1214] text-slate-300'
                  }`}
                >
                  Tất cả
                </button>
                {LANES_VI.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setPickerLane(l.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      pickerLane === l.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-[#0e1214] text-slate-300'
                    }`}
                  >
                    {l.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 overflow-y-auto p-3 sm:grid-cols-4 md:grid-cols-5">
              {filteredPickerChampions.map((c) => {
                const taken =
                  pickerTarget !== 'mychamp' && isChampionTaken(c.id, allyIds, enemyIds);
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={taken}
                    onClick={() => handlePickChampion(c.id)}
                    className={`flex flex-col items-center gap-1.5 rounded border p-2 text-center transition ${
                      taken
                        ? 'cursor-not-allowed border-[#263036] bg-[#0e1214]/40 opacity-40'
                        : 'border-[#263036] bg-[#0e1214]/90 hover:border-amber-400/60 hover:bg-[#12181b]'
                    }`}
                  >
                    <ChampionAvatar champion={c} size="sm" />
                    <span className="line-clamp-1 text-xs font-semibold text-white">
                      {c.nameVi}
                    </span>
                    {taken && (
                      <span className="text-[10px] font-bold text-amber-400">Đã chọn</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
