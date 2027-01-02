import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookMarked,
  Compass,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type {
  LaneId,
  PersonalPlaybook,
  PlaystyleTrack,
  RankTierId,
} from '../../core/types/index.ts';
import {
  findHiddenGems,
  findOffRolePicks,
  findRisingTrends,
  queryStandardMeta,
} from '../../core/meta-engine/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { HexTierBadge, WrMetaFilterBar } from '../ranked-tools/RankedShared.tsx';
import { RankedToolFooterGuide } from '../ranked-tools/RankedToolFooterGuide.tsx';
import {
  LANE_MAP_VI,
  LANES_VI,
  PLAYSTYLE_TRACK_VI,
  RANK_TIERS_VI,
} from '../../shared/constants-vi.ts';

type MetaSection = 'standard_meta' | 'off_meta' | 'notebook';
type OffMetaSub = 'hidden_gems' | 'off_role' | 'rising';

function tierHexClass(tier: string): string {
  if (tier.startsWith('S+')) return 'bg-[#ff1c5c] text-white';
  if (tier.startsWith('S')) return 'bg-[#ffaa38] text-[#0c0f10]';
  if (tier === 'A') return 'bg-[#ffbc00] text-[#0c0f10]';
  if (tier === 'B') return 'bg-[#60f0ff] text-[#0c0f10]';
  return 'bg-[#263036] text-[#c9c9c9]';
}

export const MetaLabPage: React.FC = () => {
  const {
    dictionary,
    metaCn,
    wrmetaRanked,
    wrmetaHistory30d,
    championMap,
    itemMap,
    personalLab,
    upsertPlaybook,
    removePlaybook,
  } = useAppData();

  const [section, setSection] = useState<MetaSection>('standard_meta');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [compareMode, setCompareMode] = useState(false);
  const [comparePeriod, setComparePeriod] = useState<7 | 14 | 30>(7);
  const [customCompareDate, setCustomCompareDate] = useState<string>('');
  const [movementFilter, setMovementFilter] = useState<'all' | 'up' | 'down' | 'stable' | 'new'>('all');
  const [offMetaSub, setOffMetaSub] = useState<OffMetaSub>('hidden_gems');
  const [lane, setLane] = useState<LaneId | 'all'>('all');
  const [rankTier, setRankTier] = useState<RankTierId>('diamond_plus');
  const [sortBy, setSortBy] = useState<'strengthScore' | 'winRate' | 'pickRate' | 'banRate'>(
    'strengthScore',
  );

  const [minWinRate, setMinWinRate] = useState(51.5);
  const [maxPickRate, setMaxPickRate] = useState(4.0);

  const [notebookFilter, setNotebookFilter] = useState<'all' | PlaystyleTrack>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formChampId, setFormChampId] = useState('malphite');
  const [formTitle, setFormTitle] = useState('');
  const [formTrack, setFormTrack] = useState<PlaystyleTrack>('off_meta_viable');
  const [formLane, setFormLane] = useState<LaneId>('mid');
  const [formItemIds, setFormItemIds] = useState<string[]>([]);
  const [formNotes, setFormNotes] = useState('');

  const standardResult = useMemo(() => {
    if (!dictionary || !metaCn) return null;
    return queryStandardMeta(dictionary.champions, metaCn, {
      lane,
      rankTier,
      sortBy,
    });
  }, [dictionary, metaCn, lane, rankTier, sortBy]);

  const offMetaResult = useMemo(() => {
    if (!dictionary || !metaCn) return null;
    if (offMetaSub === 'hidden_gems') {
      return findHiddenGems(dictionary.champions, metaCn, {
        lane,
        rankTier,
        minWinRate,
        maxPickRate,
      });
    }
    if (offMetaSub === 'off_role') {
      return findOffRolePicks(dictionary.champions, metaCn, rankTier, 50.0);
    }
    return findRisingTrends(dictionary.champions, metaCn, rankTier, lane);
  }, [dictionary, metaCn, offMetaSub, lane, rankTier, minWinRate, maxPickRate]);

  if (!dictionary || !metaCn) {
    return (
      <div className="rounded border border-[#263036] bg-[#0e1214] p-6 text-center font-mono text-xs text-[#7f8e95]">
        Đang tải dữ liệu thống kê Meta...
      </div>
    );
  }

  const completedItems = dictionary.items.filter((i) => i.category === 'completed');

  const handleSavePlaybook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const now = new Date().toISOString();
    const pb: PersonalPlaybook = {
      id: `pb-${Date.now()}`,
      championId: formChampId,
      titleVi: formTitle.trim(),
      playstyleTrack: formTrack,
      lane: formLane,
      itemIds: formItemIds,
      tagsVi: [
        formTrack === 'off_meta_viable' ? 'Hay Nhưng Độc Lạ' : 'Chuẩn Meta',
        'Giáo án cá nhân',
      ],
      notesVi: formNotes.trim(),
      createdAt: now,
      updatedAt: now,
    };
    upsertPlaybook(pb);
    setFormTitle('');
    setFormItemIds([]);
    setFormNotes('');
    setShowCreateForm(false);
  };

  const filteredPlaybooks = personalLab.playbooks.filter((p) =>
    notebookFilter === 'all' ? true : p.playstyleTrack === notebookFilter,
  );

  return (
    <div className="space-y-4">
      {/* Header 2 Nhánh + Sổ Tay theo chuẩn WR-Meta Tactical Dark HUD */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-col gap-3 border-b border-[#263036] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              01 / XẾP HẠNG &amp; PHÂN TÍCH META
            </div>
            <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
              Bảng Xếp Hạng <span className="text-[#1cfb8c]">Chuẩn Meta</span> &amp; Hay Nhưng Độc Lạ
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Dữ liệu xếp hạng chuẩn WR-Meta Patch {wrmetaRanked?.patch ?? '7.3I'} ({wrmetaRanked?.latestDate ?? metaCn.latestDate}) — tách bạch 2 nhánh lối chơi &amp; sổ tay cá nhân.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 font-mono text-[11px]">
            <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2.5 py-1 font-bold uppercase text-[#1cfb8c]">
              {dictionary.champions.length} TƯỚNG
            </span>
            <span className="rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1 font-bold text-[#c9c9c9]">
              Patch {wrmetaRanked?.patch ?? '7.3I'} · {wrmetaRanked?.latestDate ?? metaCn.latestDate}
            </span>
          </div>
        </div>

        {/* Thanh Tab Ngang có đường neon WR-Meta */}
        <div className="wrm2-tab-rail grid grid-cols-3 bg-[#0c0f10] font-mono">
          <button
            type="button"
            onClick={() => setSection('standard_meta')}
            className={`flex items-center justify-center gap-1.5 border-r border-[#263036] px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider transition ${
              section === 'standard_meta'
                ? 'wrm2-neon-tab-active bg-[#1cfb8c]/12 text-[#1cfb8c]'
                : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Chuẩn Meta</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('off_meta')}
            className={`flex items-center justify-center gap-1.5 border-r border-[#263036] px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider transition ${
              section === 'off_meta'
                ? 'wrm2-neon-tab-active bg-[#ffbc00]/12 text-[#ffbc00]'
                : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Hay &amp; Độc Lạ</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('notebook')}
            className={`flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider transition ${
              section === 'notebook'
                ? 'wrm2-neon-tab-active bg-[#60f0ff]/12 text-[#60f0ff]'
                : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span>Sổ Tay ({personalLab.playbooks.length})</span>
          </button>
        </div>
      </section>

      {/* Bộ lọc Đường & Bậc Rank chuẩn 1:1 WR-Meta */}
      {section !== 'notebook' && (
        <div className="rounded border border-[#263036] bg-[#0e1214] p-3">
          <WrMetaFilterBar
            lane={lane}
            onLaneChange={setLane}
            showAllLane
            rankTier={rankTier}
            onRankChange={setRankTier}
            rightSlot={
              section === 'standard_meta' ? (
                <div className="ml-auto flex flex-wrap items-center gap-2 font-mono">
                  {viewMode === 'grid' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setCompareMode((v) => !v)}
                        className={`h-10 rounded border px-3 text-xs font-black uppercase transition ${
                          compareMode
                            ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                            : 'border-[#263036] bg-[#0c0f10] text-[#9eb0b8] hover:border-[#1cfb8c]'
                        }`}
                      >
                        {compareMode ? '✓ SO SÁNH BẬT' : 'SO SÁNH (COMPARE)'}
                      </button>
                      {compareMode && (
                        <>
                          <select
                            value={comparePeriod}
                            onChange={(e) => {
                              setComparePeriod(Number(e.target.value) as 7 | 14 | 30);
                              setCustomCompareDate('');
                            }}
                            className="h-10 rounded border border-[#263036] bg-[#0c0f10] px-2.5 text-xs font-bold text-white"
                          >
                            <option value={7}>7 ngày</option>
                            <option value={14}>14 ngày</option>
                            <option value={30}>30 ngày</option>
                          </select>
                          {wrmetaHistory30d?.dates && wrmetaHistory30d.dates.length > 1 && (
                            <select
                              aria-label="Chọn ngày so sánh tùy chỉnh"
                              value={customCompareDate}
                              onChange={(e) => setCustomCompareDate(e.target.value)}
                              className="h-10 rounded border border-[#263036] bg-[#0c0f10] px-2.5 text-xs font-bold text-[#60f0ff]"
                            >
                              <option value="">Mốc tùy chỉnh</option>
                              {[...wrmetaHistory30d.dates].slice(0, -1).reverse().map((d) => (
                                <option key={d} value={d} className="bg-[#0c0f10] text-white">
                                  So với {d}
                                </option>
                              ))}
                            </select>
                          )}
                          <select
                            value={movementFilter}
                            onChange={(e) =>
                              setMovementFilter(
                                e.target.value as 'all' | 'up' | 'down' | 'stable' | 'new',
                              )
                            }
                            className="h-10 rounded border border-[#263036] bg-[#0c0f10] px-2.5 text-xs font-bold text-white"
                          >
                            <option value="all">Mọi biến động</option>
                            <option value="up">Tăng hạng ▲</option>
                            <option value="down">Tụt hạng ▼</option>
                            <option value="stable">Ổn định =</option>
                            <option value="new">Mới xuất hiện</option>
                          </select>
                        </>
                      )}
                    </>
                  )}
                  <div className="inline-flex rounded border border-[#263036] bg-[#0c0f10] p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      className={`rounded px-2.5 py-1.5 font-bold uppercase ${
                        viewMode === 'grid' ? 'bg-[#1cfb8c] text-[#0c0f10]' : 'text-[#9eb0b8]'
                      }`}
                    >
                      Lưới Bậc WR-Meta
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`rounded px-2.5 py-1.5 font-bold uppercase ${
                        viewMode === 'table' ? 'bg-[#1cfb8c] text-[#0c0f10]' : 'text-[#9eb0b8]'
                      }`}
                    >
                      Bảng Chi Tiết
                    </button>
                  </div>
                  {viewMode === 'table' && (
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(
                          e.target.value as 'strengthScore' | 'winRate' | 'pickRate' | 'banRate',
                        )
                      }
                      className="h-9 rounded border border-[#263036] bg-[#0c0f10] px-3 text-xs font-bold text-white outline-none focus:border-[#1cfb8c]"
                    >
                      <option value="strengthScore">Sắp xếp: Điểm Meta</option>
                      <option value="winRate">Sắp xếp: Tỉ lệ thắng</option>
                      <option value="pickRate">Sắp xếp: Tỉ lệ chọn</option>
                      <option value="banRate">Sắp xếp: Tỉ lệ cấm</option>
                    </select>
                  )}
                </div>
              ) : undefined
            }
          />
        </div>
      )}

      {/* ========================================================= */}
      {/* NHÁNH 1: CHUẨN META (TIER LIST WR-META 4-TIER GRID / TABLE) */}
      {/* ========================================================= */}
      {section === 'standard_meta' && viewMode === 'grid' && wrmetaRanked?.metaGrid?.[rankTier] && (() => {
        const shiftBucket =
          wrmetaRanked.metaShift?.byRank?.[rankTier]?.[lane] ??
          wrmetaRanked.metaShift?.byRank?.[rankTier]?.all;
        const shiftByChamp = new Map<string, { kind: string; posDelta: number | null; prevTier: string }>();
        if (shiftBucket) {
          for (const k of ['up', 'down', 'stable', 'new'] as const) {
            for (const it of shiftBucket.lists[k] || []) {
              shiftByChamp.set(it.championId, {
                kind: it.kind,
                posDelta: it.positionDelta,
                prevTier: it.previousTier,
              });
            }
          }
        }
        return (
          <div className="space-y-3">
            {(['S+', 'S', 'A', 'B'] as const).map((tierKey) => {
              const bucket =
                wrmetaRanked.metaGrid[rankTier][lane] ?? wrmetaRanked.metaGrid[rankTier].all;
              const rawCards = bucket?.[tierKey] ?? [];
              const cards = compareMode && movementFilter !== 'all'
                ? rawCards.filter((c) => shiftByChamp.get(c.championId)?.kind === movementFilter)
                : rawCards;
              if (!cards.length) return null;

              const prevCards = compareMode
                ? rawCards.filter((c) => {
                    const sh = shiftByChamp.get(c.championId);
                    return sh ? sh.prevTier === tierKey || (!sh.prevTier && tierKey === 'A') : true;
                  })
                : [];

              return (
                <section
                  key={tierKey}
                  className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]"
                >
                  <div className="flex items-center justify-between border-b border-[#20292f] bg-[#0c0f10] px-4 py-2.5 font-mono">
                    <div className="flex items-center gap-2.5">
                      <HexTierBadge tier={tierKey} size="md" />
                      <span className="text-xs font-black uppercase tracking-wider text-white">
                        BẬC {tierKey}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#7f8e95]">
                      {cards.length} tướng{compareMode ? ` · So sánh ${comparePeriod} ngày` : ''}
                    </span>
                  </div>

                  {compareMode ? (
                    <div className="grid divide-y divide-[#20292f] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                      <div className="p-3">
                        <div className="mb-2 font-mono text-[10px] font-black uppercase tracking-widest text-[#1cfb8c]">
                          HIỆN TẠI · {wrmetaRanked.latestDate} ({cards.length})
                        </div>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                          {cards.map((card, idx) => {
                            const champ = championMap.get(card.championId);
                            const imgSrc = card.icon || champ?.avatarUrl || '';
                            const sh = shiftByChamp.get(card.championId);
                            const deltaBadge =
                              sh?.kind === 'new'
                                ? { text: 'MỚI', cls: 'bg-[#ffbc00] text-[#0c0f10]' }
                                : sh?.posDelta && sh.posDelta > 0
                                  ? { text: `+${sh.posDelta}`, cls: 'bg-[#1cfb8c] text-[#0c0f10]' }
                                  : sh?.posDelta && sh.posDelta < 0
                                    ? { text: `${sh.posDelta}`, cls: 'bg-[#ff1c5c] text-white' }
                                    : null;
                            return (
                              <Link
                                key={`cur-${tierKey}-${card.championId}-${idx}`}
                                to={`/tuong/${card.championId}`}
                                title={`${card.name} · Bậc ${tierKey} · WR ${card.winRate.toFixed(2)}% · PR ${card.pickRate.toFixed(2)}% · BR ${card.banRate.toFixed(2)}% · Trend ${card.trend > 0 ? '+' : ''}${card.trend.toFixed(2)}`}
                                className="group relative flex flex-col items-center gap-1 rounded border border-[#20292f] bg-[#0c0f10] p-2 text-center transition hover:border-[#1cfb8c]"
                              >
                                {deltaBadge && (
                                  <span
                                    className={`absolute right-1 top-1 z-10 rounded px-1 py-0.5 font-mono text-[8px] font-black ${deltaBadge.cls}`}
                                  >
                                    {deltaBadge.text}
                                  </span>
                                )}
                                <div className="h-12 w-12 overflow-hidden rounded border border-[#2c3840] bg-[#11171a]">
                                  {imgSrc && (
                                    <img src={imgSrc} alt={card.name} loading="lazy" className="h-full w-full object-cover object-top" />
                                  )}
                                </div>
                                <div className="w-full truncate font-mono text-[10px] font-black uppercase text-white">
                                  {card.name}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-[#0b0f11] p-3">
                        <div className="mb-2 font-mono text-[10px] font-black uppercase tracking-widest text-[#7f8e95]">
                          TRƯỚC ĐÓ · {customCompareDate ? `NGÀY ${customCompareDate}` : `${comparePeriod} NGÀY`} ({prevCards.length})
                        </div>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                          {prevCards.map((card, idx) => {
                            const champ = championMap.get(card.championId);
                            const imgSrc = card.icon || champ?.avatarUrl || '';
                            return (
                              <Link
                                key={`prev-${tierKey}-${card.championId}-${idx}`}
                                to={`/tuong/${card.championId}`}
                                className="flex flex-col items-center gap-1 rounded border border-[#1d252b] bg-[#0c0f10] p-2 text-center opacity-80 transition hover:opacity-100"
                              >
                                <div className="h-12 w-12 overflow-hidden rounded border border-[#242e35] bg-[#11171a]">
                                  {imgSrc && (
                                    <img src={imgSrc} alt={card.name} loading="lazy" className="h-full w-full object-cover object-top" />
                                  )}
                                </div>
                                <div className="w-full truncate font-mono text-[10px] font-bold uppercase text-[#9eb0b8]">
                                  {card.name}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 p-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 xl:grid-cols-10">
                      {cards.map((card, idx) => {
                        const champ = championMap.get(card.championId);
                        const imgSrc = card.icon || champ?.avatarUrl || '';
                        return (
                          <Link
                            key={`${tierKey}-${card.championId}-${card.lane}-${idx}`}
                            to={`/tuong/${card.championId}`}
                            title={`${card.name} · Bậc ${tierKey} · Thắng ${card.winRate.toFixed(2)}% · Chọn ${card.pickRate.toFixed(2)}% · Cấm ${card.banRate.toFixed(2)}% · Xu hướng ${card.trend > 0 ? '+' : ''}${card.trend.toFixed(2)}`}
                            className="group flex flex-col items-center gap-1.5 rounded border border-[#20292f] bg-[#0c0f10] p-2 text-center transition hover:border-[#1cfb8c]"
                          >
                            <div className="relative h-14 w-14 overflow-hidden rounded border border-[#2c3840] bg-[#11171a]">
                              {imgSrc ? (
                                <img
                                  src={imgSrc}
                                  alt={card.name}
                                  loading="lazy"
                                  className="h-full w-full object-cover object-top transition group-hover:scale-105"
                                />
                              ) : (
                                <span className="flex h-full w-full items-center justify-center font-mono text-xs font-black text-[#1cfb8c]">
                                  {card.name.slice(0, 2)}
                                </span>
                              )}
                            </div>
                            <div className="w-full truncate font-mono text-[10px] font-black uppercase text-white group-hover:text-[#1cfb8c]">
                              {card.name}
                            </div>
                            <div className="font-mono text-[9px] text-[#7f8e95]">
                              {card.winRate.toFixed(1)}% ·{' '}
                              {card.lane !== 'all' ? LANE_MAP_VI[card.lane].replace('Đường ', '') : 'Đa'}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        );
      })()}

      {section === 'standard_meta' &&
        (viewMode === 'table' || !wrmetaRanked?.metaGrid?.[rankTier]) &&
        standardResult && (
        <div className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-[#263036] bg-[#0c0f10] font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
                <tr>
                  <th className="px-3 py-3">#</th>
                  <th className="px-3 py-3">Tướng</th>
                  <th className="px-3 py-3">Đường</th>
                  <th className="px-3 py-3 text-center">Hạng</th>
                  <th className="px-3 py-3">Tỉ lệ thắng</th>
                  <th className="px-3 py-3">Tỉ lệ chọn</th>
                  <th className="hidden px-3 py-3 sm:table-cell">Tỉ lệ cấm</th>
                  <th className="px-3 py-3 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263036]/80">
                {standardResult.rows.slice(0, 50).map((row, idx) => (
                  <tr
                    key={`${row.champion.id}-${row.stat.lane}`}
                    className="transition hover:bg-[#12181b]"
                  >
                    <td className="px-3 py-2.5 font-mono text-xs text-[#536168]">{idx + 1}</td>
                    <td className="px-3 py-2.5">
                      <Link
                        to={`/tuong/${row.champion.id}`}
                        className="group flex items-center gap-2.5"
                      >
                        <ChampionAvatar champion={row.champion} size="sm" />
                        <div>
                          <div className="font-bold uppercase tracking-wide text-white group-hover:text-[#1cfb8c]">
                            {row.champion.nameVi}
                          </div>
                          <div className="text-[11px] text-[#7f8e95]">
                            {row.champion.titleVi}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-[#c9c9c9]">
                      {LANE_MAP_VI[row.stat.lane]}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span
                        className={`wrm2-hex-badge inline-flex h-7 w-7 items-center justify-center font-mono text-[11px] font-black ${tierHexClass(
                          row.stat.tier,
                        )}`}
                      >
                        {row.stat.tier}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono">
                      <span
                        className={`font-black ${
                          row.stat.winRate >= 52
                            ? 'text-[#1cfb8c]'
                            : row.stat.winRate < 49
                              ? 'text-[#ff1c5c]'
                              : 'text-white'
                        }`}
                      >
                        {row.stat.winRate.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[#c9c9c9]">
                      {row.stat.pickRate.toFixed(2)}%
                    </td>
                    <td className="hidden px-3 py-2.5 font-mono text-[#7f8e95] sm:table-cell">
                      {row.stat.banRate.toFixed(2)}%
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        to={`/tuong/${row.champion.id}`}
                        className="inline-flex items-center gap-1 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
                      >
                        <span>Xem hướng dẫn</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* NHÁNH 2: HAY NHƯNG ĐỘC LẠ (OFF-META HIỆU QUẢ)             */}
      {/* ========================================================= */}
      {section === 'off_meta' && offMetaResult && (
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setOffMetaSub('hidden_gems')}
              className={`flex items-center gap-2.5 rounded border p-3 text-left transition ${
                offMetaSub === 'hidden_gems'
                  ? 'border-[#ffbc00] bg-[#ffbc00]/12 text-white'
                  : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#43515a]'
              }`}
            >
              <Sparkles className="h-5 w-5 shrink-0 text-[#ffbc00]" />
              <div>
                <div className="font-mono text-xs font-black uppercase">Ngọc Thô Ẩn Giấu</div>
                <div className="text-[11px] text-[#7f8e95]">Ít người chơi nhưng tỉ lệ thắng cao</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOffMetaSub('off_role')}
              className={`flex items-center gap-2.5 rounded border p-3 text-left transition ${
                offMetaSub === 'off_role'
                  ? 'border-[#60f0ff] bg-[#60f0ff]/12 text-white'
                  : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#43515a]'
              }`}
            >
              <Compass className="h-5 w-5 shrink-0 text-[#60f0ff]" />
              <div>
                <div className="font-mono text-xs font-black uppercase">Đi Trái Đường Hiệu Quả</div>
                <div className="text-[11px] text-[#7f8e95]">Mang sang đường lạ nhưng đánh vẫn hay</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOffMetaSub('rising')}
              className={`flex items-center gap-2.5 rounded border p-3 text-left transition ${
                offMetaSub === 'rising'
                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/12 text-white'
                  : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#43515a]'
              }`}
            >
              <TrendingUp className="h-5 w-5 shrink-0 text-[#1cfb8c]" />
              <div>
                <div className="font-mono text-xs font-black uppercase">Đang Bùng Nổ (Trend Mới)</div>
                <div className="text-[11px] text-[#7f8e95]">Tỉ lệ thắng đang vọt lên gần đây</div>
              </div>
            </button>
          </div>

          {offMetaSub === 'hidden_gems' && (
            <div className="grid gap-3 rounded border border-[#263036] bg-[#0e1214] p-3.5 sm:grid-cols-2">
              <label className="font-mono text-xs text-[#c9c9c9]">
                <div className="mb-1 flex justify-between">
                  <span>TỈ LỆ THẮNG TỐI THIỂU:</span>
                  <strong className="text-[#1cfb8c]">{minWinRate.toFixed(1)}%</strong>
                </div>
                <input
                  type="range"
                  min={49}
                  max={60}
                  step={0.5}
                  value={minWinRate}
                  onChange={(e) => setMinWinRate(Number(e.target.value))}
                  className="w-full accent-[#1cfb8c]"
                />
              </label>
              <label className="font-mono text-xs text-[#c9c9c9]">
                <div className="mb-1 flex justify-between">
                  <span>TỈ LỆ CHỌN TỐI ĐA:</span>
                  <strong className="text-[#ffbc00]">{maxPickRate.toFixed(1)}%</strong>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={maxPickRate}
                  onChange={(e) => setMaxPickRate(Number(e.target.value))}
                  className="w-full accent-[#ffbc00]"
                />
              </label>
            </div>
          )}

          {offMetaResult.isEmpty ? (
            <div className="rounded border border-dashed border-[#263036] bg-[#0e1214] p-8 text-center">
              <p className="text-sm text-[#c9c9c9]">{offMetaResult.emptyMessageVi}</p>
              <button
                type="button"
                onClick={() => {
                  setMinWinRate(51.5);
                  setMaxPickRate(4.0);
                  setLane('all');
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded bg-[#1cfb8c] px-4 py-2 font-mono text-xs font-black uppercase text-[#0c0f10]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại ngưỡng mặc định
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {offMetaResult.rows.slice(0, 24).map((row) => (
                <Link
                  key={`${row.champion.id}-${row.stat.lane}`}
                  to={`/tuong/${row.champion.id}`}
                  className="group flex items-start gap-3 rounded border border-[#263036] bg-[#0e1214] p-3.5 transition hover:border-[#1cfb8c]"
                >
                  <ChampionAvatar champion={row.champion} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-black uppercase text-white group-hover:text-[#1cfb8c]">
                        {row.champion.nameVi}
                      </span>
                      <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-1.5 py-0.5 font-mono text-xs font-black text-[#1cfb8c]">
                        {row.stat.winRate.toFixed(1)}% WR
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#7f8e95]">
                      {LANE_MAP_VI[row.stat.lane]} · Chọn {row.stat.pickRate.toFixed(2)}%
                      {row.trendDeltaWinRate !== 0 && (
                        <span
                          className={`ml-1.5 font-bold ${
                            row.trendDeltaWinRate > 0 ? 'text-[#1cfb8c]' : 'text-[#ff1c5c]'
                          }`}
                        >
                          ({row.trendDeltaWinRate > 0 ? '+' : ''}
                          {row.trendDeltaWinRate}%)
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {row.badgesVi.map((b, i) => (
                        <span
                          key={i}
                          className="rounded border border-[#ffbc00]/35 bg-[#ffbc00]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#ffbc00]"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SỔ TAY GIÁO ÁN CÁ NHÂN                                    */}
      {/* ========================================================= */}
      {section === 'notebook' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5 font-mono">
              {(
                [
                  { id: 'all', label: 'Tất cả giáo án' },
                  { id: 'standard_meta', label: 'Chuẩn Meta' },
                  { id: 'off_meta_viable', label: 'Hay Nhưng Độc Lạ' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setNotebookFilter(f.id)}
                  className={`rounded border px-3 py-1.5 text-xs font-bold uppercase ${
                    notebookFilter === f.id
                      ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                      : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded bg-[#1cfb8c] px-3.5 py-2 font-mono text-xs font-black uppercase text-[#0c0f10] hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              {showCreateForm ? 'Đóng form' : 'Tạo giáo án mới'}
            </button>
          </div>

          {showCreateForm && (
            <form
              onSubmit={handleSavePlaybook}
              className="space-y-3 rounded border border-[#1cfb8c]/45 bg-[#0e1214] p-4"
            >
              <h3 className="font-mono text-xs font-black uppercase tracking-wider text-[#1cfb8c]">
                Lưu giáo án riêng (không bao giờ bị mất khi đồng bộ 3 nguồn)
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-xs text-[#c9c9c9]">
                  <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">Tướng</span>
                  <select
                    value={formChampId}
                    onChange={(e) => setFormChampId(e.target.value)}
                    className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 font-mono text-xs text-white"
                  >
                    {dictionary.champions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nameVi}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-[#c9c9c9]">
                  <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">Nhánh lối chơi</span>
                  <select
                    value={formTrack}
                    onChange={(e) => setFormTrack(e.target.value as PlaystyleTrack)}
                    className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 font-mono text-xs text-white"
                  >
                    <option value="off_meta_viable">Hay Nhưng Độc Lạ</option>
                    <option value="standard_meta">Chuẩn Meta (Leo Rank)</option>
                  </select>
                </label>
                <label className="text-xs text-[#c9c9c9]">
                  <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">Đường đi</span>
                  <select
                    value={formLane}
                    onChange={(e) => setFormLane(e.target.value as LaneId)}
                    className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 font-mono text-xs text-white"
                  >
                    {LANES_VI.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-[#c9c9c9]">
                  <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">Tên giáo án</span>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="VD: Malphite Giữa Sốc Phép"
                    className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs text-white"
                  />
                </label>
              </div>

              <div>
                <div className="mb-1 font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
                  Chọn nhanh bộ trang bị cốt lõi ({formItemIds.length}/5)
                </div>
                <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded border border-[#263036] bg-[#0c0f10] p-2">
                  {completedItems.map((it) => {
                    const selected = formItemIds.includes(it.id);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() =>
                          setFormItemIds((prev) =>
                            selected
                              ? prev.filter((x) => x !== it.id)
                              : prev.length < 5
                                ? [...prev, it.id]
                                : prev,
                          )
                        }
                        className={`rounded border px-2 py-1 font-mono text-[11px] font-bold ${
                          selected
                            ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                            : 'border-[#263036] bg-[#0e1214] text-[#7f8e95] hover:text-white'
                        }`}
                      >
                        {it.nameVi}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block text-xs text-[#c9c9c9]">
                <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
                  Lý do mạnh &amp; Điều kiện mang ra đánh
                </span>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ghi chú kèo thuận lợi, ngưỡng sức mạnh, mẹo combo..."
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] p-2.5 text-xs text-white"
                />
              </label>

              <button
                type="submit"
                className="rounded bg-[#1cfb8c] px-4 py-2 font-mono text-xs font-black uppercase text-[#0c0f10] hover:brightness-110"
              >
                Lưu vào Sổ Tay Cá Nhân
              </button>
            </form>
          )}

          {filteredPlaybooks.length === 0 ? (
            <div className="rounded border border-dashed border-[#263036] bg-[#0e1214] p-8 text-center font-mono text-xs text-[#7f8e95]">
              Chưa có giáo án nào trong mục này — bạn có thể bấm &quot;Tạo giáo án mới&quot; hoặc lưu trực tiếp từ mục Random!
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredPlaybooks.map((pb) => {
                const champ = championMap.get(pb.championId);
                const trackStyle = PLAYSTYLE_TRACK_VI[pb.playstyleTrack];
                return (
                  <div
                    key={pb.id}
                    className="rounded border border-[#263036] bg-[#0e1214] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {champ && <ChampionAvatar champion={champ} size="sm" />}
                        <div>
                          <div className="text-sm font-black uppercase text-white">{pb.titleVi}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                            <span className={`rounded border px-1.5 py-0.5 font-bold ${trackStyle.color}`}>
                              {trackStyle.label}
                            </span>
                            <span className="text-[#7f8e95]">{LANE_MAP_VI[pb.lane]}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePlaybook(pb.id)}
                        className="rounded border border-[#263036] p-1.5 text-[#7f8e95] hover:border-[#ff1c5c]/50 hover:text-[#ff1c5c]"
                        title="Xóa giáo án"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {pb.itemIds.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {pb.itemIds.map((id) => (
                          <span
                            key={id}
                            className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-0.5 font-mono text-[11px] text-[#ffbc00]"
                          >
                            {itemMap.get(id)?.nameVi ?? id}
                          </span>
                        ))}
                      </div>
                    )}
                    {pb.notesVi && (
                      <p className="mt-2 text-xs leading-relaxed text-[#c9c9c9]">{pb.notesVi}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      <RankedToolFooterGuide toolId="meta" />
    </div>
  );
};
