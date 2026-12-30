import React, { useState } from 'react';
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
  const iconUrl = dictIt?.iconUrl || item.iconUrl;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col items-center text-center transition ${
        compact ? 'w-11' : 'w-[84px]'
      }`}
    >
      <div
        className={`relative overflow-hidden border transition ${
          compact ? 'h-10 w-10 rounded' : 'h-14 w-14 rounded-md'
        } ${
          selected
            ? 'border-[#34f5a1] ring-2 ring-[#34f5a1]/40'
            : 'border-white/20 bg-[#111821] group-hover:border-[#34f5a1]/70'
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
          <div className="flex h-full w-full items-center justify-center bg-[#111821] text-[10px] font-bold text-slate-300">
            {item.nameVi.slice(0, 3)}
          </div>
        )}
        {(item.tierTag || badgeText) && (
          <span
            className={`absolute right-0.5 top-0.5 rounded px-1 py-0.5 font-mono text-[9px] font-black leading-none ${
              item.tierTag
                ? 'bg-indigo-600 text-white'
                : 'bg-black/85 text-[#34f5a1] ring-1 ring-[#34f5a1]/40'
            }`}
          >
            {item.tierTag ?? badgeText}
          </span>
        )}
      </div>
      {!compact && (
        <span className="mt-1.5 line-clamp-2 w-full text-[11px] font-medium leading-tight text-slate-200 group-hover:text-[#34f5a1]">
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

  const handleSelectItem = (item: ChampionDetailItemRef) => {
    setSelectedSpell(null);
    setSelectedItem(item);
  };

  const handleSelectSpell = (spell: ChampionDetailSpellRef) => {
    setSelectedItem(null);
    setSelectedSpell(spell);
  };

  // =========================================================================
  // CHẾ ĐỘ TAB 2: CHAMPION DNA & ABILITY AND TIPS (Y HỆT #wrm2-guide-panel-dna)
  // =========================================================================
  if (view === 'dna') {
    const ratingBars = [
      { label: 'Sát thương', value: ratings.damage, colorClass: 'bg-[#ff3b6b]' },
      { label: 'Chống chịu', value: ratings.toughness, colorClass: 'bg-[#34f5a1]' },
      { label: 'Tiện ích', value: ratings.utility, colorClass: 'bg-sky-400' },
      { label: 'Độ khó', value: ratings.difficulty, colorClass: 'bg-amber-400' },
    ];

    return (
      <div className="space-y-5">
        {/* 1. CHAMPION DNA — 10 CHỈ SỐ CƠ BẢN LV 1->15 & HỒ SƠ LỐI CHƠI */}
        <section className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
                HỒ SƠ TƯỚNG / CHỈ SỐ DNA
              </div>
              <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                Chỉ Số DNA Của <span className="text-[#34f5a1]">{champion.nameVi}</span> — Cấp{' '}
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
                      ? 'border-[#34f5a1] bg-[#34f5a1] text-slate-950'
                      : 'border-white/15 bg-[#0a0e13] text-slate-300 hover:border-[#34f5a1]'
                  }`}
                >
                  LV {lv}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {dnaStats.length > 0 && (
              <>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-slate-400">CẤP 1</span>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={dnaLevel}
                    onChange={(e) => setDnaLevel(Number(e.target.value))}
                    className="h-1.5 flex-1 cursor-pointer accent-[#34f5a1]"
                  />
                  <span className="font-mono text-xs font-bold text-[#34f5a1]">CẤP 15</span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {dnaStats.map((st, idx) => {
                    const computed = st.baseVal + st.perLvl * (dnaLevel - 1);
                    const formatted =
                      Math.abs(computed - Math.round(computed)) < 0.001
                        ? String(Math.round(computed))
                        : computed.toFixed(st.perLvl < 0.1 ? 3 : 1);
                    return (
                      <div
                        key={`${st.keyEn}-${idx}`}
                        className="rounded border border-white/10 bg-[#0e141b] p-3"
                      >
                        <div className="font-mono text-[10px] uppercase text-slate-400">
                          {st.labelVi}
                        </div>
                        <div className="mt-1 font-mono text-lg font-black text-white">
                          {formatted}
                          {st.suffix ?? ''}
                        </div>
                        <div className="font-mono text-[10px] text-[#34f5a1]">
                          {st.perLvl > 0 ? `+${st.perLvl} / cấp` : 'Cố định'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* PLAYSTYLE PROFILE (4 thanh đánh giá) */}
            <div className="border-t border-white/10 pt-4">
              <div className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
                HỒ SƠ LỐI CHƠI (PLAYSTYLE PROFILE)
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {ratingBars.map((rb) => (
                  <div
                    key={rb.label}
                    className="flex items-center justify-between gap-2 rounded border border-white/10 bg-[#0e141b] px-3 py-2 font-mono text-xs"
                  >
                    <span className="uppercase text-slate-300">{rb.label}</span>
                    <span className="flex gap-1">
                      {[1, 2, 3].map((n) => (
                        <span
                          key={n}
                          className={`h-2.5 w-5 rounded-sm ${
                            n <= rb.value ? rb.colorClass : 'bg-white/10'
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. KỸ NĂNG VÀ MẸO [P][Q][W][E][R] + VIDEO MP4 (Y HỆT ẢNH 4) */}
        <section className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
          <div className="border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
              THÔNG TIN TƯỚNG / KỸ NĂNG
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
              Kỹ Năng Và Mẹo Của <span className="text-[#34f5a1]">{champion.nameVi}</span>
            </h2>
            <p className="mt-1 font-mono text-xs text-slate-400">
              Khám phá từng kỹ năng và cách sử dụng thực tế. Chọn một kỹ năng để xem mô tả, mẹo dùng
              và video minh họa.
            </p>
          </div>

          <div className="p-4 sm:p-5">
            {/* Thanh 5 ô [P] [Q] [W] [E] [R] */}
            <div className="mb-5 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
              {wm.abilities.map((ab, idx) => {
                const active = idx === skillIdx;
                return (
                  <button
                    key={ab.slot}
                    type="button"
                    onClick={() => setSkillIdx(idx)}
                    className={`relative h-14 w-14 overflow-hidden rounded-md border-2 transition sm:h-16 sm:w-16 ${
                      active
                        ? 'scale-105 border-[#34f5a1] shadow-[0_0_20px_rgba(52,245,161,0.3)]'
                        : 'border-white/15 opacity-75 hover:border-white/40 hover:opacity-100'
                    }`}
                  >
                    {ab.iconUrl ? (
                      <img
                        src={ab.iconUrl}
                        alt={ab.nameVi}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#10161d] font-mono text-sm font-black text-white">
                        {ab.keyLabel}
                      </div>
                    )}
                    <span
                      className={`absolute right-0.5 top-0.5 rounded px-1 py-0.5 font-mono text-[10px] font-black leading-none ${
                        active
                          ? 'bg-[#34f5a1] text-slate-950'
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
                        className="h-14 w-14 shrink-0 rounded-md border border-[#34f5a1]/50 object-cover"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {activeSkill.slot === 'P'
                            ? 'NỘI TẠI'
                            : `KỸ NĂNG ${activeSkill.keyLabel}`}
                        </span>
                        {activeSkill.tagsVi.map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#34f5a1]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-1 text-xl font-black uppercase tracking-wide text-white">
                        {activeSkill.nameVi}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap gap-2 font-mono text-[11px]">
                        <span className="rounded border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 font-bold text-sky-300">
                          HỒI CHIÊU: {activeSkill.cooldownText}
                        </span>
                        {activeSkill.costText && (
                          <span className="rounded border border-indigo-400/30 bg-indigo-500/10 px-2 py-0.5 font-bold text-indigo-300">
                            TIÊU HAO: {activeSkill.costText}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {activeSkill.wrStatsLineVi && (
                    <div className="rounded border border-amber-400/30 bg-amber-400/10 px-3 py-2 font-mono text-xs font-bold text-amber-200">
                      Thông số kỹ năng: {activeSkill.wrStatsLineVi}
                    </div>
                  )}

                  <p className="text-sm leading-relaxed text-slate-100">
                    {activeSkill.descriptionVi}
                  </p>

                  {activeSkill.tipsVi && activeSkill.tipsVi.length > 0 && (
                    <div className="border-t border-white/10 pt-3.5">
                      <div className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#34f5a1]">
                        MẸO VỀ KỸ NĂNG
                      </div>
                      <div className="space-y-2.5 text-xs leading-relaxed text-slate-300">
                        {activeSkill.tipsVi.map((tip, tIdx) => (
                          <p key={tIdx}>{tip}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Cột phải: Video MP4 minh họa */}
                <div className="space-y-2 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#34f5a1]">
                      VIDEO MINH HỌA
                    </span>
                    {activeSkill.videoUrl && (
                      <a
                        href={activeSkill.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 hover:text-[#34f5a1]"
                      >
                        <Play className="h-3 w-3" /> Mở video gốc
                      </a>
                    )}
                  </div>

                  {activeSkill.videoUrl ? (
                    <div className="overflow-hidden rounded-lg border border-white/15 bg-black shadow-xl">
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
                    <div className="overflow-hidden rounded-lg border border-white/15 bg-black">
                      <img
                        src={activeSkill.posterUrl}
                        alt={activeSkill.nameVi}
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center rounded-lg border border-white/10 bg-[#0e141b] font-mono text-xs text-slate-500">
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
  // 1. Trang bị & Phép -> 2. Bảng Ngọc -> 3. Thứ Tự Nâng Chiêu -> 4. Cộng Đồng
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
    const icon = dictRn?.iconUrl || rn.iconUrl;
    const hasAlts = Boolean(rn.alternatives && rn.alternatives.length > 0);
    const isAltOpen = openRuneSwapIdx === globalIdx;

    return (
      <div key={`${rn.nameEn}-${globalIdx}`} className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div
              className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 bg-[#0d131a] p-1.5 shadow-lg ${ringColor}`}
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
                  <span className="font-mono text-[10px] uppercase text-slate-500">
                    {rn.nameEn}
                  </span>
                )}
              </div>
              {rn.shortTagVi && (
                <div className={`text-xs font-bold ${tagColor}`}>{rn.shortTagVi}</div>
              )}
              {rn.shortDescVi && (
                <p className="font-mono text-xs leading-relaxed text-slate-300">
                  {rn.shortDescVi}
                </p>
              )}
              {rn.detailDescVi && rn.detailDescVi !== rn.shortDescVi && (
                <p className="rounded border border-white/10 bg-[#0d141c] px-2.5 py-1.5 text-xs leading-relaxed text-slate-200">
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
                  ? 'border-[#34f5a1] bg-[#34f5a1]/20 text-[#34f5a1]'
                  : 'border-white/20 bg-[#10161d] text-slate-300 hover:border-[#34f5a1] hover:text-[#34f5a1]'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {hasAlts && isAltOpen && (
          <div className="ml-6 space-y-2 rounded border border-[#34f5a1]/35 bg-[#0c1419] p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#34f5a1]">
                Ngọc thay thế cho {rn.nameVi} ({rn.alternatives!.length} lựa chọn)
              </span>
              <button
                type="button"
                onClick={() => setOpenRuneSwapIdx(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-2.5 md:grid-cols-2">
              {rn.alternatives!.map((alt, aIdx) => {
                const dictAlt = alt.runeId ? runeMap.get(alt.runeId) : undefined;
                const altIcon = dictAlt?.iconUrl || alt.iconUrl;
                return (
                  <div
                    key={`${alt.nameEn}-${aIdx}`}
                    className="rounded border border-white/10 bg-[#090e13] p-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      {altIcon && (
                        <img
                          src={altIcon}
                          alt={alt.nameVi}
                          className="h-9 w-9 rounded-full border border-white/20 bg-[#10161d] object-contain p-1"
                        />
                      )}
                      <div>
                        <div className="text-xs font-extrabold uppercase text-white">
                          {alt.nameVi}
                        </div>
                        {alt.shortTagVi && (
                          <div className="text-[11px] font-semibold text-amber-300">
                            {alt.shortTagVi}
                          </div>
                        )}
                      </div>
                    </div>
                    {(alt.tipsVi || alt.detailDescVi || alt.shortDescVi) && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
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

  return (
    <div className="space-y-5">
      {/* 1. TRANG BỊ & PHÉP BỔ TRỢ */}
      <section className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
        <div className="border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
                HƯỚNG DẪN TƯỚNG / TRANG BỊ &amp; PHÉP BỔ TRỢ
              </div>
              <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                {wm.laneTitleVi} — Trang Bị &amp; Phép Bổ Trợ {champion.nameVi}
              </h2>
            </div>
            <a
              href={detail.sources.wrmetaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#34f5a1] hover:bg-[#34f5a1]/20"
            >
              <span>WR-META.COM</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {wm.itemStartTipVi && (
            <p className="mt-3 rounded border border-white/10 bg-[#0a0e13] px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-300">
              <span className="font-bold text-[#34f5a1]">MẸO KHỞI ĐẦU: </span>
              {wm.itemStartTipVi}
            </p>
          )}
        </div>

        <div className="space-y-5 p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-4">
            <div className="flex flex-col items-center rounded border border-white/10 bg-[#0e141b] p-3">
              <div className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Phép Bổ Trợ
              </div>
              <div className="flex items-start justify-center gap-3">
                {wm.summonerSpells.map((sp, i) => {
                  const dictSp = sp.spellId ? spellMap.get(sp.spellId) : undefined;
                  const icon = dictSp?.iconUrl || sp.iconUrl;
                  const isSel = selectedSpell?.nameEn === sp.nameEn;
                  return (
                    <button
                      key={`${sp.nameEn}-${i}`}
                      type="button"
                      onClick={() => handleSelectSpell(sp)}
                      className="group flex w-16 flex-col items-center text-center"
                    >
                      <div
                        className={`h-14 w-14 overflow-hidden rounded-md border transition ${
                          isSel
                            ? 'border-[#34f5a1] ring-2 ring-[#34f5a1]/40'
                            : 'border-white/20 group-hover:border-[#34f5a1]'
                        }`}
                      >
                        {icon && (
                          <img src={icon} alt={sp.nameVi} className="h-full w-full object-cover" />
                        )}
                      </div>
                      <span className="mt-1.5 text-[11px] font-medium text-slate-200 group-hover:text-[#34f5a1]">
                        {sp.nameVi}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col items-center rounded border border-white/10 bg-[#0e141b] p-3">
              <div className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Khởi Đầu
              </div>
              <div className="flex flex-wrap items-start justify-center gap-1.5">
                {wm.startItems.map((it, i) => (
                  <React.Fragment key={`st-${it.nameEn}-${i}`}>
                    <ItemTileSquare
                      item={it}
                      selected={selectedItem?.nameEn === it.nameEn}
                      onSelect={() => handleSelectItem(it)}
                      itemMap={itemMap}
                    />
                    {i < wm.startItems.length - 1 && (
                      <span className="mt-4 font-mono text-sm font-black text-[#34f5a1]">+</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center rounded border border-white/10 bg-[#0e141b] p-3">
              <div className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-amber-300">
                Cốt Lõi (Core)
              </div>
              <div className="flex flex-wrap items-start justify-center gap-1">
                {wm.coreItems.map((it, i) => (
                  <React.Fragment key={`core-${it.nameEn}-${i}`}>
                    <ItemTileSquare
                      item={it}
                      selected={selectedItem?.nameEn === it.nameEn}
                      onSelect={() => handleSelectItem(it)}
                      itemMap={itemMap}
                    />
                    {i < wm.coreItems.length - 1 && (
                      <span className="mt-4 font-mono text-sm font-black text-[#34f5a1]">+</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center rounded border border-white/10 bg-[#0e141b] p-3">
              <div className="mb-3 font-mono text-[11px] font-bold uppercase tracking-widest text-sky-300">
                Giày &amp; Nâng Cấp T3
              </div>
              <div className="flex flex-wrap items-start justify-center gap-1.5">
                {wm.boots.map((it, i) => (
                  <React.Fragment key={`bt-${it.nameEn}-${i}`}>
                    <ItemTileSquare
                      item={it}
                      selected={selectedItem?.nameEn === it.nameEn}
                      onSelect={() => handleSelectItem(it)}
                      itemMap={itemMap}
                    />
                    {i < wm.boots.length - 1 && (
                      <span className="mt-4 font-mono text-sm font-black text-[#34f5a1]">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {wm.itemCoreTipVi && (
            <div className="rounded border border-white/10 bg-[#0e141b] p-3.5 font-mono text-xs leading-relaxed text-slate-300">
              <span className="font-bold text-[#34f5a1]">MẸO LÊN ĐỒ: </span>
              {wm.itemCoreTipVi}
            </div>
          )}

          {wm.exampleFullBuild.length > 0 && (
            <div className="rounded border border-white/10 bg-[#0e141b] p-4">
              <div className="mb-3 text-center font-mono text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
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
                                ? 'border-[#34f5a1] bg-[#34f5a1]/20 text-[#34f5a1]'
                                : 'border-white/20 bg-[#0a0e13] text-slate-300 hover:border-[#34f5a1] hover:text-[#34f5a1]'
                            }`}
                          >
                            <ArrowLeftRight className="h-3 w-3" />
                            <span>{it.alternatives!.length}</span>
                          </button>
                        )}
                      </div>
                      {i < wm.exampleFullBuild.length - 1 && (
                        <span className="mt-5 font-mono text-sm font-black text-[#34f5a1]">
                          {i >= 3 ? '⇄' : '+'}
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {openSwapSlotIdx !== null && wm.exampleFullBuild[openSwapSlotIdx]?.alternatives && (
                <div className="mt-4 rounded border border-[#34f5a1]/40 bg-[#0a1216] p-3.5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#34f5a1]">
                      Đồ Thay Thế Cho {wm.exampleFullBuild[openSwapSlotIdx].nameVi} (
                      {wm.exampleFullBuild[openSwapSlotIdx].alternatives!.length} lựa chọn)
                    </span>
                    <button
                      type="button"
                      onClick={() => setOpenSwapSlotIdx(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {wm.exampleFullBuild[openSwapSlotIdx].alternatives!.map((alt, aIdx) => {
                      const dictAlt = alt.itemId ? itemMap.get(alt.itemId) : undefined;
                      const altIcon = dictAlt?.iconUrl || alt.iconUrl;
                      return (
                        <div
                          key={`alt-${alt.nameEn}-${aIdx}`}
                          className="rounded border border-white/10 bg-[#0a0e13] p-3"
                        >
                          <div className="flex items-start gap-2.5">
                            {altIcon && (
                              <img
                                src={altIcon}
                                alt={alt.nameVi}
                                className="h-11 w-11 shrink-0 rounded border border-white/20 object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-black uppercase text-white">
                                  {alt.nameVi}
                                </span>
                                {alt.cost && (
                                  <span className="font-mono text-[11px] font-bold text-amber-300">
                                    {alt.cost}g
                                  </span>
                                )}
                              </div>
                              {alt.shortEffectVi && (
                                <div className="mt-0.5 text-[11px] font-semibold text-[#34f5a1]">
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
                                  className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-sky-200"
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
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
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

          {/* Chi tiết công dụng món đồ (100% chuẩn WR-Meta, không trộn kho cũ) */}
          {selectedItem && (
            <div className="rounded border border-[#34f5a1]/35 bg-[#0c1419] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {(selectedItem.itemId
                    ? itemMap.get(selectedItem.itemId)?.iconUrl || selectedItem.iconUrl
                    : selectedItem.iconUrl) && (
                    <img
                      src={
                        selectedItem.itemId
                          ? itemMap.get(selectedItem.itemId)?.iconUrl || selectedItem.iconUrl
                          : selectedItem.iconUrl
                      }
                      alt={selectedItem.nameVi}
                      className="h-12 w-12 rounded-md border border-[#34f5a1]/50 object-cover"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#34f5a1]">
                        CHI TIẾT TRANG BỊ
                      </span>
                      {selectedItem.cost && (
                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                          {selectedItem.cost} Vàng
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">
                      {selectedItem.nameVi}{' '}
                      <span className="font-mono text-xs font-normal text-slate-400">
                        ({selectedItem.nameEn})
                      </span>
                    </h3>
                    {selectedItem.shortEffectVi && (
                      <div className="mt-0.5 text-xs font-semibold text-[#34f5a1]">
                        {selectedItem.shortEffectVi}
                      </div>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                  <Info className="h-3 w-3" /> Bấm vào món bất kỳ ở trên để xem
                </span>
              </div>

              {selectedItem.statsVi && selectedItem.statsVi.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {selectedItem.statsVi.map((st, idx) => (
                    <span
                      key={idx}
                      className="rounded border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-200"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              )}

              {selectedItem.passiveVi && (
                <p className="mt-2.5 rounded border border-white/10 bg-[#0a0e13] p-2.5 text-xs leading-relaxed text-slate-200">
                  <strong className="text-amber-300">Nội tại / Kích hoạt: </strong>
                  {selectedItem.passiveVi}
                </p>
              )}

              {selectedItem.tipsVi && (
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  <strong className="text-[#34f5a1]">Công dụng: </strong>
                  {selectedItem.tipsVi}
                </p>
              )}
            </div>
          )}

          {selectedSpell && (
            <div className="rounded border border-sky-400/35 bg-[#0c141d] p-4">
              <div className="flex items-center gap-2.5">
                {selectedSpell.iconUrl && (
                  <img
                    src={selectedSpell.iconUrl}
                    alt={selectedSpell.nameVi}
                    className="h-10 w-10 rounded border border-sky-400/40"
                  />
                )}
                <div>
                  <div className="text-sm font-black uppercase text-white">
                    {selectedSpell.nameVi} ({selectedSpell.nameEn})
                  </div>
                  {selectedSpell.cooldownText && (
                    <div className="font-mono text-[11px] font-bold text-sky-300">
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
      <section className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
        <div className="border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
            HƯỚNG DẪN TƯỚNG / BẢNG NGỌC
          </div>
          <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
            Bảng Ngọc {wm.laneTitleVi}
          </h2>
          {wm.runeIntroVi && (
            <p className="mt-2.5 rounded border border-white/10 bg-[#0a0e13] px-3 py-2.5 font-mono text-xs leading-relaxed text-slate-300">
              {wm.runeIntroVi}
            </p>
          )}
        </div>

        <div className="space-y-6 p-4 sm:p-5">
          {keystoneRune && (
            <div className="border-b border-white/10 pb-5">
              <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff4d6d]">
                NGỌC SIÊU CẤP (KEYSTONE)
              </div>
              {renderRuneRow(keystoneRune, 0, 'border-[#ff4d6d]', 'text-[#ff4d6d]')}
            </div>
          )}

          {primaryRunes.length > 0 && (
            <div className="border-b border-white/10 pb-5">
              <div className="mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4 text-sky-400" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
                  NHÁNH CHÍNH{primaryRunes[0]?.treeVi ? ` · ${primaryRunes[0].treeVi}` : ''}
                </span>
              </div>
              <div className="relative space-y-5 pl-2 before:absolute before:bottom-6 before:left-9 before:top-6 before:w-[2px] before:bg-sky-500/25">
                {primaryRunes.map((rn, idx) =>
                  renderRuneRow(rn, idx + 1, 'border-sky-400/80', 'text-sky-300'),
                )}
              </div>
            </div>
          )}

          {secondaryRune && (
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                  NHÁNH PHỤ{secondaryRune.treeVi ? ` · ${secondaryRune.treeVi}` : ''}
                </span>
              </div>
              {renderRuneRow(secondaryRune, 4, 'border-amber-400/85', 'text-amber-300')}
            </div>
          )}
        </div>
      </section>

      {/* 3. THỨ TỰ NÂNG KỸ NĂNG CẤP 1 -> 15 */}
      <section className="rounded-lg border border-white/10 bg-[#0a0e13] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#34f5a1]" />
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#34f5a1]">
              Thứ Tự Nâng Kỹ Năng ({wm.laneTitleVi})
            </h2>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-amber-300">
            <span className="text-slate-400">ƯU TIÊN TỐI ĐA:</span>
            {wm.skillOrderMax.map((sk, idx) => {
              const letter = sk === '1' ? 'Q' : sk === '2' ? 'W' : 'E';
              return (
                <React.Fragment key={sk}>
                  <span className="rounded border border-[#34f5a1]/40 bg-[#34f5a1]/15 px-1.5 py-0.5 text-[#34f5a1]">
                    {letter}
                  </span>
                  {idx < 2 && <span className="text-slate-500">→</span>}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-center text-[11px]">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-2 pr-2 text-left font-mono text-[10px] uppercase text-slate-400">
                  Kỹ năng
                </th>
                {LEVELS_1_TO_15.map((lv) => (
                  <th
                    key={lv}
                    className={`w-7 py-2 font-mono text-[10px] ${
                      lv === 5 || lv === 9 || lv === 13
                        ? 'font-black text-amber-300'
                        : 'text-slate-500'
                    }`}
                  >
                    {lv}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(['1', '2', '3', 'R'] as const).map((slot) => {
                const ab = wm.abilities.find((a) => a.slot === slot);
                const picks = new Set(wm.levelGrid[slot]);
                const letter = slot === '1' ? 'Q' : slot === '2' ? 'W' : slot === '3' ? 'E' : 'R';
                return (
                  <tr key={slot}>
                    <td className="py-2 pr-2 text-left">
                      <div className="flex items-center gap-2">
                        {ab?.iconUrl && (
                          <img
                            src={ab.iconUrl}
                            alt={ab.nameVi}
                            className="h-7 w-7 shrink-0 rounded border border-white/20 object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">
                            {slot === 'R' ? 'Chiêu cuối (R)' : `Chiêu ${slot} (${letter})`}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">{ab?.nameVi}</div>
                        </div>
                      </div>
                    </td>
                    {LEVELS_1_TO_15.map((lv) => {
                      const active = picks.has(lv);
                      return (
                        <td key={lv} className="p-0.5">
                          <div
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded font-mono text-[10px] font-black ${
                              active
                                ? slot === 'R'
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-[#34f5a1] text-slate-950'
                                : 'bg-white/5 text-slate-700'
                            }`}
                          >
                            {active ? letter : '·'}
                          </div>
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
        <section className="rounded-lg border border-white/10 bg-[#0a0e13] p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-[#34f5a1]" />
            <h2 className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#34f5a1]">
              Bộ Trang Bị Cộng Đồng ({wm.laneTitleVi})
            </h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {wm.communityBuilds.map((cb, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded border border-white/10 bg-[#0e141b] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase text-white">{cb.titleVi}</span>
                  <div className="flex items-center gap-1.5">
                    {cb.summonerSpells.map((sp, sIdx) => (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#0a0e13] px-1.5 py-0.5 text-[10px] font-bold text-slate-200"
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
                  <div className="flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
                    {cb.runes.map((rn, rIdx) => (
                      <span
                        key={`${idx}-r-${rIdx}`}
                        className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#0a0e13] px-2 py-0.5 text-[10px] font-semibold text-slate-200"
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
