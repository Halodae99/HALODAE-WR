import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Shield, Swords, Users } from 'lucide-react';
import type { Champion, Item } from '../../core/types/index.ts';
import type { DeepChampionGuide } from '../../core/types/deep-guide.ts';
import type {
  ChampionDetailFile,
  ChampionDetailItemRef,
} from '../../core/types/champion-detail-file.ts';
import type { EncyclopediaItemEntry } from '../../core/types/encyclopedia.ts';
import { resolveEquippedItemTooltipData } from '../../core/combat-sim/index.ts';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';

interface ChampionCounterAndSynergySectionProps {
  champion: Champion;
  detail?: ChampionDetailFile | null;
  deepGuide?: DeepChampionGuide;
  championMap: Map<string, Champion>;
  itemMap: Map<string, Item>;
  encyclopediaItems: EncyclopediaItemEntry[];
}

const ChampionMiniChip: React.FC<{ champ: Champion }> = ({ champ }) => (
  <Link
    to={`/tuong/${champ.id}`}
    className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/85 px-2.5 py-1.5 text-xs font-bold text-slate-100 transition hover:border-amber-400/50 hover:text-amber-200"
  >
    <ChampionAvatar champion={champ} size="xs" />
    <span>{champ.nameVi}</span>
  </Link>
);

export const ChampionCounterAndSynergySection: React.FC<
  ChampionCounterAndSynergySectionProps
> = ({ champion, detail, deepGuide, championMap, itemMap, encyclopediaItems }) => {
  const [hoveredCounterKey, setHoveredCounterKey] = useState<string | null>(null);
  const encItemMap = useMemo(
    () => new Map(encyclopediaItems.map((i) => [i.itemId ?? i.id ?? '', i])),
    [encyclopediaItems],
  );

  // Chế độ 100% thật từ wr-meta.com (Spec 014)
  if (detail) {
    const wm = detail.wrmeta;
    const minorChamps = wm.publicMatchups.minorThreats
      .map((id) => championMap.get(id))
      .filter((c): c is Champion => Boolean(c));
    const evenChamps = wm.publicMatchups.evenMatchups
      .map((id) => championMap.get(id))
      .filter((c): c is Champion => Boolean(c));
    const synergyChamps = [
      ...wm.publicMatchups.synergiesOk,
      ...wm.publicMatchups.synergiesLow,
    ]
      .filter((id, idx, arr) => arr.indexOf(id) === idx)
      .map((id) => championMap.get(id))
      .filter((c): c is Champion => Boolean(c));

    const renderWrMetaCounterItem = (item: ChampionDetailItemRef, key: string) => {
      const dictIt = item.itemId ? itemMap.get(item.itemId) : undefined;
      const encIt = item.itemId ? encItemMap.get(item.itemId) : undefined;
      const iconUrl = dictIt?.iconUrl || encIt?.iconUrl || item.iconUrl;
      const tooltip =
        hoveredCounterKey === key && item.itemId
          ? resolveEquippedItemTooltipData(item.itemId, encyclopediaItems)
          : null;

      return (
        <div
          key={key}
          className="relative flex flex-col items-center"
          onMouseEnter={() => setHoveredCounterKey(key)}
          onMouseLeave={() => setHoveredCounterKey((p) => (p === key ? null : p))}
          onClick={() => setHoveredCounterKey((p) => (p === key ? null : key))}
        >
          {iconUrl ? (
            <img
              src={iconUrl}
              alt={item.nameVi}
              loading="lazy"
              className="h-11 w-11 rounded-xl border border-amber-400/50 bg-slate-900 object-cover shadow"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-[10px] font-bold text-slate-300">
              {item.nameVi.slice(0, 3)}
            </div>
          )}
          <span className="mt-1 max-w-[82px] truncate text-center text-[10px] font-semibold text-slate-200">
            {item.nameVi}
          </span>
          {tooltip && (
            <div className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 w-56 -translate-x-1/2 rounded-xl border border-amber-400/50 bg-[#0b1324] p-2.5 text-left shadow-2xl">
              <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-white">
                <span>{tooltip.nameVi}</span>
                <span className="text-amber-300">{tooltip.cost}g</span>
              </div>
              <div className="mt-0.5 text-[10px] text-teal-300">{tooltip.statsSummaryVi}</div>
              {tooltip.components.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1 border-t border-slate-800 pt-1.5">
                  {tooltip.components.map((c, ci) => (
                    <span
                      key={`${c.id}-${ci}`}
                      className="inline-flex items-center gap-1 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-200"
                    >
                      {c.iconUrl && (
                        <img src={c.iconUrl} alt={c.nameVi} className="h-3.5 w-3.5 rounded-sm" />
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
    };

    return (
      <div className="space-y-4">
        {/* 1. TRANG BỊ KHẮC CHẾ TƯỚNG NÀY (100% TỪ WR-META.COM) */}
        <div className="rounded-2xl border border-amber-400/35 bg-[#0e1526] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
                Trang Bị Khắc Chế Khi Gặp {champion.nameVi} Bên Địch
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
            Rê chuột hoặc chạm vào trang bị để xem mảnh ghép nhỏ và giá vàng.
          </p>

          {wm.counterItemGroups.length > 0 ? (
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              {wm.counterItemGroups.map((grp, gIdx) => (
                <div
                  key={`${grp.groupKeyEn}-${gIdx}`}
                  className="rounded-xl border border-slate-800 bg-slate-950/85 p-3"
                >
                  <div className="text-xs font-extrabold text-white">{grp.groupTitleVi}</div>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {grp.items.map((it, iIdx) =>
                      renderWrMetaCounterItem(it, `wm-${gIdx}-${it.nameEn}-${iIdx}`),
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              Trang WR-Meta hiện chưa công bố danh sách đồ khắc chế riêng cho {champion.nameVi}.
            </p>
          )}
        </div>

        {/* 2. KÈO ĐẤU CÔNG KHAI TỪ WR-META.COM */}
        <div className="rounded-2xl border border-rose-400/30 bg-[#0e1526] p-4">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-rose-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-rose-300">
              Kèo Đi Đường Công Khai Từ WR-Meta ({wm.laneTitleVi})
            </h2>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/5 p-3">
              <div className="mb-2 text-xs font-extrabold text-emerald-300">
                Mối Đe Dọa Nhẹ / Kèo Dễ Thở ({minorChamps.length})
              </div>
              {minorChamps.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {minorChamps.map((c) => (
                    <ChampionMiniChip key={c.id} champ={c} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">Chưa có dữ liệu công khai ở nhóm này.</p>
              )}
            </div>

            <div className="rounded-xl border border-amber-400/25 bg-amber-500/5 p-3">
              <div className="mb-2 text-xs font-extrabold text-amber-300">
                Kèo Cân Bằng / Đấu Kỹ Năng ({evenChamps.length})
              </div>
              {evenChamps.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {evenChamps.map((c) => (
                    <ChampionMiniChip key={c.id} champ={c} />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">Chưa có dữ liệu công khai ở nhóm này.</p>
              )}
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-400">
            Lưu ý: Chỉ hiển thị các nhóm kèo công khai thật từ WR-Meta (không tự bịa các mục khóa PRO).
          </p>
        </div>

        {/* 3. ĐỒNG MINH PHỐI HỢP CÔNG KHAI TỪ WR-META.COM */}
        <div className="rounded-2xl border border-teal-400/30 bg-[#0e1526] p-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-teal-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
              Đồng Minh Phối Hợp Công Khai Từ WR-Meta ({synergyChamps.length})
            </h2>
          </div>
          {synergyChamps.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {synergyChamps.map((c) => (
                <ChampionMiniChip key={c.id} champ={c} />
              ))}
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-slate-400">
              WR-Meta hiện chưa công bố danh sách đồng minh công khai cho {champion.nameVi}.
            </p>
          )}
        </div>
      </div>
    );
  }

  // Fallback sạch cho các tướng chưa chạy tới lô chi tiết (chỉ hiện đồ khắc chế sạch + thông báo rõ)
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-amber-100">
        Tướng <strong>{champion.nameVi}</strong> đang nằm trong hàng đợi trích xuất chi tiết từng tướng từ{' '}
        <strong>wr-meta.com</strong> (chạy cuốn chiếu theo từng lô 20 tướng sau khi duyệt Lô 0).
      </div>
      {deepGuide && deepGuide.counterItemsAgainstMe.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-[#0e1526] p-4">
          <h3 className="text-sm font-extrabold uppercase text-amber-300">
            Gợi Ý Nhóm Đồ Khắc Chế Cơ Bản
          </h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {deepGuide.counterItemsAgainstMe.map((grp, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                <div className="text-xs font-extrabold text-white">{grp.groupVi}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {grp.itemIds.map((iid) => {
                    const it = itemMap.get(iid) ?? encItemMap.get(iid);
                    return (
                      <span
                        key={iid}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2 py-1 text-[11px] text-slate-200"
                      >
                        {it?.iconUrl && (
                          <img src={it.iconUrl} alt={it.nameVi} className="h-4 w-4 rounded" />
                        )}
                        <span>{it?.nameVi ?? iid}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
