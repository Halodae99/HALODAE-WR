import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Coins,
  Crosshair,
  Shield,
  SlidersHorizontal,
  Swords,
  Target,
  Users,
} from 'lucide-react';
import type {
  GamePhaseId,
  LiveMatchState,
  ScannedPlayerStats,
} from '../../core/types/tactics.ts';
import {
  determineGamePhase,
  formatClockFromSeconds,
  parseMatchClockSeconds,
} from '../../core/tactics-engine/live-state-parser.ts';
import {
  simulate1v1Duel,
  simulate5v5Teamfight,
} from '../../core/tactics-engine/combat-simulator.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';

interface TacticalSimulatorPanelProps {
  liveState: LiveMatchState;
  onUpdateLiveState: (next: LiveMatchState) => void;
  isFromScan: boolean;
}

type SimTab = '1v1' | '5v5';

const PHASE_BADGE_STYLE: Record<GamePhaseId, string> = {
  early: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  mid: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
  late: 'border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-200',
};

function recomputeLiveTotals(state: LiveMatchState): LiveMatchState {
  const allies = state.players.filter((p) => p.team === 'ally');
  const enemies = state.players.filter((p) => p.team === 'enemy');
  const allyTotalKills = allies.reduce((s, p) => s + (p.kills ?? 0), 0);
  const enemyTotalKills = enemies.reduce((s, p) => s + (p.kills ?? 0), 0);
  const allyTotalGold = allies.reduce((s, p) => s + (p.gold ?? 0), 0);
  const enemyTotalGold = enemies.reduce((s, p) => s + (p.gold ?? 0), 0);

  const lvs = state.players.map((p) => p.level).filter((n): n is number => n !== null);
  const avgLv = lvs.length > 0 ? lvs.reduce((a, b) => a + b, 0) / lvs.length : null;
  const golds = state.players.map((p) => p.gold).filter((n): n is number => n !== null && n > 0);
  const avgGold = golds.length > 0 ? golds.reduce((a, b) => a + b, 0) / golds.length : null;

  const { phase, phaseLabelVi } = determineGamePhase(state.matchTimeSec, avgLv, avgGold);

  return {
    ...state,
    phase,
    phaseLabelVi,
    allyTotalKills,
    enemyTotalKills,
    allyTotalGold,
    enemyTotalGold,
    goldDiff: allyTotalGold - enemyTotalGold,
  };
}

export const TacticalSimulatorPanel: React.FC<TacticalSimulatorPanelProps> = ({
  liveState,
  onUpdateLiveState,
  isFromScan,
}) => {
  const {
    dictionary,
    metaCn,
    builds,
    championMap,
    runeSpellFingerprints,
    activeMatchChampionId,
  } = useAppData();

  const [simTab, setSimTab] = useState<SimTab>('1v1');
  const [showEditor, setShowEditor] = useState(false);
  const [clockDraft, setClockDraft] = useState(liveState.matchTimeText ?? '08:00');

  useEffect(() => {
    if (liveState.matchTimeText) {
      setClockDraft(liveState.matchTimeText);
    }
  }, [liveState.matchTimeText]);

  const keystoneMap = useMemo(() => {
    const m = new Map<string, { nameVi: string; iconUrl: string }>();
    for (const k of runeSpellFingerprints?.keystones ?? []) {
      m.set(k.id, { nameVi: k.nameVi, iconUrl: k.iconUrl });
    }
    return m;
  }, [runeSpellFingerprints]);

  const spellMap = useMemo(() => {
    const m = new Map<string, { nameVi: string; iconUrl: string }>();
    for (const s of runeSpellFingerprints?.spells ?? []) {
      m.set(s.id, { nameVi: s.nameVi, iconUrl: s.iconUrl });
    }
    return m;
  }, [runeSpellFingerprints]);

  const allyPlayers = useMemo(
    () => liveState.players.filter((p) => p.team === 'ally' && p.championId),
    [liveState.players],
  );
  const enemyPlayers = useMemo(
    () => liveState.players.filter((p) => p.team === 'enemy' && p.championId),
    [liveState.players],
  );

  // Chọn mặc định tướng Ta đang cầm vs tướng Địch nhiều vàng nhất cho kèo Solo 1v1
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

  const chosenAlly =
    allyPlayers.find((p) => p.slotIndex === selectedAllySlot) ?? allyPlayers[0] ?? null;
  const chosenEnemy =
    enemyPlayers.find((p) => p.slotIndex === selectedEnemySlot) ?? enemyPlayers[0] ?? null;

  const duelResult = useMemo(() => {
    if (!dictionary || !metaCn || !builds || !chosenAlly || !chosenEnemy) return null;
    return simulate1v1Duel({
      allyPlayer: chosenAlly,
      enemyPlayer: chosenEnemy,
      liveState,
      champions: dictionary.champions,
      metaCn,
      builds,
    });
  }, [dictionary, metaCn, builds, chosenAlly, chosenEnemy, liveState]);

  const teamfightResult = useMemo(() => {
    if (!dictionary || !metaCn || !builds || allyPlayers.length === 0 || enemyPlayers.length === 0) {
      return null;
    }
    return simulate5v5Teamfight({
      allyPlayers,
      enemyPlayers,
      liveState,
      champions: dictionary.champions,
      metaCn,
      builds,
    });
  }, [dictionary, metaCn, builds, allyPlayers, enemyPlayers, liveState]);

  if (!dictionary || !metaCn || !builds) return null;
  if (allyPlayers.length === 0 && enemyPlayers.length === 0) return null;

  const handleClockApply = (raw: string) => {
    setClockDraft(raw);
    const sec = parseMatchClockSeconds(raw);
    if (sec === null) return;
    onUpdateLiveState(
      recomputeLiveTotals({
        ...liveState,
        matchTimeSec: sec,
        matchTimeText: formatClockFromSeconds(sec),
      }),
    );
  };

  const handleQuickPhase = (phase: GamePhaseId) => {
    const sec = phase === 'early' ? 270 : phase === 'mid' ? 540 : 960;
    const text = formatClockFromSeconds(sec) ?? '09:00';
    setClockDraft(text);
    onUpdateLiveState(
      recomputeLiveTotals({
        ...liveState,
        matchTimeSec: sec,
        matchTimeText: text,
      }),
    );
  };

  const updatePlayer = (
    team: 'ally' | 'enemy',
    slotIndex: number,
    patch: Partial<ScannedPlayerStats>,
  ) => {
    const nextPlayers = liveState.players.map((p) =>
      p.team === team && p.slotIndex === slotIndex ? { ...p, ...patch } : p,
    );
    onUpdateLiveState(recomputeLiveTotals({ ...liveState, players: nextPlayers }));
  };

  const renderKitIcons = (p: ScannedPlayerStats) => {
    const ks = p.keystoneId ? keystoneMap.get(p.keystoneId) : null;
    return (
      <div className="flex items-center gap-1">
        {ks && (
          <img
            src={ks.iconUrl}
            alt={ks.nameVi}
            title={`Ngọc siêu cấp: ${ks.nameVi}`}
            className="h-4 w-4 rounded-full border border-amber-400/60 bg-slate-900 object-cover"
          />
        )}
        {p.spellIds.slice(0, 2).map((sid, i) => {
          const sp = spellMap.get(sid);
          if (!sp) return null;
          return (
            <img
              key={`${sid}-${i}`}
              src={sp.iconUrl}
              alt={sp.nameVi}
              title={`Phép bổ trợ: ${sp.nameVi}`}
              className="h-4 w-4 rounded border border-slate-600 bg-slate-900 object-cover"
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4 rounded-2xl border border-indigo-400/35 bg-gradient-to-br from-[#10182d] via-[#0d1424] to-[#0b1120] p-4">
      {/* ===================================================== */}
      {/* PHẦN A: HIỆN TRẠNG TRẬN ĐẤU (THỜI GIAN · GIAI ĐOẠN · VÀNG · KDA) */}
      {/* ===================================================== */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-extrabold text-white sm:text-base">
              Hiện Trạng Trận Đấu &amp; Giả Lập Chiến Thuật 1v1 / 5v5 (Kiểu Bot TFT · 0% AI)
            </h2>
            <span className="rounded-md border border-indigo-400/40 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-200">
              {isFromScan ? 'Tự đọc từ ảnh bảng điểm' : 'Đang mô phỏng theo đội hình đã chọn'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Tính toán tỉ lệ thắng tĩnh từ <strong>Thời gian trận, Cấp độ, KDA, Vàng, Đồ, Ngọc &amp; Phép bổ trợ</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowEditor((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
            showEditor
              ? 'border-amber-400 bg-amber-400/20 text-amber-200'
              : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-indigo-400'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{showEditor ? 'Thu gọn bảng chỉnh số' : 'Xem & chỉnh Cấp / KDA / Vàng / Ngọc'}</span>
        </button>
      </div>

      {/* Thanh tóm tắt Thời gian · Giai đoạn · Mạng · Chênh lệch vàng */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Clock className="h-3.5 w-3.5 text-sky-400" />
            <span>Thời gian trận</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-lg font-extrabold text-white">
              {liveState.matchTimeText ?? 'Chưa rõ'}
            </span>
            <div className="flex gap-1">
              {(['early', 'mid', 'late'] as const).map((ph) => (
                <button
                  key={ph}
                  type="button"
                  onClick={() => handleQuickPhase(ph)}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition ${
                    liveState.phase === ph
                      ? 'bg-indigo-400 text-slate-950'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {ph === 'early' ? 'Đầu' : ph === 'mid' ? 'Giữa' : 'Cuối'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="text-[11px] font-semibold text-slate-400">Giai đoạn hiện tại</div>
          <div className="mt-1.5">
            <span
              className={`inline-block rounded-lg border px-2 py-1 text-xs font-extrabold ${PHASE_BADGE_STYLE[liveState.phase]}`}
            >
              {liveState.phaseLabelVi}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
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

        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            <span>Chênh lệch kinh tế (Vàng)</span>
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

      {/* Bảng chỉnh trực tiếp thông số 10 tướng (mở khi bấm nút) */}
      {showEditor && (
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/90 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-amber-300">
              Chỉnh nhanh thời gian &amp; thông số từng tướng để thử giả lập (What-If)
            </span>
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <span>Đồng hồ (MM:SS):</span>
              <input
                type="text"
                value={clockDraft}
                onChange={(e) => handleClockApply(e.target.value)}
                placeholder="07:43"
                className="w-20 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center text-xs font-bold text-white outline-none focus:border-amber-400"
              />
            </label>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {(['ally', 'enemy'] as const).map((team) => {
              const list = team === 'ally' ? allyPlayers : enemyPlayers;
              return (
                <div key={team} className="space-y-1.5">
                  <div
                    className={`text-xs font-extrabold ${
                      team === 'ally' ? 'text-teal-300' : 'text-rose-300'
                    }`}
                  >
                    {team === 'ally' ? 'Đội Ta' : 'Đội Địch'}
                  </div>
                  {list.map((p) => {
                    const c = p.championId ? championMap.get(p.championId) : null;
                    if (!c) return null;
                    return (
                      <div
                        key={`${team}-${p.slotIndex}`}
                        className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2 py-1.5 text-[11px]"
                      >
                        <div className="flex min-w-[105px] items-center gap-1.5">
                          <ChampionAvatar champion={c} size="xs" />
                          <span className="truncate font-bold text-white">{c.nameVi}</span>
                        </div>
                        <label className="flex items-center gap-1 text-slate-400">
                          Cấp
                          <input
                            type="number"
                            min={1}
                            max={15}
                            value={p.level ?? 8}
                            onChange={(e) =>
                              updatePlayer(team, p.slotIndex, {
                                level: Math.max(1, Math.min(15, Number(e.target.value) || 1)),
                              })
                            }
                            className="w-11 rounded border border-slate-700 bg-slate-950 px-1 py-0.5 text-center font-bold text-white"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-slate-400">
                          Vàng
                          <input
                            type="number"
                            step={250}
                            min={500}
                            max={30000}
                            value={p.gold ?? 5000}
                            onChange={(e) =>
                              updatePlayer(team, p.slotIndex, {
                                gold: Math.max(500, Number(e.target.value) || 500),
                              })
                            }
                            className="w-16 rounded border border-slate-700 bg-slate-950 px-1 py-0.5 text-center font-bold text-amber-300"
                          />
                        </label>
                        <div className="flex items-center gap-0.5 text-slate-400">
                          <input
                            type="number"
                            min={0}
                            max={40}
                            title="Mạng hạ gục (K)"
                            value={p.kills ?? 0}
                            onChange={(e) =>
                              updatePlayer(team, p.slotIndex, {
                                kills: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-9 rounded border border-slate-700 bg-slate-950 px-1 py-0.5 text-center font-bold text-emerald-300"
                          />
                          <span>/</span>
                          <input
                            type="number"
                            min={0}
                            max={40}
                            title="Số lần nằm xuống (D)"
                            value={p.deaths ?? 0}
                            onChange={(e) =>
                              updatePlayer(team, p.slotIndex, {
                                deaths: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-9 rounded border border-slate-700 bg-slate-950 px-1 py-0.5 text-center font-bold text-rose-300"
                          />
                          <span>/</span>
                          <input
                            type="number"
                            min={0}
                            max={50}
                            title="Hỗ trợ (A)"
                            value={p.assists ?? 0}
                            onChange={(e) =>
                              updatePlayer(team, p.slotIndex, {
                                assists: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            className="w-9 rounded border border-slate-700 bg-slate-950 px-1 py-0.5 text-center font-bold text-sky-300"
                          />
                        </div>
                        {runeSpellFingerprints && (
                          <select
                            value={p.keystoneId ?? ''}
                            onChange={(e) =>
                              updatePlayer(team, p.slotIndex, {
                                keystoneId: e.target.value || null,
                              })
                            }
                            className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-[10px] text-slate-200"
                          >
                            <option value="">-- Ngọc --</option>
                            {runeSpellFingerprints.keystones.map((k) => (
                              <option key={k.id} value={k.id}>
                                {k.nameVi}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* PHẦN B: CHUYỂN TAB SOLO 1v1 <-> GIAO TRANH 5v5        */}
      {/* ===================================================== */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-800 bg-slate-950/90 p-1">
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
      </div>

      {/* ===================================================== */}
      {/* TAB 1: GIẢ LẬP SOLO 1 VS 1                            */}
      {/* ===================================================== */}
      {simTab === '1v1' && (
        <div className="space-y-3">
          {allyPlayers.length === 0 || enemyPlayers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 py-5 text-center text-xs text-slate-400">
              Cần ít nhất 1 tướng Ta và 1 tướng Địch để chạy giả lập tay đôi 1 vs 1.
            </div>
          ) : (
            <>
              {/* Bộ chọn cặp đấu 1v1 siêu nhanh 1 chạm */}
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-teal-500/25 bg-teal-500/5 p-2.5">
                  <div className="mb-1.5 text-[11px] font-extrabold text-teal-300">
                    Chọn Tướng Đội Ta:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {allyPlayers.map((p) => {
                      const c = p.championId ? championMap.get(p.championId) : null;
                      if (!c) return null;
                      const active = chosenAlly?.slotIndex === p.slotIndex;
                      return (
                        <button
                          key={`a1v1-${p.slotIndex}`}
                          type="button"
                          onClick={() => setSelectedAllySlot(p.slotIndex)}
                          className={`flex items-center gap-1.5 rounded-xl border px-2 py-1 text-xs font-bold transition ${
                            active
                              ? 'border-teal-400 bg-teal-400/20 text-white shadow-sm'
                              : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-teal-500/50'
                          }`}
                        >
                          <ChampionAvatar champion={c} size="xs" />
                          <span>{c.nameVi}</span>
                          {p.gold && (
                            <span className="text-[10px] text-amber-300">
                              {(p.gold / 1000).toFixed(1)}k
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-rose-500/25 bg-rose-500/5 p-2.5">
                  <div className="mb-1.5 text-[11px] font-extrabold text-rose-300">
                    Chọn Tướng Đội Địch muốn solo:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {enemyPlayers.map((p) => {
                      const c = p.championId ? championMap.get(p.championId) : null;
                      if (!c) return null;
                      const active = chosenEnemy?.slotIndex === p.slotIndex;
                      return (
                        <button
                          key={`e1v1-${p.slotIndex}`}
                          type="button"
                          onClick={() => setSelectedEnemySlot(p.slotIndex)}
                          className={`flex items-center gap-1.5 rounded-xl border px-2 py-1 text-xs font-bold transition ${
                            active
                              ? 'border-rose-400 bg-rose-400/20 text-white shadow-sm'
                              : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-rose-500/50'
                          }`}
                        >
                          <ChampionAvatar champion={c} size="xs" />
                          <span>{c.nameVi}</span>
                          {p.gold && (
                            <span className="text-[10px] text-amber-300">
                              {(p.gold / 1000).toFixed(1)}k
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {duelResult && chosenAlly && chosenEnemy && (
                <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/85 p-3.5">
                  {/* Đầu kèo 2 tướng + chỉ số thực tế */}
                  <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
                    {(() => {
                      const ac = championMap.get(duelResult.allyChampionId);
                      const ec = championMap.get(duelResult.enemyChampionId);
                      return (
                        <>
                          <div className="flex items-center gap-2.5">
                            {ac && <ChampionAvatar champion={ac} size="md" />}
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-teal-200">
                                {ac?.nameVi ?? 'Tướng Ta'}
                              </div>
                              <div className="text-[11px] text-slate-300">
                                Cấp {chosenAlly.level ?? '?'} ·{' '}
                                {chosenAlly.kills ?? 0}/{chosenAlly.deaths ?? 0}/
                                {chosenAlly.assists ?? 0} ·{' '}
                                <span className="font-bold text-amber-300">
                                  {(chosenAlly.gold ?? 0).toLocaleString('vi-VN')}g
                                </span>
                              </div>
                              <div className="mt-1">{renderKitIcons(chosenAlly)}</div>
                            </div>
                          </div>

                          <div className="text-center">
                            <div className="text-xl font-black tracking-tight text-white">
                              <span className="text-teal-300">{duelResult.allyWinProb}%</span>
                              <span className="mx-1.5 text-xs text-slate-500">VS</span>
                              <span className="text-rose-300">{duelResult.enemyWinProb}%</span>
                            </div>
                            <div className="text-[10px] font-semibold uppercase text-slate-400">
                              Xác suất thắng tay đôi
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2.5 text-right">
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-rose-200">
                                {ec?.nameVi ?? 'Tướng Địch'}
                              </div>
                              <div className="text-[11px] text-slate-300">
                                Cấp {chosenEnemy.level ?? '?'} ·{' '}
                                {chosenEnemy.kills ?? 0}/{chosenEnemy.deaths ?? 0}/
                                {chosenEnemy.assists ?? 0} ·{' '}
                                <span className="font-bold text-amber-300">
                                  {(chosenEnemy.gold ?? 0).toLocaleString('vi-VN')}g
                                </span>
                              </div>
                              <div className="mt-1 flex justify-end">
                                {renderKitIcons(chosenEnemy)}
                              </div>
                            </div>
                            {ec && <ChampionAvatar champion={ec} size="md" />}
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* Thanh xác suất đối đầu */}
                  <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${duelResult.allyWinProb}%` }}
                      className="bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-300"
                    />
                    <div
                      style={{ width: `${duelResult.enemyWinProb}%` }}
                      className="bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-300"
                    />
                  </div>

                  {/* Kết luận kèo */}
                  <div
                    className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                      duelResult.verdictTone === 'favorable'
                        ? 'border-emerald-400/45 bg-emerald-500/10 text-emerald-200'
                        : duelResult.verdictTone === 'unfavorable'
                          ? 'border-rose-400/45 bg-rose-500/10 text-rose-200'
                          : 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                    }`}
                  >
                    {duelResult.verdictVi}
                  </div>

                  {/* 4 trục so sánh */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {duelResult.factors.map((f, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-800/90 bg-slate-900/75 p-2.5"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-slate-200">{f.labelVi}</span>
                          <span>
                            <strong className="text-teal-300">{f.allyScore}</strong>
                            <span className="mx-1 text-slate-500">/</span>
                            <strong className="text-rose-300">{f.enemyScore}</strong>
                          </span>
                        </div>
                        <div className="mt-1.5 grid grid-cols-2 gap-1">
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                            <div
                              style={{ width: `${f.allyScore}%` }}
                              className="h-full bg-teal-400"
                            />
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                            <div
                              style={{ width: `${f.enemyScore}%` }}
                              className="h-full bg-rose-400"
                            />
                          </div>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">{f.noteVi}</p>
                      </div>
                    ))}
                  </div>

                  {/* Chiến thuật 1v1 cụ thể */}
                  <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3">
                    <div className="text-xs font-extrabold text-indigo-200">
                      Chiến thuật xử lý kèo 1 vs 1 ngay lúc này:
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                      {duelResult.tacticsVi.map((tip, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ===================================================== */}
      {/* TAB 2: GIẢ LẬP GIAO TRANH TỔNG 5 VS 5                 */}
      {/* ===================================================== */}
      {simTab === '5v5' && (
        <div className="space-y-3">
          {!teamfightResult ? (
            <div className="rounded-xl border border-dashed border-slate-700 py-5 text-center text-xs text-slate-400">
              Cần có tướng ở cả Đội Ta và Đội Địch để giả lập giao tranh tổng 5 vs 5.
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/85 p-3.5">
              {/* Tỉ lệ thắng 5v5 + Chiến thuật vĩ mô */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                    Chiến thuật vĩ mô tối ưu ({teamfightResult.phaseLabelVi.split(' (')[0]})
                  </div>
                  <div className="mt-0.5 text-sm font-extrabold text-white sm:text-base">
                    {teamfightResult.strategyTitleVi}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-right">
                  <div className="text-lg font-black">
                    <span className="text-teal-300">{teamfightResult.allyWinProb}%</span>
                    <span className="mx-1.5 text-xs text-slate-500">VS</span>
                    <span className="text-rose-300">{teamfightResult.enemyWinProb}%</span>
                  </div>
                  <div className="text-[10px] text-slate-400">Tỉ lệ thắng giao tranh 5v5</div>
                </div>
              </div>

              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  style={{ width: `${teamfightResult.allyWinProb}%` }}
                  className="bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-300"
                />
                <div
                  style={{ width: `${teamfightResult.enemyWinProb}%` }}
                  className="bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-300"
                />
              </div>

              <div
                className={`rounded-xl border px-3 py-2 text-xs font-bold ${
                  teamfightResult.allyWinProb >= 56
                    ? 'border-emerald-400/45 bg-emerald-500/10 text-emerald-200'
                    : teamfightResult.allyWinProb <= 44
                      ? 'border-rose-400/45 bg-rose-500/10 text-rose-200'
                      : 'border-amber-400/45 bg-amber-500/10 text-amber-200'
                }`}
              >
                {teamfightResult.verdictVi}
              </div>

              {/* 2 Mục tiêu sống còn: Khóa ai bên Địch & Bảo kê ai bên Ta */}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {teamfightResult.enemyPriorityTarget && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-2.5">
                    {(() => {
                      const c = championMap.get(teamfightResult.enemyPriorityTarget.championId);
                      return c ? <ChampionAvatar champion={c} size="sm" /> : null;
                    })()}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-rose-300">
                        <Target className="h-3 w-3" /> Mục tiêu Địch nguy hiểm #1
                      </div>
                      <div className="text-xs font-extrabold text-white">
                        {teamfightResult.enemyPriorityTarget.nameVi}
                      </div>
                      <div className="text-[11px] text-rose-100/80">
                        {teamfightResult.enemyPriorityTarget.reasonVi}
                      </div>
                    </div>
                  </div>
                )}

                {teamfightResult.allyProtectTarget && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-teal-500/35 bg-teal-500/10 p-2.5">
                    {(() => {
                      const c = championMap.get(teamfightResult.allyProtectTarget.championId);
                      return c ? <ChampionAvatar champion={c} size="sm" /> : null;
                    })()}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-teal-300">
                        <Shield className="h-3 w-3" /> Chủ lực Đội Ta cần bảo kê
                      </div>
                      <div className="text-xs font-extrabold text-white">
                        {teamfightResult.allyProtectTarget.nameVi}
                      </div>
                      <div className="text-[11px] text-teal-100/80">
                        {teamfightResult.allyProtectTarget.reasonVi}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 4 trục phân tích 5v5 */}
              <div className="grid gap-2 sm:grid-cols-2">
                {teamfightResult.factors.map((f, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-800/90 bg-slate-900/75 p-2.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-200">{f.labelVi}</span>
                      <span>
                        <strong className="text-teal-300">{f.allyScore}</strong>
                        <span className="mx-1 text-slate-500">/</span>
                        <strong className="text-rose-300">{f.enemyScore}</strong>
                      </span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 gap-1">
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          style={{ width: `${f.allyScore}%` }}
                          className="h-full bg-teal-400"
                        />
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          style={{ width: `${f.enemyScore}%` }}
                          className="h-full bg-rose-400"
                        />
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">{f.noteVi}</p>
                  </div>
                ))}
              </div>

              {/* Kế hoạch hành động 5v5 */}
              <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3">
                <div className="text-xs font-extrabold text-amber-200">
                  Kế hoạch đánh 5 vs 5 hiệu quả nhất để lật kèo / kết thúc trận:
                </div>
                <ol className="mt-1.5 space-y-1 text-xs text-slate-100">
                  {teamfightResult.actionPlanVi.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-400/25 text-[10px] font-extrabold text-amber-200">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
