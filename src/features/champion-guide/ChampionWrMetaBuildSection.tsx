import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ExternalLink,
  Info,
  Layers,
  Play,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { Champion, Item, Rune, SummonerSpell } from '../../core/types/index.ts';
import type {
  ChampionDetailFile,
  ChampionDetailItemRef,
  ChampionDetailSpellRef,
} from '../../core/types/champion-detail-file.ts';
import { InlineEntityText, type InlineEntityRef } from '../../shared/InlineEntityText.tsx';

interface ChampionWrMetaBuildSectionProps {
  champion: Champion;
  detail: ChampionDetailFile;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
  view?: 'build' | 'dna';
  selectedSkillIdx?: number;
  onSelectSkillIdx?: (idx: number) => void;
}

const LEVELS_1_TO_15 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const ItemTileSquare: React.FC<{
  item: ChampionDetailItemRef;
  badgeText?: string;
  selected?: boolean;
  onSelect: () => void;
  itemMap: Map<string, Item>;
  compact?: boolean;
}> = ({ item, badgeText, selected = false, onSelect, itemMap, compact = false }) => {
  const dictIt = item.itemId ? itemMap.get(item.itemId) : undefined;
  // Ưu tiên ảnh gốc wr-meta.com trước để không dính lỗi chặn ORB từ game.gtimg.cn
  const iconUrl = item.iconUrl || dictIt?.iconUrl || '';

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col items-center text-center transition ${
        compact ? 'w-11' : 'w-[78px]'
      }`}
    >
      <div
        className={`relative overflow-hidden border transition ${
          compact ? 'h-10 w-10 rounded' : 'h-14 w-14 rounded'
        } ${
          selected
            ? 'border-[#1cfb8c] ring-2 ring-[#34f5a1]/40'
            : 'border-[#43515a] bg-[#0c0f10] group-hover:border-[#1cfb8c]'
        }`}
      >
        {iconUrl ? (
          <img
            src={iconUrl}
            alt={item.nameVi}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#12181b] text-[10px] font-bold text-slate-300">
            {item.nameVi.slice(0, 3)}
          </div>
        )}
        {(item.tierTag || badgeText) && (
          <span
            className={`absolute right-0.5 top-0.5 rounded px-1 py-0.5 font-mono text-[9px] font-black leading-none ${
              item.tierTag
                ? 'bg-[#a56cff] text-white'
                : 'bg-black/85 text-[#1cfb8c] ring-1 ring-[#1cfb8c]/45'
            }`}
          >
            {item.tierTag ?? badgeText}
          </span>
        )}
      </div>
      {!compact && (
        <span className="mt-1.5 line-clamp-2 min-h-[28px] w-full text-[11px] font-medium leading-tight text-[#c9c9c9] group-hover:text-[#1cfb8c]">
          {item.nameVi}
        </span>
      )}
    </button>
  );
};

export const ChampionWrMetaBuildSection: React.FC<ChampionWrMetaBuildSectionProps> = ({
  champion,
  detail,
  itemMap,
  runeMap,
  spellMap,
  view = 'build',
  selectedSkillIdx: controlledSkillIdx,
  onSelectSkillIdx,
}) => {
  const wm = detail.wrmeta;
  const [selectedItem, setSelectedItem] = useState<ChampionDetailItemRef | null>(
    wm.coreItems[0] ?? wm.exampleFullBuild[0] ?? null,
  );
  const [selectedSpell, setSelectedSpell] = useState<ChampionDetailSpellRef | null>(null);
  const [openSwapSlotIdx, setOpenSwapSlotIdx] = useState<number | null>(null);
  const [openRuneSwapIdx, setOpenRuneSwapIdx] = useState<number | null>(null);
  const [localSkillIdx, setLocalSkillIdx] = useState<number>(0);
  const [dnaLevel, setDnaLevel] = useState<number>(1);

  const skillIdx = controlledSkillIdx ?? localSkillIdx;
  const setSkillIdx = (idx: number) => {
    setLocalSkillIdx(idx);
    onSelectSkillIdx?.(idx);
  };

  const activeSkill = wm.abilities[skillIdx] ?? wm.abilities[0];
  const dnaStats = wm.dnaStats ?? [];
  const ratings = wm.dnaRatings;

  const itemTipEntities = useMemo<InlineEntityRef[]>(() => {
    const list: InlineEntityRef[] = [];
    for (const it of [
      ...wm.startItems,
      ...wm.coreItems,
      ...wm.boots,
      ...wm.exampleFullBuild,
      ...wm.exampleFullBuild.flatMap((x) => x.alternatives ?? []),
    ]) {
      list.push({ nameVi: it.nameVi, iconUrl: it.iconUrl, tone: 'item' });
    }
    return list;
  }, [wm.startItems, wm.coreItems, wm.boots, wm.exampleFullBuild]);

  const runeTipEntities = useMemo<InlineEntityRef[]>(() => {
    const list: InlineEntityRef[] = [];
    for (const rn of [...wm.runes, ...wm.runes.flatMap((r) => r.alternatives ?? [])]) {
      list.push({ nameVi: rn.nameVi, iconUrl: rn.iconUrl, tone: 'rune', isCircle: true });
    }
    return list;
  }, [wm.runes]);

  const handleSelectItem = (item: ChampionDetailItemRef) => {
    setSelectedSpell(null);
    setSelectedItem(item);
  };

  const handleSelectSpell = (spell: ChampionDetailSpellRef) => {
    setSelectedItem(null);
    setSelectedSpell(spell);
  };

  // =========================================================================
  // CHẾ ĐỘ TAB 2: CHAMPION DNA (2 CỘT SONG SONG) + KỸ NĂNG & VIDEO MP4
  // =========================================================================
  if (view === 'dna') {
    const toPct100 = (v: number) => Math.min(100, Math.max(0, Math.round((v / 3) * 100)));
    const ratingAxes = [
      {
        label: 'SÁT THƯƠNG',
        subVi: 'Khả năng gây sát thương',
        score100: toPct100(ratings.damage),
        barCls: 'bg-[#ff1c5c]',
      },
      {
        label: 'CHỐNG CHỊU',
        subVi: 'Khả năng sống sót',
        score100: toPct100(ratings.toughness),
        barCls: 'bg-[#1cfb8c]',
      },
      {
        label: 'TIỆN ÍCH',
        subVi: 'Hỗ trợ & kiểm soát',
        score100: toPct100(ratings.utility),
        barCls: 'bg-[#60f0ff]',
      },
      {
        label: 'ĐỘ KHÓ',
        subVi: 'Độ khó làm chủ',
        score100: toPct100(ratings.difficulty),
        barCls: 'bg-[#ffbc00]',
      },
    ];

    return (
      <div className="space-y-5">
        {/* 1. CHAMPION DNA — 2 CỘT SONG SONG: 01 CHỈ SỐ CƠ BẢN | 02 HỒ SƠ LỐI CHƠI */}
        <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-3 border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                HỒ SƠ TƯỚNG / CHỈ SỐ CƠ BẢN
              </div>
              <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                Chỉ Số DNA Của <span className="text-[#1cfb8c]">{champion.nameVi}</span> — Cấp{' '}
                {dnaLevel} / 15
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              {[1, 5, 10, 15].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setDnaLevel(lv)}
                  className={`rounded border px-2.5 py-1 font-bold transition ${
                    dnaLevel === lv
                      ? 'border-[#1cfb8c] bg-[#1cfb8c] text-slate-950'
                      : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#1cfb8c]'
                  }`}
                >
                  LV {lv}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            {/* Thanh trượt cấp độ 1 -> 15 */}
            <div className="flex items-center gap-3 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2">
              <span className="font-mono text-xs font-bold text-[#7f8e95]">CẤP 1</span>
              <input
                type="range"
                min={1}
                max={15}
                value={dnaLevel}
                onChange={(e) => setDnaLevel(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-[#1cfb8c]"
              />
              <span className="font-mono text-xs font-bold text-[#1cfb8c]">CẤP {dnaLevel}/15</span>
            </div>

            {/* 2 CỘT SONG SONG GIỐNG WR-META */}
            <div className="grid gap-5 lg:grid-cols-12">
              {/* CỘT TRÁI (7/12): 01 / CHỈ SỐ CƠ BẢN (10 CHỈ SỐ) */}
              <div className="rounded border border-[#263036] bg-[#0c0f10] p-4 lg:col-span-7">
                <div className="mb-3 flex items-center justify-between border-b border-[#263036] pb-2 font-mono">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
                      01 / CHỈ SỐ CƠ BẢN · THEO CẤP
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">Thông Số Tướng</h3>
                  </div>
                  <span className="rounded border border-[#263036] bg-[#12181b] px-2 py-0.5 text-[10px] text-[#7f8e95]">
                    GIÁ TRỊ GỐC
                  </span>
                </div>

                {dnaStats.length > 0 && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {dnaStats.map((st, idx) => {
                      const computed = st.baseVal + st.perLvl * (dnaLevel - 1);
                      const formatted =
                        Math.abs(computed - Math.round(computed)) < 0.001
                          ? String(Math.round(computed))
                          : computed.toFixed(st.perLvl < 0.1 ? 3 : 1);
                      return (
                        <div
                          key={`${st.keyEn}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[10px] font-bold uppercase text-[#7f8e95]">
                              {st.labelVi}
                            </div>
                            <div className="text-[10px] text-[#1cfb8c]">
                              {st.perLvl > 0 ? `+${st.perLvl}/cấp` : '+0/cấp'}
                            </div>
                          </div>
                          <div className="text-base font-black text-white">
                            {formatted}
                            {st.suffix ?? ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* CỘT PHẢI (5/12): 02 / HỒ SƠ LỐI CHƠI (4 TRỤC · ĐIỂM /100) */}
              <div className="rounded border border-[#263036] bg-[#0c0f10] p-4 lg:col-span-5">
                <div className="mb-3 flex items-center justify-between border-b border-[#263036] pb-2 font-mono">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
                      02 / NHẬN DIỆN TƯỚNG · LỐI CHƠI
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">Hồ Sơ Lối Chơi</h3>
                  </div>
                  <span className="rounded border border-[#263036] bg-[#12181b] px-2 py-0.5 text-[10px] text-[#7f8e95]">
                    4 TRỤC
                  </span>
                </div>

                <div className="space-y-3.5">
                  {ratingAxes.map((ax) => (
                    <div key={ax.label} className="space-y-1.5 rounded border border-[#263036] bg-[#0e1214] p-3">
                      <div className="flex items-baseline justify-between font-mono">
                        <div>
                          <div className="text-xs font-black uppercase text-white">{ax.label}</div>
                          <div className="text-[10px] text-[#7f8e95]">{ax.subVi}</div>
                        </div>
                        <span className="text-xs font-black text-white">{ax.score100}/100</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-sm bg-[#12181b]">
                        <div
                          className={`h-full transition-all ${ax.barCls}`}
                          style={{ width: `${ax.score100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. KỸ NĂNG VÀ MẸO [P][Q][W][E][R] + VIDEO MP4 */}
        <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              THÔNG TIN TƯỚNG / KỸ NĂNG
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
              Kỹ Năng Và Mẹo Của <span className="text-[#1cfb8c]">{champion.nameVi}</span>
            </h2>
            <p className="mt-1 font-mono text-xs text-[#7f8e95]">
              Chọn từng ô kỹ năng P · Q · W · E · R để xem mô tả cơ chế Tốc Chiến thật, mẹo dùng và
              video minh họa.
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <div className="mb-5 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
              {wm.abilities.map((ab, idx) => {
                const active = idx === skillIdx;
                return (
                  <button
                    key={ab.slot}
                    type="button"
                    onClick={() => setSkillIdx(idx)}
                    className={`relative h-14 w-14 overflow-hidden rounded border-2 transition sm:h-16 sm:w-16 ${
                      active
                        ? 'scale-105 border-[#1cfb8c] shadow-[0_0_20px_rgba(28,251,140,0.35)]'
                        : 'border-[#263036] opacity-80 hover:border-[#43515a] hover:opacity-100'
                    }`}
                  >
                    {ab.iconUrl ? (
                      <img
                        src={ab.iconUrl}
                        alt={ab.nameVi}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#12181b] font-mono text-sm font-black text-white">
                        {ab.keyLabel}
                      </div>
                    )}
                    <span
                      className={`absolute right-0.5 top-0.5 rounded px-1 py-0.5 font-mono text-[10px] font-black leading-none ${
                        active
                          ? 'bg-[#1cfb8c] text-slate-950'
                          : 'bg-black/85 text-white ring-1 ring-white/20'
                      }`}
                    >
                      {ab.keyLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeSkill && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex items-start gap-3.5">
                    {activeSkill.iconUrl && (
                      <img
                        src={activeSkill.iconUrl}
                        alt={activeSkill.nameVi}
                        className="h-14 w-14 shrink-0 rounded border border-[#1cfb8c]/55 object-cover"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#7f8e95]">
                          {activeSkill.slot === 'P'
                            ? 'NỘI TẠI'
                            : `KỸ NĂNG ${activeSkill.keyLabel}`}
                        </span>
                        {activeSkill.tagsVi.map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1cfb8c]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-1 text-xl font-black uppercase tracking-wide text-white">
                        {activeSkill.nameVi}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap gap-2 font-mono text-[11px]">
                        <span className="rounded border border-[#60f0ff]/35 bg-[#60f0ff]/10 px-2 py-0.5 font-bold text-[#60f0ff]">
                          HỒI CHIÊU: {activeSkill.cooldownText}
                        </span>
                        {activeSkill.costText && (
                          <span className="rounded border border-[#a56cff]/35 bg-[#a56cff]/10 px-2 py-0.5 font-bold text-[#a56cff]">
                            TIÊU HAO: {activeSkill.costText}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {activeSkill.wrStatsLineVi && (
                    <div className="rounded border border-[#ffbc00]/35 bg-[#ffbc00]/10 px-3 py-2 font-mono text-xs font-bold text-[#ffbc00]">
                      Thông số kỹ năng: {activeSkill.wrStatsLineVi}
                    </div>
                  )}

                  <p className="text-sm leading-relaxed text-[#e5e7eb]">
                    {activeSkill.descriptionVi}
                  </p>

                  {activeSkill.tipsVi && activeSkill.tipsVi.length > 0 && (
                    <div className="border-t border-[#263036] pt-3.5">
                      <div className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                        MẸO VỀ KỸ NĂNG
                      </div>
                      <div className="space-y-2.5 text-xs leading-relaxed text-[#c9c9c9]">
                        {activeSkill.tipsVi.map((tip, tIdx) => (
                          <p key={tIdx}>{tip}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                      VIDEO MINH HỌA
                    </span>
                    {activeSkill.videoUrl && (
                      <a
                        href={activeSkill.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7f8e95] hover:text-[#1cfb8c]"
                      >
                        <Play className="h-3 w-3" /> Mở video gốc
                      </a>
                    )}
                  </div>

                  {activeSkill.videoUrl ? (
                    <div className="overflow-hidden rounded border border-[#263036] bg-black shadow-xl">
                      <video
                        key={activeSkill.videoUrl}
                        src={activeSkill.videoUrl}
                        poster={activeSkill.posterUrl}
                        controls
                        preload="none"
                        playsInline
                        className="aspect-video w-full bg-black object-cover"
                      />
                    </div>
                  ) : activeSkill.posterUrl ? (
                    <div className="overflow-hidden rounded border border-[#263036] bg-black">
                      <img
                        src={activeSkill.posterUrl}
                        alt={activeSkill.nameVi}
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center rounded border border-[#263036] bg-[#0c0f10] font-mono text-xs text-[#7f8e95]">
                      Chưa có video minh họa cho kỹ năng này.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // CHẾ ĐỘ TAB 1: BUILD (Y HỆT #wrm2-guide-panel-build)
  // =========================================================================
  const keystoneRune = wm.runes[0];
  const primaryRunes = wm.runes.slice(1, 4);
  const secondaryRune = wm.runes[4];

  const renderRuneRow = (
    rn: (typeof wm.runes)[number],
    globalIdx: number,
    ringColor: string,
    tagColor: string,
  ) => {
    const dictRn = rn.runeId ? runeMap.get(rn.runeId) : undefined;
    const icon = rn.iconUrl || dictRn?.iconUrl || '';
    const hasAlts = Boolean(rn.alternatives && rn.alternatives.length > 0);
    const isAltOpen = openRuneSwapIdx === globalIdx;

    return (
      <div key={`${rn.nameEn}-${globalIdx}`} className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 bg-[#0c0f10] p-1.5 shadow-lg ${ringColor}`}
            >
              {icon ? (
                <img
                  src={icon}
                  alt={rn.nameVi}
                  className="h-full w-full rounded-full object-contain"
                />
              ) : (
                <span className="font-mono text-xs font-bold text-slate-300">
                  {rn.nameVi.slice(0, 2)}
                </span>
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-sm font-black uppercase tracking-wide text-white">
                  {rn.nameVi}
                </span>
                {rn.nameEn && rn.nameEn !== rn.nameVi && (
                  <span className="font-mono text-[10px] uppercase text-[#536168]">
                    {rn.nameEn}
                  </span>
                )}
              </div>
              {rn.shortTagVi && (
                <div className={`text-xs font-bold ${tagColor}`}>{rn.shortTagVi}</div>
              )}
              {rn.shortDescVi && (
                <p className="font-mono text-xs leading-relaxed text-[#c9c9c9]">
                  {rn.shortDescVi}
                </p>
              )}
              {rn.detailDescVi && rn.detailDescVi !== rn.shortDescVi && (
                <p className="rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-xs leading-relaxed text-slate-200">
                  {rn.detailDescVi}
                </p>
              )}
            </div>
          </div>

          {hasAlts && (
            <button
              type="button"
              onClick={() => setOpenRuneSwapIdx(isAltOpen ? null : globalIdx)}
              title="Xem ngọc thay thế"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${
                isAltOpen
                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                  : 'border-[#43515a] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#1cfb8c] hover:text-[#1cfb8c]'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {hasAlts && isAltOpen && (
          <div className="ml-6 space-y-2 rounded border border-[#1cfb8c]/40 bg-[#0a0d0f] p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1cfb8c]">
                Ngọc thay thế cho {rn.nameVi} ({rn.alternatives!.length} lựa chọn)
              </span>
              <button
                type="button"
                onClick={() => setOpenRuneSwapIdx(null)}
                className="text-[#7f8e95] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-2.5 md:grid-cols-2">
              {rn.alternatives!.map((alt, aIdx) => {
                const dictAlt = alt.runeId ? runeMap.get(alt.runeId) : undefined;
                const altIcon = alt.iconUrl || dictAlt?.iconUrl || '';
                return (
                  <div
                    key={`${alt.nameEn}-${aIdx}`}
                    className="rounded border border-[#263036] bg-[#0e1214] p-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      {altIcon && (
                        <img
                          src={altIcon}
                          alt={alt.nameVi}
                          className="h-9 w-9 rounded-full border border-[#43515a] bg-[#0c0f10] object-contain p-1"
                        />
                      )}
                      <div>
                        <div className="text-xs font-extrabold uppercase text-white">
                          {alt.nameVi}
                        </div>
                        {alt.shortTagVi && (
                          <div className="text-[11px] font-semibold text-[#ffbc00]">
                            {alt.shortTagVi}
                          </div>
                        )}
                      </div>
                    </div>
                    {(alt.tipsVi || alt.detailDescVi || alt.shortDescVi) && (
                      <p className="mt-2 text-xs leading-relaxed text-[#c9c9c9]">
                        {alt.tipsVi || alt.detailDescVi || alt.shortDescVi}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const passiveAbility = wm.abilities.find((a) => a.slot === 'P');

  return (
    <div className="space-y-5">
      {/* 1. TRANG BỊ & PHÉP BỔ TRỢ */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                HƯỚNG DẪN TƯỚNG / TRANG BỊ &amp; PHÉP BỔ TRỢ
              </div>
              <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                {wm.laneTitleVi} — Trang Bị &amp; Phép Bổ Trợ{' '}
                <span className="text-[#34f5a1]">{champion.nameVi}</span>
              </h2>
            </div>
            <a
              href={detail.sources.wrmetaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
            >
              <span>WR-META.COM</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {wm.itemStartTipVi && (
            <p className="mt-3 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2.5 font-mono text-xs leading-relaxed text-[#c9c9c9]">
              <span className="font-bold text-[#1cfb8c]">MẸO KHỞI ĐẦU: </span>
              <InlineEntityText text={wm.itemStartTipVi} entities={itemTipEntities} />
            </p>
          )}
        </div>

        <div className="space-y-5 p-4 sm:p-5">
          {/* HÀNG 4 CỤM NGANG CHIA TỈ LỆ TỰ NHIÊN — KHÔNG RỚT DÒNG Ô CỐT LÕI (CORE) */}
          <div className="flex flex-wrap items-stretch gap-3 xl:flex-nowrap">
            {/* Phép bổ trợ (2 ô) */}
            <div className="flex flex-1 flex-col items-center rounded border border-[#263036] bg-[#0c0f10] p-3 xl:flex-[1.7]">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
                Phép Bổ Trợ
              </div>
              <div className="flex items-start justify-center gap-2.5">
                {wm.summonerSpells.map((sp, i) => {
                  const dictSp = sp.spellId ? spellMap.get(sp.spellId) : undefined;
                  const icon = sp.iconUrl || dictSp?.iconUrl || '';
                  const isSel = selectedSpell?.nameEn === sp.nameEn;
                  return (
                    <button
                      key={`${sp.nameEn}-${i}`}
                      type="button"
                      onClick={() => handleSelectSpell(sp)}
                      className="group flex w-16 flex-col items-center text-center"
                    >
                      <div
                        className={`h-14 w-14 overflow-hidden rounded border transition ${
                          isSel
                            ? 'border-[#1cfb8c] ring-2 ring-[#1cfb8c]/40'
                            : 'border-[#43515a] group-hover:border-[#1cfb8c]'
                        }`}
                      >
                        {icon && (
                          <img src={icon} alt={sp.nameVi} className="h-full w-full object-cover" />
                        )}
                      </div>
                      <span className="mt-1.5 min-h-[28px] text-[11px] font-medium leading-tight text-[#c9c9c9] group-hover:text-[#1cfb8c]">
                        {sp.nameVi}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Khởi đầu (2 ô) */}
            <div className="flex flex-1 flex-col items-center rounded border border-[#263036] bg-[#0c0f10] p-3 xl:flex-[2]">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
                Khởi Đầu
              </div>
              <div className="flex flex-nowrap items-start justify-center gap-1.5">
                {wm.startItems.map((it, i) => (
                  <React.Fragment key={`st-${it.nameEn}-${i}`}>
                    <ItemTileSquare
                      item={it}
                      selected={selectedItem?.nameEn === it.nameEn}
                      onSelect={() => handleSelectItem(it)}
                      itemMap={itemMap}
                    />
                    {i < wm.startItems.length - 1 && (
                      <span className="mt-4 font-mono text-sm font-black text-[#1cfb8c]">+</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Cốt lõi (Core — 3 ô thẳng tắp 1 hàng ngang) */}
            <div className="flex flex-1 flex-col items-center rounded border border-[#263036] bg-[#0c0f10] p-3 xl:flex-[3.2]">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ffbc00]">
                Cốt Lõi (Core)
              </div>
              <div className="flex flex-nowrap items-start justify-center gap-1.5">
                {wm.coreItems.map((it, i) => (
                  <React.Fragment key={`core-${it.nameEn}-${i}`}>
                    <ItemTileSquare
                      item={it}
                      selected={selectedItem?.nameEn === it.nameEn}
                      onSelect={() => handleSelectItem(it)}
                      itemMap={itemMap}
                    />
                    {i < wm.coreItems.length - 1 && (
                      <span className="mt-4 font-mono text-sm font-black text-[#1cfb8c]">+</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Giày & Nâng cấp T3 (2 ô) */}
            <div className="flex flex-1 flex-col items-center rounded border border-[#263036] bg-[#0c0f10] p-3 xl:flex-[2]">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[#60f0ff]">
                Giày &amp; Nâng Cấp T3
              </div>
              <div className="flex flex-nowrap items-start justify-center gap-1.5">
                {wm.boots.map((it, i) => (
                  <React.Fragment key={`bt-${it.nameEn}-${i}`}>
                    <ItemTileSquare
                      item={it}
                      selected={selectedItem?.nameEn === it.nameEn}
                      onSelect={() => handleSelectItem(it)}
                      itemMap={itemMap}
                    />
                    {i < wm.boots.length - 1 && (
                      <span className="mt-4 font-mono text-sm font-black text-[#1cfb8c]">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {wm.itemCoreTipVi && (
            <div className="rounded border border-[#263036] bg-[#0c0f10] p-3.5 font-mono text-xs leading-relaxed text-[#c9c9c9]">
              <span className="font-bold text-[#1cfb8c]">MẸO LÊN ĐỒ: </span>
              <InlineEntityText text={wm.itemCoreTipVi} entities={itemTipEntities} />
            </div>
          )}

          {wm.exampleFullBuild.length > 0 && (
            <div className="rounded border border-[#263036] bg-[#0c0f10] p-4">
              <div className="mb-3 text-center font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#c9c9c9]">
                Lộ Trình 6 Món Hoàn Chỉnh (Example Build)
              </div>
              <div className="flex flex-wrap items-start justify-center gap-2 sm:gap-3">
                {wm.exampleFullBuild.map((it, i) => {
                  const hasAlts = Boolean(it.alternatives && it.alternatives.length > 0);
                  const swapOpen = openSwapSlotIdx === i;
                  return (
                    <React.Fragment key={`full-${it.nameEn}-${i}`}>
                      <div className="flex flex-col items-center">
                        <ItemTileSquare
                          item={it}
                          badgeText={`#${i + 1}`}
                          selected={selectedItem?.nameEn === it.nameEn}
                          onSelect={() => handleSelectItem(it)}
                          itemMap={itemMap}
                        />
                        {hasAlts && (
                          <button
                            type="button"
                            onClick={() => setOpenSwapSlotIdx(swapOpen ? null : i)}
                            title={`Xem ${it.alternatives!.length} đồ thay thế cho ${it.nameVi}`}
                            className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold transition ${
                              swapOpen
                                ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                                : 'border-[#43515a] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c] hover:text-[#1cfb8c]'
                            }`}
                          >
                            <ArrowLeftRight className="h-3 w-3" />
                            <span>{it.alternatives!.length}</span>
                          </button>
                        )}
                      </div>
                      {i < wm.exampleFullBuild.length - 1 && (
                        <span className="mt-5 font-mono text-sm font-black text-[#1cfb8c]">
                          {i >= 3 ? '⇄' : '+'}
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {openSwapSlotIdx !== null && wm.exampleFullBuild[openSwapSlotIdx]?.alternatives && (
                <div className="mt-4 rounded border border-[#1cfb8c]/45 bg-[#0a0d0f] p-3.5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1cfb8c]">
                      Đồ Thay Thế Cho {wm.exampleFullBuild[openSwapSlotIdx].nameVi} (
                      {wm.exampleFullBuild[openSwapSlotIdx].alternatives!.length} lựa chọn)
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenSwapSlotIdx(null)}
                      className="text-[#7f8e95] hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {wm.exampleFullBuild[openSwapSlotIdx].alternatives!.map((alt, aIdx) => {
                      const dictAlt = alt.itemId ? itemMap.get(alt.itemId) : undefined;
                      const altIcon = alt.iconUrl || dictAlt?.iconUrl || '';
                      return (
                        <div
                          key={`alt-${alt.nameEn}-${aIdx}`}
                          className="rounded border border-[#263036] bg-[#0e1214] p-3"
                        >
                          <div className="flex items-start gap-2.5">
                            {altIcon && (
                              <img
                                src={altIcon}
                                alt={alt.nameVi}
                                className="h-11 w-11 shrink-0 rounded border border-[#43515a] object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-black uppercase text-white">
                                  {alt.nameVi}
                                </span>
                                {alt.cost && (
                                  <span className="font-mono text-[11px] font-bold text-[#ffbc00]">
                                    {alt.cost}g
                                  </span>
                                )}
                              </div>
                              {alt.shortEffectVi && (
                                <div className="mt-0.5 text-[11px] font-semibold text-[#1cfb8c]">
                                  {alt.shortEffectVi}
                                </div>
                              )}
                            </div>
                          </div>
                          {alt.statsVi && alt.statsVi.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {alt.statsVi.map((st, si) => (
                                <span
                                  key={si}
                                  className="rounded bg-[#12181b] px-1.5 py-0.5 font-mono text-[10px] text-[#60f0ff]"
                                >
                                  {st}
                                </span>
                              ))}
                            </div>
                          )}
                          {alt.passiveVi && (
                            <p className="mt-2 text-[11px] leading-relaxed text-slate-200">
                              {alt.passiveVi}
                            </p>
                          )}
                          {alt.tipsVi && (
                            <p className="mt-1.5 text-xs leading-relaxed text-[#c9c9c9]">
                              {alt.tipsVi}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Chi tiết công dụng món đồ */}
          {selectedItem && (
            <div className="rounded border border-[#1cfb8c]/40 bg-[#0a0d0f] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {(selectedItem.iconUrl ||
                    (selectedItem.itemId ? itemMap.get(selectedItem.itemId)?.iconUrl : '')) && (
                    <img
                      src={
                        selectedItem.iconUrl ||
                        (selectedItem.itemId ? itemMap.get(selectedItem.itemId)?.iconUrl : '')
                      }
                      alt={selectedItem.nameVi}
                      className="h-12 w-12 rounded border border-[#1cfb8c]/55 object-cover"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
                        CHI TIẾT TRANG BỊ
                      </span>
                      {selectedItem.cost && (
                        <span className="rounded bg-[#ffbc00]/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#ffbc00]">
                          {selectedItem.cost} Vàng
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">
                      {selectedItem.nameVi}{' '}
                      <span className="font-mono text-xs font-normal text-[#7f8e95]">
                        ({selectedItem.nameEn})
                      </span>
                    </h3>
                    {selectedItem.shortEffectVi && (
                      <div className="mt-0.5 text-xs font-semibold text-[#1cfb8c]">
                        {selectedItem.shortEffectVi}
                      </div>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7f8e95]">
                  <Info className="h-3 w-3" /> Bấm vào món bất kỳ ở trên để xem
                </span>
              </div>

              {selectedItem.statsVi && selectedItem.statsVi.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {selectedItem.statsVi.map((st, idx) => (
                    <span
                      key={idx}
                      className="rounded border border-[#60f0ff]/35 bg-[#60f0ff]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#60f0ff]"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              )}

              {selectedItem.passiveVi && (
                <p className="mt-2.5 rounded border border-[#263036] bg-[#0e1214] p-2.5 text-xs leading-relaxed text-slate-200">
                  <strong className="text-[#ffbc00]">Nội tại / Kích hoạt: </strong>
                  {selectedItem.passiveVi}
                </p>
              )}

              {selectedItem.tipsVi && (
                <p className="mt-2 text-xs leading-relaxed text-[#c9c9c9]">
                  <strong className="text-[#1cfb8c]">Công dụng: </strong>
                  {selectedItem.tipsVi}
                </p>
              )}
            </div>
          )}

          {selectedSpell && (
            <div className="rounded border border-[#60f0ff]/40 bg-[#0a0d0f] p-4">
              <div className="flex items-center gap-2.5">
                {selectedSpell.iconUrl && (
                  <img
                    src={selectedSpell.iconUrl}
                    alt={selectedSpell.nameVi}
                    className="h-10 w-10 rounded border border-[#60f0ff]/45"
                  />
                )}
                <div>
                  <div className="text-sm font-black uppercase text-white">
                    {selectedSpell.nameVi} ({selectedSpell.nameEn})
                  </div>
                  {selectedSpell.cooldownText && (
                    <div className="font-mono text-[11px] font-bold text-[#60f0ff]">
                      Hồi chiêu: {selectedSpell.cooldownText}
                    </div>
                  )}
                </div>
              </div>
              {selectedSpell.descriptionVi && (
                <p className="mt-2 text-xs leading-relaxed text-slate-200">
                  {selectedSpell.descriptionVi}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 2. BẢNG NGỌC 5 Ô TRỤC DỌC 3 TẦNG */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
            HƯỚNG DẪN TƯỚNG / BẢNG NGỌC
          </div>
          <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
            Bảng Ngọc {wm.laneTitleVi}
          </h2>
          {wm.runeIntroVi && (
            <p className="mt-2.5 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2.5 font-mono text-xs leading-relaxed text-[#c9c9c9]">
              <InlineEntityText text={wm.runeIntroVi} entities={runeTipEntities} />
            </p>
          )}
        </div>

        <div className="space-y-6 p-4 sm:p-5">
          {keystoneRune && (
            <div className="border-b border-[#263036] pb-5">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff1c5c]">
                NGỌC SIÊU CẤP (KEYSTONE)
              </div>
              {renderRuneRow(keystoneRune, 0, 'border-[#ff1c5c]', 'text-[#ff1c5c]')}
            </div>
          )}

          {primaryRunes.length > 0 && (
            <div className="border-b border-[#263036] pb-5">
              <div className="mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#6093ff]" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#6093ff]">
                  NHÁNH CHÍNH{primaryRunes[0]?.treeVi ? ` · ${primaryRunes[0].treeVi}` : ''}
                </span>
              </div>
              <div className="relative space-y-5 pl-2 before:absolute before:bottom-6 before:left-9 before:top-6 before:w-[2px] before:bg-[#6093ff]/30">
                {primaryRunes.map((rn, idx) =>
                  renderRuneRow(rn, idx + 1, 'border-[#6093ff]', 'text-[#6093ff]'),
                )}
              </div>
            </div>
          )}

          {secondaryRune && (
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#ffbc00]" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffbc00]">
                  NHÁNH PHỤ{secondaryRune.treeVi ? ` · ${secondaryRune.treeVi}` : ''}
                </span>
              </div>
              {renderRuneRow(secondaryRune, 4, 'border-[#ffbc00]', 'text-[#ffbc00]')}
            </div>
          )}
        </div>
      </section>

      {/* 3. BẢNG THỨ TỰ NÂNG KỸ NĂNG 5 HÀNG (P/Q/W/E/R) + VIỀN MÀU RIÊNG TỪNG PHÍM */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#1cfb8c]" />
            <h2 className="font-mono text-xs font-black uppercase tracking-[0.18em] text-white">
              Thứ Tự Nâng Kỹ Năng ({wm.laneTitleVi})
            </h2>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
            <span className="text-[#7f8e95]">ƯU TIÊN TỐI ĐA:</span>
            {wm.skillOrderMax.map((sk, idx) => {
              const letter = sk === '1' ? 'Q' : sk === '2' ? 'W' : 'E';
              const toneCls =
                letter === 'Q'
                  ? 'border-[#ffbc00]/60 bg-[#ffbc00]/10 text-[#ffbc00]'
                  : letter === 'W'
                    ? 'border-[#60f0ff]/60 bg-[#60f0ff]/10 text-[#60f0ff]'
                    : 'border-[#2bff65]/60 bg-[#2bff65]/10 text-[#2bff65]';
              return (
                <React.Fragment key={sk}>
                  <span className={`rounded border px-1.5 py-0.5 ${toneCls}`}>{letter}</span>
                  {idx < 2 && <span className="text-[#536168]">→</span>}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto p-4 sm:p-5">
          <table className="w-full min-w-[620px] border-collapse text-center text-[11px]">
            <thead>
              <tr className="border-b border-[#263036]">
                <th className="py-2 pr-3 text-left font-mono text-[10px] uppercase text-[#7f8e95]">
                  Kỹ năng
                </th>
                {LEVELS_1_TO_15.map((lv) => (
                  <th
                    key={lv}
                    className={`w-8 border-x border-[#263036]/40 py-2 font-mono text-[10px] ${
                      lv === 5 || lv === 9 || lv === 13
                        ? 'font-black text-[#ff1c5c]'
                        : 'text-[#7f8e95]'
                    }`}
                  >
                    {lv}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#263036]/60">
              {/* Hàng Nội tại (P) trên cùng giống WR-Meta */}
              {passiveAbility && (
                <tr className="bg-[#0c0f10]/50">
                  <td className="py-2 pr-3 text-left">
                    <div className="flex items-center gap-2">
                      {passiveAbility.iconUrl && (
                        <img
                          src={passiveAbility.iconUrl}
                          alt={passiveAbility.nameVi}
                          className="h-7 w-7 shrink-0 rounded border border-[#1cfb8c]/50 object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="truncate font-mono text-[11px] font-bold text-[#1cfb8c]">
                          Nội tại (P)
                        </div>
                        <div className="truncate text-[10px] text-[#7f8e95]">
                          {passiveAbility.nameVi}
                        </div>
                      </div>
                    </div>
                  </td>
                  {LEVELS_1_TO_15.map((lv) => (
                    <td key={`p-${lv}`} className="border-x border-[#263036]/30 p-1">
                      <span className="font-mono text-[10px] text-[#536168]">
                        {lv === 1 ? 'P' : '·'}
                      </span>
                    </td>
                  ))}
                </tr>
              )}

              {/* 4 Hàng Q / W / E / R với khung viền màu riêng từng phím */}
              {(['1', '2', '3', 'R'] as const).map((slot) => {
                const ab = wm.abilities.find((a) => a.slot === slot);
                const picks = new Set(wm.levelGrid[slot]);
                const letter = slot === '1' ? 'Q' : slot === '2' ? 'W' : slot === '3' ? 'E' : 'R';
                const activeCellCls =
                  slot === '1'
                    ? 'border-[#ffbc00] bg-[#ffbc00]/12 text-[#ffbc00]'
                    : slot === '2'
                      ? 'border-[#60f0ff] bg-[#60f0ff]/12 text-[#60f0ff]'
                      : slot === '3'
                        ? 'border-[#2bff65] bg-[#2bff65]/12 text-[#2bff65]'
                        : 'border-[#ff1c5c] bg-[#ff1c5c]/15 text-[#ff1c5c]';
                return (
                  <tr key={slot}>
                    <td className="py-2 pr-3 text-left">
                      <div className="flex items-center gap-2">
                        {ab?.iconUrl && (
                          <img
                            src={ab.iconUrl}
                            alt={ab.nameVi}
                            className="h-7 w-7 shrink-0 rounded border border-[#43515a] object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">
                            {slot === 'R' ? 'Chiêu cuối (R)' : `Chiêu ${slot} (${letter})`}
                          </div>
                          <div className="truncate text-[10px] text-[#7f8e95]">{ab?.nameVi}</div>
                        </div>
                      </div>
                    </td>
                    {LEVELS_1_TO_15.map((lv) => {
                      const active = picks.has(lv);
                      return (
                        <td key={lv} className="border-x border-[#263036]/35 p-1">
                          {active ? (
                            <div
                              className={`mx-auto flex h-6 w-6 items-center justify-center rounded border font-mono text-[10px] font-black ${activeCellCls}`}
                            >
                              {letter}
                            </div>
                          ) : (
                            <span className="font-mono text-[10px] text-[#263036]">·</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. BỘ TRANG BỊ CỘNG ĐỒNG */}
      {wm.communityBuilds.length > 0 && (
        <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="wrm2-grid-header flex items-center gap-2 border-b border-[#263036] px-4 py-3 sm:px-5">
            <Users className="h-4 w-4 text-[#1cfb8c]" />
            <h2 className="font-mono text-xs font-black uppercase tracking-[0.18em] text-[#1cfb8c]">
              Bộ Trang Bị Cộng Đồng ({wm.laneTitleVi})
            </h2>
          </div>
          <div className="grid gap-3 p-4 sm:p-5 md:grid-cols-2">
            {wm.communityBuilds.map((cb, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded border border-[#263036] bg-[#0c0f10] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase text-white">{cb.titleVi}</span>
                  <div className="flex items-center gap-1.5">
                    {cb.summonerSpells.map((sp, sIdx) => (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1 rounded border border-[#263036] bg-[#0e1214] px-1.5 py-0.5 text-[10px] font-bold text-[#c9c9c9]"
                      >
                        {sp.iconUrl && (
                          <img src={sp.iconUrl} alt={sp.nameVi} className="h-4 w-4 rounded" />
                        )}
                        <span>{sp.nameVi}</span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cb.fullBuild.map((it, iIdx) => (
                    <ItemTileSquare
                      key={`${idx}-${it.nameEn}-${iIdx}`}
                      item={it}
                      onSelect={() => handleSelectItem(it)}
                      itemMap={itemMap}
                      compact
                    />
                  ))}
                </div>
                {cb.runes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-t border-[#263036] pt-2">
                    {cb.runes.map((rn, rIdx) => (
                      <span
                        key={`${idx}-r-${rIdx}`}
                        className="inline-flex items-center gap-1 rounded border border-[#263036] bg-[#0e1214] px-2 py-0.5 text-[10px] font-semibold text-[#c9c9c9]"
                      >
                        {rn.iconUrl && (
                          <img
                            src={rn.iconUrl}
                            alt={rn.nameVi}
                            className="h-3.5 w-3.5 rounded-full object-contain"
                          />
                        )}
                        <span>{rn.nameVi}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
