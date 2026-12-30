import React, { useMemo, useState } from 'react';
import { Award, ChevronDown, ChevronUp, Crown, Layers, Sparkles, Swords } from 'lucide-react';
import type { Champion, Item, RankTierId, Rune, SummonerSpell } from '../../core/types/index.ts';
import type { DeepChampionGuide } from '../../core/types/deep-guide.ts';
import type { EncyclopediaItemEntry, EncyclopediaRune } from '../../core/types/encyclopedia.ts';
import { resolveEquippedItemTooltipData } from '../../core/combat-sim/index.ts';
import { LANE_MAP_VI, TIER_COLORS } from '../../shared/constants-vi.ts';

interface ChampionDeepBuildSectionProps {
  champion: Champion;
  deepGuide: DeepChampionGuide;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
  encyclopediaItems: EncyclopediaItemEntry[];
  encyclopediaRunes: EncyclopediaRune[];
  skillIconsBySlot?: Partial<Record<'P' | '1' | '2' | '3' | 'R', string>>;
}

const RANK_LABELS: Array<{ id: RankTierId; label: string }> = [
  { id: 'diamond_plus', label: 'Kim Cương+' },
  { id: 'master_plus', label: 'Cao Thủ+' },
  { id: 'challenger_plus', label: 'Thách Đấu' },
  { id: 'sovereign', label: 'Chúa Tể' },
];

const LEVELS_1_TO_15 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const ItemTileWithRecipe: React.FC<{
  itemId: string;
  badgeText?: string;
  itemMap: Map<string, Item>;
  encItemMap: Map<string, EncyclopediaItemEntry>;
  encyclopediaItems: EncyclopediaItemEntry[];
  compact?: boolean;
}> = ({ itemId, badgeText, itemMap, encItemMap, encyclopediaItems, compact = false }) => {
  const [open, setOpen] = useState(false);
  const dictItem = itemMap.get(itemId);
  const encItem = encItemMap.get(itemId);
  const nameVi = dictItem?.nameVi ?? encItem?.nameVi ?? itemId;
  const iconUrl = dictItem?.iconUrl ?? encItem?.iconUrl;
  const tooltip = useMemo(
    () => (open ? resolveEquippedItemTooltipData(itemId, encyclopediaItems) : null),
    [open, itemId, encyclopediaItems],
  );

  return (
    <div
      className="relative flex flex-col items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => setOpen((v) => !v)}
    >
      <div className="relative">
        {iconUrl ? (
          <img
            src={iconUrl}
            alt={nameVi}
            loading="lazy"
            className={`${
              compact ? 'h-9 w-9 rounded-lg' : 'h-11 w-11 rounded-xl'
            } border border-amber-400/50 bg-slate-900 object-cover shadow`}
          />
        ) : (
          <div
            className={`${
              compact ? 'h-9 w-9 rounded-lg text-[9px]' : 'h-11 w-11 rounded-xl text-[10px]'
            } flex items-center justify-center border border-slate-700 bg-slate-900 font-bold text-slate-300`}
          >
            {nameVi.slice(0, 3)}
          </div>
        )}
        {badgeText && (
          <span className="absolute -bottom-1 -right-1 rounded bg-slate-950/95 px-1 text-[9px] font-black text-amber-300 ring-1 ring-amber-400/40">
            {badgeText}
          </span>
        )}
      </div>
      {!compact && (
        <span className="mt-1 max-w-[78px] truncate text-center text-[10px] font-semibold text-slate-200">
          {nameVi}
        </span>
      )}

      {tooltip && (
        <div className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-60 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-[#0b1324] p-2.5 text-left shadow-2xl">
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-white">
            <span>{tooltip.nameVi}</span>
            <span className="text-amber-300">{tooltip.cost}g</span>
          </div>
          <div className="mt-0.5 text-[10px] text-teal-300">{tooltip.statsSummaryVi}</div>
          {tooltip.components.length > 0 && (
            <div className="mt-1.5 border-t border-slate-800 pt-1.5">
              <div className="mb-1 text-[10px] font-bold text-slate-400">
                Mảnh ghép (+{tooltip.combineCost}g):
              </div>
              <div className="flex flex-wrap gap-1">
                {tooltip.components.map((c, idx) => (
                  <span
                    key={`${c.id}-${idx}`}
                    className="inline-flex items-center gap-1 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-200"
                  >
                    {c.iconUrl && (
                      <img src={c.iconUrl} alt={c.nameVi} className="h-3.5 w-3.5 rounded-sm" />
                    )}
                    <span>{c.nameVi}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const ChampionDeepBuildSection: React.FC<ChampionDeepBuildSectionProps> = ({
  champion,
  deepGuide,
  itemMap,
  runeMap,
  spellMap,
  encyclopediaItems,
  encyclopediaRunes,
  skillIconsBySlot,
}) => {
  const [selectedRank, setSelectedRank] = useState<RankTierId>('diamond_plus');
  const [showAllTopPlayers, setShowAllTopPlayers] = useState(false);

  const encItemMap = useMemo(
    () => new Map(encyclopediaItems.map((i) => [i.itemId ?? i.id ?? '', i])),
    [encyclopediaItems],
  );
  const encRuneMap = useMemo(
    () => new Map(encyclopediaRunes.map((r) => [r.id, r])),
    [encyclopediaRunes],
  );

  const resolveRune = (id: string) => {
    const r = runeMap.get(id);
    const er = encRuneMap.get(id);
    return {
      nameVi: r?.nameVi ?? er?.nameVi ?? id,
      iconUrl: r?.iconUrl ?? er?.iconUrl,
    };
  };

  const activeBuildSet =
    deepGuide.buildsByRank[selectedRank] ?? deepGuide.buildsByRank.diamond_plus;
  const topSummary = deepGuide.topPlayersSummary;
  const visibleTopPlayers = topSummary
    ? showAllTopPlayers
      ? topSummary.players
      : topSummary.players.slice(0, 5)
    : [];

  return (
    <div className="space-y-4">
      {/* 1. BẢNG THỐNG KÊ 4 BẬC RANK & THỨ HẠNG #X / N NGAY TRÊN ĐẦU */}
      {deepGuide.rankStats.length > 0 && (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
              Thống kê 4 bậc rank &amp; Thứ hạng trong đường (Máy chủ Trung Quốc)
            </h2>
            <span className="text-[11px] text-slate-400">
              {champion.nameVi} · {LANE_MAP_VI[deepGuide.rankStats[0].lane]}
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {deepGuide.rankStats.map((st) => {
              const rankMeta = RANK_LABELS.find((r) => r.id === st.rankTier);
              const delta = st.dailyWrDelta ?? 0;
              return (
                <div
                  key={`${st.rankTier}-${st.lane}`}
                  className="rounded-xl border border-slate-800 bg-slate-950/85 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-white">
                      {rankMeta?.label ?? st.rankTier}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-black ${
                        TIER_COLORS[st.tier]
                      }`}
                    >
                      Bậc {st.tier}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-lg font-black text-emerald-300">
                      {st.winRate.toFixed(2)}%
                    </span>
                    {delta !== 0 && (
                      <span
                        className={`text-[11px] font-bold ${
                          delta > 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {delta > 0 ? `+${delta.toFixed(2)}%` : `${delta.toFixed(2)}%`}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Chọn: {st.pickRate.toFixed(2)}%</span>
                    <span>Cấm: {st.banRate.toFixed(2)}%</span>
                  </div>
                  <div className="mt-1.5 border-t border-slate-800/90 pt-1.5 text-[11px] font-bold text-amber-300">
                    Hạng #{st.laneRank} / {st.laneTotal} ({LANE_MAP_VI[st.lane]})
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. TOP 5 BỘ 3 ĐỒ CỐT LÕI & TOP 3 BẢNG NGỌC THỰC CHIẾN (WR% & % DÙNG) */}
      <div className="rounded-2xl border border-amber-400/35 bg-[#0e1526] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Bộ Trang Bị &amp; Bảng Ngọc Dùng Nhiều Nhất (Có % Thắng &amp; % Dùng)
            </h2>
          </div>
          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px] font-bold">
            {RANK_LABELS.map((rk) => {
              const hasData = Boolean(deepGuide.buildsByRank[rk.id]);
              return (
                <button
                  key={rk.id}
                  type="button"
                  disabled={!hasData}
                  onClick={() => setSelectedRank(rk.id)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    selectedRank === rk.id
                      ? 'bg-amber-400 text-slate-950'
                      : hasData
                        ? 'text-slate-300 hover:text-white'
                        : 'cursor-not-allowed text-slate-600'
                  }`}
                >
                  {rk.label}
                </button>
              );
            })}
          </div>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          Di chuột hoặc chạm vào từng món đồ để xem ngay cây mảnh ghép &amp; giá vàng.
        </p>

        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          {/* Top 5 Bộ 3 Đồ Cốt Lõi */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-200">
              Top {activeBuildSet.coreCombos.length} Bộ 3 Đồ Cốt Lõi
            </div>
            {activeBuildSet.coreCombos.map((combo, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/85 p-2.5"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-400/20 text-[11px] font-black text-amber-300">
                    #{idx + 1}
                  </span>
                  <div className="flex flex-wrap items-start gap-2">
                    {combo.itemIds.map((iid, iIdx) => (
                      <React.Fragment key={`${iid}-${iIdx}`}>
                        <ItemTileWithRecipe
                          itemId={iid}
                          itemMap={itemMap}
                          encItemMap={encItemMap}
                          encyclopediaItems={encyclopediaItems}
                        />
                        {iIdx < combo.itemIds.length - 1 && (
                          <span className="mt-3 text-xs font-bold text-slate-500">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className={`text-sm font-black ${
                      combo.winRate >= 52 ? 'text-emerald-300' : 'text-amber-200'
                    }`}
                  >
                    {combo.winRate.toFixed(1)}% WR
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {combo.pickRate.toFixed(2)}% dùng
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Top 3 Bảng Ngọc 5 Ô */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-200">
              Top {activeBuildSet.runePages.length} Bảng Ngọc 5 Ô Thực Chiến
            </div>
            {activeBuildSet.runePages.map((rp, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-800 bg-slate-950/85 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-black text-teal-200">
                    Bảng Ngọc #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2.5 text-xs font-bold">
                    <span className="text-emerald-300">{rp.winRate.toFixed(1)}% WR</span>
                    <span className="text-slate-400">{rp.pickRate.toFixed(2)}% dùng</span>
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {rp.runeIds.map((rId, rIdx) => {
                    const rn = resolveRune(rId);
                    return (
                      <span
                        key={`${rId}-${rIdx}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                          rIdx === 0
                            ? 'border-amber-400/50 bg-amber-400/15 font-bold text-amber-200'
                            : rIdx === 4
                              ? 'border-teal-400/35 bg-teal-500/10 text-teal-200'
                              : 'border-slate-700 bg-slate-900 text-slate-200'
                        }`}
                      >
                        {rn.iconUrl && (
                          <img
                            src={rn.iconUrl}
                            alt={rn.nameVi}
                            className="h-4 w-4 rounded-full object-contain"
                          />
                        )}
                        <span>{rn.nameVi}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Lộ trình 6 món đầy đủ & Phép bổ trợ */}
            {deepGuide.wrmetaBuild && (
              <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-indigo-200">
                    Lộ Trình 6 Món Chuẩn &amp; Phép Bổ Trợ
                  </span>
                  <div className="flex items-center gap-1.5">
                    {deepGuide.wrmetaBuild.spellIds.map((spId) => {
                      const sp = spellMap.get(spId);
                      return (
                        <span
                          key={spId}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] font-bold text-white"
                        >
                          {sp?.iconUrl && (
                            <img src={sp.iconUrl} alt={sp.nameVi} className="h-4 w-4 rounded" />
                          )}
                          <span>{sp?.nameVi ?? spId}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {deepGuide.wrmetaBuild.exampleBuildSlots.map((slot, sIdx) => (
                    <ItemTileWithRecipe
                      key={`${slot.itemId}-${sIdx}`}
                      itemId={slot.itemId}
                      badgeText={`#${sIdx + 1}`}
                      itemMap={itemMap}
                      encItemMap={encItemMap}
                      encyclopediaItems={encyclopediaItems}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. TOP 30 CAO THỦ TRUNG QUỐC (Q2 = A: TỔNG HỢP % + TOP 5 MỞ RỘNG) */}
      {topSummary && (
        <div className="rounded-2xl border border-purple-400/30 bg-[#0e1526] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Crown className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-200">
                Top 30 Cao Thủ {champion.nameVi} · Máy Chủ Trung Quốc
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">
              Build công khai: {topSummary.sampleCount}/30
              {topSummary.updatedDate ? ` · Cập nhật ${topSummary.updatedDate}` : ''}
            </span>
          </div>

          {/* Thanh tổng hợp % đồ & ngọc dùng nhiều nhất */}
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div className="mb-2 text-[11px] font-bold uppercase text-amber-300">
                Trang bị Top 30 dùng nhiều nhất
              </div>
              <div className="flex flex-wrap gap-2.5">
                {topSummary.topItems.map((ti) => (
                  <ItemTileWithRecipe
                    key={ti.itemId}
                    itemId={ti.itemId}
                    badgeText={`${ti.usagePct}%`}
                    itemMap={itemMap}
                    encItemMap={encItemMap}
                    encyclopediaItems={encyclopediaItems}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <div className="mb-2 text-[11px] font-bold uppercase text-teal-300">
                Ngọc Top 30 dùng nhiều nhất
              </div>
              <div className="flex flex-wrap gap-1.5">
                {topSummary.topRunes.map((tr) => {
                  const rn = resolveRune(tr.runeId);
                  return (
                    <span
                      key={tr.runeId}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-200"
                    >
                      {rn.iconUrl && (
                        <img src={rn.iconUrl} alt={rn.nameVi} className="h-4 w-4 rounded-full" />
                      )}
                      <span>{rn.nameVi}</span>
                      <span className="font-black text-amber-300">{tr.usagePct}%</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Top 5 build cao thủ tiêu biểu (mở rộng được) */}
          {visibleTopPlayers.length > 0 && (
            <div className="mt-3 space-y-2">
              {visibleTopPlayers.map((pl) => (
                <div
                  key={pl.rank}
                  className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2 py-1 text-xs font-black text-amber-300">
                      <Award className="h-3.5 w-3.5" />
                      {pl.tagVi}
                    </span>
                    <div className="flex items-center gap-1">
                      {pl.spellIds.map((spId) => {
                        const sp = spellMap.get(spId);
                        return sp?.iconUrl ? (
                          <img
                            key={spId}
                            src={sp.iconUrl}
                            alt={sp.nameVi}
                            title={sp.nameVi}
                            className="h-5 w-5 rounded border border-slate-700"
                          />
                        ) : null;
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {pl.itemIds.map((iid, idx) => (
                      <ItemTileWithRecipe
                        key={`${pl.rank}-${iid}-${idx}`}
                        itemId={iid}
                        itemMap={itemMap}
                        encItemMap={encItemMap}
                        encyclopediaItems={encyclopediaItems}
                        compact
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    {pl.runeIds.map((rId, idx) => {
                      const rn = resolveRune(rId);
                      return rn.iconUrl ? (
                        <img
                          key={`${pl.rank}-${rId}-${idx}`}
                          src={rn.iconUrl}
                          alt={rn.nameVi}
                          title={rn.nameVi}
                          className={`h-5 w-5 rounded-full border ${
                            idx === 0 ? 'border-amber-400' : 'border-slate-700'
                          } bg-slate-900 object-contain`}
                        />
                      ) : null;
                    })}
                  </div>
                </div>
              ))}

              {topSummary.players.length > 5 && (
                <button
                  type="button"
                  onClick={() => setShowAllTopPlayers((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/10 px-3 py-1.5 text-xs font-bold text-purple-200 hover:bg-purple-500/20"
                >
                  {showAllTopPlayers ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Thu gọn Top 5 cao thủ</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      <span>Xem thêm ({topSummary.players.length} cao thủ công khai)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. LƯỚI MA TRẬN NÂNG KỸ NĂNG CẤP 1 -> 15 (CHUẨN WR-META) */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-teal-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
              Bảng Lưới Nâng Kỹ Năng Cấp 1 → 15
            </h2>
          </div>
          {deepGuide.wrmetaBuild?.skillPriority && (
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <span className="text-slate-400">Ưu tiên tối đa:</span>
              {deepGuide.wrmetaBuild.skillPriority.map((sk, idx) => (
                <React.Fragment key={sk}>
                  <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-amber-200">
                    Chiêu {sk}
                  </span>
                  {idx < 2 && <span className="text-slate-500">&gt;</span>}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-center text-[11px]">
            <thead>
              <tr>
                <th className="py-1.5 pr-2 text-left font-bold text-slate-400">Kỹ năng</th>
                {LEVELS_1_TO_15.map((lv) => (
                  <th
                    key={lv}
                    className={`w-7 py-1.5 font-mono text-[10px] ${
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
            <tbody className="divide-y divide-slate-800/70">
              {(['1', '2', '3', 'R'] as const).map((slot) => {
                const sk = deepGuide.skillBreakdowns.find((s) => s.slot === slot);
                const resolvedIcon = sk?.iconUrl ?? skillIconsBySlot?.[slot];
                const picks = new Set(deepGuide.levelGrid[slot]);
                return (
                  <tr key={slot}>
                    <td className="py-2 pr-2 text-left">
                      <div className="flex items-center gap-2">
                        {resolvedIcon && (
                          <img
                            src={resolvedIcon}
                            alt={sk?.nameVi ?? `Chiêu ${slot}`}
                            className="h-7 w-7 shrink-0 rounded-lg border border-amber-400/40 object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-white">
                            {slot === 'R' ? 'Chiêu cuối (R)' : `Chiêu ${slot}`}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {sk?.nameVi}
                          </div>
                        </div>
                      </div>
                    </td>
                    {LEVELS_1_TO_15.map((lv) => {
                      const active = picks.has(lv);
                      return (
                        <td key={lv} className="p-0.5">
                          <div
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-black ${
                              active
                                ? slot === 'R'
                                  ? 'bg-amber-400 text-slate-950 shadow'
                                  : 'bg-teal-400 text-slate-950 shadow'
                                : 'bg-slate-900/70 text-slate-700'
                            }`}
                          >
                            {active ? (slot === 'R' ? 'R' : slot) : '·'}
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
      </div>

      {/* 5. 5 THẺ CHI TIẾT KỸ NĂNG ĐẦY ĐỦ SÁT THƯƠNG, HỒI CHIÊU & NĂNG LƯỢNG */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-sky-300">
            Chi Tiết 5 Kỹ Năng — Sát Thương, Tỉ Lệ &amp; Hồi Chiêu Thật
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {deepGuide.skillBreakdowns.map((sk) => {
            const resolvedIcon = sk.iconUrl ?? skillIconsBySlot?.[sk.slot];
            return (
              <div
                key={sk.slot}
                className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    {resolvedIcon ? (
                      <img
                        src={resolvedIcon}
                        alt={sk.nameVi}
                        className="h-12 w-12 rounded-xl border border-amber-400/50 bg-slate-900 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-400/15 text-xs font-black text-amber-300">
                        {sk.slot === 'P' ? 'NT' : sk.slot}
                      </div>
                    )}
                    <span className="absolute -bottom-1 -right-1 rounded-md border border-slate-900 bg-amber-400 px-1.5 text-[10px] font-black text-slate-950">
                      {sk.slot === 'P' ? 'NT' : sk.slot}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-extrabold text-white">{sk.nameVi}</div>
                    <div className="mt-0.5 flex flex-wrap gap-2 text-[11px]">
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-semibold text-sky-300">
                        Hồi chiêu: {sk.cooldownText}
                      </span>
                      {sk.costText && (
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 font-semibold text-indigo-300">
                          Tiêu hao: {sk.costText}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {sk.damageLinesVi.length > 0 && (
                  <ul className="mt-2.5 space-y-1 rounded-lg border border-amber-400/20 bg-amber-400/5 p-2 text-[11px] text-amber-100">
                    {sk.damageLinesVi.map((line, i) => (
                      <li key={i}>• {line}</li>
                    ))}
                  </ul>
                )}

                <p className="mt-2 text-xs leading-relaxed text-slate-300">{sk.descriptionVi}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
