import React, { useMemo, useState } from 'react';
import { ExternalLink, Layers, Shield, Sparkles, Swords, Users } from 'lucide-react';
import type { Champion, Item, Rune, SummonerSpell } from '../../core/types/index.ts';
import type {
  ChampionDetailFile,
  ChampionDetailItemRef,
} from '../../core/types/champion-detail-file.ts';
import type { EncyclopediaItemEntry } from '../../core/types/encyclopedia.ts';
import { resolveEquippedItemTooltipData } from '../../core/combat-sim/index.ts';

interface ChampionWrMetaBuildSectionProps {
  champion: Champion;
  detail: ChampionDetailFile;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
  encyclopediaItems: EncyclopediaItemEntry[];
}

const LEVELS_1_TO_15 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const WrMetaItemTile: React.FC<{
  item: ChampionDetailItemRef;
  badgeText?: string;
  itemMap: Map<string, Item>;
  encyclopediaItems: EncyclopediaItemEntry[];
  compact?: boolean;
}> = ({ item, badgeText, itemMap, encyclopediaItems, compact = false }) => {
  const [open, setOpen] = useState(false);
  const dictIt = item.itemId ? itemMap.get(item.itemId) : undefined;
  const iconUrl = dictIt?.iconUrl || item.iconUrl;
  const tooltip = useMemo(
    () =>
      open && item.itemId
        ? resolveEquippedItemTooltipData(item.itemId, encyclopediaItems)
        : null,
    [open, item.itemId, encyclopediaItems],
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
            alt={item.nameVi}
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
            {item.nameVi.slice(0, 3)}
          </div>
        )}
        {(badgeText || item.tierTag) && (
          <span className="absolute -bottom-1 -right-1 rounded bg-slate-950/95 px-1 text-[9px] font-black text-amber-300 ring-1 ring-amber-400/50">
            {item.tierTag ?? badgeText}
          </span>
        )}
      </div>
      {!compact && (
        <span className="mt-1 max-w-[82px] truncate text-center text-[10px] font-semibold text-slate-200">
          {item.nameVi}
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

export const ChampionWrMetaBuildSection: React.FC<ChampionWrMetaBuildSectionProps> = ({
  champion,
  detail,
  itemMap,
  runeMap,
  spellMap,
  encyclopediaItems,
}) => {
  const wm = detail.wrmeta;

  return (
    <div className="space-y-4">
      {/* 1. LỘ TRÌNH TRANG BỊ & PHÉP BỔ TRỢ CHÍNH THỨC TỪ WR-META.COM */}
      <div className="rounded-2xl border border-amber-400/35 bg-[#0e1526] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Lộ Trình Trang Bị &amp; Phép Bổ Trợ ({wm.laneTitleVi})
            </h2>
          </div>
          <a
            href={detail.sources.wrmetaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-400/20"
          >
            <span>Nguồn 100%: WR-Meta</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          Di chuột hoặc chạm vào từng trang bị để xem cây mảnh ghép &amp; giá vàng.
        </p>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {/* Phép bổ trợ + Khởi đầu */}
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/85 p-3">
            <div>
              <div className="mb-2 text-[11px] font-extrabold uppercase text-sky-300">
                Phép Bổ Trợ
              </div>
              <div className="flex flex-wrap gap-2">
                {wm.summonerSpells.map((sp, i) => {
                  const dictSp = sp.spellId ? spellMap.get(sp.spellId) : undefined;
                  const icon = dictSp?.iconUrl || sp.iconUrl;
                  return (
                    <span
                      key={`${sp.nameEn}-${i}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white"
                    >
                      {icon && (
                        <img
                          src={icon}
                          alt={sp.nameVi}
                          className="h-6 w-6 rounded-md object-cover"
                        />
                      )}
                      <span>{sp.nameVi}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {wm.startItems.length > 0 && (
              <div className="border-t border-slate-800 pt-2.5">
                <div className="mb-2 text-[11px] font-extrabold uppercase text-emerald-300">
                  Trang Bị Khởi Đầu
                </div>
                <div className="flex flex-wrap gap-3">
                  {wm.startItems.map((it, i) => (
                    <WrMetaItemTile
                      key={`st-${it.nameEn}-${i}`}
                      item={it}
                      itemMap={itemMap}
                      encyclopediaItems={encyclopediaItems}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Core + Giày & Giày T3 */}
          <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/85 p-3">
            <div>
              <div className="mb-2 text-[11px] font-extrabold uppercase text-amber-300">
                Bộ Trang Bị Cốt Lõi (Core)
              </div>
              <div className="flex flex-wrap items-start gap-2">
                {wm.coreItems.map((it, i) => (
                  <React.Fragment key={`core-${it.nameEn}-${i}`}>
                    <WrMetaItemTile
                      item={it}
                      itemMap={itemMap}
                      encyclopediaItems={encyclopediaItems}
                    />
                    {i < wm.coreItems.length - 1 && (
                      <span className="mt-3 text-xs font-bold text-slate-500">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {wm.boots.length > 0 && (
              <div className="border-t border-slate-800 pt-2.5">
                <div className="mb-2 text-[11px] font-extrabold uppercase text-teal-300">
                  Giày &amp; Nâng Cấp T3
                </div>
                <div className="flex flex-wrap gap-3">
                  {wm.boots.map((it, i) => (
                    <WrMetaItemTile
                      key={`boot-${it.nameEn}-${i}`}
                      item={it}
                      itemMap={itemMap}
                      encyclopediaItems={encyclopediaItems}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Lộ trình 6 món đầy đủ */}
        {wm.exampleFullBuild.length > 0 && (
          <div className="mt-3 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3">
            <div className="mb-2.5 text-xs font-extrabold uppercase text-indigo-200">
              Lộ Trình 6 Món Hoàn Chỉnh (Example Full Build — WR-Meta)
            </div>
            <div className="flex flex-wrap items-start gap-2.5">
              {wm.exampleFullBuild.map((it, i) => (
                <React.Fragment key={`full-${it.nameEn}-${i}`}>
                  <WrMetaItemTile
                    item={it}
                    badgeText={`#${i + 1}`}
                    itemMap={itemMap}
                    encyclopediaItems={encyclopediaItems}
                  />
                  {i < wm.exampleFullBuild.length - 1 && (
                    <span className="mt-3.5 text-xs font-bold text-slate-500">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Trang bị tình huống (nếu có trên WR-Meta) */}
        {wm.situationalItems.length > 0 && (
          <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="mb-2 text-[11px] font-extrabold uppercase text-slate-300">
              Trang Bị Tình Huống
            </div>
            <div className="flex flex-wrap gap-2.5">
              {wm.situationalItems.map((it, i) => (
                <WrMetaItemTile
                  key={`sit-${it.nameEn}-${i}`}
                  item={it}
                  itemMap={itemMap}
                  encyclopediaItems={encyclopediaItems}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. BẢNG NGỌC 5 Ô & BUILD CỘNG ĐỒNG TỪ WR-META */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-teal-400/30 bg-[#0e1526] p-4">
          <div className="mb-3 flex items-center gap-2">
            <Shield className="h-4 w-4 text-teal-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
              Bảng Ngọc 5 Ô Chuẩn WR-Meta
            </h2>
          </div>
          <div className="space-y-2">
            {wm.runes.map((rn, idx) => {
              const dictRn = rn.runeId ? runeMap.get(rn.runeId) : undefined;
              const icon = dictRn?.iconUrl || rn.iconUrl;
              const roleLabel =
                rn.slotKind === 'keystone'
                  ? 'Ngọc Siêu Cấp'
                  : rn.slotKind === 'primary'
                    ? `Nhánh chính${rn.treeVi ? ` · ${rn.treeVi}` : ''}`
                    : `Nhánh phụ${rn.treeVi ? ` · ${rn.treeVi}` : ''}`;
              return (
                <div
                  key={`${rn.nameEn}-${idx}`}
                  className={`flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 ${
                    rn.slotKind === 'keystone'
                      ? 'border-amber-400/45 bg-amber-400/10'
                      : rn.slotKind === 'secondary'
                        ? 'border-teal-400/35 bg-teal-500/10'
                        : 'border-slate-800 bg-slate-950/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {icon && (
                      <img
                        src={icon}
                        alt={rn.nameVi}
                        className="h-7 w-7 rounded-full border border-slate-700 bg-slate-900 object-contain"
                      />
                    )}
                    <div>
                      <div className="text-xs font-extrabold text-white">{rn.nameVi}</div>
                      {rn.nameEn && rn.nameEn !== rn.nameVi && (
                        <div className="text-[10px] text-slate-400">{rn.nameEn}</div>
                      )}
                    </div>
                  </div>
                  <span className="rounded-md bg-slate-900/90 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                    {roleLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Community Builds trên WR-Meta (nếu có) */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-purple-300" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-200">
              Bộ Trang Bị Cộng Đồng (WR-Meta)
            </h2>
          </div>
          {wm.communityBuilds.length > 0 ? (
            <div className="space-y-3">
              {wm.communityBuilds.map((cb, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-white">{cb.titleVi}</span>
                    <div className="flex items-center gap-1.5">
                      {cb.summonerSpells.map((sp, sIdx) => (
                        <span
                          key={sIdx}
                          className="inline-flex items-center gap-1 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-200"
                        >
                          {sp.iconUrl && (
                            <img src={sp.iconUrl} alt={sp.nameVi} className="h-4 w-4 rounded" />
                          )}
                          <span>{sp.nameVi}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cb.fullBuild.map((it, iIdx) => (
                      <WrMetaItemTile
                        key={`${idx}-${it.nameEn}-${iIdx}`}
                        item={it}
                        itemMap={itemMap}
                        encyclopediaItems={encyclopediaItems}
                        compact
                      />
                    ))}
                  </div>
                  {cb.runes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 border-t border-slate-800 pt-2">
                      {cb.runes.map((rn, rIdx) => (
                        <span
                          key={`${idx}-r-${rIdx}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200"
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
          ) : (
            <p className="text-xs text-slate-400">
              WR-Meta hiện chưa có thêm bộ trang bị cộng đồng công khai cho {champion.nameVi}.
            </p>
          )}
        </div>
      </div>

      {/* 3. LƯỚI MA TRẬN NÂNG KỸ NĂNG CẤP 1 -> 15 THẬT TỪ WR-META */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-teal-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
              Bảng Lưới Nâng Kỹ Năng Cấp 1 → 15 (Đọc trực tiếp từ WR-Meta)
            </h2>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
            <span className="text-slate-400">Ưu tiên tối đa:</span>
            {wm.skillOrderMax.map((sk, idx) => {
              const letter = sk === '1' ? 'Q' : sk === '2' ? 'W' : 'E';
              return (
                <React.Fragment key={sk}>
                  <span className="rounded-md bg-amber-400/20 px-1.5 py-0.5 text-amber-200">
                    Chiêu {sk} ({letter})
                  </span>
                  {idx < 2 && <span className="text-slate-500">&gt;</span>}
                </React.Fragment>
              );
            })}
          </div>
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
                            className="h-7 w-7 shrink-0 rounded-lg border border-amber-400/40 object-cover"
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
                            className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-black ${
                              active
                                ? slot === 'R'
                                  ? 'bg-amber-400 text-slate-950 shadow'
                                  : 'bg-teal-400 text-slate-950 shadow'
                                : 'bg-slate-900/70 text-slate-700'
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
      </div>

      {/* 4. 5 THẺ KỸ NĂNG TỐC CHIẾN THẬT (4 CẤP TỪ WR-META + MÔ TẢ VI_VN RIOT) */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-sky-300">
            5 Kỹ Năng Tốc Chiến Thật — Hồi Chiêu 4 Cấp, Năng Lượng &amp; Công Thức WR-Meta
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {wm.abilities.map((ab) => (
            <div
              key={ab.slot}
              className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5"
            >
              <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                  {ab.iconUrl ? (
                    <img
                      src={ab.iconUrl}
                      alt={ab.nameVi}
                      className="h-12 w-12 rounded-xl border border-amber-400/50 bg-slate-900 object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/50 bg-amber-400/15 text-xs font-black text-amber-300">
                      {ab.keyLabel}
                    </div>
                  )}
                  <span className="absolute -bottom-1 -right-1 rounded-md border border-slate-900 bg-amber-400 px-1.5 text-[10px] font-black text-slate-950">
                    {ab.keyLabel}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-extrabold text-white">{ab.nameVi}</span>
                    {ab.tagsVi.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 font-semibold text-sky-300">
                      Hồi chiêu: {ab.cooldownText}
                    </span>
                    {ab.costText && (
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 font-semibold text-indigo-300">
                        Tiêu hao: {ab.costText}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {ab.wrStatsLineVi && (
                <div className="mt-2.5 rounded-lg border border-amber-400/25 bg-amber-400/5 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200">
                  Số liệu Tốc Chiến (WR-Meta): {ab.wrStatsLineVi}
                </div>
              )}

              <p className="mt-2 text-xs leading-relaxed text-slate-300">{ab.descriptionVi}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
