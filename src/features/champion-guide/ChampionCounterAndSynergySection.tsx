import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Info, Lock, Shield, Swords, Users } from 'lucide-react';
import type { Champion, Item } from '../../core/types/index.ts';
import type {
  ChampionDetailFile,
  ChampionDetailItemRef,
} from '../../core/types/champion-detail-file.ts';
import type { EncyclopediaItemEntry } from '../../core/types/encyclopedia.ts';

interface ChampionCounterAndSynergySectionProps {
  champion: Champion;
  detail?: ChampionDetailFile | null;
  championMap: Map<string, Champion>;
  itemMap: Map<string, Item>;
  encyclopediaItems: EncyclopediaItemEntry[];
  view?: 'counters' | 'counter-items';
}

type ThreatTabId = 'minor' | 'even' | 'major' | 'extreme';
type SynergyTabId = 'low' | 'ok' | 'strong' | 'ideal';

/** Thẻ chân dung tướng lớn đúng phong cách lưới WR-Meta */
const ChampionPortraitCard: React.FC<{ champ: Champion; accentHover: string }> = ({
  champ,
  accentHover,
}) => (
  <Link
    to={`/tuong/${champ.id}`}
    className={`group relative flex flex-col overflow-hidden rounded border border-white/15 bg-[#0e141b] transition ${accentHover}`}
  >
    <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#121923]">
      {champ.avatarUrl ? (
        <img
          src={champ.avatarUrl}
          alt={champ.nameVi}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-mono text-sm font-black text-slate-400">
          {champ.nameVi.slice(0, 2).toUpperCase()}
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#090d12] to-transparent" />
    </div>
    <div className="flex items-center justify-between gap-1 bg-[#090d12] px-2 py-1.5">
      <span className="truncate font-mono text-[10px] font-bold uppercase tracking-wide text-slate-100 group-hover:text-white">
        {champ.nameVi}
      </span>
      <ArrowUpRight className="h-3 w-3 shrink-0 text-[#34f5a1]" />
    </div>
  </Link>
);

export const ChampionCounterAndSynergySection: React.FC<
  ChampionCounterAndSynergySectionProps
> = ({ champion, detail, championMap, itemMap, encyclopediaItems, view = 'counters' }) => {
  const [threatTab, setThreatTab] = useState<ThreatTabId>('even');
  const [synergyTab, setSynergyTab] = useState<SynergyTabId>('low');
  const [selectedCounterItem, setSelectedCounterItem] = useState<ChampionDetailItemRef | null>(
    () => detail?.wrmeta.counterItemGroups[0]?.items[0] ?? null,
  );

  const encItemMap = useMemo(
    () => new Map(encyclopediaItems.map((i) => [i.itemId ?? i.id ?? '', i])),
    [encyclopediaItems],
  );

  if (!detail) {
    return (
      <div className="rounded-lg border border-white/10 bg-[#0a0e13] p-5 text-xs text-slate-300">
        Tướng <strong className="text-white">{champion.nameVi}</strong> đang chờ chạy lô trích xuất
        chi tiết từ <strong className="text-[#34f5a1]">wr-meta.com</strong>.
      </div>
    );
  }

  const wm = detail.wrmeta;

  // =========================================================================
  // CHẾ ĐỘ TAB 5: COUNTER ITEMS (Y HỆT #wrm2-guide-panel-counter-items)
  // =========================================================================
  if (view === 'counter-items') {
    return (
      <section className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
        <div className="border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
            HƯỚNG DẪN TƯỚNG / TRANG BỊ KHẮC CHẾ
          </div>
          <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
            Đồ Khắc Chế <span className="text-[#34f5a1]">{champion.nameVi}</span> ({wm.laneTitleVi})
          </h2>
          <p className="mt-1 font-mono text-xs text-slate-400">
            Chạm vào từng trang bị hoặc phép bổ trợ để xem chi tiết chỉ số, nội tại &amp; lý do khắc
            chế.
          </p>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {wm.counterItemGroups.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-3">
              {wm.counterItemGroups.map((grp, gIdx) => (
                <div
                  key={`${grp.groupKeyEn}-${gIdx}`}
                  className="rounded border border-white/10 bg-[#0e141b] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#34f5a1]" />
                    <h3 className="font-mono text-xs font-black uppercase tracking-wider text-white">
                      {grp.groupTitleVi}
                    </h3>
                  </div>
                  {grp.groupDescVi && (
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {grp.groupDescVi}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {grp.items.map((it, iIdx) => {
                      const dictIt = it.itemId ? itemMap.get(it.itemId) : undefined;
                      const encIt = it.itemId ? encItemMap.get(it.itemId) : undefined;
                      const icon = dictIt?.iconUrl || encIt?.iconUrl || it.iconUrl;
                      const isSel = selectedCounterItem?.nameEn === it.nameEn;
                      return (
                        <button
                          key={`${gIdx}-${it.nameEn}-${iIdx}`}
                          type="button"
                          onClick={() => setSelectedCounterItem(it)}
                          className="group flex w-[76px] flex-col items-center text-center"
                        >
                          <div
                            className={`h-12 w-12 overflow-hidden rounded-md border transition ${
                              isSel
                                ? 'border-[#34f5a1] ring-2 ring-[#34f5a1]/40'
                                : 'border-white/20 bg-[#0a0e13] group-hover:border-[#34f5a1]'
                            }`}
                          >
                            {icon && (
                              <img
                                src={icon}
                                alt={it.nameVi}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <span className="mt-1 line-clamp-2 w-full text-[10px] font-medium leading-tight text-slate-200 group-hover:text-[#34f5a1]">
                            {it.nameVi}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Trang gốc chưa công bố nhóm đồ khắc chế riêng cho {champion.nameVi}.
            </p>
          )}

          {selectedCounterItem && (
            <div className="rounded border border-[#34f5a1]/35 bg-[#0c1419] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  {(selectedCounterItem.itemId
                    ? itemMap.get(selectedCounterItem.itemId)?.iconUrl ||
                      encItemMap.get(selectedCounterItem.itemId)?.iconUrl ||
                      selectedCounterItem.iconUrl
                    : selectedCounterItem.iconUrl) && (
                    <img
                      src={
                        selectedCounterItem.itemId
                          ? itemMap.get(selectedCounterItem.itemId)?.iconUrl ||
                            encItemMap.get(selectedCounterItem.itemId)?.iconUrl ||
                            selectedCounterItem.iconUrl
                          : selectedCounterItem.iconUrl
                      }
                      alt={selectedCounterItem.nameVi}
                      className="h-12 w-12 rounded-md border border-[#34f5a1]/50 object-cover"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#34f5a1]">
                        CÔNG DỤNG ĐỒ KHẮC CHẾ
                      </span>
                      {selectedCounterItem.cost && (
                        <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
                          {selectedCounterItem.cost} Vàng
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">
                      {selectedCounterItem.nameVi}{' '}
                      <span className="font-mono text-xs font-normal text-slate-400">
                        ({selectedCounterItem.nameEn})
                      </span>
                    </h3>
                    {selectedCounterItem.shortEffectVi && (
                      <div className="mt-0.5 text-xs font-semibold text-[#34f5a1]">
                        {selectedCounterItem.shortEffectVi}
                      </div>
                    )}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                  <Info className="h-3 w-3" /> Bấm vào món bất kỳ để xem
                </span>
              </div>

              {selectedCounterItem.statsVi && selectedCounterItem.statsVi.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {selectedCounterItem.statsVi.map((st, idx) => (
                    <span
                      key={idx}
                      className="rounded border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-200"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              )}

              {selectedCounterItem.passiveVi && (
                <p className="mt-2.5 rounded border border-white/10 bg-[#0a0e13] p-2.5 text-xs leading-relaxed text-slate-200">
                  <strong className="text-amber-300">Nội tại / Kích hoạt: </strong>
                  {selectedCounterItem.passiveVi}
                </p>
              )}

              {selectedCounterItem.tipsVi && (
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  <strong className="text-[#34f5a1]">Lý do khắc chế: </strong>
                  {selectedCounterItem.tipsVi}
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // CHẾ ĐỘ TAB 4: COUNTERS & SYNERGIES (Y HỆT #wrm2-guide-panel-counters)
  // =========================================================================
  const counts = wm.publicMatchups.counts;

  const minorChamps = wm.publicMatchups.minorThreats
    .map((id) => championMap.get(id))
    .filter((c): c is Champion => Boolean(c));
  const evenChamps = wm.publicMatchups.evenMatchups
    .map((id) => championMap.get(id))
    .filter((c): c is Champion => Boolean(c));
  const lowSynChamps = wm.publicMatchups.synergiesLow
    .map((id) => championMap.get(id))
    .filter((c): c is Champion => Boolean(c));
  const okSynChamps = wm.publicMatchups.synergiesOk
    .map((id) => championMap.get(id))
    .filter((c): c is Champion => Boolean(c));

  const activeThreatList =
    threatTab === 'minor' ? minorChamps : threatTab === 'even' ? evenChamps : [];
  const activeThreatIsPro = threatTab === 'major' || threatTab === 'extreme';

  const activeSynList =
    synergyTab === 'low' ? lowSynChamps : synergyTab === 'ok' ? okSynChamps : [];
  const activeSynIsPro = synergyTab === 'strong' || synergyTab === 'ideal';

  const threatTabs: Array<{
    id: ThreatTabId;
    label: string;
    count: number;
    activeBorder: string;
    badgeCls: string;
  }> = [
    {
      id: 'minor',
      label: 'NHẸ',
      count: counts?.minor ?? minorChamps.length,
      activeBorder: 'border-[#34f5a1] bg-[#34f5a1]/10 text-[#34f5a1]',
      badgeCls: 'border-[#34f5a1]/50 text-[#34f5a1]',
    },
    {
      id: 'even',
      label: 'CÂN BẰNG',
      count: counts?.even ?? evenChamps.length,
      activeBorder: 'border-sky-400 bg-sky-500/15 text-sky-300',
      badgeCls: 'border-sky-400/50 text-sky-300',
    },
    {
      id: 'major',
      label: 'LỚN',
      count: counts?.major ?? 0,
      activeBorder: 'border-amber-400 bg-amber-400/15 text-amber-300',
      badgeCls: 'border-amber-400/50 text-amber-300',
    },
    {
      id: 'extreme',
      label: 'CỰC KHÓ',
      count: counts?.extreme ?? 0,
      activeBorder: 'border-[#ff3b6b] bg-[#ff3b6b]/15 text-[#ff3b6b]',
      badgeCls: 'border-[#ff3b6b]/50 text-[#ff3b6b]',
    },
  ];

  const synergyTabs: Array<{
    id: SynergyTabId;
    label: string;
    count: number;
    activeBorder: string;
    badgeCls: string;
  }> = [
    {
      id: 'low',
      label: 'THẤP',
      count: counts?.low ?? lowSynChamps.length,
      activeBorder: 'border-[#ff3b6b] bg-[#ff3b6b]/15 text-[#ff3b6b]',
      badgeCls: 'border-[#ff3b6b]/50 text-[#ff3b6b]',
    },
    {
      id: 'ok',
      label: 'ỔN',
      count: counts?.ok ?? okSynChamps.length,
      activeBorder: 'border-amber-400 bg-amber-400/15 text-amber-300',
      badgeCls: 'border-amber-400/50 text-amber-300',
    },
    {
      id: 'strong',
      label: 'MẠNH',
      count: counts?.strong ?? 0,
      activeBorder: 'border-sky-400 bg-sky-500/15 text-sky-300',
      badgeCls: 'border-sky-400/50 text-sky-300',
    },
    {
      id: 'ideal',
      label: 'LÝ TƯỞNG',
      count: counts?.ideal ?? 0,
      activeBorder: 'border-[#34f5a1] bg-[#34f5a1]/15 text-[#34f5a1]',
      badgeCls: 'border-[#34f5a1]/50 text-[#34f5a1]',
    },
  ];

  return (
    <section className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
        <div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
            HƯỚNG DẪN TƯỚNG / KHẮC CHẾ &amp; CỘNG HỢP ({wm.laneTitleVi})
          </div>
          <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
            Khắc Chế &amp; Cộng Hợp <span className="text-[#34f5a1]">{champion.nameVi}</span>
          </h2>
        </div>
        <a
          href={detail.sources.wrmetaUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#34f5a1]"
        >
          <span>WR-META.COM</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-2">
        {/* Cột trái: MỐI ĐE DỌA */}
        <div className="rounded border border-white/10 bg-[#0e141b] p-4">
          <div className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-[#ff3b6b]" />
            <h3 className="text-xl font-black uppercase tracking-wider text-[#ff3b6b]">
              MỐI ĐE DỌA
            </h3>
          </div>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            Những vị tướng có thể khiến trận đấu trở nên khó khăn cho {champion.nameVi}.
          </p>

          <div className="mt-3 grid grid-cols-4 border border-white/15 bg-[#0a0e13]">
            {threatTabs.map((t) => {
              const active = threatTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThreatTab(t.id)}
                  className={`flex flex-col items-center justify-center gap-1 border-r border-white/10 px-1.5 py-2 font-mono text-[10px] font-bold uppercase transition last:border-r-0 ${
                    active
                      ? `border-b-2 ${t.activeBorder}`
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{t.label}</span>
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] ${t.badgeCls}`}>
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            {activeThreatIsPro ? (
              <div className="flex items-start gap-2.5 rounded border border-white/10 bg-[#0a0e13] p-4 text-xs text-slate-300">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <div className="font-bold text-white">
                    Nhóm {threatTab === 'major' ? 'Mối Đe Dọa Lớn' : 'Cực Khó'} (
                    {threatTab === 'major' ? counts?.major ?? 0 : counts?.extreme ?? 0} tướng)
                  </div>
                  <p className="mt-1 text-slate-400">
                    Trang gốc WR-Meta chỉ mở công khai nhóm <strong>Nhẹ</strong> và{' '}
                    <strong>Cân bằng</strong>; nhóm này đang khóa gói PRO nên không tự điền danh
                    sách tướng.
                  </p>
                </div>
              </div>
            ) : activeThreatList.length > 0 ? (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-5">
                {activeThreatList.map((c) => (
                  <ChampionPortraitCard
                    key={c.id}
                    champ={c}
                    accentHover="hover:border-[#ff3b6b]"
                  />
                ))}
              </div>
            ) : (
              <p className="py-4 text-center font-mono text-xs text-slate-500">
                Chưa có tướng nào ở nhóm này.
              </p>
            )}
          </div>
        </div>

        {/* Cột phải: SỰ CỘNG HỢP */}
        <div className="rounded border border-white/10 bg-[#0e141b] p-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#34f5a1]" />
            <h3 className="text-xl font-black uppercase tracking-wider text-[#34f5a1]">
              SỰ CỘNG HỢP
            </h3>
          </div>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            Những vị tướng đồng minh có khả năng phối hợp tốt cùng {champion.nameVi}.
          </p>

          <div className="mt-3 grid grid-cols-4 border border-white/15 bg-[#0a0e13]">
            {synergyTabs.map((t) => {
              const active = synergyTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSynergyTab(t.id)}
                  className={`flex flex-col items-center justify-center gap-1 border-r border-white/10 px-1.5 py-2 font-mono text-[10px] font-bold uppercase transition last:border-r-0 ${
                    active
                      ? `border-b-2 ${t.activeBorder}`
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span>{t.label}</span>
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] ${t.badgeCls}`}>
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4">
            {activeSynIsPro ? (
              <div className="flex items-start gap-2.5 rounded border border-white/10 bg-[#0a0e13] p-4 text-xs text-slate-300">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <div className="font-bold text-white">
                    Nhóm Đồng Minh {synergyTab === 'strong' ? 'Mạnh' : 'Lý Tưởng'} (
                    {synergyTab === 'strong' ? counts?.strong ?? 0 : counts?.ideal ?? 0} tướng)
                  </div>
                  <p className="mt-1 text-slate-400">
                    Trang gốc WR-Meta chỉ mở công khai nhóm <strong>Thấp</strong> và{' '}
                    <strong>Ổn</strong>; nhóm này đang khóa gói PRO nên giữ nguyên số đếm gốc.
                  </p>
                </div>
              </div>
            ) : activeSynList.length > 0 ? (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-5">
                {activeSynList.map((c) => (
                  <ChampionPortraitCard
                    key={c.id}
                    champ={c}
                    accentHover="hover:border-[#34f5a1]"
                  />
                ))}
              </div>
            ) : (
              <p className="py-4 text-center font-mono text-xs text-slate-500">
                Chưa có tướng nào ở nhóm này.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
