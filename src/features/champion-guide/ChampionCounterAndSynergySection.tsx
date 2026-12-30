import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Swords, Users } from 'lucide-react';
import type { Champion, Item, LaneId } from '../../core/types/index.ts';
import type { DeepChampionGuide } from '../../core/types/deep-guide.ts';
import type { EncyclopediaItemEntry } from '../../core/types/encyclopedia.ts';
import { resolveEquippedItemTooltipData } from '../../core/combat-sim/index.ts';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { LANE_MAP_VI } from '../../shared/constants-vi.ts';
import { ChampionMatchupsPanel } from './ChampionMatchupsPanel.tsx';

interface ChampionCounterAndSynergySectionProps {
  champion: Champion;
  deepGuide: DeepChampionGuide;
  championMap: Map<string, Champion>;
  itemMap: Map<string, Item>;
  encyclopediaItems: EncyclopediaItemEntry[];
}

const LANE_DISPLAY_ORDER: LaneId[] = ['jungle', 'mid', 'dragon', 'support', 'baron'];

export const ChampionCounterAndSynergySection: React.FC<
  ChampionCounterAndSynergySectionProps
> = ({ champion, deepGuide, championMap, itemMap, encyclopediaItems }) => {
  const [hoveredCounterItem, setHoveredCounterItem] = useState<string | null>(null);
  const encItemMap = useMemo(
    () => new Map(encyclopediaItems.map((i) => [i.itemId ?? i.id ?? '', i])),
    [encyclopediaItems],
  );

  const synergyLanes = LANE_DISPLAY_ORDER.filter(
    (lane) => (deepGuide.synergiesByLane[lane]?.length ?? 0) > 0,
  );

  return (
    <div className="space-y-4">
      {/* 1. KÈO KHẮC CHẾ PHÂN TÍCH SÂU (VÌ SAO KHẮC CHẾ + CÁCH CHƠI) */}
      {deepGuide.detailedCounters.length > 0 && (
        <div className="rounded-2xl border border-rose-400/35 bg-[#0e1526] p-4">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-rose-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-rose-300">
              Phân Tích Kèo Khó Nhất Cho {champion.nameVi} &amp; Cách Hóa Giải
            </h2>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {deepGuide.detailedCounters.map((ctr) => {
              const enemy = championMap.get(ctr.enemyId);
              if (!enemy) return null;
              return (
                <div
                  key={ctr.enemyId}
                  className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/tuong/${enemy.id}`}
                      className="flex items-center gap-2.5 hover:opacity-90"
                    >
                      <ChampionAvatar champion={enemy} size="sm" />
                      <div>
                        <div className="text-xs font-extrabold text-white">
                          {champion.nameVi} vs {enemy.nameVi}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Bấm xem hướng dẫn {enemy.nameVi} →
                        </div>
                      </div>
                    </Link>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-black ${
                        ctr.difficultyVi === 'Bất lợi'
                          ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                          : ctr.difficultyVi === 'Thuận lợi'
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                            : 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                      }`}
                    >
                      {ctr.difficultyVi}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-2 text-xs leading-relaxed">
                    <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 p-2 text-rose-100/95">
                      <strong className="text-rose-300">Vì sao khắc chế bạn: </strong>
                      {ctr.whyCounterVi}
                    </div>
                    <div className="rounded-lg border border-teal-500/25 bg-teal-500/5 p-2 text-teal-100/95">
                      <strong className="text-teal-300">Cách chơi &amp; xử lý: </strong>
                      {ctr.howToPlayVi}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. ĐỒNG MINH PHỐI HỢP CHIA THEO 4 ĐƯỜNG CÒN LẠI */}
      {synergyLanes.length > 0 && (
        <div className="rounded-2xl border border-teal-400/30 bg-[#0e1526] p-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-teal-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
              Đồng Minh Phối Hợp Tốt Nhất Theo Từng Đường
            </h2>
          </div>

          <div className="mt-3 space-y-4">
            {synergyLanes.map((lane) => {
              const list = deepGuide.synergiesByLane[lane] ?? [];
              return (
                <div key={lane}>
                  <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    Đường {LANE_MAP_VI[lane].replace(/^Đường\s+/i, '')}
                  </div>
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {list.map((syn) => {
                      const ally = championMap.get(syn.allyId);
                      if (!ally) return null;
                      return (
                        <div
                          key={`${lane}-${syn.allyId}`}
                          className="rounded-xl border border-slate-800 bg-slate-950/85 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <Link
                              to={`/tuong/${ally.id}`}
                              className="flex items-center gap-2 hover:opacity-90"
                            >
                              <ChampionAvatar champion={ally} size="sm" />
                              <span className="text-xs font-extrabold text-white">
                                {champion.nameVi} + {ally.nameVi}
                              </span>
                            </Link>
                            {syn.isTopPick && (
                              <span className="rounded-md border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 text-[10px] font-black text-amber-200">
                                Cặp tốt nhất
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {syn.reasonVi}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. ĐỒ KHẮC CHẾ KHI ĐỊCH CHỌN TƯỚNG NÀY (COUNTER ITEMS) */}
      {deepGuide.counterItemsAgainstMe.length > 0 && (
        <div className="rounded-2xl border border-amber-400/35 bg-[#0e1526] p-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Đồ Khắc Chế Cần Lên Khi Gặp {champion.nameVi} Bên Địch
            </h2>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Rê chuột hoặc chạm vào từng trang bị để xem mảnh ghép nhỏ và giá vàng.
          </p>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {deepGuide.counterItemsAgainstMe.map((grp, gIdx) => (
              <div
                key={gIdx}
                className="rounded-xl border border-slate-800 bg-slate-950/85 p-3"
              >
                <div className="text-xs font-extrabold text-white">{grp.groupVi}</div>
                <p className="mt-0.5 text-[11px] text-slate-400">{grp.tipVi}</p>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {grp.itemIds.map((iid) => {
                    const dictIt = itemMap.get(iid);
                    const encIt = encItemMap.get(iid);
                    const nameVi = dictIt?.nameVi ?? encIt?.nameVi ?? iid;
                    const iconUrl = dictIt?.iconUrl ?? encIt?.iconUrl;
                    const key = `${gIdx}-${iid}`;
                    const tooltip =
                      hoveredCounterItem === key
                        ? resolveEquippedItemTooltipData(iid, encyclopediaItems)
                        : null;

                    return (
                      <div
                        key={key}
                        className="relative flex flex-col items-center"
                        onMouseEnter={() => setHoveredCounterItem(key)}
                        onMouseLeave={() =>
                          setHoveredCounterItem((p) => (p === key ? null : p))
                        }
                        onClick={() =>
                          setHoveredCounterItem((p) => (p === key ? null : key))
                        }
                      >
                        {iconUrl && (
                          <img
                            src={iconUrl}
                            alt={nameVi}
                            className="h-11 w-11 rounded-xl border border-amber-400/50 bg-slate-900 object-cover shadow"
                          />
                        )}
                        <span className="mt-1 max-w-[78px] truncate text-center text-[10px] font-semibold text-slate-200">
                          {nameVi}
                        </span>
                        {tooltip && (
                          <div className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-56 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-[#0b1324] p-2.5 text-left shadow-2xl">
                            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-white">
                              <span>{tooltip.nameVi}</span>
                              <span className="text-amber-300">{tooltip.cost}g</span>
                            </div>
                            <div className="mt-0.5 text-[10px] text-teal-300">
                              {tooltip.statsSummaryVi}
                            </div>
                            {tooltip.components.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap gap-1 border-t border-slate-800 pt-1.5">
                                {tooltip.components.map((c, ci) => (
                                  <span
                                    key={`${c.id}-${ci}`}
                                    className="inline-flex items-center gap-1 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-200"
                                  >
                                    {c.iconUrl && (
                                      <img
                                        src={c.iconUrl}
                                        alt={c.nameVi}
                                        className="h-3.5 w-3.5 rounded-sm"
                                      />
                                    )}
                                    <span>{c.nameVi}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. TOÀN BỘ KHO KÈO THẬT 144 TƯỚNG & TRA CỨU BẤT KỲ KÈO NÀO (SPEC 008) */}
      <ChampionMatchupsPanel champion={champion} />
    </div>
  );
};
