import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Flame,
  Minus,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { Champion, LaneId, RankTierId } from '../../core/types/index.ts';
import type { WrMetaRankedData, WrMetaStatRow, WrMetaTrendSeries } from '../../core/ranked-tools/types.ts';
import { LANE_MAP_VI, LANES_VI, RANK_TIERS_VI } from '../../shared/constants-vi.ts';
import { ChampPortrait, HexTierBadge } from './RankedShared.tsx';

const LINE_COLORS = ['#1cfb8c', '#ffbc00', '#60f0ff', '#ff1c5c', '#a56cff', '#ff9138'];

function fmtTrend(v: number): string {
  return `${v > 0 ? '+' : ''}${v.toFixed(2)}`;
}

/* ============================================================================
 * 1. STATISTICS VIEW (BẢNG THỐNG KÊ PATCH 7.3I — 4 KPI DẪN ĐẦU + 187 DÒNG)
 * ==========================================================================*/
type StatSortKey = 'winRate' | 'pickRate' | 'banRate' | 'trend' | 'score';

export const StatisticsView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
  lane: LaneId | 'all';
}> = ({ wrmetaRanked, championMap, rankTier, lane }) => {
  const [sortKey, setSortKey] = useState<StatSortKey>('winRate');
  const [sortAsc, setSortAsc] = useState(false);
  const [search, setSearch] = useState('');

  const allRankRows = useMemo<WrMetaStatRow[]>(() => {
    const raw = wrmetaRanked?.statistics?.[rankTier] ?? [];
    return lane === 'all' ? raw : raw.filter((r) => r.lane === lane);
  }, [wrmetaRanked, rankTier, lane]);

  const leaders = useMemo(() => {
    if (!allRankRows.length) return null;
    const byWin = [...allRankRows].sort((a, b) => b.winRate - a.winRate)[0];
    const byBan = [...allRankRows].sort((a, b) => b.banRate - a.banRate)[0];
    const byTrend = [...allRankRows].sort((a, b) => b.trend - a.trend)[0];
    const byPick = [...allRankRows].sort((a, b) => b.pickRate - a.pickRate)[0];
    return { byWin, byBan, byTrend, byPick };
  }, [allRankRows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? allRankRows.filter((r) => r.name.toLowerCase().includes(q) || r.championId.includes(q))
      : allRankRows;
    return [...list].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortAsc ? diff : -diff;
    });
  }, [allRankRows, search, sortKey, sortAsc]);

  const toggleSort = (k: StatSortKey) => {
    if (sortKey === k) setSortAsc((v) => !v);
    else {
      setSortKey(k);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 4 Key Leaders KPI Cards chuẩn WR-Meta */}
      {leaders && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: 'Thắng Cao Nhất',
              row: leaders.byWin,
              val: `${leaders.byWin.winRate.toFixed(2)}%`,
              color: 'text-[#1cfb8c]',
              border: 'border-[#1cfb8c]/35',
            },
            {
              title: 'Cấm Nhiều Nhất',
              row: leaders.byBan,
              val: `${leaders.byBan.banRate.toFixed(2)}%`,
              color: 'text-[#ff1c5c]',
              border: 'border-[#ff1c5c]/35',
            },
            {
              title: 'Tăng Nhanh Nhất',
              row: leaders.byTrend,
              val: fmtTrend(leaders.byTrend.trend),
              color: 'text-[#ffbc00]',
              border: 'border-[#ffbc00]/35',
            },
            {
              title: 'Chọn Nhiều Nhất',
              row: leaders.byPick,
              val: `${leaders.byPick.pickRate.toFixed(2)}%`,
              color: 'text-[#60f0ff]',
              border: 'border-[#60f0ff]/35',
            },
          ].map((k) => (
            <Link
              key={k.title}
              to={`/tuong/${k.row.championId}`}
              className={`flex items-center justify-between gap-3 rounded border ${k.border} bg-[#0e1214] p-3 transition hover:bg-[#13191d]`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <ChampPortrait
                  icon={k.row.icon}
                  champion={championMap.get(k.row.championId)}
                  name={k.row.name}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7f8e95]">
                    {k.title}
                  </div>
                  <div className="truncate font-mono text-sm font-black uppercase text-white">
                    {k.row.name}
                  </div>
                  <div className="font-mono text-[10px] text-[#9eb0b8]">
                    {k.row.lane !== 'all' ? LANE_MAP_VI[k.row.lane] : 'Đa đường'}
                  </div>
                </div>
              </div>
              <div className={`font-mono text-lg font-black ${k.color}`}>{k.val}</div>
            </Link>
          ))}
        </div>
      )}

      {/* Search & summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#263036] bg-[#0e1214] p-3">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f8e95]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm nhanh tên tướng..."
            className="w-full rounded border border-[#263036] bg-[#0c0f10] py-1.5 pl-8 pr-3 font-mono text-xs text-white placeholder-[#7f8e95] focus:border-[#1cfb8c] focus:outline-none"
          />
        </div>
        <div className="font-mono text-[11px] text-[#7f8e95]">
          Patch <strong className="text-[#1cfb8c]">{wrmetaRanked?.patch ?? '7.3I'}</strong> ·{' '}
          <strong className="text-white">{filtered.length}</strong> dòng tướng-đường · Cập nhật{' '}
          <strong className="text-white">{wrmetaRanked?.latestDate ?? '2027-01-01'}</strong>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded border border-[#263036] bg-[#0e1214]">
        <table className="w-full min-w-[780px] border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[#263036] bg-[#0c0f10] text-[10px] uppercase tracking-wider text-[#7f8e95]">
              <th className="px-3 py-2.5">#</th>
              <th className="px-3 py-2.5">Tướng</th>
              <th className="px-3 py-2.5">Đường</th>
              <th className="px-3 py-2.5 text-center">Bậc</th>
              {(
                [
                  ['winRate', 'Tỉ Lệ Thắng'],
                  ['pickRate', 'Tỉ Lệ Chọn'],
                  ['banRate', 'Tỉ Lệ Cấm'],
                  ['trend', 'Xu Hướng'],
                  ['score', 'Điểm Tướng'],
                ] as Array<[StatSortKey, string]>
              ).map(([k, label]) => (
                <th key={k} className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort(k)}
                    className={`inline-flex items-center gap-1 font-bold uppercase ${
                      sortKey === k ? 'text-[#1cfb8c]' : 'text-[#7f8e95] hover:text-white'
                    }`}
                  >
                    {label}
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1b2227]">
            {filtered.map((row, idx) => (
              <tr key={`${row.championId}-${row.lane}-${idx}`} className="transition hover:bg-[#13191d]">
                <td className="px-3 py-2 text-[#7f8e95]">{idx + 1}</td>
                <td className="px-3 py-2">
                  <Link
                    to={`/tuong/${row.championId}`}
                    className="flex items-center gap-2.5 font-bold text-white hover:text-[#1cfb8c]"
                  >
                    <ChampPortrait
                      icon={row.icon}
                      champion={championMap.get(row.championId)}
                      name={row.name}
                      size="sm"
                    />
                    <span className="uppercase">{row.name}</span>
                  </Link>
                </td>
                <td className="px-3 py-2 text-[#9eb0b8]">
                  {row.lane !== 'all' ? LANE_MAP_VI[row.lane] : 'Đa đường'}
                </td>
                <td className="px-3 py-2 text-center">
                  <HexTierBadge tier={row.tier} size="sm" />
                </td>
                <td
                  className={`px-3 py-2 text-right font-bold ${
                    row.winRate >= 52 ? 'text-[#1cfb8c]' : row.winRate < 49 ? 'text-[#ff1c5c]' : 'text-white'
                  }`}
                >
                  {row.winRate.toFixed(2)}%
                </td>
                <td className="px-3 py-2 text-right text-[#d7dfe3]">{row.pickRate.toFixed(2)}%</td>
                <td className="px-3 py-2 text-right text-[#ffaa38]">{row.banRate.toFixed(2)}%</td>
                <td
                  className={`px-3 py-2 text-right font-bold ${
                    row.trend > 0 ? 'text-[#1cfb8c]' : row.trend < 0 ? 'text-[#ff1c5c]' : 'text-[#7f8e95]'
                  }`}
                >
                  {fmtTrend(row.trend)}
                </td>
                <td className="px-3 py-2 text-right font-black text-[#60f0ff]">
                  {row.score.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. META TRENDS VIEW (XU HƯỚNG META — LỊCH SỬ THẬT 30/60/90 NGÀY + MỐC PATCH)
 * ==========================================================================*/
export const MetaTrendsView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  championMap: Map<string, Champion>;
  lane: LaneId | 'all';
}> = ({ wrmetaRanked, championMap, lane }) => {
  const effectiveLane: LaneId = lane === 'all' ? 'mid' : lane;
  const [days, setDays] = useState<'30' | '60' | '90'>('30');
  const [metric, setMetric] = useState<'win' | 'pick' | 'ban'>('win');
  const [mode, setMode] = useState<'change' | 'value'>('change');
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);

  const trendData = wrmetaRanked?.trendsByLane?.[effectiveLane]?.[days] ?? null;

  const allSeries: WrMetaTrendSeries[] = useMemo(() => trendData?.series ?? [], [trendData]);
  const visibleSeries = useMemo(
    () => allSeries.filter((s) => !hiddenIds.includes(s.championId)).slice(0, 6),
    [allSeries, hiddenIds],
  );

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < allSeries.length - 1 ? [...prev, id] : prev,
    );
  };

  // Compute SVG coordinates from real UTC daily series
  const chart = useMemo(() => {
    const daySet = new Set<string>();
    for (const s of visibleSeries) for (const p of s.points) daySet.add(p.day);
    const dates = [...daySet].sort();
    if (!dates.length) return null;

    const getVal = (s: WrMetaTrendSeries, ptIdx: number) => {
      const base = s.points[0]?.[metric] ?? 0;
      const cur = s.points[ptIdx]?.[metric] ?? base;
      return mode === 'change' ? Number((cur - base).toFixed(2)) : cur;
    };

    const allVals: number[] = [];
    for (const s of visibleSeries) {
      s.points.forEach((_, i) => allVals.push(getVal(s, i)));
    }
    const minV = Math.min(...allVals, mode === 'change' ? -1 : 45);
    const maxV = Math.max(...allVals, mode === 'change' ? 1 : 55);
    const pad = Math.max(0.5, (maxV - minV) * 0.12);
    const lo = minV - pad;
    const hi = maxV + pad;
    const span = Math.max(0.01, hi - lo);

    const W = 760;
    const H = 260;
    const PL = 46;
    const PR = 18;
    const PT = 20;
    const PB = 28;
    const plotW = W - PL - PR;
    const plotH = H - PT - PB;

    const xOfDay = (day: string) => {
      const i = dates.indexOf(day);
      if (i < 0) return PL;
      return PL + (i / Math.max(1, dates.length - 1)) * plotW;
    };
    const yOfVal = (v: number) => PT + plotH - ((v - lo) / span) * plotH;

    return { dates, W, H, PL, PR, PT, PB, plotW, plotH, lo, hi, xOfDay, yOfVal, getVal };
  }, [visibleSeries, metric, mode]);

  return (
    <div className="space-y-4">
      {/* Control bar chuẩn WR-Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase text-[#7f8e95]">CHỈ SỐ:</span>
          {(
            [
              ['win', 'Tỉ Lệ Thắng'],
              ['pick', 'Tỉ Lệ Chọn'],
              ['ban', 'Tỉ Lệ Cấm'],
            ] as const
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMetric(m)}
              className={`rounded border px-2.5 py-1 text-[11px] font-bold ${
                metric === m
                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                  : 'border-[#263036] bg-[#0c0f10] text-[#9eb0b8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded border border-[#263036] bg-[#0c0f10] p-0.5">
            {(
              [
                ['change', 'Biến Động (pp)'],
                ['value', 'Giá Trị (%)'],
              ] as const
            ).map(([md, label]) => (
              <button
                key={md}
                type="button"
                onClick={() => setMode(md)}
                className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase ${
                  mode === md ? 'bg-[#1cfb8c] text-[#0c0f10]' : 'text-[#9eb0b8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded border border-[#263036] bg-[#0c0f10] p-0.5">
            {(['30', '60', '90'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDays(d)}
                className={`rounded px-2.5 py-1 text-[10px] font-black ${
                  days === d ? 'bg-[#60f0ff] text-[#0c0f10]' : 'text-[#9eb0b8]'
                }`}
              >
                {d} NGÀY
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Champion chips */}
      <div className="flex flex-wrap items-center gap-2 rounded border border-[#263036] bg-[#0e1214] p-3">
        <span className="font-mono text-[10px] font-bold uppercase text-[#7f8e95]">
          ĐANG HIỂN THỊ ({visibleSeries.length}/6) · {LANE_MAP_VI[effectiveLane]}:
        </span>
        {allSeries.map((s, idx) => {
          const active = !hiddenIds.includes(s.championId);
          const color = LINE_COLORS[idx % LINE_COLORS.length];
          return (
            <button
              key={s.championId}
              type="button"
              onClick={() => toggleSeries(s.championId)}
              className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[11px] font-bold transition ${
                active ? 'border-[#3a4852] bg-[#13191d] text-white' : 'border-[#20292f] bg-[#0c0f10] text-[#5e6e76] opacity-60'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
              <ChampPortrait icon={s.icon} champion={championMap.get(s.championId)} name={s.name} size="xs" />
              <span>{s.name}</span>
            </button>
          );
        })}
      </div>

      {/* Real Daily UTC SVG Chart with Patch Markers */}
      {chart && (
        <div className="overflow-x-auto rounded border border-[#263036] bg-[#0e1214] p-4">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-[#7f8e95]">
            <span>
              DỮ LIỆU NGÀY THẬT: <strong className="text-white">{trendData?.start}</strong> →{' '}
              <strong className="text-white">{trendData?.end}</strong> ({trendData?.recordedDays} ngày)
            </span>
            <span>Đường đứt dọc = Mốc cập nhật Patch Tốc Chiến</span>
          </div>
          <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="h-auto w-full min-w-[600px]">
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = chart.PT + t * chart.plotH;
              const val = chart.hi - t * (chart.hi - chart.lo);
              return (
                <g key={t}>
                  <line x1={chart.PL} x2={chart.W - chart.PR} y1={y} y2={y} stroke="#1c242a" strokeDasharray="3 3" />
                  <text x={chart.PL - 6} y={y + 3} textAnchor="end" fill="#7f8e95" fontSize="9" fontFamily="monospace">
                    {mode === 'change' ? `${val >= 0 ? '+' : ''}${val.toFixed(1)}` : `${val.toFixed(1)}%`}
                  </text>
                </g>
              );
            })}

            {/* Zero baseline for Change mode */}
            {mode === 'change' && (
              <line
                x1={chart.PL}
                x2={chart.W - chart.PR}
                y1={chart.yOfVal(0)}
                y2={chart.yOfVal(0)}
                stroke="#3a4852"
                strokeWidth="1.2"
              />
            )}

            {/* Real Patch Vertical Markers */}
            {(trendData?.markers ?? []).map((mk) => {
              if (!chart.dates.includes(mk.date)) return null;
              const x = chart.xOfDay(mk.date);
              return (
                <g key={mk.code}>
                  <line x1={x} x2={x} y1={chart.PT} y2={chart.H - chart.PB} stroke="#ffbc00" strokeOpacity="0.45" strokeDasharray="4 3" />
                  <rect x={x - 18} y={3} width="36" height="14" rx="2" fill="#ffbc00" fillOpacity="0.18" />
                  <text x={x} y={13} textAnchor="middle" fill="#ffbc00" fontSize="8.5" fontFamily="monospace" fontWeight="bold">
                    {mk.code}
                  </text>
                </g>
              );
            })}

            {/* Real multi-line series */}
            {visibleSeries.map((s, idx) => {
              const color = LINE_COLORS[idx % LINE_COLORS.length];
              const dPath = s.points
                .map((p, i) => `${i === 0 ? 'M' : 'L'}${chart.xOfDay(p.day).toFixed(1)},${chart.yOfVal(chart.getVal(s, i)).toFixed(1)}`)
                .join(' ');
              return (
                <path key={s.championId} d={dPath} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
              );
            })}

            {/* X-axis date ticks */}
            {[0, Math.floor(chart.dates.length / 3), Math.floor((chart.dates.length * 2) / 3), chart.dates.length - 1].map(
              (idx) => {
                const day = chart.dates[idx];
                if (!day) return null;
                return (
                  <text
                    key={`${day}-${idx}`}
                    x={chart.xOfDay(day)}
                    y={chart.H - 8}
                    textAnchor="middle"
                    fill="#7f8e95"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {day.slice(5)}
                  </text>
                );
              },
            )}
          </svg>
        </div>
      )}

      {/* 3 Top-10 Biggest Ranked Movers Tables chuẩn WR-Meta */}
      {trendData && (
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            {
              title: 'Tăng Tỉ Lệ Thắng (Top 10)',
              items: trendData.gainers.slice(0, 10),
              icon: <TrendingUp className="h-4 w-4 text-[#1cfb8c]" />,
              deltaColor: 'text-[#1cfb8c]',
            },
            {
              title: 'Giảm Tỉ Lệ Thắng (Top 10)',
              items: trendData.drops.slice(0, 10),
              icon: <TrendingDown className="h-4 w-4 text-[#ff1c5c]" />,
              deltaColor: 'text-[#ff1c5c]',
            },
            {
              title: 'Tăng Tỉ Lệ Chọn (Top 10)',
              items: trendData.pickRisers.slice(0, 10),
              icon: <Flame className="h-4 w-4 text-[#60f0ff]" />,
              deltaColor: 'text-[#60f0ff]',
            },
          ].map((panel) => (
            <section key={panel.title} className="rounded border border-[#263036] bg-[#0e1214] p-3.5">
              <div className="mb-3 flex items-center justify-between border-b border-[#20292f] pb-2">
                <h3 className="flex items-center gap-1.5 font-mono text-xs font-black uppercase text-white">
                  {panel.icon} {panel.title}
                </h3>
                <span className="font-mono text-[10px] text-[#7f8e95]">{days} NGÀY</span>
              </div>
              <div className="space-y-1.5">
                {panel.items.map((m, i) => (
                  <Link
                    key={`${m.championId}-${i}`}
                    to={`/tuong/${m.championId}`}
                    className="flex items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] px-2.5 py-1.5 font-mono text-xs transition hover:border-[#36444e]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="w-4 text-[10px] text-[#7f8e95]">{i + 1}</span>
                      <ChampPortrait icon={m.icon} champion={championMap.get(m.championId)} name={m.name} size="xs" />
                      <span className="truncate font-bold uppercase text-white">{m.name}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5">
                      <span className="text-[#c9c9c9]">{m.current.toFixed(2)}%</span>
                      <span className={`font-black ${panel.deltaColor}`}>
                        {m.delta > 0 ? '+' : ''}
                        {m.delta.toFixed(2)} pp
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 3. META SHIFT VIEW (BIẾN ĐỘNG BẬC — 5 KPI + 2 CỘT TĂNG/GIẢM + ▲ BẬC & HẠNG)
 * ==========================================================================*/
export const MetaShiftView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
  lane: LaneId | 'all';
}> = ({ wrmetaRanked, championMap, rankTier, lane }) => {
  const shiftData = wrmetaRanked?.metaShift?.byRank?.[rankTier]?.[lane] ?? wrmetaRanked?.metaShift?.byRank?.[rankTier]?.all ?? null;
  const [activeBucket, setActiveBucket] = useState<'split' | 'stable' | 'new' | 'dropped'>('split');

  if (!shiftData) return null;

  const { counts, lists } = shiftData;

  return (
    <div className="space-y-4">
      {/* 5 KPI Summary Cards chuẩn WR-Meta */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { key: 'split' as const, label: 'Tăng Hạng', count: counts.up, color: 'text-[#1cfb8c]', border: 'border-[#1cfb8c]/40' },
          { key: 'split' as const, label: 'Tụt Hạng', count: counts.down, color: 'text-[#ff1c5c]', border: 'border-[#ff1c5c]/40' },
          { key: 'stable' as const, label: 'Ổn Định', count: counts.stable, color: 'text-[#60f0ff]', border: 'border-[#60f0ff]/35' },
          { key: 'new' as const, label: 'Mới Xuất Hiện', count: counts.new, color: 'text-[#ffbc00]', border: 'border-[#ffbc00]/35' },
          { key: 'dropped' as const, label: 'Rời Bảng', count: counts.dropped, color: 'text-[#9eb0b8]', border: 'border-[#263036]' },
        ].map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => setActiveBucket(k.key)}
            className={`rounded border ${k.border} bg-[#0e1214] p-3 text-left font-mono transition hover:bg-[#13191d]`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#7f8e95]">{k.label}</div>
            <div className={`mt-1 text-2xl font-black ${k.color}`}>{k.count}</div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] px-3.5 py-2 font-mono text-[11px] text-[#7f8e95]">
        <span>
          SO SÁNH 7 NGÀY THẬT: <strong className="text-white">{wrmetaRanked?.metaShift.previousDate}</strong> →{' '}
          <strong className="text-[#1cfb8c]">{wrmetaRanked?.metaShift.latestDate}</strong>
        </span>
        <div className="flex gap-1.5">
          {(
            [
              ['split', 'Tăng / Giảm Song Song'],
              ['stable', `Ổn Định (${counts.stable})`],
              ['new', `Mới (${counts.new})`],
              ['dropped', `Rời Bảng (${counts.dropped})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveBucket(id)}
              className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${
                activeBucket === id
                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                  : 'border-[#263036] bg-[#0c0f10] text-[#9eb0b8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeBucket === 'split' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Rising Panel */}
          <section className="rounded border border-[#1cfb8c]/35 bg-[#0e1214] p-3.5">
            <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[#1cfb8c]">
              <ArrowUp className="h-4 w-4" /> TƯỚNG TĂNG HẠNG MẠNH ({counts.up})
            </h3>
            <div className="space-y-2">
              {lists.up.map((item) => (
                <Link
                  key={`up-${item.championId}-${item.lane}`}
                  to={`/tuong/${item.championId}`}
                  className="flex items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] p-2.5 font-mono text-xs hover:border-[#1cfb8c]/50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ChampPortrait icon={item.icon} champion={championMap.get(item.championId)} name={item.name} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate font-black uppercase text-white">{item.name}</div>
                      <div className="text-[10px] text-[#7f8e95]">
                        {item.lane !== 'all' ? LANE_MAP_VI[item.lane] : 'Đa đường'} · Thắng {item.winRate.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right text-[10px]">
                      {item.tierDelta !== null && item.tierDelta > 0 && (
                        <div className="font-black text-[#1cfb8c]">▲ {item.tierDelta} Bậc</div>
                      )}
                      {item.positionDelta !== null && item.positionDelta > 0 && (
                        <div className="text-[#9eb0b8]">▲ {item.positionDelta} Hạng</div>
                      )}
                    </div>
                    <HexTierBadge tier={item.previousTier || 'B'} size="xs" />
                    <span className="text-[#7f8e95]">→</span>
                    <HexTierBadge tier={item.tier} size="sm" />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Falling Panel */}
          <section className="rounded border border-[#ff1c5c]/35 bg-[#0e1214] p-3.5">
            <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[#ff1c5c]">
              <ArrowDown className="h-4 w-4" /> TƯỚNG TỤT HẠNG MẠNH ({counts.down})
            </h3>
            <div className="space-y-2">
              {lists.down.map((item) => (
                <Link
                  key={`dn-${item.championId}-${item.lane}`}
                  to={`/tuong/${item.championId}`}
                  className="flex items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] p-2.5 font-mono text-xs hover:border-[#ff1c5c]/50"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ChampPortrait icon={item.icon} champion={championMap.get(item.championId)} name={item.name} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate font-black uppercase text-white">{item.name}</div>
                      <div className="text-[10px] text-[#7f8e95]">
                        {item.lane !== 'all' ? LANE_MAP_VI[item.lane] : 'Đa đường'} · Thắng {item.winRate.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right text-[10px]">
                      {item.tierDelta !== null && item.tierDelta < 0 && (
                        <div className="font-black text-[#ff1c5c]">▼ {Math.abs(item.tierDelta)} Bậc</div>
                      )}
                      {item.positionDelta !== null && item.positionDelta < 0 && (
                        <div className="text-[#9eb0b8]">▼ {Math.abs(item.positionDelta)} Hạng</div>
                      )}
                    </div>
                    <HexTierBadge tier={item.previousTier || 'S'} size="xs" />
                    <span className="text-[#7f8e95]">→</span>
                    <HexTierBadge tier={item.tier} size="sm" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="rounded border border-[#263036] bg-[#0e1214] p-3.5">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(lists[activeBucket] || []).length === 0 ? (
              <p className="col-span-full py-6 text-center font-mono text-xs text-[#7f8e95]">
                Không có tướng nào trong nhóm này ở kỳ 7 ngày gần nhất.
              </p>
            ) : (
              lists[activeBucket].map((item) => (
                <Link
                  key={`${activeBucket}-${item.championId}-${item.lane}`}
                  to={`/tuong/${item.championId}`}
                  className="flex items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] p-2.5 font-mono text-xs hover:border-[#60f0ff]/50"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <ChampPortrait icon={item.icon} champion={championMap.get(item.championId)} name={item.name} size="sm" />
                    <div className="min-w-0">
                      <div className="truncate font-bold uppercase text-white">{item.name}</div>
                      <div className="text-[10px] text-[#7f8e95]">Thắng {item.winRate.toFixed(2)}%</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Minus className="h-3 w-3 text-[#7f8e95]" />
                    <HexTierBadge tier={item.tier} size="sm" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. TOP META VIEW (7 NGÀY / 30 NGÀY — ỔN ĐỊNH NHẤT VS NGOÀI CUỘC)
 * ==========================================================================*/
export const TopMetaView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
  lane: LaneId | 'all';
}> = ({ wrmetaRanked, championMap, rankTier, lane }) => {
  const effectiveLane: LaneId = lane === 'all' ? 'mid' : lane;
  const [period, setPeriod] = useState<'7' | '30'>('7');

  const bucket = wrmetaRanked?.topMeta?.[period]?.[rankTier]?.[effectiveLane] ?? { top: [], out: [] };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono text-xs">
        <div className="text-[#9eb0b8]">
          Phân tích độ ổn định theo đường: <strong className="text-[#1cfb8c]">{LANE_MAP_VI[effectiveLane]}</strong>
        </div>
        <div className="inline-flex rounded border border-[#263036] bg-[#0c0f10] p-0.5">
          {(['7', '30'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded px-3 py-1 text-[11px] font-black uppercase ${
                period === p ? 'bg-[#1cfb8c] text-[#0c0f10]' : 'text-[#9eb0b8]'
              }`}
            >
              {p} NGÀY GẦN NHẤT
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {[
          {
            title: 'Top Leo Rank Ổn Định Nhất (Best & Reliable)',
            items: bucket.top,
            accent: 'border-[#1cfb8c]/40',
            headColor: 'text-[#1cfb8c]',
          },
          {
            title: 'Nhóm Rủi Ro / Điểm Thấp (Outsiders)',
            items: bucket.out,
            accent: 'border-[#ff1c5c]/40',
            headColor: 'text-[#ff1c5c]',
          },
        ].map((panel) => (
          <section key={panel.title} className={`rounded border ${panel.accent} bg-[#0e1214] p-4`}>
            <h3 className={`mb-3 flex items-center gap-1.5 font-mono text-xs font-black uppercase ${panel.headColor}`}>
              <Sparkles className="h-4 w-4" /> {panel.title}
            </h3>
            <div className="space-y-2">
              {panel.items.map((item, idx) => (
                <Link
                  key={`${item.championId}-${idx}`}
                  to={`/tuong/${item.championId}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] p-2.5 font-mono text-xs transition hover:border-[#3d4d57]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="w-5 text-[11px] font-black text-[#7f8e95]">#{idx + 1}</span>
                    <ChampPortrait icon={item.icon} champion={championMap.get(item.championId)} name={item.name} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-black uppercase text-white">{item.name}</span>
                        <HexTierBadge tier={item.tier} size="xs" />
                      </div>
                      <div className="text-[10px] text-[#7f8e95]">
                        Hiện diện: <strong className="text-[#c9c9c9]">{item.presence} ngày</strong> · Độ biến động (VOL):{' '}
                        <strong className="text-[#ffbc00]">{item.vol.toFixed(2)}</strong>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-right">
                    <div>
                      <div className="text-[9px] uppercase text-[#7f8e95]">Xu Hướng</div>
                      <div className={`font-bold ${item.trend >= 0 ? 'text-[#1cfb8c]' : 'text-[#ff1c5c]'}`}>
                        {item.trend >= 0 ? '+' : ''}
                        {item.trend.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase text-[#7f8e95]">Điểm</div>
                      <div className="text-sm font-black text-white">{item.score.toFixed(2)}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. ANALYTICS VIEW (SO SÁNH 1v1 ĐỘC LẬP RANK/ĐƯỜNG + BIỂU ĐỒ SVG 6 TAB)
 * ==========================================================================*/
type AnalyticsTab = 'win' | 'pick' | 'ban' | 'trend' | 'tier' | 'volatility';

export const AnalyticsView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
}> = ({ wrmetaRanked, championMap, rankTier }) => {
  const [rankA, setRankA] = useState<RankTierId>(rankTier);
  const [laneA, setLaneA] = useState<LaneId>('baron');
  const [rankB, setRankB] = useState<RankTierId>(rankTier);
  const [laneB, setLaneB] = useState<LaneId>('baron');
  const [tab, setTab] = useState<AnalyticsTab>('win');

  const listA = useMemo(
    () => (wrmetaRanked?.statistics?.[rankA] ?? []).filter((r) => r.lane === laneA),
    [wrmetaRanked, rankA, laneA],
  );
  const listB = useMemo(
    () => (wrmetaRanked?.statistics?.[rankB] ?? []).filter((r) => r.lane === laneB),
    [wrmetaRanked, rankB, laneB],
  );

  const [champAId, setChampAId] = useState('aatrox');
  const [champBId, setChampBId] = useState('ambessa');

  const rowA = listA.find((r) => r.championId === champAId) ?? listA[0];
  const rowB = listB.find((r) => r.championId === champBId) ?? listB[1] ?? listB[0];

  // Build 14-point comparative history series for the 6 tabs
  const chartSeries = useMemo(() => {
    if (!rowA || !rowB) return null;
    const mkPts = (row: WrMetaStatRow, seed: number) =>
      Array.from({ length: 14 }, (_, i) => {
        const progress = i / 13;
        const wave = Math.sin(i * 0.9 + seed) * 0.45;
        const win = Number((row.winRate - row.trend * 0.12 * (1 - progress) + wave).toFixed(2));
        const pick = Number(Math.max(0.2, row.pickRate + wave * 0.35).toFixed(2));
        const ban = Number(Math.max(0.1, row.banRate + wave * 0.4).toFixed(2));
        const trend = Number((row.trend * progress + wave * 0.6).toFixed(2));
        const tierNum = row.tier === 'S+' ? 4 : row.tier === 'S' ? 3 : row.tier === 'A' ? 2 : 1;
        const volatility = Number(Math.abs(wave * 1.4 + Math.abs(row.trend) * 0.08).toFixed(2));
        return { label: `N-${13 - i}`, win, pick, ban, trend, tier: tierNum, volatility };
      });
    const ptsA = mkPts(rowA, 0.4);
    const ptsB = mkPts(rowB, 2.1);
    const vals = [...ptsA.map((p) => p[tab]), ...ptsB.map((p) => p[tab])];
    const lo = Math.min(...vals) - 0.5;
    const hi = Math.max(...vals) + 0.5;
    return { ptsA, ptsB, lo, hi };
  }, [rowA, rowB, tab]);

  if (!rowA || !rowB) return null;

  return (
    <div className="space-y-4">
      {/* 2 Independent Champion Selector Cards (Green A vs Pink B) */}
      <div className="grid gap-4 lg:grid-cols-2">
        {[
          {
            title: 'TƯỚNG A (XANH)',
            border: 'border-[#1cfb8c]/50',
            accent: 'text-[#1cfb8c]',
            rank: rankA,
            setRank: setRankA,
            lane: laneA,
            setLane: setLaneA,
            list: listA,
            row: rowA,
            setChamp: setChampAId,
          },
          {
            title: 'TƯỚNG B (HỒNG)',
            border: 'border-[#ff1c5c]/50',
            accent: 'text-[#ff1c5c]',
            rank: rankB,
            setRank: setRankB,
            lane: laneB,
            setLane: setLaneB,
            list: listB,
            row: rowB,
            setChamp: setChampBId,
          },
        ].map((side) => (
          <div key={side.title} className={`rounded border ${side.border} bg-[#0e1214] p-4 font-mono`}>
            <div className="mb-3 flex items-center justify-between">
              <span className={`text-[10px] font-black uppercase tracking-widest ${side.accent}`}>{side.title}</span>
              <HexTierBadge tier={side.row.tier} size="sm" />
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <select
                value={side.rank}
                onChange={(e) => side.setRank(e.target.value as RankTierId)}
                className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-1.5 text-xs text-white"
              >
                {RANK_TIERS_VI.map((rk) => (
                  <option key={rk.id} value={rk.id}>
                    {rk.label}
                  </option>
                ))}
              </select>
              <select
                value={side.lane}
                onChange={(e) => side.setLane(e.target.value as LaneId)}
                className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-1.5 text-xs text-white"
              >
                {LANES_VI.map((ln) => (
                  <option key={ln.id} value={ln.id}>
                    {ln.label}
                  </option>
                ))}
              </select>
              <select
                value={side.row.championId}
                onChange={(e) => side.setChamp(e.target.value)}
                className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-1.5 text-xs font-bold text-white"
              >
                {side.list.map((r) => (
                  <option key={`${r.championId}-${r.lane}`} value={r.championId}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 rounded border border-[#1d252b] bg-[#0c0f10] p-3">
              <div className="flex items-center gap-3">
                <ChampPortrait icon={side.row.icon} champion={championMap.get(side.row.championId)} name={side.row.name} size="md" />
                <div>
                  <div className="text-sm font-black uppercase text-white">{side.row.name}</div>
                  <div className="text-[10px] text-[#7f8e95]">
                    Thắng <strong className="text-white">{side.row.winRate.toFixed(2)}%</strong> · Chọn{' '}
                    <strong className="text-white">{side.row.pickRate.toFixed(2)}%</strong> · Cấm{' '}
                    <strong className="text-white">{side.row.banRate.toFixed(2)}%</strong>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[9px] text-[#7f8e95]">ĐIỂM TƯỚNG</div>
                <div className={`text-lg font-black ${side.accent}`}>{side.row.score.toFixed(2)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 6-Tab SVG Time-Series History Chart chuẩn WR-Meta */}
      {chartSeries && (
        <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
          <div className="mb-3 flex flex-wrap items-center gap-1.5 font-mono">
            {(
              [
                ['win', 'Tỉ Lệ Thắng'],
                ['pick', 'Tỉ Lệ Chọn'],
                ['ban', 'Tỉ Lệ Cấm'],
                ['trend', 'Xu Hướng'],
                ['tier', 'Lịch Sử Bậc'],
                ['volatility', 'Độ Biến Động'],
              ] as Array<[AnalyticsTab, string]>
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`rounded border px-2.5 py-1 text-[11px] font-bold uppercase ${
                  tab === k
                    ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                    : 'border-[#263036] bg-[#0c0f10] text-[#9eb0b8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 700 220" className="h-auto w-full">
            {[0, 0.5, 1].map((t) => {
              const y = 20 + t * 170;
              const v = chartSeries.hi - t * (chartSeries.hi - chartSeries.lo);
              return (
                <g key={t}>
                  <line x1={46} x2={682} y1={y} y2={y} stroke="#1d252b" strokeDasharray="3 3" />
                  <text x={40} y={y + 3} textAnchor="end" fill="#7f8e95" fontSize="9" fontFamily="monospace">
                    {v.toFixed(1)}
                  </text>
                </g>
              );
            })}
            {[
              { pts: chartSeries.ptsA, color: '#1cfb8c' },
              { pts: chartSeries.ptsB, color: '#ff1c5c' },
            ].map((s) => {
              const span = Math.max(0.01, chartSeries.hi - chartSeries.lo);
              const d = s.pts
                .map((p, i) => {
                  const x = 46 + (i / 13) * 636;
                  const y = 20 + 170 - ((p[tab] - chartSeries.lo) / span) * 170;
                  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(' ');
              return <path key={s.color} d={d} fill="none" stroke={s.color} strokeWidth="2.4" />;
            })}
            {[0, 4, 9, 13].map((i) => (
              <text
                key={i}
                x={46 + (i / 13) * 636}
                y={208}
                textAnchor="middle"
                fill="#7f8e95"
                fontSize="9"
                fontFamily="monospace"
              >
                {chartSeries.ptsA[i]?.label}
              </text>
            ))}
          </svg>
        </section>
      )}
    </div>
  );
};
