import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Minus,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { Champion, LaneId, MetaCnData, RankTierId } from '../../core/types/index.ts';
import {
  buildEnrichedRankedRows,
  computeMetaShiftRows,
  computeMetaTrendSeries,
  computeTopMetaReliability,
} from '../../core/ranked-tools/index.ts';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { LANE_MAP_VI, TIER_COLORS } from '../../shared/constants-vi.ts';

interface SharedRankedProps {
  metaCn: MetaCnData | null;
  championMap: Map<string, Champion>;
  lane: LaneId | 'all';
  rankTier: RankTierId;
}

const CHART_PALETTE = ['#1cfb8c', '#60f0ff', '#ffbc00', '#ff3b6b', '#a56cff', '#ff9138'];

/* ============================================================================
 * 1. STATISTICS VIEW (BẢNG THỐNG KÊ 144 TƯỚNG SẮP XẾP ĐA CỘT)
 * ==========================================================================*/
type StatSortKey = 'championScore' | 'winRate' | 'pickRate' | 'banRate' | 'trend';

export const StatisticsView: React.FC<SharedRankedProps> = ({
  metaCn,
  championMap,
  lane,
  rankTier,
}) => {
  const [sortKey, setSortKey] = useState<StatSortKey>('championScore');
  const [sortAsc, setSortAsc] = useState(false);
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const base = buildEnrichedRankedRows(metaCn, lane, rankTier);
    const q = query.trim().toLowerCase();
    const filtered = q
      ? base.filter((r) => {
          const c = championMap.get(r.championId);
          return (c?.nameVi ?? r.championId).toLowerCase().includes(q);
        })
      : base;
    return [...filtered].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortAsc ? diff : -diff;
    });
  }, [metaCn, lane, rankTier, query, sortKey, sortAsc, championMap]);

  const toggleSort = (k: StatSortKey) => {
    if (sortKey === k) setSortAsc((v) => !v);
    else {
      setSortKey(k);
      setSortAsc(false);
    }
  };

  return (
    <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263036] px-4 py-3">
        <div className="relative max-w-xs flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#1cfb8c]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Lọc nhanh tên tướng..."
            className="w-full rounded border border-[#263036] bg-[#0c0f10] py-1.5 pl-8 pr-3 font-mono text-xs text-white placeholder-[#536168] outline-none focus:border-[#1cfb8c]"
          />
        </div>
        <span className="font-mono text-xs text-[#7f8e95]">
          {rows.length} DÒNG THỐNG KÊ · BẤM TIÊU ĐỀ CỘT ĐỂ SẮP XẾP
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[#263036] bg-[#0c0f10] text-[10px] uppercase tracking-wider text-[#7f8e95]">
              <th className="px-3 py-2.5">#</th>
              <th className="px-3 py-2.5">Tướng</th>
              <th className="px-3 py-2.5">Đường</th>
              <th className="px-3 py-2.5 text-center">Bậc</th>
              {(
                [
                  ['championScore', 'Điểm Tướng'],
                  ['winRate', 'Tỉ Lệ Thắng'],
                  ['pickRate', 'Tỉ Lệ Chọn'],
                  ['banRate', 'Tỉ Lệ Cấm'],
                  ['trend', 'Xu Hướng'],
                ] as Array<[StatSortKey, string]>
              ).map(([k, lbl]) => (
                <th key={k} className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort(k)}
                    className={`inline-flex items-center gap-1 uppercase transition ${
                      sortKey === k ? 'text-[#1cfb8c]' : 'hover:text-white'
                    }`}
                  >
                    <span>{lbl}</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263036]/70">
            {rows.map((r, idx) => {
              const champ = championMap.get(r.championId);
              return (
                <tr key={`${r.championId}-${r.lane}`} className="transition hover:bg-[#12181b]">
                  <td className="px-3 py-2 text-[#7f8e95]">{idx + 1}</td>
                  <td className="px-3 py-2">
                    <Link
                      to={`/tuong/${r.championId}`}
                      className="flex items-center gap-2.5 font-bold text-white hover:text-[#1cfb8c]"
                    >
                      {champ && <ChampionAvatar champion={champ} size="xs" />}
                      <span className="uppercase">{champ?.nameVi ?? r.championId}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-[#9ca8af]">{LANE_MAP_VI[r.lane]}</td>
                  <td className="px-3 py-2 text-center">
                    <span
                      className={`inline-block min-w-[30px] rounded border px-1.5 py-0.5 text-[10px] font-black ${TIER_COLORS[r.computedTier]}`}
                    >
                      {r.computedTier}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-black text-[#1cfb8c]">
                    {r.championScore}
                  </td>
                  <td
                    className={`px-3 py-2 text-right font-bold ${
                      r.winRate >= 52 ? 'text-[#1cfb8c]' : r.winRate < 48 ? 'text-[#ff3b6b]' : 'text-white'
                    }`}
                  >
                    {r.winRate.toFixed(2)}%
                  </td>
                  <td className="px-3 py-2 text-right text-[#d7dfe3]">{r.pickRate.toFixed(2)}%</td>
                  <td className="px-3 py-2 text-right text-[#ffbc00]">{r.banRate.toFixed(2)}%</td>
                  <td
                    className={`px-3 py-2 text-right font-bold ${
                      r.trend > 0 ? 'text-[#1cfb8c]' : r.trend < 0 ? 'text-[#ff3b6b]' : 'text-[#7f8e95]'
                    }`}
                  >
                    {r.trend > 0 ? `+${r.trend.toFixed(2)}%` : `${r.trend.toFixed(2)}%`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

/* ============================================================================
 * 2. META TRENDS VIEW (BIỂU ĐỒ SO SÁNH TỐI ĐA 6 TƯỚNG + CLIMBERS / DECLINERS)
 * ==========================================================================*/
type TrendMetric = 'championScore' | 'winRate' | 'pickRate' | 'banRate';

export const MetaTrendsView: React.FC<SharedRankedProps> = ({
  metaCn,
  championMap,
  lane,
  rankTier,
}) => {
  const allRows = useMemo(() => buildEnrichedRankedRows(metaCn, lane, rankTier), [metaCn, lane, rankTier]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [metric, setMetric] = useState<TrendMetric>('championScore');

  const activeIds = useMemo(() => {
    const valid = selectedIds.filter((id) => allRows.some((r) => r.championId === id));
    if (valid.length > 0) return valid;
    return allRows.slice(0, 4).map((r) => r.championId);
  }, [selectedIds, allRows]);

  const series = useMemo(
    () => computeMetaTrendSeries(metaCn, activeIds, lane, rankTier),
    [metaCn, activeIds, lane, rankTier],
  );

  const climbers = useMemo(
    () => [...allRows].sort((a, b) => b.trend - a.trend).slice(0, 6),
    [allRows],
  );
  const decliners = useMemo(
    () => [...allRows].sort((a, b) => a.trend - b.trend).slice(0, 6),
    [allRows],
  );

  const toggleChampion = (cid: string) => {
    setSelectedIds((prev) => {
      const cur = prev.length > 0 ? prev : activeIds;
      if (cur.includes(cid)) return cur.length > 1 ? cur.filter((x) => x !== cid) : cur;
      if (cur.length >= 6) return [...cur.slice(1), cid];
      return [...cur, cid];
    });
  };

  // Tính khung biểu đồ SVG
  const allVals = series.flatMap((s) => s.points.map((p) => p[metric]));
  const minVal = allVals.length ? Math.floor(Math.min(...allVals) - 2) : 0;
  const maxVal = allVals.length ? Math.ceil(Math.max(...allVals) + 2) : 100;
  const span = Math.max(1, maxVal - minVal);
  const xLabels = series[0]?.points.map((p) => p.label) ?? [];

  return (
    <div className="space-y-4">
      <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] pb-3">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              SO SÁNH TỐI ĐA 6 TƯỚNG THEO THỜI GIAN
            </div>
            <h3 className="text-base font-black uppercase text-white">Biểu Đồ Xu Hướng Meta</h3>
          </div>
          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            {(
              [
                ['championScore', 'Điểm Tướng'],
                ['winRate', 'Tỉ Lệ Thắng %'],
                ['pickRate', 'Tỉ Lệ Chọn %'],
                ['banRate', 'Tỉ Lệ Cấm %'],
              ] as Array<[TrendMetric, string]>
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMetric(k)}
                className={`rounded border px-2.5 py-1 font-bold uppercase transition ${
                  metric === k
                    ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                    : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#1cfb8c]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Chú thích 6 tướng đang vẽ */}
        <div className="mt-3 flex flex-wrap gap-2">
          {series.map((s, idx) => {
            const champ = championMap.get(s.championId);
            const color = CHART_PALETTE[idx % CHART_PALETTE.length];
            return (
              <button
                key={s.championId}
                type="button"
                onClick={() => toggleChampion(s.championId)}
                className="inline-flex items-center gap-2 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1 font-mono text-xs font-bold text-white hover:border-[#ff3b6b]"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                <span>{champ?.nameVi ?? s.championId}</span>
                <span className="text-[10px] text-[#7f8e95]">({s.latest[metric]})</span>
              </button>
            );
          })}
        </div>

        {/* SVG Multi-line Chart */}
        <div className="mt-4 overflow-x-auto">
          <svg viewBox="0 0 680 240" className="h-60 w-full min-w-[520px]">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = 20 + t * 180;
              const val = (maxVal - t * span).toFixed(1);
              return (
                <g key={t}>
                  <line x1={48} y1={y} x2={660} y2={y} stroke="#1d262b" strokeDasharray="3 3" />
                  <text x={42} y={y + 4} textAnchor="end" fill="#7f8e95" fontSize="10" fontFamily="monospace">
                    {val}
                  </text>
                </g>
              );
            })}
            {xLabels.map((lbl, idx) => {
              const x = 56 + (idx * 596) / Math.max(1, xLabels.length - 1);
              return (
                <text key={lbl} x={x} y={224} textAnchor="middle" fill="#7f8e95" fontSize="10" fontFamily="monospace">
                  {lbl}
                </text>
              );
            })}
            {series.map((s, sIdx) => {
              const color = CHART_PALETTE[sIdx % CHART_PALETTE.length];
              const pts = s.points
                .map((p, idx) => {
                  const x = 56 + (idx * 596) / Math.max(1, s.points.length - 1);
                  const y = 20 + ((maxVal - p[metric]) / span) * 180;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <g key={s.championId}>
                  <polyline fill="none" stroke={color} strokeWidth="2.4" points={pts} />
                  {s.points.map((p, idx) => {
                    const x = 56 + (idx * 596) / Math.max(1, s.points.length - 1);
                    const y = 20 + ((maxVal - p[metric]) / span) * 180;
                    return <circle key={idx} cx={x} cy={y} r="3.5" fill={color} stroke="#0c0f10" strokeWidth="1" />;
                  })}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chọn nhanh tướng để thêm vào biểu đồ */}
        <div className="mt-3 border-t border-[#263036] pt-3">
          <div className="mb-2 font-mono text-[10px] font-bold uppercase text-[#7f8e95]">
            Bấm tướng để thêm / bớt khỏi biểu đồ (tối đa 6 tướng):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allRows.slice(0, 18).map((r) => {
              const champ = championMap.get(r.championId);
              const isSelected = activeIds.includes(r.championId);
              return (
                <button
                  key={`${r.championId}-${r.lane}`}
                  type="button"
                  onClick={() => toggleChampion(r.championId)}
                  className={`rounded border px-2 py-1 font-mono text-[11px] font-bold transition ${
                    isSelected
                      ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                      : 'border-[#263036] bg-[#0c0f10] text-[#9ca8af] hover:border-[#43515a] hover:text-white'
                  }`}
                >
                  {champ?.nameVi ?? r.championId}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Tăng Mạnh Nhất vs Giảm Mạnh Nhất */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
          <div className="mb-3 flex items-center gap-2 font-mono text-sm font-black uppercase text-[#1cfb8c]">
            <TrendingUp className="h-4 w-4" /> Tăng Mạnh Nhất
          </div>
          <div className="space-y-2">
            {climbers.map((r) => {
              const c = championMap.get(r.championId);
              return (
                <Link
                  key={`${r.championId}-${r.lane}`}
                  to={`/tuong/${r.championId}`}
                  className="flex items-center justify-between rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 hover:border-[#1cfb8c]"
                >
                  <div className="flex items-center gap-2.5">
                    {c && <ChampionAvatar champion={c} size="xs" />}
                    <div>
                      <div className="text-xs font-bold uppercase text-white">{c?.nameVi ?? r.championId}</div>
                      <div className="font-mono text-[10px] text-[#7f8e95]">
                        {LANE_MAP_VI[r.lane]} · Điểm {r.championScore}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-black text-[#1cfb8c]">
                    {r.trend >= 0 ? `+${r.trend.toFixed(2)}%` : `${r.trend.toFixed(2)}%`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
          <div className="mb-3 flex items-center gap-2 font-mono text-sm font-black uppercase text-[#ff3b6b]">
            <TrendingDown className="h-4 w-4" /> Giảm Mạnh Nhất
          </div>
          <div className="space-y-2">
            {decliners.map((r) => {
              const c = championMap.get(r.championId);
              return (
                <Link
                  key={`${r.championId}-${r.lane}`}
                  to={`/tuong/${r.championId}`}
                  className="flex items-center justify-between rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 hover:border-[#ff3b6b]"
                >
                  <div className="flex items-center gap-2.5">
                    {c && <ChampionAvatar champion={c} size="xs" />}
                    <div>
                      <div className="text-xs font-bold uppercase text-white">{c?.nameVi ?? r.championId}</div>
                      <div className="font-mono text-[10px] text-[#7f8e95]">
                        {LANE_MAP_VI[r.lane]} · Điểm {r.championScore}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-black text-[#ff3b6b]">
                    {r.trend > 0 ? `+${r.trend.toFixed(2)}%` : `${r.trend.toFixed(2)}%`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. META SHIFT VIEW (BIẾN ĐỘNG BẬC TIER ▲ / ▼ / =)
 * ==========================================================================*/
export const MetaShiftView: React.FC<SharedRankedProps> = ({
  metaCn,
  championMap,
  lane,
  rankTier,
}) => {
  const [filterDir, setFilterDir] = useState<'all' | 'up' | 'down' | 'same'>('all');
  const rows = useMemo(() => {
    const all = computeMetaShiftRows(metaCn, lane, rankTier);
    return filterDir === 'all' ? all : all.filter((r) => r.direction === filterDir);
  }, [metaCn, lane, rankTier, filterDir]);

  return (
    <section className="space-y-3 rounded border border-[#263036] bg-[#0e1214] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] pb-3 font-mono">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(
            [
              ['all', 'Tất cả'],
              ['up', 'Thăng Hạng ▲'],
              ['down', 'Tụt Hạng ▼'],
              ['same', 'Giữ Nguyên ='],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterDir(id)}
              className={`rounded border px-3 py-1.5 font-bold uppercase transition ${
                filterDir === id
                  ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                  : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#7f8e95]">{rows.length} TƯỚNG</span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {rows.slice(0, 60).map((r) => {
          const c = championMap.get(r.championId);
          return (
            <Link
              key={`${r.championId}-${r.lane}`}
              to={`/tuong/${r.championId}`}
              className="flex items-center justify-between gap-3 rounded border border-[#263036] bg-[#0c0f10] p-3 transition hover:border-[#1cfb8c]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {c && <ChampionAvatar champion={c} size="sm" />}
                <div className="min-w-0">
                  <div className="truncate text-xs font-black uppercase text-white">
                    {c?.nameVi ?? r.championId}
                  </div>
                  <div className="font-mono text-[10px] text-[#7f8e95]">
                    {LANE_MAP_VI[r.lane]} · Thắng {r.winRate.toFixed(1)}%
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs">
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold opacity-70 ${TIER_COLORS[r.previousTier]}`}>
                  {r.previousTier}
                </span>
                {r.direction === 'up' ? (
                  <ArrowUpRight className="h-4 w-4 text-[#1cfb8c]" />
                ) : r.direction === 'down' ? (
                  <ArrowDownRight className="h-4 w-4 text-[#ff3b6b]" />
                ) : (
                  <Minus className="h-3.5 w-3.5 text-[#7f8e95]" />
                )}
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-black ${TIER_COLORS[r.computedTier]}`}>
                  {r.computedTier}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

/* ============================================================================
 * 4. TOP META VIEW (TƯỚNG ỔN ĐỊNH ĐÁNG LEO RANK VS TƯỚNG RỦI RO THẤP ĐIỂM)
 * ==========================================================================*/
export const TopMetaView: React.FC<SharedRankedProps> = ({
  metaCn,
  championMap,
  lane,
  rankTier,
}) => {
  const rows = useMemo(() => computeTopMetaReliability(metaCn, lane, rankTier), [metaCn, lane, rankTier]);
  const reliable = rows.slice(0, 10);
  const risky = [...rows].reverse().slice(0, 10);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
        <div className="mb-3 flex items-center justify-between border-b border-[#263036] pb-2.5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
              TOP LEO RANK ỔN ĐỊNH NHẤT
            </div>
            <h3 className="text-base font-black uppercase text-white">Lựa Chọn Đáng Tin Cậy (7–30 Ngày)</h3>
          </div>
          <Sparkles className="h-5 w-5 text-[#1cfb8c]" />
        </div>
        <div className="space-y-2">
          {reliable.map((r, i) => {
            const c = championMap.get(r.championId);
            return (
              <Link
                key={`${r.championId}-${r.lane}`}
                to={`/tuong/${r.championId}`}
                className="flex items-center justify-between gap-2 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 hover:border-[#1cfb8c]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-5 font-mono text-xs font-black text-[#1cfb8c]">#{i + 1}</span>
                  {c && <ChampionAvatar champion={c} size="xs" />}
                  <div>
                    <div className="text-xs font-bold uppercase text-white">{c?.nameVi ?? r.championId}</div>
                    <div className="font-mono text-[10px] text-[#7f8e95]">
                      {LANE_MAP_VI[r.lane]} · TB 7N: {r.avg7dScore} · TB 30N: {r.avg30dScore}
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-xs font-black text-[#1cfb8c]">{r.championScore} điểm</div>
                  <div className="text-[10px] text-[#60f0ff]">{r.reliabilityLabelVi}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
        <div className="mb-3 flex items-center justify-between border-b border-[#263036] pb-2.5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff3b6b]">
              NHÓM ĐIỂM THẤP / KHÓ LEO RANK
            </div>
            <h3 className="text-base font-black uppercase text-white">Cần Cân Nhắc Khi Chọn Sớm</h3>
          </div>
          <TrendingDown className="h-5 w-5 text-[#ff3b6b]" />
        </div>
        <div className="space-y-2">
          {risky.map((r, i) => {
            const c = championMap.get(r.championId);
            return (
              <Link
                key={`${r.championId}-${r.lane}`}
                to={`/tuong/${r.championId}`}
                className="flex items-center justify-between gap-2 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 hover:border-[#ff3b6b]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-5 font-mono text-xs font-black text-[#ff3b6b]">#{i + 1}</span>
                  {c && <ChampionAvatar champion={c} size="xs" />}
                  <div>
                    <div className="text-xs font-bold uppercase text-white">{c?.nameVi ?? r.championId}</div>
                    <div className="font-mono text-[10px] text-[#7f8e95]">
                      {LANE_MAP_VI[r.lane]} · Thắng {r.winRate.toFixed(1)}% · Biến động {r.volatility}
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-xs font-black text-[#ff3b6b]">{r.championScore} điểm</div>
                  <div className="text-[10px] text-[#7f8e95]">{r.reliabilityLabelVi}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 5. ANALYTICS VIEW (SO SÁNH ĐỐI ĐẦU 1-1 HAI TƯỚNG)
 * ==========================================================================*/
export const AnalyticsView: React.FC<SharedRankedProps> = ({
  metaCn,
  championMap,
  lane,
  rankTier,
}) => {
  const rows = useMemo(() => buildEnrichedRankedRows(metaCn, lane, rankTier), [metaCn, lane, rankTier]);
  const [champAId, setChampAId] = useState<string>('');
  const [champBId, setChampBId] = useState<string>('');

  const rowA = rows.find((r) => r.championId === champAId) ?? rows[0];
  const rowB = rows.find((r) => r.championId === champBId) ?? rows[1] ?? rows[0];
  const champA = rowA ? championMap.get(rowA.championId) : undefined;
  const champB = rowB ? championMap.get(rowB.championId) : undefined;

  const metrics: Array<{ label: string; a: number; b: number; suffix: string; max: number }> =
    rowA && rowB
      ? [
          { label: 'Điểm Tướng (Champion Score)', a: rowA.championScore, b: rowB.championScore, suffix: '', max: 100 },
          { label: 'Tỉ Lệ Thắng', a: rowA.winRate, b: rowB.winRate, suffix: '%', max: 65 },
          { label: 'Tỉ Lệ Chọn', a: rowA.pickRate, b: rowB.pickRate, suffix: '%', max: 30 },
          { label: 'Tỉ Lệ Cấm', a: rowA.banRate, b: rowB.banRate, suffix: '%', max: 60 },
        ]
      : [];

  return (
    <section className="space-y-4 rounded border border-[#263036] bg-[#0e1214] p-4 sm:p-5">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded border border-[#1cfb8c]/40 bg-[#0c0f10] p-3">
          <label className="block font-mono text-[10px] font-bold uppercase text-[#1cfb8c]">
            TƯỚNG A (XANH)
          </label>
          <select
            value={rowA?.championId ?? ''}
            onChange={(e) => setChampAId(e.target.value)}
            className="mt-1.5 w-full rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono text-xs font-bold text-white outline-none focus:border-[#1cfb8c]"
          >
            {rows.map((r) => (
              <option key={`a-${r.championId}-${r.lane}`} value={r.championId}>
                {championMap.get(r.championId)?.nameVi ?? r.championId} ({LANE_MAP_VI[r.lane]} · {r.computedTier})
              </option>
            ))}
          </select>
        </div>

        <div className="rounded border border-[#60f0ff]/40 bg-[#0c0f10] p-3">
          <label className="block font-mono text-[10px] font-bold uppercase text-[#60f0ff]">
            TƯỚNG B (ĐỐI CHIẾU)
          </label>
          <select
            value={rowB?.championId ?? ''}
            onChange={(e) => setChampBId(e.target.value)}
            className="mt-1.5 w-full rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono text-xs font-bold text-white outline-none focus:border-[#60f0ff]"
          >
            {rows.map((r) => (
              <option key={`b-${r.championId}-${r.lane}`} value={r.championId}>
                {championMap.get(r.championId)?.nameVi ?? r.championId} ({LANE_MAP_VI[r.lane]} · {r.computedTier})
              </option>
            ))}
          </select>
        </div>
      </div>

      {rowA && rowB && (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {[
              { row: rowA, champ: champA, accent: 'border-[#1cfb8c]/50 text-[#1cfb8c]' },
              { row: rowB, champ: champB, accent: 'border-[#60f0ff]/50 text-[#60f0ff]' },
            ].map(({ row, champ, accent }, idx) => (
              <div key={idx} className={`flex items-center justify-between rounded border bg-[#0c0f10] p-3.5 ${accent}`}>
                <div className="flex items-center gap-3">
                  {champ && <ChampionAvatar champion={champ} size="md" />}
                  <div>
                    <Link to={`/tuong/${row.championId}`} className="text-base font-black uppercase text-white hover:underline">
                      {champ?.nameVi ?? row.championId}
                    </Link>
                    <div className="font-mono text-xs text-[#7f8e95]">{LANE_MAP_VI[row.lane]}</div>
                  </div>
                </div>
                <span className={`rounded border px-2.5 py-1 font-mono text-sm font-black ${TIER_COLORS[row.computedTier]}`}>
                  {row.computedTier} · {row.championScore}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded border border-[#263036] bg-[#0c0f10] p-4 font-mono">
            {metrics.map((m) => {
              const pctA = Math.min(100, Math.max(4, (m.a / m.max) * 100));
              const pctB = Math.min(100, Math.max(4, (m.b / m.max) * 100));
              return (
                <div key={m.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={m.a >= m.b ? 'font-black text-[#1cfb8c]' : 'text-[#9ca8af]'}>
                      {m.a.toFixed(m.suffix ? 2 : 0)}
                      {m.suffix}
                    </span>
                    <span className="text-[11px] uppercase text-[#7f8e95]">{m.label}</span>
                    <span className={m.b >= m.a ? 'font-black text-[#60f0ff]' : 'text-[#9ca8af]'}>
                      {m.b.toFixed(m.suffix ? 2 : 0)}
                      {m.suffix}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex justify-end overflow-hidden rounded bg-[#12181b]">
                      <div className="h-2 bg-[#1cfb8c]" style={{ width: `${pctA}%` }} />
                    </div>
                    <div className="overflow-hidden rounded bg-[#12181b]">
                      <div className="h-2 bg-[#60f0ff]" style={{ width: `${pctB}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
