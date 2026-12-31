import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Clock,
  Coins,
  Crosshair,
  Flame,
  Shield,
  Sparkles,
  Swords,
  Users,
  Zap,
} from 'lucide-react';
import type { GamePhaseId, LiveMatchState } from '../../core/types/tactics.ts';
import type {
  AutoTestMatrixResult,
  CombatEventLogEntry,
  CombatSimulationResult,
  TacticalScenarioId,
} from '../../core/types/combat-sim.ts';
import {
  SCENARIO_TITLE_VI,
  resolveEquippedItemTooltipData,
  runAutoTestMatrix,
  runCombatSimulation,
} from '../../core/combat-sim/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { BattleArena2D } from './BattleArena2D.tsx';

const BattleArena3D = lazy(() => import('./BattleArena3D.tsx'));

type ArenaViewMode = '3d_tilted' | '3d_topdown' | '2d';

interface TacticalSimulatorPanelProps {
  liveState: LiveMatchState;
  isFromScan: boolean;
  onAutoMatrixChange?: (matrix: AutoTestMatrixResult | null) => void;
}

type SimTab = '1v1' | '5v5';

const PHASE_BADGE_STYLE: Record<GamePhaseId, string> = {
  early: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  mid: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
  late: 'border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200',
};

const EVENT_BADGE_STYLE: Record<CombatEventLogEntry['category'], string> = {
  burst: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
  cc: 'border-purple-400/40 bg-purple-500/15 text-purple-200',
  shield: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  heal: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  debuff: 'border-orange-400/40 bg-orange-500/15 text-orange-200',
  revive: 'border-yellow-300/60 bg-yellow-400/20 text-yellow-100',
  kill: 'border-red-500/50 bg-red-500/20 text-red-100',
};

const SCENARIOS_1V1: TacticalScenarioId[] = [
  'duel_all_in',
  'duel_bait_spells',
  'duel_kite_and_poke',
];

const SCENARIOS_5V5: TacticalScenarioId[] = [
  'standard_front_to_back',
  'focus_enemy_carry',
  'backline_dive',
  'pick_5v4',
  'enemy_engage_first',
];

export const TacticalSimulatorPanel: React.FC<TacticalSimulatorPanelProps> = ({
  liveState,
  isFromScan,
  onAutoMatrixChange,
}) => {
  const {
    dictionary,
    encyclopedia,
    mechanics,
    championMap,
    itemMap,
    activeMatchChampionId,
  } = useAppData();

  const [simTab, setSimTab] = useState<SimTab>('5v5');
  const [scenario1v1, setScenario1v1] = useState<TacticalScenarioId>('duel_all_in');
  const [scenario5v5, setScenario5v5] = useState<TacticalScenarioId>('standard_front_to_back');
  const [autoMatrix, setAutoMatrix] = useState<AutoTestMatrixResult | null>(null);
  const [inspectedRankingId, setInspectedRankingId] = useState<string | null>(null);
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [arenaViewMode, setArenaViewMode] = useState<ArenaViewMode>('3d_tilted');
  const [webglFallbackNote, setWebglFallbackNote] = useState<string | null>(null);

  const handleWebGLFallback = useCallback((reasonVi: string) => {
    setWebglFallbackNote(reasonVi);
    setArenaViewMode('2d');
  }, []);

  const allyPlayers = useMemo(
    () => liveState.players.filter((p) => p.team === 'ally' && p.championId),
    [liveState.players],
  );
  const enemyPlayers = useMemo(
    () => liveState.players.filter((p) => p.team === 'enemy' && p.championId),
    [liveState.players],
  );

  const defaultAllySlot = useMemo(() => {
    if (activeMatchChampionId) {
      const found = allyPlayers.find((p) => p.championId === activeMatchChampionId);
      if (found) return found.slotIndex;
    }
    return allyPlayers[0]?.slotIndex ?? 0;
  }, [allyPlayers, activeMatchChampionId]);

  const defaultEnemySlot = useMemo(() => {
    if (enemyPlayers.length === 0) return 0;
    const sorted = [...enemyPlayers].sort(
      (a, b) => (b.gold ?? 0) - (a.gold ?? 0) || (b.kills ?? 0) - (a.kills ?? 0),
    );
    return sorted[0].slotIndex;
  }, [enemyPlayers]);

  const [selectedAllySlot, setSelectedAllySlot] = useState<number>(defaultAllySlot);
  const [selectedEnemySlot, setSelectedEnemySlot] = useState<number>(defaultEnemySlot);

  useEffect(() => {
    if (!allyPlayers.some((p) => p.slotIndex === selectedAllySlot)) {
      setSelectedAllySlot(defaultAllySlot);
    }
  }, [allyPlayers, selectedAllySlot, defaultAllySlot]);

  useEffect(() => {
    if (!enemyPlayers.some((p) => p.slotIndex === selectedEnemySlot)) {
      setSelectedEnemySlot(defaultEnemySlot);
    }
  }, [enemyPlayers, selectedEnemySlot, defaultEnemySlot]);

  // Xóa kết quả quét cũ khi dữ liệu trận hoặc tab đổi
  useEffect(() => {
    setAutoMatrix(null);
    setInspectedRankingId(null);
    onAutoMatrixChange?.(null);
  }, [liveState, simTab, selectedAllySlot, selectedEnemySlot, onAutoMatrixChange]);

  const chosenAlly =
    allyPlayers.find((p) => p.slotIndex === selectedAllySlot) ?? allyPlayers[0] ?? null;
  const chosenEnemy =
    enemyPlayers.find((p) => p.slotIndex === selectedEnemySlot) ?? enemyPlayers[0] ?? null;

  const baseSimulation = useMemo<CombatSimulationResult | null>(() => {
    if (!dictionary || allyPlayers.length === 0 || enemyPlayers.length === 0) return null;
    if (simTab === '1v1') {
      if (!chosenAlly || !chosenEnemy) return null;
      return runCombatSimulation({
        mode: '1v1',
        scenarioId: scenario1v1,
        allyPlayers: [chosenAlly],
        enemyPlayers: [chosenEnemy],
        champions: dictionary.champions,
        items: dictionary.items,
        encyclopediaItems: encyclopedia?.items ?? [],
        mechanics,
      });
    }
    return runCombatSimulation({
      mode: '5v5',
      scenarioId: scenario5v5,
      allyPlayers,
      enemyPlayers,
      champions: dictionary.champions,
      items: dictionary.items,
      encyclopediaItems: encyclopedia?.items ?? [],
      mechanics,
    });
  }, [
    dictionary,
    encyclopedia,
    mechanics,
    simTab,
    scenario1v1,
    scenario5v5,
    allyPlayers,
    enemyPlayers,
    chosenAlly,
    chosenEnemy,
  ]);

  const displayedSim: CombatSimulationResult | null = useMemo(() => {
    if (autoMatrix && inspectedRankingId) {
      const found = autoMatrix.rankings.find((r) => r.id === inspectedRankingId);
      if (found) {
        if (found.simulation.frames && found.simulation.frames.length > 0) {
          return found.simulation;
        }
        if (dictionary) {
          const baseAllies =
            autoMatrix.mode === '1v1' ? (chosenAlly ? [chosenAlly] : []) : allyPlayers;
          const baseEnemies =
            autoMatrix.mode === '1v1' ? (chosenEnemy ? [chosenEnemy] : []) : enemyPlayers;
          const simAllies =
            found.extraItemId && chosenAlly
              ? baseAllies.map((p) =>
                  p.slotIndex === chosenAlly.slotIndex
                    ? { ...p, itemIds: [...p.itemIds, found.extraItemId!] }
                    : p,
                )
              : baseAllies;
          return runCombatSimulation({
            mode: autoMatrix.mode,
            scenarioId: found.scenarioId,
            allyPlayers: simAllies,
            enemyPlayers: baseEnemies,
            champions: dictionary.champions,
            items: dictionary.items,
            encyclopediaItems: encyclopedia?.items ?? [],
            mechanics,
            testedExtraItemId: found.extraItemId,
            testedExtraItemNameVi: found.extraItemNameVi,
            recordFrames: true,
          });
        }
        return found.simulation;
      }
    }
    return baseSimulation;
  }, [
    autoMatrix,
    inspectedRankingId,
    baseSimulation,
    dictionary,
    encyclopedia,
    mechanics,
    allyPlayers,
    enemyPlayers,
    chosenAlly,
    chosenEnemy,
  ]);

  const handleRunAutoMatrix = () => {
    if (!dictionary || allyPlayers.length === 0 || enemyPlayers.length === 0) return;
    const res = runAutoTestMatrix({
      mode: simTab,
      liveState,
      focusAllySlot: selectedAllySlot,
      focusEnemySlot: selectedEnemySlot,
      champions: dictionary.champions,
      items: dictionary.items,
      encyclopediaItems: encyclopedia?.items ?? [],
      mechanics,
    });
    setAutoMatrix(res);
    setInspectedRankingId(res.rankings[0]?.id ?? null);
    onAutoMatrixChange?.(res);
  };

  if (!dictionary) return null;
  if (allyPlayers.length === 0 && enemyPlayers.length === 0) return null;

  const maxDamageInSim = Math.max(
    1,
    ...(displayedSim?.combatants.map((c) => c.totalDamage) ?? [1]),
  );

  return (
    <div className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
      {/* ===================================================== */}
      {/* PHẦN A: THANH HIỆN TRẠNG TRẬN ĐẤU (WR-META HUD)       */}
      {/* ===================================================== */}
      <div className="wrm2-grid-header flex flex-wrap items-start justify-between gap-2 border-b border-[#263036] px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-mono text-sm font-black uppercase tracking-wide text-white sm:text-base">
              Hiện Trạng Trận &amp; Sân Đấu Giả Lập Giao Tranh 3D / 2D
            </h2>
            <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1cfb8c]">
              {isFromScan ? 'Đọc trực tiếp từ ảnh bảng điểm' : 'Mô phỏng theo đội hình đã chọn'}
            </span>
          </div>
          <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
            Mô phỏng trực quan <strong className="text-white">3D WebGL / 2D từng nhịp 0.25s</strong> với đủ 720 công thức chiêu thật, 29 cơ chế tướng đặc thù, 28 nội tại trang bị/giày &amp; 12 Ngọc Siêu Cấp → tự xoay đồ khắc chế sát trận nhất.
          </p>
        </div>
      </div>

      <div className="space-y-4 p-4">
      {/* 4 ô tóm tắt Hiện trạng (chỉ đọc sạch sẽ theo A3 & C11) */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded border border-[#263036] bg-[#0c0f10]/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Clock className="h-3.5 w-3.5 text-sky-400" />
            <span>Thời gian trận</span>
          </div>
          <div className="mt-1 text-lg font-extrabold text-white">
            {liveState.matchTimeText ?? 'Chưa đọc đồng hồ'}
          </div>
        </div>

        <div className="rounded border border-[#263036] bg-[#0c0f10]/80 p-3">
          <div className="text-[11px] font-semibold text-slate-400">Giai đoạn trận đấu</div>
          <div className="mt-1.5">
            <span
              className={`inline-block rounded-lg border px-2 py-1 text-xs font-extrabold ${PHASE_BADGE_STYLE[liveState.phase]}`}
            >
              {liveState.phaseLabelVi}
            </span>
          </div>
        </div>

        <div className="rounded border border-[#263036] bg-[#0c0f10]/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Swords className="h-3.5 w-3.5 text-rose-400" />
            <span>Tỉ số mạng toàn đội</span>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-teal-300">
              {liveState.allyTotalKills}
            </span>
            <span className="text-xs font-bold text-slate-500">VS</span>
            <span className="text-lg font-extrabold text-rose-300">
              {liveState.enemyTotalKills}
            </span>
          </div>
        </div>

        <div className="rounded border border-[#263036] bg-[#0c0f10]/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            <span>Chênh lệch vàng</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span
              className={`text-lg font-extrabold ${
                liveState.goldDiff > 400
                  ? 'text-emerald-300'
                  : liveState.goldDiff < -400
                    ? 'text-rose-300'
                    : 'text-slate-200'
              }`}
            >
              {liveState.goldDiff >= 0 ? '+' : ''}
              {liveState.goldDiff.toLocaleString('vi-VN')}g
            </span>
            <span className="text-[10px] text-slate-400">
              {(liveState.allyTotalGold / 1000).toFixed(1)}K vs{' '}
              {(liveState.enemyTotalGold / 1000).toFixed(1)}K
            </span>
          </div>
        </div>
      </div>

      {/* ===================================================== */}
      {/* PHẦN B: CHUYỂN TAB SOLO 1v1 <-> GIAO TRANH 5v5        */}
      {/* ===================================================== */}
      <div className="grid grid-cols-2 gap-1.5 rounded border border-[#263036] bg-[#0c0f10]/90 p-1">
        <button
          type="button"
          onClick={() => setSimTab('5v5')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold transition sm:text-sm ${
            simTab === '5v5'
              ? 'bg-gradient-to-r from-indigo-400 to-teal-400 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Giả Lập Giao Tranh 5 vs 5</span>
        </button>
        <button
          type="button"
          onClick={() => setSimTab('1v1')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-extrabold transition sm:text-sm ${
            simTab === '1v1'
              ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Crosshair className="h-4 w-4" />
          <span>Giả Lập Solo 1 vs 1</span>
        </button>
      </div>

      {allyPlayers.length === 0 || enemyPlayers.length === 0 ? (
        <div className="rounded border border-dashed border-[#263036] py-5 text-center text-xs text-slate-400">
          Cần ít nhất 1 tướng Đội Ta và 1 tướng Đội Địch để chạy mô phỏng giao tranh Bot TFT.
        </div>
      ) : (
        <div className="space-y-3">
          {/* Chọn tướng trọng tâm (1v1 chọn cặp đấu · 5v5 chọn tướng bạn cầm để Quét Tự Động lắp thử đồ) */}
          <div className={`grid gap-3 ${simTab === '1v1' ? 'md:grid-cols-2' : ''}`}>
            <div className="rounded border border-teal-500/25 bg-teal-500/5 p-2.5">
              <div className="mb-1.5 text-[11px] font-extrabold text-teal-300">
                {simTab === '1v1'
                  ? 'Chọn Tướng Đội Ta đấu 1v1:'
                  : 'Tướng của bạn (để Quét Tự Động thử lắp thêm đồ khắc chế):'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {allyPlayers.map((p) => {
                  const c = p.championId ? championMap.get(p.championId) : null;
                  if (!c) return null;
                  const active = selectedAllySlot === p.slotIndex;
                  return (
                    <button
                      key={`ally-pick-${p.slotIndex}`}
                      type="button"
                      onClick={() => setSelectedAllySlot(p.slotIndex)}
                      className={`flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-bold transition ${
                        active
                          ? 'border-teal-400 bg-teal-400/20 text-white shadow-sm'
                          : 'border-[#263036] bg-[#0c0f10]/80 text-slate-300 hover:border-teal-500/50'
                      }`}
                    >
                      <ChampionAvatar champion={c} size="xs" />
                      <span>{c.nameVi}</span>
                      {p.level && <span className="text-[10px] text-sky-300">Lv{p.level}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {simTab === '1v1' && (
              <div className="rounded border border-rose-500/25 bg-rose-500/5 p-2.5">
                <div className="mb-1.5 text-[11px] font-extrabold text-rose-300">
                  Chọn Tướng Đội Địch muốn solo 1v1:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {enemyPlayers.map((p) => {
                    const c = p.championId ? championMap.get(p.championId) : null;
                    if (!c) return null;
                    const active = selectedEnemySlot === p.slotIndex;
                    return (
                      <button
                        key={`enemy-pick-${p.slotIndex}`}
                        type="button"
                        onClick={() => setSelectedEnemySlot(p.slotIndex)}
                        className={`flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-bold transition ${
                          active
                            ? 'border-rose-400 bg-rose-400/20 text-white shadow-sm'
                            : 'border-[#263036] bg-[#0c0f10]/80 text-slate-300 hover:border-rose-500/50'
                        }`}
                      >
                        <ChampionAvatar champion={c} size="xs" />
                        <span>{c.nameVi}</span>
                        {p.level && <span className="text-[10px] text-sky-300">Lv{p.level}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Thanh Kịch bản giao tranh + Nút CHẠY QUÉT TỰ ĐỘNG (A4) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0c0f10]/75 p-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(simTab === '1v1' ? SCENARIOS_1V1 : SCENARIOS_5V5).map((sc) => {
                const active =
                  !inspectedRankingId &&
                  (simTab === '1v1' ? scenario1v1 === sc : scenario5v5 === sc);
                return (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => {
                      setInspectedRankingId(null);
                      if (simTab === '1v1') setScenario1v1(sc);
                      else setScenario5v5(sc);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-[#263036] bg-[#0e1214] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {SCENARIO_TITLE_VI[sc]}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleRunAutoMatrix}
              className="inline-flex items-center gap-1.5 rounded bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition hover:brightness-110 active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              <span>Chạy Quét Tự Động (Tìm Đồ &amp; Chiến Thuật Tối Ưu)</span>
            </button>
          </div>

          {/* KẾT QUẢ QUÉT TỰ ĐỘNG (XẾP HẠNG TĨNH TRƯỚC vs SAU + ẢNH ĐỒ & THÍCH ỨNG ĐỊCH) */}
          {autoMatrix && (
            <div className="space-y-2.5 rounded border border-amber-400/45 bg-amber-500/10 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-200">
                  <Zap className="h-4 w-4 text-amber-300" />
                  <span>
                    Kết Quả Quét Tự Động ({autoMatrix.rankings.length} kịch bản trong{' '}
                    {autoMatrix.elapsedMs}ms)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectedRankingId(null)}
                  className="text-[11px] font-semibold text-amber-200/80 underline hover:text-white"
                >
                  Quay lại hiện trạng gốc
                </button>
              </div>
              {autoMatrix.enemyContextSummaryVi && (
                <div className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-100">
                  {autoMatrix.enemyContextSummaryVi}
                </div>
              )}
              <p className="text-xs font-bold text-white">{autoMatrix.bestRecommendationVi}</p>

              <div className="grid gap-2 md:grid-cols-2">
                {autoMatrix.rankings.slice(0, 6).map((r) => {
                  const selected = inspectedRankingId === r.id;
                  const extraItem = r.extraItemId ? itemMap.get(r.extraItemId) : undefined;
                  const tooltipData =
                    r.extraItemId && hoveredItemId === r.id
                      ? resolveEquippedItemTooltipData(
                          r.extraItemId,
                          encyclopedia?.items ?? [],
                        )
                      : null;

                  return (
                    <div
                      key={r.id}
                      className="relative"
                      onMouseEnter={() => r.extraItemId && setHoveredItemId(r.id)}
                      onMouseLeave={() =>
                        setHoveredItemId((prev) => (prev === r.id ? null : prev))
                      }
                    >
                      <button
                        type="button"
                        onClick={() => setInspectedRankingId(r.id)}
                        className={`flex w-full items-start justify-between gap-2.5 rounded border p-2.5 text-left transition ${
                          selected
                            ? 'border-amber-300 bg-[#0c0f10] shadow-md ring-1 ring-amber-300/40'
                            : 'border-[#263036] bg-[#0c0f10]/75 hover:border-amber-400/50'
                        }`}
                      >
                        {/* Ảnh món đồ 40x40 thật khi là phương án lắp đồ, hoặc huy hiệu chiến thuật */}
                        {extraItem?.iconUrl ? (
                          <div className="relative shrink-0">
                            <img
                              src={extraItem.iconUrl}
                              alt={extraItem.nameVi}
                              className="h-11 w-11 rounded border border-amber-400/60 bg-[#0e1214] object-cover shadow"
                            />
                            <span className="absolute -bottom-1 -right-1 rounded bg-[#0c0f10]/95 px-1 text-[9px] font-black text-amber-300 ring-1 ring-amber-400/40">
                              {extraItem.cost}g
                            </span>
                          </div>
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#60f0ff]/40 bg-[#60f0ff]/15 text-indigo-300">
                            <Swords className="h-5 w-5" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                              #{r.rank}
                            </span>
                            <span className="text-xs font-extrabold text-white">{r.labelVi}</span>
                          </div>
                          <p className="mt-1 text-[11px] font-semibold text-amber-100/90">
                            {r.summaryVi}
                          </p>
                          {r.counterReasonVi && (
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              ↳ {r.counterReasonVi}
                            </p>
                          )}
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                            r.flippedToWin
                              ? 'bg-emerald-500/25 text-emerald-200'
                              : r.simulation.winner === 'ally'
                                ? 'bg-teal-500/20 text-teal-200'
                                : r.simulation.winner === 'draw'
                                  ? 'bg-amber-500/20 text-amber-200'
                                  : 'bg-rose-500/20 text-rose-200'
                          }`}
                        >
                          {r.flippedToWin
                            ? 'LẬT KÈO'
                            : r.simulation.winner === 'ally'
                              ? 'THẮNG'
                              : r.simulation.winner === 'draw'
                                ? 'HÒA'
                                : 'THUA'}
                        </span>
                      </button>

                      {/* Popover cây mảnh đồ ghép khi rê chuột vào phương án lắp đồ */}
                      {tooltipData && (
                        <div className="pointer-events-none absolute left-2 top-full z-30 mt-1.5 w-64 rounded border border-amber-400/50 bg-[#0e1214] p-2.5 shadow-2xl">
                          <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-white">
                            <span>{tooltipData.nameVi}</span>
                            <span className="text-amber-300">{tooltipData.cost}g</span>
                          </div>
                          <div className="mt-0.5 text-[10px] text-teal-300">
                            {tooltipData.statsSummaryVi}
                          </div>
                          {tooltipData.components.length > 0 && (
                            <div className="mt-2 border-t border-[#263036] pt-1.5">
                              <div className="mb-1 text-[10px] font-bold text-slate-400">
                                Mảnh ghép (+{tooltipData.combineCost}g):
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {tooltipData.components.map((comp, idx) => (
                                  <span
                                    key={`${comp.id}-${idx}`}
                                    className="inline-flex items-center gap-1 rounded bg-[#0e1214] px-1.5 py-0.5 text-[10px] text-slate-200"
                                  >
                                    {comp.iconUrl && (
                                      <img
                                        src={comp.iconUrl}
                                        alt={comp.nameVi}
                                        className="h-4 w-4 rounded-sm object-cover"
                                      />
                                    )}
                                    <span>{comp.nameVi}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===================================================== */}
          {/* SÂN ĐẤU GIẢ LẬP 3D / 2D + BÁO CÁO HẬU TRẬN            */}
          {/* ===================================================== */}
          {displayedSim && (
            <div className="space-y-3.5 rounded border border-[#263036] bg-[#0c0f10]/90 p-3.5">
              {/* Bộ chuyển nhanh góc nhìn 3D Nghiêng | 3D Trên Cao | 2D (Spec 011 — Q1=A) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded border border-[#263036] bg-[#0e1214]/90 p-1 text-[11px] font-extrabold">
                  <button
                    type="button"
                    onClick={() => {
                      setWebglFallbackNote(null);
                      setArenaViewMode('3d_tilted');
                    }}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      arenaViewMode === '3d_tilted'
                        ? 'bg-sky-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    3D Nghiêng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWebglFallbackNote(null);
                      setArenaViewMode('3d_topdown');
                    }}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      arenaViewMode === '3d_topdown'
                        ? 'bg-sky-500 text-slate-950 shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    3D Trên Cao
                  </button>
                  <button
                    type="button"
                    onClick={() => setArenaViewMode('2d')}
                    className={`rounded-lg px-2.5 py-1 transition ${
                      arenaViewMode === '2d'
                        ? 'bg-[#60f0ff] text-white shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    2D Cổ Điển
                  </button>
                </div>
                {webglFallbackNote && (
                  <span className="text-[11px] font-semibold text-amber-300">
                    {webglFallbackNote}
                  </span>
                )}
              </div>

              {arenaViewMode === '2d' ? (
                <BattleArena2D simulation={displayedSim} championMap={championMap} />
              ) : (
                <Suspense
                  fallback={
                    <div className="flex h-[380px] items-center justify-center rounded border border-[#60f0ff]/30 bg-[#0c0f10] text-xs font-bold text-sky-200">
                      Đang khởi tạo Sân Đấu 3D WebGL...
                    </div>
                  }
                >
                  <BattleArena3D
                    simulation={displayedSim}
                    championMap={championMap}
                    cameraPreset={arenaViewMode === '3d_topdown' ? 'topdown' : 'tilted'}
                    onWebGLFallback={handleWebGLFallback}
                  />
                </Suspense>
              )}
              {/* Banner kết luận */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className={`flex-1 rounded border px-3 py-2 text-xs font-extrabold ${
                    displayedSim.winner === 'ally'
                      ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                      : displayedSim.winner === 'enemy'
                        ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                        : 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  <div>{displayedSim.verdictVi}</div>
                  <div className="mt-0.5 text-[11px] font-semibold opacity-90">
                    Kịch bản: {displayedSim.scenarioTitleVi}
                    {displayedSim.testedExtraItemNameVi
                      ? ` · Đang lắp thử: +${displayedSim.testedExtraItemNameVi}`
                      : ''}
                    {displayedSim.partialRosterNoteVi
                      ? ` · ${displayedSim.partialRosterNoteVi}`
                      : ''}
                  </div>
                </div>
                <div className="rounded border border-[#263036] bg-[#0e1214] px-3 py-2 text-right">
                  <div className="text-sm font-black text-white">
                    {displayedSim.durationSec.toFixed(2)}s
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {displayedSim.reachedTimeout ? 'Chạm mốc 25s' : 'Thời lượng giao tranh'}
                  </div>
                </div>
              </div>

              {/* Chú thích 3 màu Sát thương chuẩn TFT */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="flex items-center gap-1.5 font-extrabold text-slate-200">
                  <Flame className="h-3.5 w-3.5 text-orange-400" />
                  Bảng Sát Thương Gây Ra, Chống Chịu &amp; Hồi Phục (Kiểu Bot TFT)
                </span>
                <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold">
                  <span className="flex items-center gap-1 text-orange-300">
                    <span className="h-2.5 w-2.5 rounded-sm bg-orange-400" /> Vật lý
                  </span>
                  <span className="flex items-center gap-1 text-sky-300">
                    <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" /> Phép
                  </span>
                  <span className="flex items-center gap-1 text-slate-100">
                    <span className="h-2.5 w-2.5 rounded-sm bg-white" /> Chuẩn
                  </span>
                </div>
              </div>

              {/* Bảng chi tiết 2 đội: Thanh Máu còn lại + Thanh Sát thương 3 màu + Tanked/Heal/Shield */}
              <div className="grid gap-3 lg:grid-cols-2">
                {(['ally', 'enemy'] as const).map((team) => {
                  const list = displayedSim.combatants
                    .filter((c) => c.team === team)
                    .sort((a, b) => b.totalDamage - a.totalDamage);
                  const teamTotal =
                    team === 'ally'
                      ? displayedSim.allyTotalDamage
                      : displayedSim.enemyTotalDamage;
                  return (
                    <div
                      key={team}
                      className={`space-y-2 rounded border p-2.5 ${
                        team === 'ally'
                          ? 'border-teal-500/30 bg-teal-500/5'
                          : 'border-rose-500/30 bg-rose-500/5'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className={team === 'ally' ? 'text-teal-300' : 'text-rose-300'}>
                          {team === 'ally'
                            ? `Đội Ta (Sống ${displayedSim.allySurvivors}/${list.length})`
                            : `Đội Địch (Sống ${displayedSim.enemySurvivors}/${list.length})`}
                        </span>
                        <span className="text-[11px] text-slate-300">
                          Tổng ST: <strong className="text-white">{teamTotal.toLocaleString('vi-VN')}</strong>
                        </span>
                      </div>

                      {list.map((rep) => {
                        const champ = championMap.get(rep.championId);
                        const physW = (rep.physicalDamage / maxDamageInSim) * 100;
                        const magW = (rep.magicDamage / maxDamageInSim) * 100;
                        const trueW = (rep.trueDamage / maxDamageInSim) * 100;
                        return (
                          <div
                            key={`${team}-${rep.slotIndex}-${rep.championId}`}
                            className="space-y-1.5 rounded-lg border border-[#263036] bg-[#0c0f10]/85 p-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                {champ && <ChampionAvatar champion={champ} size="xs" />}
                                <div>
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                                    <span>{rep.nameVi}</span>
                                    <span className="text-[10px] text-slate-400">Lv{rep.level}</span>
                                    {rep.alive ? (
                                      <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                                        Còn {rep.remainingHpPct}% máu
                                      </span>
                                    ) : (
                                      <span className="rounded bg-rose-500/20 px-1 py-0.5 text-[9px] font-bold text-rose-300">
                                        Hạ gục {rep.diedAtSec?.toFixed(1)}s
                                      </span>
                                    )}
                                  </div>
                                  {/* Thanh máu còn lại */}
                                  <div className="mt-1 h-1.5 w-36 overflow-hidden rounded-full bg-[#12181b]">
                                    <div
                                      style={{ width: `${rep.remainingHpPct}%` }}
                                      className={`h-full ${
                                        team === 'ally' ? 'bg-emerald-400' : 'bg-rose-400'
                                      }`}
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="text-right">
                                <div className="text-xs font-black text-white">
                                  {rep.totalDamage.toLocaleString('vi-VN')}
                                </div>
                                <div className="text-[9px] text-slate-400">Tổng ST gây ra</div>
                              </div>
                            </div>

                            {/* Thanh Sát thương 3 màu chuẩn TFT */}
                            <div className="flex h-2.5 w-full overflow-hidden rounded-md bg-[#0e1214]">
                              {physW > 0 && (
                                <div
                                  style={{ width: `${physW}%` }}
                                  title={`Vật lý: ${rep.physicalDamage.toLocaleString('vi-VN')}`}
                                  className="bg-orange-400"
                                />
                              )}
                              {magW > 0 && (
                                <div
                                  style={{ width: `${magW}%` }}
                                  title={`Phép: ${rep.magicDamage.toLocaleString('vi-VN')}`}
                                  className="bg-sky-400"
                                />
                              )}
                              {trueW > 0 && (
                                <div
                                  style={{ width: `${trueW}%` }}
                                  title={`Chuẩn: ${rep.trueDamage.toLocaleString('vi-VN')}`}
                                  className="bg-white"
                                />
                              )}
                            </div>

                            {/* Con số chi tiết: Vật lý / Phép / Chuẩn + Chống chịu + Hồi máu/Khiên + CC */}
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] text-slate-300">
                              {rep.physicalDamage > 0 && (
                                <span className="text-orange-300">
                                  VL: {rep.physicalDamage.toLocaleString('vi-VN')}
                                </span>
                              )}
                              {rep.magicDamage > 0 && (
                                <span className="text-sky-300">
                                  Phép: {rep.magicDamage.toLocaleString('vi-VN')}
                                </span>
                              )}
                              {rep.trueDamage > 0 && (
                                <span className="text-white">
                                  Chuẩn: {rep.trueDamage.toLocaleString('vi-VN')}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-0.5 text-slate-400">
                                <Shield className="h-2.5 w-2.5" /> Chặn: {rep.damageMitigated.toLocaleString('vi-VN')}
                              </span>
                              {(rep.healingDone > 0 || rep.shieldingDone > 0) && (
                                <span className="text-emerald-300">
                                  Hồi/Khiên:{' '}
                                  {(rep.healingDone + rep.shieldingDone).toLocaleString('vi-VN')}
                                </span>
                              )}
                              {rep.ccAppliedSec > 0 && (
                                <span className="text-purple-300">CC: {rep.ccAppliedSec}s</span>
                              )}
                            </div>

                            {/* Hiệu ứng đã kích hoạt của tướng này */}
                            {rep.triggeredEffectsVi.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {rep.triggeredEffectsVi.map((ef) => (
                                  <span
                                    key={ef}
                                    className="rounded bg-[#12181b] px-1.5 py-0.5 text-[9px] font-semibold text-indigo-200"
                                  >
                                    {ef}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              {/* Nhật Ký Hiệu Ứng Kích Hoạt Theo Giây */}
              {displayedSim.events.length > 0 && (
                <div className="space-y-1.5 rounded border border-[#263036] bg-[#0e1214]/75 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-200">
                    <Activity className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Nhật Ký Hiệu Ứng &amp; Diễn Biến Giao Tranh (Theo Giây)</span>
                  </div>
                  <div className="grid max-h-52 gap-1 overflow-y-auto pr-1 sm:grid-cols-2">
                    {displayedSim.events.map((ev, idx) => (
                      <div
                        key={`${ev.timeSec}-${idx}`}
                        className={`flex items-start gap-2 rounded-lg border px-2 py-1 text-[11px] ${EVENT_BADGE_STYLE[ev.category]}`}
                      >
                        <span className="shrink-0 font-mono text-[10px] font-black opacity-85">
                          {ev.timeSec.toFixed(2)}s
                        </span>
                        <span className="leading-snug">{ev.textVi}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};
