import React, { useMemo, useState } from 'react';
import { Clock, Download, RotateCcw, Shield, Swords, Upload } from 'lucide-react';
import type {
  Champion,
  LaneId,
  MatchupsData,
  MetaCnData,
  MetaTierGrade,
  RankTierId,
} from '../../core/types/index.ts';
import {
  WILD_RIFT_TIMING_MAP_EVENTS,
  buildEnrichedRankedRows,
  predictTeamMatchup5v5,
  type TimingMapPhase,
} from '../../core/ranked-tools/index.ts';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { LANE_MAP_VI } from '../../shared/constants-vi.ts';

/* ============================================================================
 * 6. MATCHUP PREDICTION VIEW (DỰ ĐOÁN KÈO 5v5 BLUE VS RED — KHÔNG GIỚI HẠN LƯỢT)
 * ==========================================================================*/
const DRAFT_LANES: LaneId[] = ['baron', 'jungle', 'mid', 'dragon', 'support'];

export const MatchupPredictionView: React.FC<{
  champions: Champion[];
  championMap: Map<string, Champion>;
  matchups: MatchupsData | null;
  metaCn: MetaCnData | null;
  rankTier: RankTierId;
}> = ({ champions, championMap, matchups, metaCn, rankTier }) => {
  const [blueIds, setBlueIds] = useState<string[]>(['fiora', 'leesin', 'ahri', 'jinx', 'thresh']);
  const [redIds, setRedIds] = useState<string[]>(['darius', 'vi', 'yasuo', 'ezreal', 'lux']);

  const sortedChamps = useMemo(
    () => [...champions].sort((a, b) => a.nameVi.localeCompare(b.nameVi, 'vi')),
    [champions],
  );

  const prediction = useMemo(
    () =>
      predictTeamMatchup5v5({
        blueIds,
        redIds,
        matchups,
        meta: metaCn,
        championMap,
        rankTier,
      }),
    [blueIds, redIds, matchups, metaCn, championMap, rankTier],
  );

  const setSlot = (team: 'blue' | 'red', idx: number, val: string) => {
    if (team === 'blue') setBlueIds((prev) => prev.map((x, i) => (i === idx ? val : x)));
    else setRedIds((prev) => prev.map((x, i) => (i === idx ? val : x)));
  };

  return (
    <div className="space-y-4">
      {/* Thanh tỉ lệ thắng tổng hợp Blue vs Red */}
      <section className="rounded border border-[#263036] bg-[#0e1214] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
          <div className="text-lg font-black text-[#1cfb8c]">
            ĐỘI XANH · {prediction.blueWinProbPct}%
          </div>
          <span className="rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1 text-[10px] font-bold uppercase text-[#9ca8af]">
            MÔ HÌNH 4 TRỤ CỘT · KHÔNG GIỚI HẠN LƯỢT
          </span>
          <div className="text-lg font-black text-[#ff3b6b]">
            {prediction.redWinProbPct}% · ĐỘI ĐỎ
          </div>
        </div>
        <div className="mt-3 flex h-3.5 overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
          <div
            className="bg-gradient-to-r from-[#1cfb8c] to-[#60f0ff] transition-all duration-300"
            style={{ width: `${prediction.blueWinProbPct}%` }}
          />
          <div
            className="bg-gradient-to-r from-[#ff3b6b] to-[#ff1c5c] transition-all duration-300"
            style={{ width: `${prediction.redWinProbPct}%` }}
          />
        </div>
        <p className="mt-2.5 font-mono text-xs text-[#d7dfe3]">{prediction.summaryVi}</p>

        {/* 4 Trụ cột chấm điểm */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 font-mono">
          {[
            { label: 'Kèo Khắc Chế (144 Tướng)', val: prediction.pillars.counterEdge },
            { label: 'Cộng Hợp Đồng Minh', val: prediction.pillars.synergyEdge },
            { label: 'Độ Phủ Vai Trò & Sát Thương', val: prediction.pillars.roleCoverageEdge },
            { label: 'Sức Mạnh Bậc Tier Meta', val: prediction.pillars.tierStrengthEdge },
          ].map((p) => (
            <div key={p.label} className="rounded border border-[#263036] bg-[#0c0f10] p-3">
              <div className="text-[10px] uppercase text-[#7f8e95]">{p.label}</div>
              <div
                className={`mt-1 text-base font-black ${
                  p.val > 0 ? 'text-[#1cfb8c]' : p.val < 0 ? 'text-[#ff3b6b]' : 'text-white'
                }`}
              >
                {p.val > 0 ? `+${p.val}` : p.val}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Chọn 5v5 theo từng đường + Phân tích từng kèo */}
      <section className="space-y-2.5 rounded border border-[#263036] bg-[#0e1214] p-4">
        {DRAFT_LANES.map((ln, idx) => {
          const bChamp = championMap.get(blueIds[idx]);
          const rChamp = championMap.get(redIds[idx]);
          const brk = prediction.laneBreakdowns[idx];
          return (
            <div
              key={ln}
              className="grid items-center gap-3 rounded border border-[#263036] bg-[#0c0f10] p-3 lg:grid-cols-[1fr_auto_1fr]"
            >
              <div className="flex items-center gap-2.5">
                {bChamp && <ChampionAvatar champion={bChamp} size="sm" />}
                <select
                  aria-label={`Đội Xanh ${LANE_MAP_VI[ln]}`}
                  value={blueIds[idx]}
                  onChange={(e) => setSlot('blue', idx, e.target.value)}
                  className="flex-1 rounded border border-[#1cfb8c]/45 bg-[#0e1214] px-2.5 py-1.5 font-mono text-xs font-bold text-white outline-none focus:border-[#1cfb8c]"
                >
                  {sortedChamps.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameVi}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-center font-mono">
                <div className="text-[10px] font-bold uppercase text-[#7f8e95]">{LANE_MAP_VI[ln]}</div>
                <div
                  className={`mt-0.5 inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-black ${
                    brk.advantage >= 2
                      ? 'border-[#1cfb8c]/50 bg-[#1cfb8c]/15 text-[#1cfb8c]'
                      : brk.advantage <= -2
                        ? 'border-[#ff3b6b]/50 bg-[#ff3b6b]/15 text-[#ff3b6b]'
                        : 'border-[#263036] bg-[#12181b] text-[#9ca8af]'
                  }`}
                >
                  <Swords className="h-3 w-3" />
                  <span>{brk.verdictVi}</span>
                </div>
              </div>

              <div className="flex flex-row-reverse items-center gap-2.5">
                {rChamp && <ChampionAvatar champion={rChamp} size="sm" />}
                <select
                  aria-label={`Đội Đỏ ${LANE_MAP_VI[ln]}`}
                  value={redIds[idx]}
                  onChange={(e) => setSlot('red', idx, e.target.value)}
                  className="flex-1 rounded border border-[#ff3b6b]/45 bg-[#0e1214] px-2.5 py-1.5 font-mono text-xs font-bold text-white outline-none focus:border-[#ff3b6b]"
                >
                  {sortedChamps.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameVi}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};

/* ============================================================================
 * 7. TIER LIST MAKER VIEW (TỰ XẾP HẠNG + NẠP TIER LIST HIỆN TẠI + XUẤT PNG)
 * ==========================================================================*/
const MAKER_TIERS: Array<{ id: MetaTierGrade; bg: string; border: string; label: string }> = [
  { id: 'S+', bg: 'bg-[#ffbc00]/20 text-[#ffbc00]', border: 'border-[#ffbc00]/60', label: 'S+' },
  { id: 'S', bg: 'bg-[#1cfb8c]/20 text-[#1cfb8c]', border: 'border-[#1cfb8c]/60', label: 'S' },
  { id: 'A', bg: 'bg-[#60f0ff]/20 text-[#60f0ff]', border: 'border-[#60f0ff]/60', label: 'A' },
  { id: 'B', bg: 'bg-[#a56cff]/20 text-[#d3b3ff]', border: 'border-[#a56cff]/60', label: 'B' },
  { id: 'C', bg: 'bg-[#263036] text-[#c9c9c9]', border: 'border-[#43515a]', label: 'C' },
];

export const TierMakerView: React.FC<{
  champions: Champion[];
  championMap: Map<string, Champion>;
  metaCn: MetaCnData | null;
  lane: LaneId | 'all';
  rankTier: RankTierId;
}> = ({ champions, championMap, metaCn, lane, rankTier }) => {
  const [board, setBoard] = useState<Record<MetaTierGrade, string[]>>({
    'S+': [],
    S: [],
    A: [],
    B: [],
    C: [],
    D: [],
  });
  const [targetTier, setTargetTier] = useState<MetaTierGrade>('S+');
  const [poolQuery, setPoolQuery] = useState('');

  const assignedSet = useMemo(
    () => new Set(Object.values(board).flat()),
    [board],
  );

  const loadFromCurrentMeta = () => {
    const rows = buildEnrichedRankedRows(metaCn, lane, rankTier);
    const next: Record<MetaTierGrade, string[]> = { 'S+': [], S: [], A: [], B: [], C: [], D: [] };
    const seen = new Set<string>();
    for (const r of rows) {
      if (seen.has(r.championId)) continue;
      seen.add(r.championId);
      next[r.computedTier].push(r.championId);
    }
    setBoard(next);
  };

  const resetBoard = () => setBoard({ 'S+': [], S: [], A: [], B: [], C: [], D: [] });

  const addChampToTier = (cid: string, tier: MetaTierGrade) => {
    setBoard((prev) => {
      const next: Record<MetaTierGrade, string[]> = {
        'S+': prev['S+'].filter((x) => x !== cid),
        S: prev.S.filter((x) => x !== cid),
        A: prev.A.filter((x) => x !== cid),
        B: prev.B.filter((x) => x !== cid),
        C: prev.C.filter((x) => x !== cid),
        D: prev.D.filter((x) => x !== cid),
      };
      next[tier] = [...next[tier], cid];
      return next;
    });
  };

  const removeChamp = (cid: string) => {
    setBoard((prev) => ({
      'S+': prev['S+'].filter((x) => x !== cid),
      S: prev.S.filter((x) => x !== cid),
      A: prev.A.filter((x) => x !== cid),
      B: prev.B.filter((x) => x !== cid),
      C: prev.C.filter((x) => x !== cid),
      D: prev.D.filter((x) => x !== cid),
    }));
  };

  const exportTextSummary = () => {
    const lines = MAKER_TIERS.map((t) => {
      const names = board[t.id].map((id) => championMap.get(id)?.nameVi ?? id).join(', ');
      return `[${t.id}] ${names || '(Trống)'}`;
    }).join('\n');
    const blob = new Blob([`HALODAE WR — BẢNG XẾP HẠNG TỰ TẠO\n${lines}\n`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'halodae-wr-tier-list.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const pool = useMemo(() => {
    const q = poolQuery.trim().toLowerCase();
    return champions
      .filter((c) => !assignedSet.has(c.id))
      .filter((c) => !q || c.nameVi.toLowerCase().includes(q))
      .slice(0, 60);
  }, [champions, assignedSet, poolQuery]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] p-3.5 font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadFromCurrentMeta}
            className="inline-flex items-center gap-1.5 rounded border border-[#1cfb8c] bg-[#1cfb8c]/15 px-3 py-1.5 text-xs font-black uppercase text-[#1cfb8c] hover:bg-[#1cfb8c]/25"
          >
            <Upload className="h-3.5 w-3.5" /> Nạp Tier List Hiện Tại
          </button>
          <button
            type="button"
            onClick={resetBoard}
            className="inline-flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-3 py-1.5 text-xs font-bold uppercase text-[#c9c9c9] hover:border-[#ff3b6b] hover:text-[#ff3b6b]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Xóa Bảng
          </button>
          <button
            type="button"
            onClick={exportTextSummary}
            className="inline-flex items-center gap-1.5 rounded border border-[#60f0ff]/45 bg-[#60f0ff]/10 px-3 py-1.5 text-xs font-bold uppercase text-[#60f0ff] hover:bg-[#60f0ff]/20"
          >
            <Download className="h-3.5 w-3.5" /> Xuất Danh Sách
          </button>
        </div>
        <span className="text-[11px] text-[#7f8e95]">
          Chọn bậc mục tiêu rồi bấm tướng bên dưới để xếp hạng (bấm lại tướng trong bảng để gỡ)
        </span>
      </div>

      {/* Bảng 5 bậc S+ / S / A / B / C */}
      <div className="space-y-2 rounded border border-[#263036] bg-[#0e1214] p-3.5">
        {MAKER_TIERS.map((t) => {
          const active = targetTier === t.id;
          return (
            <div
              key={t.id}
              onClick={() => setTargetTier(t.id)}
              className={`flex min-h-[72px] cursor-pointer items-stretch overflow-hidden rounded border transition ${
                active ? 'border-[#1cfb8c] ring-1 ring-[#1cfb8c]/40' : 'border-[#263036]'
              }`}
            >
              <div
                className={`flex w-16 shrink-0 flex-col items-center justify-center border-r font-mono text-lg font-black ${t.bg} ${t.border}`}
              >
                <span>{t.label}</span>
                <span className="text-[9px] opacity-80">{board[t.id].length}</span>
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-2 bg-[#0c0f10] p-2.5">
                {board[t.id].length === 0 ? (
                  <span className="font-mono text-[11px] text-[#536168]">
                    {active ? 'Đang chọn bậc này — bấm tướng bên dưới để thêm...' : 'Trống'}
                  </span>
                ) : (
                  board[t.id].map((cid) => {
                    const c = championMap.get(cid);
                    return (
                      <button
                        key={cid}
                        type="button"
                        title={`Bấm để gỡ ${c?.nameVi ?? cid}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeChamp(cid);
                        }}
                        className="group flex items-center gap-1.5 rounded border border-[#263036] bg-[#0e1214] px-2 py-1 hover:border-[#ff3b6b]"
                      >
                        {c && <ChampionAvatar champion={c} size="xs" />}
                        <span className="font-mono text-[11px] font-bold text-white group-hover:text-[#ff3b6b]">
                          {c?.nameVi ?? cid}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Kho tướng chờ xếp */}
      <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono text-xs font-black uppercase text-white">
            Kho Tướng Chờ Xếp → Thêm vào bậc <span className="text-[#1cfb8c]">{targetTier}</span>
          </div>
          <input
            type="text"
            value={poolQuery}
            onChange={(e) => setPoolQuery(e.target.value)}
            placeholder="Tìm tướng..."
            className="w-48 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1 font-mono text-xs text-white outline-none focus:border-[#1cfb8c]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {pool.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => addChampToTier(c.id, targetTier)}
              className="flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-2 py-1 hover:border-[#1cfb8c]"
            >
              <ChampionAvatar champion={c} size="xs" />
              <span className="font-mono text-[11px] font-bold text-[#d7dfe3]">{c.nameVi}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 8. TIMING MAP VIEW (BẢN ĐỒ MỤC TIÊU TƯƠNG TÁC 4 GIAI ĐOẠN RIFT GUIDE)
 * ==========================================================================*/
const TIMING_PHASES: Array<{ id: TimingMapPhase | 'all'; label: string; timeVi: string }> = [
  { id: 'all', label: 'Tất Cả Giai Đoạn', timeVi: '00:00 – 20:00+' },
  { id: 'early', label: 'Đầu Trận', timeVi: '00:00 – 05:00' },
  { id: 'mid', label: 'Giữa Trận', timeVi: '05:00 – 12:00' },
  { id: 'late', label: 'Cuối Trận', timeVi: '12:00 – 18:00' },
  { id: 'end', label: 'Tàn Trận', timeVi: '18:00+' },
];

export const TimingMapView: React.FC = () => {
  const [phase, setPhase] = useState<TimingMapPhase | 'all'>('all');
  const [activeId, setActiveId] = useState<string>(WILD_RIFT_TIMING_MAP_EVENTS[4].id);

  const visibleEvents = useMemo(
    () =>
      phase === 'all'
        ? WILD_RIFT_TIMING_MAP_EVENTS
        : WILD_RIFT_TIMING_MAP_EVENTS.filter((e) => e.phase === phase),
    [phase],
  );

  const activeEvent =
    visibleEvents.find((e) => e.id === activeId) ?? visibleEvents[0] ?? WILD_RIFT_TIMING_MAP_EVENTS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono">
        {TIMING_PHASES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPhase(p.id)}
            className={`rounded border px-3 py-1.5 text-left transition ${
              phase === p.id
                ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
            }`}
          >
            <div className="text-xs font-black uppercase">{p.label}</div>
            <div className="text-[10px] opacity-80">{p.timeVi}</div>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Bản đồ Summoner's Rift SVG tương tác */}
        <section className="rounded border border-[#263036] bg-[#0e1214] p-4 lg:col-span-6">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase text-[#7f8e95]">
            <span>BẢN ĐỒ TỐC CHIẾN · CHẤM SÁNG VỊ TRÍ MỤC TIÊU</span>
            <span className="text-[#1cfb8c]">{visibleEvents.length} SỰ KIỆN</span>
          </div>
          <div className="relative aspect-square w-full overflow-hidden rounded border border-[#263036] bg-[#080d0f]">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              {/* Khung bản đồ, 3 đường chính & con sông chéo */}
              <rect x="4" y="4" width="92" height="92" rx="4" fill="#0b1316" stroke="#1f2d33" strokeWidth="1" />
              {/* Sông chéo */}
              <line x1="12" y1="12" x2="88" y2="88" stroke="#12313b" strokeWidth="7" strokeLinecap="round" />
              {/* 3 Đường Baron - Mid - Rồng */}
              <polyline points="12,88 12,12 88,12" fill="none" stroke="#1c272c" strokeWidth="4" />
              <line x1="12" y1="88" x2="88" y2="12" stroke="#1c272c" strokeWidth="3.5" />
              <polyline points="12,88 88,88 88,12" fill="none" stroke="#1c272c" strokeWidth="4" />
              {/* Hang Baron & Hang Rồng */}
              <circle cx="34" cy="31" r="6" fill="#a56cff22" stroke="#a56cff66" strokeWidth="0.7" />
              <circle cx="66" cy="69" r="6" fill="#ff3b6b22" stroke="#ff3b6b66" strokeWidth="0.7" />
              {/* Nhà chính Xanh & Đỏ */}
              <circle cx="13" cy="87" r="4.5" fill="#1cfb8c33" stroke="#1cfb8c" strokeWidth="0.8" />
              <circle cx="87" cy="13" r="4.5" fill="#ff3b6b33" stroke="#ff3b6b" strokeWidth="0.8" />
              <text x="34" y="23" textAnchor="middle" fill="#a56cff" fontSize="3.2" fontFamily="monospace" fontWeight="bold">
                HANG BARON
              </text>
              <text x="66" y="79" textAnchor="middle" fill="#ff3b6b" fontSize="3.2" fontFamily="monospace" fontWeight="bold">
                HANG RỒNG
              </text>
            </svg>

            {/* Các chấm phát sáng có thể bấm chọn */}
            {visibleEvents.map((ev) => {
              const isSelected = activeEvent?.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  title={`${ev.timeLabelVi} — ${ev.titleVi}`}
                  onClick={() => setActiveId(ev.id)}
                  style={{ left: `${ev.xPct}%`, top: `${ev.yPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition ${
                    isSelected ? 'z-20 h-6 w-6 scale-125 border-white shadow-[0_0_20px_#1cfb8c]' : 'z-10 h-4 w-4 border-[#0c0f10] opacity-85 hover:scale-110'
                  }`}
                >
                  <span
                    className="block h-full w-full rounded-full"
                    style={{ backgroundColor: ev.accentColor }}
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Chi tiết mốc mục tiêu đang chọn + Danh sách mốc thời gian */}
        <section className="space-y-3 lg:col-span-6">
          {activeEvent && (
            <div className="rounded border border-[#1cfb8c]/50 bg-[#0e1214] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                <span className="inline-flex items-center gap-1.5 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/15 px-2.5 py-0.5 text-xs font-black text-[#1cfb8c]">
                  <Clock className="h-3.5 w-3.5" /> {activeEvent.timeLabelVi}
                </span>
                <span className="text-[11px] font-bold text-[#ffbc00]">{activeEvent.respawnVi}</span>
              </div>
              <h3 className="mt-2 text-lg font-black uppercase text-white">{activeEvent.titleVi}</h3>
              <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#d7dfe3]">
                {activeEvent.descVi}
              </p>
            </div>
          )}

          <div className="space-y-2 rounded border border-[#263036] bg-[#0e1214] p-3.5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
              <Shield className="h-3.5 w-3.5 text-[#1cfb8c]" /> DANH SÁCH MỐC THỜI GIAN CHUẨN RIFT GUIDE
            </div>
            <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
              {visibleEvents.map((ev) => {
                const isSelected = activeEvent?.id === ev.id;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveId(ev.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded border px-3 py-2 text-left font-mono transition ${
                      isSelected
                        ? 'border-[#1cfb8c] bg-[#1cfb8c]/12 text-white'
                        : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: ev.accentColor }}
                      />
                      <span className="truncate text-xs font-bold">{ev.titleVi}</span>
                    </div>
                    <span className="shrink-0 text-xs font-black text-[#1cfb8c]">{ev.timeLabelVi}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
