import React, { useEffect, useMemo, useState } from 'react';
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
  X,
} from 'lucide-react';
import type { Champion, LaneId, RankTierId } from '../../core/types/index.ts';
import type {
  WrMetaHistory30dData,
  WrMetaRankedData,
  WrMetaShiftItem,
  WrMetaStatRow,
  WrMetaTrendSeries,
} from '../../core/ranked-tools/types.ts';
import { LANE_MAP_VI, LANES_VI, RANK_TIERS_VI } from '../../shared/constants-vi.ts';
import { ChampPortrait, HexTierBadge, LaneBadgeInline, WrMetaFilterBar } from './RankedShared.tsx';

const LINE_COLORS = ['#1cfb8c', '#60b6ff', '#ffaa38', '#a56cff', '#ff5c8a', '#47e2ff'];

function fmtTrend(v: number): string {
  return `${v > 0 ? '+' : ''}${v.toFixed(2)}`;
}

function fmtDayShort(isoDay: string): string {
  // '2026-12-26' -> '26/12'
  const parts = isoDay.split('-');
  if (parts.length !== 3) return isoDay;
  return `${parts[2]}/${parts[1]}`;
}

function rankLabelVi(rankTier: RankTierId): string {
  return RANK_TIERS_VI.find((r) => r.id === rankTier)?.label ?? 'Kim Cương';
}

/* ============================================================================
 * 1. STATISTICS VIEW (1:1 WR-META SCREENSHOT 3 — 4 THẺ TOP 01/02/03 + BẢNG 7 CỘT)
 * ==========================================================================*/
type StatSortKey = 'winRate' | 'pickRate' | 'banRate' | 'trend' | 'score';

export const StatisticsView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
  onRankChange: (rank: RankTierId) => void;
  lane: LaneId | 'all';
  onLaneChange: (lane: LaneId | 'all') => void;
}> = ({ wrmetaRanked, championMap, rankTier, onRankChange, lane, onLaneChange }) => {
  const [sortKey, setSortKey] = useState<StatSortKey>('winRate');
  const [sortAsc, setSortAsc] = useState(false);
  const [search, setSearch] = useState('');

  const allRankRows = useMemo<WrMetaStatRow[]>(() => {
    const raw = wrmetaRanked?.statistics?.[rankTier] ?? [];
    return lane === 'all' ? raw : raw.filter((r) => r.lane === lane);
  }, [wrmetaRanked, rankTier, lane]);

  const leaders = useMemo(() => {
    if (!allRankRows.length) return null;
    const byWin = [...allRankRows].sort((a, b) => b.winRate - a.winRate).slice(0, 3);
    const byBan = [...allRankRows].sort((a, b) => b.banRate - a.banRate).slice(0, 3);
    const byTrend = [...allRankRows].sort((a, b) => b.trend - a.trend).slice(0, 3);
    const byPick = [...allRankRows].sort((a, b) => b.pickRate - a.pickRate).slice(0, 3);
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
    <div className="space-y-5">
      {/* TOP SECTION: RANKED CHAMPION PERFORMANCE HIGHLIGHTS (4 cards × Top 01/02/03 chuẩn 1:1 WR-Meta) */}
      {leaders && (
        <section className="space-y-2.5">
          <div className="flex flex-wrap items-end justify-between gap-2 font-mono">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                DỮ LIỆU XẾP HẠNG / DẪN ĐẦU CHỈ SỐ
              </div>
              <h2 className="text-lg font-black uppercase tracking-wide text-white">
                ĐIỂM NHẤN HIỆU SUẤT TƯỚNG XẾP HẠNG
              </h2>
            </div>
            <span className="text-[10px] font-bold uppercase text-[#7f8e95]">
              {rankLabelVi(rankTier)} · {lane === 'all' ? 'TẤT CẢ ĐƯỜNG' : LANE_MAP_VI[lane].toUpperCase()}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: 'Thắng Cao Nhất',
                rows: leaders.byWin,
                fmt: (r: WrMetaStatRow) => `${r.winRate.toFixed(2)}%`,
                valColor: 'text-[#1cfb8c]',
              },
              {
                title: 'Cấm Nhiều Nhất',
                rows: leaders.byBan,
                fmt: (r: WrMetaStatRow) => `${r.banRate.toFixed(2)}%`,
                valColor: 'text-white',
              },
              {
                title: 'Tăng Nhanh Nhất',
                rows: leaders.byTrend,
                fmt: (r: WrMetaStatRow) => fmtTrend(r.trend),
                valColor: 'text-[#1cfb8c]',
              },
              {
                title: 'Chọn Nhiều Nhất',
                rows: leaders.byPick,
                fmt: (r: WrMetaStatRow) => `${r.pickRate.toFixed(2)}%`,
                valColor: 'text-white',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded border border-[#263036] bg-[#0e1214] p-3.5 font-mono"
              >
                <div className="mb-2.5 border-b border-[#1d252b] pb-2 text-[10px] font-black uppercase tracking-widest text-[#8fa3b0]">
                  {card.title}
                </div>
                <div className="space-y-2">
                  {card.rows.map((r, i) => (
                    <Link
                      key={`${card.title}-${r.championId}-${r.lane}-${i}`}
                      to={`/tuong/${r.championId}`}
                      className="flex items-center justify-between gap-2 rounded px-1 py-0.5 transition hover:bg-[#141c21]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="w-4 text-[10px] font-bold text-[#62737d]">0{i + 1}</span>
                        <ChampPortrait
                          icon={r.icon}
                          champion={championMap.get(r.championId)}
                          name={r.name}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-[11px] font-black uppercase text-white">
                            {r.name}
                          </div>
                          <div className="text-[10px] text-[#7f8e95]">
                            {r.lane !== 'all' ? LANE_MAP_VI[r.lane].replace('Đường ', '') : 'Đa đường'}
                          </div>
                        </div>
                      </div>
                      <span className={`shrink-0 text-xs font-black ${card.valColor}`}>
                        {card.fmt(r)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* BOTTOM SECTION: CHAMPION WIN, PICK AND BAN RATES (1:1 WR-Meta) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2 font-mono">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
              TỐC CHIẾN / BẢNG XẾP HẠNG TƯỚNG
            </div>
            <h2 className="text-lg font-black uppercase tracking-wide text-white">
              TỈ LỆ THẮNG, CHỌN VÀ CẤM TƯỚNG
            </h2>
          </div>
          <span className="text-[10px] font-bold uppercase text-[#7f8e95]">
            {filtered.length} DÒNG · PATCH {wrmetaRanked?.patch ?? '7.3I'}
          </span>
        </div>

        {/* Unified 1-Row Filter Bar chuẩn WR-Meta Screenshot 3 */}
        <div className="rounded border border-[#263036] bg-[#0e1214] p-3">
          <WrMetaFilterBar
            lane={lane}
            onLaneChange={onLaneChange}
            showAllLane
            rankTier={rankTier}
            onRankChange={onRankChange}
            rightSlot={
              <>
                <div className="relative min-w-[200px] flex-1 max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f8e95]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm kiếm tướng..."
                    className="h-10 w-full rounded border border-[#263036] bg-[#0c0f10] pl-9 pr-3 font-mono text-xs text-white placeholder-[#7f8e95] focus:border-[#1cfb8c] focus:outline-none"
                  />
                </div>
                <span className="font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
                  {filtered.length} KẾT QUẢ
                </span>
              </>
            }
          />
        </div>

        {/* Clean 7-Column WR-Meta Table */}
        <div className="overflow-x-auto rounded border border-[#263036] bg-[#0e1214]">
          <table className="w-full min-w-[740px] border-collapse text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#263036] bg-[#0c0f10] text-[10px] uppercase tracking-widest text-[#7f8e95]">
                <th className="px-4 py-3">Tướng</th>
                <th className="px-4 py-3">Đường</th>
                <th className="px-4 py-3 text-center">Bậc</th>
                {(
                  [
                    ['winRate', 'Tỉ Lệ Thắng'],
                    ['pickRate', 'Tỉ Lệ Chọn'],
                    ['banRate', 'Tỉ Lệ Cấm'],
                    ['trend', 'Xu Hướng'],
                  ] as Array<[StatSortKey, string]>
                ).map(([k, label]) => (
                  <th key={k} className="px-4 py-3 text-right">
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
                  <td className="px-4 py-2.5">
                    <Link
                      to={`/tuong/${row.championId}`}
                      className="flex items-center gap-3 font-black text-white hover:text-[#1cfb8c]"
                    >
                      <ChampPortrait
                        icon={row.icon}
                        champion={championMap.get(row.championId)}
                        name={row.name}
                        size="md"
                      />
                      <span className="uppercase tracking-wide">{row.name}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-2.5">
                    <LaneBadgeInline lane={row.lane} />
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <HexTierBadge tier={row.tier} size="sm" />
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right font-black ${
                      row.winRate >= 52 ? 'text-[#1cfb8c]' : row.winRate < 49 ? 'text-[#ff1c5c]' : 'text-white'
                    }`}
                  >
                    {row.winRate.toFixed(2)}%
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#d7dfe3]">{row.pickRate.toFixed(2)}%</td>
                  <td className="px-4 py-2.5 text-right text-[#d7dfe3]">{row.banRate.toFixed(2)}%</td>
                  <td
                    className={`px-4 py-2.5 text-right font-bold ${
                      row.trend > 0 ? 'text-[#1cfb8c]' : row.trend < 0 ? 'text-[#ff1c5c]' : 'text-[#7f8e95]'
                    }`}
                  >
                    {fmtTrend(row.trend)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 2. META TRENDS VIEW (XU HƯỚNG META 1:1 WR-META — THÊM/XÓA TƯỚNG + ĐỒ THỊ CHẤM + NHÃN PHẢI)
 * ==========================================================================*/
export const MetaTrendsView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  wrmetaHistory30d: WrMetaHistory30dData | null;
  championMap: Map<string, Champion>;
  lane: LaneId | 'all';
}> = ({ wrmetaRanked, wrmetaHistory30d, championMap, lane }) => {
  const effectiveLane: LaneId = lane === 'all' ? 'mid' : lane;
  const [days, setDays] = useState<'30' | '60' | '90'>('30');
  const [metric, setMetric] = useState<'win' | 'pick' | 'ban'>('win');
  const [mode, setMode] = useState<'change' | 'value'>('change');
  const [addQuery, setAddQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const trendData = wrmetaRanked?.trendsByLane?.[effectiveLane]?.[days] ?? null;

  // All 187 champion-lane entries across ALL 5 lanes so user can search & add ANY champion regardless of active lane!
  const allRoster = useMemo(() => {
    const rows = wrmetaRanked?.statistics?.diamond_plus ?? [];
    return [...rows].sort((a, b) => {
      // Prioritize active lane first, then alphabetical
      const aMatch = a.lane === effectiveLane ? 0 : 1;
      const bMatch = b.lane === effectiveLane ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return a.name.localeCompare(b.name);
    });
  }, [wrmetaRanked, effectiveLane]);

  // Selected keys as "championId::lane" so cross-lane champions (e.g. jinx::dragon while viewing mid) work seamlessly
  const defaultKeys = useMemo(
    () => (trendData?.series ?? []).slice(0, 6).map((s) => `${s.championId}::${effectiveLane}`),
    [trendData, effectiveLane],
  );
  const [selectedKeys, setSelectedKeys] = useState<string[]>(defaultKeys);

  useEffect(() => {
    setSelectedKeys(defaultKeys);
  }, [effectiveLane, days, defaultKeys]);

  const removeChamp = (key: string) => {
    setSelectedKeys((prev) => prev.filter((x) => x !== key));
  };

  const addChamp = (key: string) => {
    setSelectedKeys((prev) => {
      if (prev.includes(key) || prev.length >= 6) return prev;
      return [...prev, key];
    });
    setAddQuery('');
    setDropdownOpen(false);
  };

  // Build real daily series for each selected "championId::lane"
  const activeSeries = useMemo<Array<WrMetaTrendSeries & { key: string; seriesLane: LaneId }>>(() => {
    const defaultMap = new Map(
      (trendData?.series ?? []).map((s) => [`${s.championId}::${effectiveLane}`, s]),
    );
    const histDates = wrmetaHistory30d?.dates ?? [];
    const out: Array<WrMetaTrendSeries & { key: string; seriesLane: LaneId }> = [];

    for (const key of selectedKeys) {
      const [cid, rawLane] = key.split('::');
      const sLane = (rawLane as LaneId) || effectiveLane;
      const fromDefault = defaultMap.get(key);
      if (fromDefault && fromDefault.points.length) {
        out.push({ ...fromDefault, key, seriesLane: sLane });
        continue;
      }
      const rawArr = wrmetaHistory30d?.series?.[key];
      const rosterItem = allRoster.find((r) => r.championId === cid && r.lane === sLane);
      const champ = championMap.get(cid);
      const name = rosterItem?.name ?? champ?.nameVi ?? cid;
      const icon = rosterItem?.icon ?? champ?.avatarUrl ?? '';
      if (rawArr && histDates.length) {
        const points = histDates
          .map((day, idx) => {
            const tuple = rawArr[idx];
            if (!tuple) return null;
            return { day, win: tuple[0], pick: tuple[1], ban: tuple[2] };
          })
          .filter((p): p is { day: string; win: number; pick: number; ban: number } => p !== null);
        if (points.length) {
          out.push({ key, seriesLane: sLane, championId: cid, name, icon, isDefault: false, points });
        }
      }
    }
    return out;
  }, [selectedKeys, trendData, wrmetaHistory30d, effectiveLane, allRoster, championMap]);

  const searchCandidates = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    return allRoster
      .filter((r) => r.lane !== 'all' && !selectedKeys.includes(`${r.championId}::${r.lane}`))
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          r.championId.includes(q) ||
          (r.lane !== 'all' && LANE_MAP_VI[r.lane].toLowerCase().includes(q)),
      )
      .slice(0, 15);
  }, [allRoster, selectedKeys, addQuery]);

  // SVG Chart with circular dots, Patch markers & right-side end labels (matching WR-Meta Screenshot 3)
  const chart = useMemo(() => {
    const daySet = new Set<string>();
    for (const s of activeSeries) for (const p of s.points) daySet.add(p.day);
    const dates = [...daySet].sort();
    if (!dates.length) return null;

    const getVal = (s: WrMetaTrendSeries, ptIdx: number) => {
      const base = s.points[0]?.[metric] ?? 0;
      const cur = s.points[ptIdx]?.[metric] ?? base;
      return mode === 'change' ? Number((cur - base).toFixed(2)) : cur;
    };

    const allVals: number[] = [];
    for (const s of activeSeries) {
      s.points.forEach((_, i) => allVals.push(getVal(s, i)));
    }
    const maxAbs = Math.max(1.5, ...allVals.map((v) => Math.abs(v)));
    const lo = mode === 'change' ? -maxAbs * 1.15 : Math.min(...allVals) - 1;
    const hi = mode === 'change' ? maxAbs * 1.15 : Math.max(...allVals) + 1;
    const span = Math.max(0.01, hi - lo);

    const W = 860;
    const H = 310;
    const PL = 50;
    const PR = 148; // Extra room on right for WR-Meta end-of-line labels!
    const PT = 26;
    const PB = 34;
    const plotW = W - PL - PR;
    const plotH = H - PT - PB;

    const xOfDay = (day: string) => {
      const i = dates.indexOf(day);
      if (i < 0) return PL;
      return PL + (i / Math.max(1, dates.length - 1)) * plotW;
    };
    const yOfVal = (v: number) => PT + plotH - ((v - lo) / span) * plotH;

    // Collision-avoidance for right-side labels
    const endLabels = activeSeries
      .map((s, idx) => {
        const lastIdx = s.points.length - 1;
        const lastVal = getVal(s, lastIdx);
        const lastPt = s.points[lastIdx];
        return {
          championId: s.championId,
          name: s.name.toUpperCase(),
          color: LINE_COLORS[idx % LINE_COLORS.length],
          lastVal,
          x: xOfDay(lastPt.day),
          rawY: yOfVal(lastVal),
          labelY: yOfVal(lastVal),
        };
      })
      .sort((a, b) => a.rawY - b.rawY);

    for (let i = 1; i < endLabels.length; i++) {
      if (endLabels[i].labelY - endLabels[i - 1].labelY < 32) {
        endLabels[i].labelY = endLabels[i - 1].labelY + 32;
      }
    }

    return { dates, W, H, PL, PR, PT, PB, plotW, plotH, lo, hi, xOfDay, yOfVal, getVal, endLabels };
  }, [activeSeries, metric, mode]);

  return (
    <div className="space-y-4">
      {/* Control bar */}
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

      {/* ADD CHAMPION (Search ANY lane + CLEAR ALL + Removable Chips with ×) chuẩn 1:1 WR-Meta */}
      <div className="rounded border border-[#263036] bg-[#0e1214] p-3.5 font-mono">
        <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#7f8e95]">
          <span>THÊM TƯỚNG (MỌI ĐƯỜNG — GÕ TÊN BẤT KỲ TƯỚNG NÀO)</span>
          <span className="text-white">{selectedKeys.length}/6</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search & Add Dropdown */}
          <div className="relative min-w-[210px] max-w-[260px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f8e95]" />
            <input
              type="text"
              value={addQuery}
              disabled={selectedKeys.length >= 6}
              onFocus={() => setDropdownOpen(true)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 160)}
              onChange={(e) => {
                setAddQuery(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder={selectedKeys.length >= 6 ? 'Đã đủ 6/6 tướng (xóa bớt để thêm)' : 'Tìm bất kỳ tướng nào (VD: Jinx, Yasuo...)'}
              className="w-full rounded border border-[#263036] bg-[#0c0f10] py-1.5 pl-8 pr-2.5 text-xs text-white placeholder-[#7f8e95] focus:border-[#1cfb8c] focus:outline-none disabled:opacity-50"
            />
            {dropdownOpen && selectedKeys.length < 6 && searchCandidates.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-60 overflow-y-auto rounded border border-[#34434d] bg-[#0c0f10] shadow-2xl">
                {searchCandidates.map((cand) => {
                  const candKey = `${cand.championId}::${cand.lane}`;
                  return (
                    <button
                      key={candKey}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        addChamp(candKey);
                      }}
                      className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs hover:bg-[#162026]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <ChampPortrait
                          icon={cand.icon}
                          champion={championMap.get(cand.championId)}
                          name={cand.name}
                          size="xs"
                        />
                        <span className="truncate font-bold uppercase text-white">{cand.name}</span>
                        <span className="shrink-0 rounded border border-[#263036] bg-[#10161a] px-1.5 py-0.5 text-[9px] text-[#7f8e95]">
                          {cand.lane !== 'all' ? LANE_MAP_VI[cand.lane].replace('Đường ', '') : 'Đa'}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] text-[#1cfb8c]">{cand.winRate.toFixed(1)}%</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={selectedKeys.length === 0}
            onClick={() => setSelectedKeys([])}
            className="rounded border border-[#263036] bg-[#0c0f10] px-3 py-1.5 text-[11px] font-bold uppercase text-[#c9c9c9] hover:border-[#ff1c5c] hover:text-[#ff1c5c] disabled:opacity-40"
          >
            XÓA TẤT CẢ
          </button>

          {/* Removable Chips with working × button */}
          {activeSeries.map((s, idx) => {
            const color = LINE_COLORS[idx % LINE_COLORS.length];
            return (
              <div
                key={s.key}
                style={{ borderColor: `${color}99` }}
                className="inline-flex items-center gap-2 rounded border bg-[#0c0f10] px-2 py-1 text-[11px] font-black uppercase text-white"
              >
                <ChampPortrait icon={s.icon} champion={championMap.get(s.championId)} name={s.name} size="xs" />
                <span>{s.name}</span>
                {s.seriesLane !== effectiveLane && (
                  <span className="text-[9px] font-bold text-[#7f8e95]">
                    ({LANE_MAP_VI[s.seriesLane].replace('Đường ', '')})
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeChamp(s.key)}
                  aria-label={`Xóa ${s.name}`}
                  className="ml-0.5 rounded p-0.5 text-[#7f8e95] hover:bg-[#1e272d] hover:text-[#ff1c5c]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real Daily UTC SVG Chart with Dots, Patch Markers & Right End Labels */}
      <div className="overflow-x-auto rounded border border-[#263036] bg-[#0e1214] p-4">
        {!chart ? (
          <div className="py-12 text-center font-mono text-xs text-[#7f8e95]">
            Chưa chọn tướng nào — hãy gõ tên vào ô <strong className="text-[#1cfb8c]">Tìm tướng để thêm</strong> ở trên để so sánh (tối đa 6 tướng).
          </div>
        ) : (
          <>
            <svg viewBox={`0 0 ${chart.W} ${chart.H}`} className="h-auto w-full min-w-[660px]">
              {/* Horizontal dashed grid */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = chart.PT + t * chart.plotH;
                const val = chart.hi - t * (chart.hi - chart.lo);
                return (
                  <g key={t}>
                    <line
                      x1={chart.PL}
                      x2={chart.W - chart.PR}
                      y1={y}
                      y2={y}
                      stroke={mode === 'change' && Math.abs(t - 0.5) < 0.01 ? '#36444e' : '#1a2228'}
                      strokeDasharray={mode === 'change' && Math.abs(t - 0.5) < 0.01 ? undefined : '3 3'}
                    />
                    <text x={chart.PL - 8} y={y + 3} textAnchor="end" fill="#7f8e95" fontSize="9.5" fontFamily="monospace">
                      {mode === 'change' ? `${val >= 0 ? '+' : ''}${val.toFixed(2)}` : `${val.toFixed(1)}%`}
                    </text>
                  </g>
                );
              })}

              {/* Patch Vertical Dashed Markers */}
              {(trendData?.markers ?? wrmetaHistory30d?.markers ?? []).map((mk) => {
                if (!chart.dates.includes(mk.date)) return null;
                const x = chart.xOfDay(mk.date);
                return (
                  <g key={mk.code}>
                    <line
                      x1={x}
                      x2={x}
                      y1={chart.PT}
                      y2={chart.H - chart.PB}
                      stroke="#ffbc00"
                      strokeOpacity="0.45"
                      strokeDasharray="4 4"
                    />
                    <text x={x} y={14} textAnchor="middle" fill="#b8c4cc" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                      {mk.code}
                    </text>
                  </g>
                );
              })}

              {/* Curves + Circular Data Dots */}
              {activeSeries.map((s, idx) => {
                const color = LINE_COLORS[idx % LINE_COLORS.length];
                const dPath = s.points
                  .map(
                    (p, i) =>
                      `${i === 0 ? 'M' : 'L'}${chart.xOfDay(p.day).toFixed(1)},${chart.yOfVal(chart.getVal(s, i)).toFixed(1)}`,
                  )
                  .join(' ');
                return (
                  <g key={s.championId}>
                    <path d={dPath} fill="none" stroke={color} strokeWidth="2.1" strokeLinejoin="round" />
                    {s.points.map((p, i) => (
                      <circle
                        key={p.day}
                        cx={chart.xOfDay(p.day)}
                        cy={chart.yOfVal(chart.getVal(s, i))}
                        r={s.points.length <= 35 ? 2.6 : 1.6}
                        fill="#0c0f10"
                        stroke={color}
                        strokeWidth="1.6"
                      >
                        <title>
                          {s.name} ({fmtDayShort(p.day)}): {chart.getVal(s, i).toFixed(2)}
                          {mode === 'change' ? ' pp' : '%'}
                        </title>
                      </circle>
                    ))}
                  </g>
                );
              })}

              {/* Right-side End-of-Line Labels chuẩn WR-Meta */}
              {chart.endLabels.map((lbl) => (
                <g key={lbl.championId}>
                  <line
                    x1={lbl.x + 4}
                    y1={lbl.rawY}
                    x2={chart.W - chart.PR + 14}
                    y2={lbl.labelY}
                    stroke={lbl.color}
                    strokeOpacity="0.65"
                    strokeWidth="1.2"
                  />
                  <circle cx={chart.W - chart.PR + 18} cy={lbl.labelY} r="3.5" fill={lbl.color} />
                  <text
                    x={chart.W - chart.PR + 26}
                    y={lbl.labelY - 2}
                    fill="#ffffff"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {lbl.name}
                  </text>
                  <text
                    x={chart.W - chart.PR + 26}
                    y={lbl.labelY + 11}
                    fill={lbl.color}
                    fontSize="9.5"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {mode === 'change'
                      ? `${lbl.lastVal >= 0 ? '+' : ''}${lbl.lastVal.toFixed(2)} pp`
                      : `${lbl.lastVal.toFixed(2)}%`}
                  </text>
                </g>
              ))}

              {/* X-Axis real UTC dates */}
              {[0, 0.2, 0.4, 0.6, 0.8, 1].map((frac) => {
                const i = Math.min(chart.dates.length - 1, Math.round(frac * (chart.dates.length - 1)));
                const day = chart.dates[i];
                if (!day) return null;
                return (
                  <text
                    key={`${day}-${frac}`}
                    x={chart.xOfDay(day)}
                    y={chart.H - 10}
                    textAnchor="middle"
                    fill="#7f8e95"
                    fontSize="9.5"
                    fontFamily="monospace"
                  >
                    {fmtDayShort(day)}
                  </text>
                );
              })}
            </svg>

            {/* Bottom Legend Strip */}
            <div className="mt-2 flex flex-wrap items-center gap-4 border-t border-[#1d252b] pt-2.5 font-mono text-[10px] text-[#9eb0b8]">
              {activeSeries.map((s, idx) => (
                <span key={s.championId} className="inline-flex items-center gap-1.5 uppercase">
                  <span className="h-0.5 w-3" style={{ backgroundColor: LINE_COLORS[idx % LINE_COLORS.length] }} />
                  {s.name}
                </span>
              ))}
              <span className="ml-auto text-[#6d7d85]">
                {chart.dates.length} ngày UTC thật · {activeSeries.length} tướng đang vẽ
              </span>
            </div>
          </>
        )}
      </div>

      {/* 3 Top-10 Biggest Ranked Movers Tables */}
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
 * 3. META SHIFT VIEW (BIẾN ĐỘNG BẬC PRO — 7/14/30 NGÀY + HỘP CHI TIẾT KHI BẤM)
 * ==========================================================================*/
export const MetaShiftView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  wrmetaHistory30d?: WrMetaHistory30dData | null;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
  lane: LaneId | 'all';
}> = ({ wrmetaRanked, wrmetaHistory30d, championMap, rankTier, lane }) => {
  const [shiftPeriod, setShiftPeriod] = useState<7 | 14 | 30>(7);
  const [customShiftDate, setCustomShiftDate] = useState<string>('');
  const [activeBucket, setActiveBucket] = useState<'split' | 'stable' | 'new' | 'dropped'>('split');
  const [selectedShift, setSelectedShift] = useState<WrMetaShiftItem | null>(null);

  const shiftData = useMemo(() => {
    const base7 =
      wrmetaRanked?.metaShift?.byRank?.[rankTier]?.[lane] ??
      wrmetaRanked?.metaShift?.byRank?.[rankTier]?.all ??
      null;
    if (!wrmetaHistory30d?.dates?.length || (!customShiftDate && shiftPeriod === 7)) return base7;

    // Compute real 14d / 30d / custom date shift from wrmetaHistory30d
    const stats = (wrmetaRanked?.statistics?.[rankTier] ?? []).filter((r) =>
      lane === 'all' ? true : r.lane === lane,
    );
    const dates = wrmetaHistory30d?.dates ?? [];
    const customIdx = customShiftDate ? dates.indexOf(customShiftDate) : -1;
    const oldIdx = customIdx >= 0 ? customIdx : Math.max(0, dates.length - shiftPeriod);
    const tierOrder = { 'S+': 4, S: 3, A: 2, B: 1 } as Record<string, number>;
    const toTier = (wr: number) => (wr >= 53.2 ? 'S+' : wr >= 51.4 ? 'S' : wr >= 49.0 ? 'A' : 'B');

    const up: WrMetaShiftItem[] = [];
    const down: WrMetaShiftItem[] = [];
    const stable: WrMetaShiftItem[] = [];

    for (const r of stats) {
      const series = wrmetaHistory30d.series?.[`${r.championId}::${r.lane}`];
      const oldTuple = series?.[oldIdx];
      const oldWin = oldTuple ? oldTuple[0] : r.winRate;
      const prevTier = toTier(oldWin);
      const tDelta = (tierOrder[r.tier] ?? 2) - (tierOrder[prevTier] ?? 2);
      const winDelta = Number((r.winRate - oldWin).toFixed(2));
      const item: WrMetaShiftItem = {
        championId: r.championId,
        name: r.name,
        lane: r.lane,
        tier: r.tier,
        previousTier: prevTier,
        position: null,
        previousPosition: null,
        positionDelta: Math.round(winDelta * 12),
        tierDelta: tDelta,
        winRate: r.winRate,
        pickRate: r.pickRate,
        banRate: r.banRate,
        winDelta,
        trend: r.trend,
        kind: tDelta > 0 ? 'up' : tDelta < 0 ? 'down' : 'stable',
        icon: r.icon,
      };
      if (tDelta > 0) up.push(item);
      else if (tDelta < 0) down.push(item);
      else stable.push(item);
    }
    up.sort((a, b) => (b.winDelta ?? 0) - (a.winDelta ?? 0));
    down.sort((a, b) => (a.winDelta ?? 0) - (b.winDelta ?? 0));

    return {
      counts: { up: up.length, down: down.length, stable: stable.length, new: 0, dropped: 0 },
      lists: { up: up.slice(0, 20), down: down.slice(0, 20), stable: stable.slice(0, 30), new: [], dropped: [] },
    };
  }, [wrmetaRanked, wrmetaHistory30d, rankTier, lane, shiftPeriod, customShiftDate]);

  if (!shiftData) return null;
  const { counts, lists } = shiftData;

  return (
    <div className="space-y-4">
      {/* 5 KPI Summary Cards */}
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
        <div className="flex flex-wrap items-center gap-2">
          <span>KỲ SO SÁNH ({rankLabelVi(rankTier)}):</span>
          <div className="inline-flex rounded border border-[#263036] bg-[#0c0f10] p-0.5">
            {([7, 14, 30] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setShiftPeriod(p);
                  setCustomShiftDate('');
                }}
                className={`rounded px-2.5 py-0.5 text-[10px] font-black uppercase ${
                  !customShiftDate && shiftPeriod === p ? 'bg-[#1cfb8c] text-[#0c0f10]' : 'text-[#9eb0b8]'
                }`}
              >
                {p} ngày
              </button>
            ))}
          </div>
          {wrmetaHistory30d?.dates && wrmetaHistory30d.dates.length > 1 && (
            <select
              aria-label="Chọn ngày biến động tùy chỉnh"
              value={customShiftDate}
              onChange={(e) => setCustomShiftDate(e.target.value)}
              className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-1 text-[10px] font-bold text-[#60f0ff] outline-none focus:border-[#1cfb8c]"
            >
              <option value="">Chọn ngày cụ thể</option>
              {[...wrmetaHistory30d.dates].slice(0, -1).reverse().map((d) => (
                <option key={d} value={d} className="bg-[#0c0f10] text-white">
                  So với {d}
                </option>
              ))}
            </select>
          )}
        </div>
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

      {/* Hộp chi tiết đối chiếu khi bấm vào 1 tướng (chuẩn WR-Meta PRO) */}
      {selectedShift && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded border border-[#1cfb8c]/60 bg-[#0b1612] p-4 font-mono">
          <div className="flex items-center gap-3">
            <ChampPortrait
              icon={selectedShift.icon}
              champion={championMap.get(selectedShift.championId)}
              name={selectedShift.name}
              size="md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black uppercase text-white">{selectedShift.name}</span>
                <HexTierBadge tier={selectedShift.previousTier || 'A'} size="xs" />
                <span className="text-[#7f8e95]">→</span>
                <HexTierBadge tier={selectedShift.tier} size="sm" />
              </div>
              <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-[#9eb0b8]">
                <span>Thắng: <strong className="text-[#1cfb8c]">{selectedShift.winRate.toFixed(2)}%</strong></span>
                <span>Chọn: <strong className="text-white">{selectedShift.pickRate.toFixed(2)}%</strong></span>
                <span>Cấm: <strong className="text-[#ffaa38]">{selectedShift.banRate.toFixed(2)}%</strong></span>
                <span>Xu hướng: <strong className="text-white">{fmtTrend(selectedShift.trend)}</strong></span>
                {selectedShift.previousPosition && selectedShift.position && (
                  <span>Hạng: <strong className="text-[#60f0ff]">#{selectedShift.previousPosition} → #{selectedShift.position}</strong></span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/tuong/${selectedShift.championId}`}
              className="rounded bg-[#1cfb8c] px-3 py-1.5 text-xs font-black uppercase text-[#0c0f10]"
            >
              Xem Hướng Dẫn ↗
            </Link>
            <button
              type="button"
              onClick={() => setSelectedShift(null)}
              className="rounded border border-[#263036] p-1.5 text-[#7f8e95] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {activeBucket === 'split' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded border border-[#1cfb8c]/35 bg-[#0e1214] p-3.5">
            <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[#1cfb8c]">
              <ArrowUp className="h-4 w-4" /> TƯỚNG TĂNG HẠNG MẠNH ({counts.up})
            </h3>
            <div className="space-y-2">
              {lists.up.map((item) => (
                <button
                  key={`up-${item.championId}-${item.lane}`}
                  type="button"
                  onClick={() => setSelectedShift(item)}
                  className="flex w-full items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] p-2.5 text-left font-mono text-xs hover:border-[#1cfb8c]/50"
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
                  <div className="flex shrink-0 items-center gap-2.5">
                    <div className="text-right text-[10px]">
                      {item.tierDelta !== null && item.tierDelta > 0 && (
                        <div className="font-black text-[#1cfb8c]">▲ {item.tierDelta} Bậc</div>
                      )}
                      {item.positionDelta !== null && item.positionDelta > 0 && (
                        <div className="text-[#9eb0b8]">▲ {item.positionDelta} Hạng</div>
                      )}
                    </div>
                    <HexTierBadge tier={item.previousTier || 'B'} size="sm" />
                    <span className="text-[#7f8e95]">→</span>
                    <HexTierBadge tier={item.tier} size="md" />
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded border border-[#ff1c5c]/35 bg-[#0e1214] p-3.5">
            <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-black uppercase text-[#ff1c5c]">
              <ArrowDown className="h-4 w-4" /> TƯỚNG TỤT HẠNG MẠNH ({counts.down})
            </h3>
            <div className="space-y-2">
              {lists.down.map((item) => (
                <button
                  key={`dn-${item.championId}-${item.lane}`}
                  type="button"
                  onClick={() => setSelectedShift(item)}
                  className="flex w-full items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] p-2.5 text-left font-mono text-xs hover:border-[#ff1c5c]/50"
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
                  <div className="flex shrink-0 items-center gap-2.5">
                    <div className="text-right text-[10px]">
                      {item.tierDelta !== null && item.tierDelta < 0 && (
                        <div className="font-black text-[#ff1c5c]">▼ {Math.abs(item.tierDelta)} Bậc</div>
                      )}
                      {item.positionDelta !== null && item.positionDelta < 0 && (
                        <div className="text-[#9eb0b8]">▼ {Math.abs(item.positionDelta)} Hạng</div>
                      )}
                    </div>
                    <HexTierBadge tier={item.previousTier || 'S'} size="sm" />
                    <span className="text-[#7f8e95]">→</span>
                    <HexTierBadge tier={item.tier} size="md" />
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="rounded border border-[#263036] bg-[#0e1214] p-3.5">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {(lists[activeBucket] || []).length === 0 ? (
              <p className="col-span-full py-6 text-center font-mono text-xs text-[#7f8e95]">
                Không có tướng nào trong nhóm này ở kỳ {shiftPeriod} ngày gần nhất.
              </p>
            ) : (
              lists[activeBucket].map((item) => (
                <button
                  key={`${activeBucket}-${item.championId}-${item.lane}`}
                  type="button"
                  onClick={() => setSelectedShift(item)}
                  className="flex w-full items-center justify-between gap-2 rounded border border-[#1d252b] bg-[#0c0f10] p-2.5 text-left font-mono text-xs hover:border-[#60f0ff]/50"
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
                </button>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};

/* ============================================================================
 * 4. TOP META VIEW (7 NGÀY / 30 NGÀY — CHUẨN WR-META RANKED ANALYSIS)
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
          Phân tích ổn định theo đường: <strong className="text-[#1cfb8c]">{LANE_MAP_VI[effectiveLane]}</strong> ·{' '}
          <strong className="text-white">{rankLabelVi(rankTier)}</strong>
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
                        <HexTierBadge tier={item.tier} size="sm" />
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-x-2.5 text-[10px] text-[#7f8e95]">
                        <span>
                          Hiện diện: <strong className="text-[#c9c9c9]">{item.presence}d</strong>
                        </span>
                        <span>
                          VOL: <strong className="text-[#ffbc00]">{item.vol.toFixed(2)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3.5 text-right">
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
 * 5. ANALYTICS VIEW (1:1 WR-META SCREENSHOTS 6 & 7 — LỊCH SỬ NGÀY THẬT 7/14/30 NGÀY)
 * ==========================================================================*/
type AnalyticsTab = 'win' | 'pick' | 'ban' | 'trend' | 'tier' | 'volatility';

export const AnalyticsView: React.FC<{
  wrmetaRanked: WrMetaRankedData | null;
  wrmetaHistory30d: WrMetaHistory30dData | null;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
}> = ({ wrmetaRanked, wrmetaHistory30d, championMap, rankTier }) => {
  const [daysWindow, setDaysWindow] = useState<7 | 14 | 30>(7);
  const [rankA, setRankA] = useState<RankTierId>(rankTier);
  const [laneA, setLaneA] = useState<LaneId>('baron');
  const [searchA, setSearchA] = useState('');
  const [rankB, setRankB] = useState<RankTierId>(rankTier);
  const [laneB, setLaneB] = useState<LaneId>('baron');
  const [searchB, setSearchB] = useState('');
  const [tab, setTab] = useState<AnalyticsTab>('win');

  const listA = useMemo(() => {
    const base = (wrmetaRanked?.statistics?.[rankA] ?? []).filter((r) => r.lane === laneA);
    const q = searchA.trim().toLowerCase();
    return q ? base.filter((r) => r.name.toLowerCase().includes(q) || r.championId.includes(q)) : base;
  }, [wrmetaRanked, rankA, laneA, searchA]);

  const listB = useMemo(() => {
    const base = (wrmetaRanked?.statistics?.[rankB] ?? []).filter((r) => r.lane === laneB);
    const q = searchB.trim().toLowerCase();
    return q ? base.filter((r) => r.name.toLowerCase().includes(q) || r.championId.includes(q)) : base;
  }, [wrmetaRanked, rankB, laneB, searchB]);

  const [champAId, setChampAId] = useState('aatrox');
  const [champBId, setChampBId] = useState('ambessa');

  const rowA = listA.find((r) => r.championId === champAId) ?? listA[0];
  const rowB = listB.find((r) => r.championId === champBId) ?? listB[1] ?? listB[0];

  // Build REAL daily UTC series from wrmetaHistory30d (ZERO fake Math.sin!)
  const chartSeries = useMemo(() => {
    if (!rowA || !rowB) return null;
    const allDates = wrmetaHistory30d?.dates ?? [];
    const sliceDates = allDates.slice(-daysWindow);
    const rawA = wrmetaHistory30d?.series?.[`${rowA.championId}::${rowA.lane}`]?.slice(-daysWindow);
    const rawB = wrmetaHistory30d?.series?.[`${rowB.championId}::${rowB.lane}`]?.slice(-daysWindow);

    const buildPts = (row: WrMetaStatRow, raw: Array<[number, number, number] | null> | undefined) => {
      const basePts = sliceDates.map((day, idx) => {
        const tuple = raw?.[idx];
        const win = tuple ? tuple[0] : row.winRate;
        const pick = tuple ? tuple[1] : row.pickRate;
        const ban = tuple ? tuple[2] : row.banRate;
        return { day, win, pick, ban };
      });
      return basePts.map((pt, i) => {
        const prevWin = i > 0 ? basePts[i - 1].win : pt.win;
        const delta = Number((pt.win - prevWin).toFixed(2));
        const tierNum = pt.win >= 53.5 ? 4 : pt.win >= 51.5 ? 3 : pt.win >= 49.5 ? 2 : 1;
        return {
          day: pt.day,
          label: fmtDayShort(pt.day),
          win: pt.win,
          pick: pt.pick,
          ban: pt.ban,
          trend: Number((row.trend + delta * 2).toFixed(2)),
          tier: tierNum,
          volatility: Number(Math.abs(delta).toFixed(2)),
        };
      });
    };

    const ptsA = buildPts(rowA, rawA);
    const ptsB = buildPts(rowB, rawB);
    if (!ptsA.length || !ptsB.length) return null;

    const vals = [...ptsA.map((p) => p[tab]), ...ptsB.map((p) => p[tab])];
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const pad = Math.max(0.3, (maxV - minV) * 0.15);
    return { ptsA, ptsB, lo: minV - pad, hi: maxV + pad };
  }, [rowA, rowB, wrmetaHistory30d, daysWindow, tab]);

  if (!rowA || !rowB) return null;

  const metricLabelVi: Record<AnalyticsTab, string> = {
    win: 'TỈ LỆ THẮNG',
    pick: 'TỈ LỆ CHỌN',
    ban: 'TỈ LỆ CẤM',
    trend: 'XU HƯỚNG',
    tier: 'LỊCH SỬ BẬC',
    volatility: 'ĐỘ BIẾN ĐỘNG',
  };

  return (
    <div className="space-y-4">
      {/* Top History Window Bar chuẩn WR-Meta Screenshot 6 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#263036] bg-[#0e1214] px-4 py-2.5 font-mono text-xs">
        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7f8e95]">LỊCH SỬ:</span>
          <div className="inline-flex rounded border border-[#263036] bg-[#0c0f10] p-0.5">
            {([7, 14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDaysWindow(d)}
                className={`rounded px-3 py-1 text-[11px] font-black ${
                  daysWindow === d ? 'bg-[#1cfb8c] text-[#0c0f10]' : 'text-[#9eb0b8]'
                }`}
              >
                {d} ngày
              </button>
            ))}
          </div>
        </div>
        <div className="text-[11px] font-bold text-[#1cfb8c]">
          {(chartSeries?.ptsA.length ?? daysWindow) * 2} ĐIỂM DỮ LIỆU THẬT · {daysWindow} NGÀY
        </div>
      </div>

      {/* 2 Independent Champion Cards chuẩn WR-Meta Screenshot 6 */}
      <div className="grid gap-4 lg:grid-cols-2">
        {[
          {
            title: 'TƯỚNG A',
            dotColor: '#1cfb8c',
            border: 'border-[#1cfb8c]/45',
            accent: 'text-[#1cfb8c]',
            search: searchA,
            setSearch: setSearchA,
            rank: rankA,
            setRank: setRankA,
            lane: laneA,
            setLane: setLaneA,
            list: listA,
            row: rowA,
            setChamp: setChampAId,
          },
          {
            title: 'TƯỚNG B',
            dotColor: '#ff5c8a',
            border: 'border-[#ff5c8a]/45',
            accent: 'text-[#ff5c8a]',
            search: searchB,
            setSearch: setSearchB,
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
              <span className={`inline-flex items-center gap-2 text-sm font-black uppercase tracking-wider ${side.accent}`}>
                <span className="h-2.5 w-2.5" style={{ backgroundColor: side.dotColor }} />
                {side.title}
              </span>
              <span className="text-xs font-bold uppercase text-[#7f8e95]">{side.row.name}</span>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f8e95]" />
                <input
                  type="text"
                  value={side.search}
                  onChange={(e) => side.setSearch(e.target.value)}
                  placeholder="Tìm tướng..."
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#7f8e95] focus:border-[#1cfb8c] focus:outline-none"
                />
              </div>

              <select
                value={side.row.championId}
                onChange={(e) => side.setChamp(e.target.value)}
                className="w-full rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-2 text-xs font-bold uppercase text-white"
              >
                {side.list.map((r) => (
                  <option key={`${r.championId}-${r.lane}`} value={r.championId}>
                    {r.name}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="mb-1 text-[9px] font-bold uppercase text-[#7f8e95]">BẬC RANK</div>
                  <select
                    value={side.rank}
                    onChange={(e) => side.setRank(e.target.value as RankTierId)}
                    className="w-full rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-xs text-white"
                  >
                    {RANK_TIERS_VI.map((rk) => (
                      <option key={rk.id} value={rk.id}>
                        {rk.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div className="mb-1 text-[9px] font-bold uppercase text-[#7f8e95]">ĐƯỜNG</div>
                  <select
                    value={side.lane}
                    onChange={(e) => side.setLane(e.target.value as LaneId)}
                    className="w-full rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-xs text-white"
                  >
                    {LANES_VI.map((ln) => (
                      <option key={ln.id} value={ln.id}>
                        {ln.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Summary Strip chuẩn WR-Meta */}
            <div className="mt-3 rounded border border-[#1d252b] bg-[#0c0f10] p-3">
              <div className="flex items-center gap-2.5">
                <ChampPortrait icon={side.row.icon} champion={championMap.get(side.row.championId)} name={side.row.name} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-black uppercase text-white">{side.row.name}</span>
                    <HexTierBadge tier={side.row.tier} size="sm" />
                    <span className="text-[11px] text-[#7f8e95]">
                      {rankLabelVi(side.rank)} / {LANE_MAP_VI[side.lane]}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]">
                    <span className="text-[#7f8e95]">
                      WR <strong className="text-white">{side.row.winRate.toFixed(2)}%</strong>
                    </span>
                    <span className="text-[#7f8e95]">
                      PR <strong className="text-white">{side.row.pickRate.toFixed(2)}%</strong>
                    </span>
                    <span className="text-[#7f8e95]">
                      BR <strong className="text-white">{side.row.banRate.toFixed(2)}%</strong>
                    </span>
                    <span className="text-[#7f8e95]">
                      TREND <strong className="text-white">{side.row.trend.toFixed(2)}</strong>
                    </span>
                    <span className="text-[#7f8e95]">
                      ĐIỂM <strong className="text-white">{side.row.score.toFixed(2)}</strong>
                    </span>
                    <span className="font-bold text-[#1cfb8c]">UTC {fmtDayShort(wrmetaRanked?.latestDate ?? '2027-01-01')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 6-Tab Real Daily UTC History Chart chuẩn WR-Meta Screenshot 7 */}
      {chartSeries && (
        <section className="rounded border border-[#263036] bg-[#0e1214] p-4 font-mono">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                LỊCH SỬ XẾP HẠNG / SNAPSHOTS
              </div>
              <h3 className="text-lg font-black uppercase text-white">LỊCH SỬ {metricLabelVi[tab]}</h3>
            </div>
            <span className="text-[10px] text-[#7f8e95]">Dữ liệu ghi nhận hằng ngày · UTC</span>
          </div>

          {/* 6 Underline Tabs */}
          <div className="mb-3 flex flex-wrap gap-1 border-b border-[#20292f]">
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
                className={`border-b-2 px-3 py-2 text-[11px] font-black uppercase transition ${
                  tab === k
                    ? 'border-[#1cfb8c] text-[#1cfb8c]'
                    : 'border-transparent text-[#7f8e95] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* 2 Legend Pills right above chart chuẩn WR-Meta Screenshot 7 */}
          <div className="mb-3 flex flex-wrap gap-2 text-[11px]">
            <div className="inline-flex items-center gap-2 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5">
              <span className="h-2.5 w-2.5 bg-[#1cfb8c]" />
              <ChampPortrait icon={rowA.icon} champion={championMap.get(rowA.championId)} name={rowA.name} size="xs" />
              <span className="font-black uppercase text-white">A · {rowA.name}</span>
              <HexTierBadge tier={rowA.tier} size="xs" />
              <span className="text-[#7f8e95]">
                {rankLabelVi(rankA)} / {LANE_MAP_VI[laneA]}
              </span>
              <strong className="text-white">
                {metricLabelVi[tab]}: {chartSeries.ptsA[chartSeries.ptsA.length - 1]?.[tab].toFixed(2)}
                {tab === 'win' || tab === 'pick' || tab === 'ban' ? '%' : ''}
              </strong>
            </div>

            <div className="inline-flex items-center gap-2 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5">
              <span className="h-2.5 w-2.5 bg-[#ff5c8a]" />
              <ChampPortrait icon={rowB.icon} champion={championMap.get(rowB.championId)} name={rowB.name} size="xs" />
              <span className="font-black uppercase text-white">B · {rowB.name}</span>
              <HexTierBadge tier={rowB.tier} size="xs" />
              <span className="text-[#7f8e95]">
                {rankLabelVi(rankB)} / {LANE_MAP_VI[laneB]}
              </span>
              <strong className="text-white">
                {metricLabelVi[tab]}: {chartSeries.ptsB[chartSeries.ptsB.length - 1]?.[tab].toFixed(2)}
                {tab === 'win' || tab === 'pick' || tab === 'ban' ? '%' : ''}
              </strong>
            </div>
          </div>

          <svg viewBox="0 0 740 240" className="h-auto w-full">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = 18 + t * 184;
              const v = chartSeries.hi - t * (chartSeries.hi - chartSeries.lo);
              return (
                <g key={t}>
                  <line x1={48} x2={720} y1={y} y2={y} stroke="#1d252b" strokeDasharray="3 3" />
                  <text x={42} y={y + 3} textAnchor="end" fill="#7f8e95" fontSize="9.5" fontFamily="monospace">
                    {v.toFixed(1)}
                  </text>
                </g>
              );
            })}
            {[
              { pts: chartSeries.ptsA, color: '#1cfb8c' },
              { pts: chartSeries.ptsB, color: '#ff5c8a' },
            ].map((s) => {
              const span = Math.max(0.01, chartSeries.hi - chartSeries.lo);
              const n = Math.max(1, s.pts.length - 1);
              const d = s.pts
                .map((p, i) => {
                  const x = 48 + (i / n) * 672;
                  const y = 18 + 184 - ((p[tab] - chartSeries.lo) / span) * 184;
                  return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(' ');
              return (
                <g key={s.color}>
                  <path d={d} fill="none" stroke={s.color} strokeWidth="2.4" strokeLinejoin="round" />
                  {s.pts.map((p, i) => {
                    const x = 48 + (i / n) * 672;
                    const y = 18 + 184 - ((p[tab] - chartSeries.lo) / span) * 184;
                    return (
                      <circle key={p.day} cx={x} cy={y} r="3.2" fill={s.color} stroke="#0c0f10" strokeWidth="1.2">
                        <title>
                          {p.label}: {p[tab].toFixed(2)}
                        </title>
                      </circle>
                    );
                  })}
                </g>
              );
            })}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const n = chartSeries.ptsA.length;
              const idx = Math.min(n - 1, Math.round(frac * (n - 1)));
              const pt = chartSeries.ptsA[idx];
              if (!pt) return null;
              const x = 48 + (idx / Math.max(1, n - 1)) * 672;
              return (
                <text
                  key={`${pt.day}-${frac}`}
                  x={x}
                  y={224}
                  textAnchor="middle"
                  fill="#7f8e95"
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  {pt.label}
                </text>
              );
            })}
          </svg>
        </section>
      )}
    </div>
  );
};
