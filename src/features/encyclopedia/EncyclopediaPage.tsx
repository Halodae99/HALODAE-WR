import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookMarked,
  ChevronRight,
  Flame,
  Search,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import type {
  EncyclopediaItem,
  EncyclopediaItemGroup,
  EncyclopediaRuneTree,
  ItemGameMode,
} from '../../core/types/encyclopedia.ts';
import type { ItemFingerprintTier } from '../../core/types/scanner.ts';
import {
  filterEncyclopediaItems,
  filterEncyclopediaRunes,
  filterEncyclopediaSpells,
} from '../../core/encyclopedia-engine/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';

type EncyclopediaTab = 'items' | 'runes' | 'spells' | 'basics';

const ITEM_TIER_TABS: Array<{ id: ItemFingerprintTier | 'all'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'completed', label: 'Trang bị Lớn' },
  { id: 'boots', label: 'Giày' },
  { id: 'enchant', label: 'Phù Phép' },
  { id: 'component', label: 'Mảnh trang bị' },
];

const ITEM_GROUP_TABS: Array<{ id: EncyclopediaItemGroup | 'all'; label: string }> = [
  { id: 'all', label: 'Mọi hệ' },
  { id: 'physical', label: 'Vật lý (SMCK)' },
  { id: 'magic', label: 'Phép (SMPT)' },
  { id: 'defense', label: 'Chống chịu' },
  { id: 'support', label: 'Hỗ trợ' },
  { id: 'boots_enchant', label: 'Giày & Phù phép' },
];

const RUNE_TREE_TABS: Array<{
  id: EncyclopediaRuneTree | 'all';
  label: string;
  accent: string;
}> = [
  { id: 'all', label: 'Tất cả (55)', accent: 'text-slate-200 border-slate-700' },
  { id: 'keystone', label: 'Ngọc Siêu Cấp', accent: 'text-amber-200 border-amber-400/50' },
  { id: 'domination', label: 'Áp Đảo', accent: 'text-rose-200 border-rose-400/50' },
  { id: 'precision', label: 'Chuẩn Xác', accent: 'text-yellow-200 border-yellow-400/50' },
  { id: 'resolve', label: 'Kiên Định', accent: 'text-emerald-200 border-emerald-400/50' },
  { id: 'inspiration', label: 'Pháp Thuật / Cảm Hứng', accent: 'text-sky-200 border-sky-400/50' },
];

const RUNE_TREE_BADGE: Record<EncyclopediaRuneTree, { label: string; cls: string }> = {
  keystone: { label: 'Siêu Cấp', cls: 'border-amber-400/45 bg-amber-400/15 text-amber-200' },
  domination: { label: 'Áp Đảo', cls: 'border-rose-400/45 bg-rose-500/15 text-rose-200' },
  precision: { label: 'Chuẩn Xác', cls: 'border-yellow-400/45 bg-yellow-500/15 text-yellow-200' },
  resolve: { label: 'Kiên Định', cls: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200' },
  inspiration: { label: 'Pháp Thuật / Cảm Hứng', cls: 'border-sky-400/45 bg-sky-500/15 text-sky-200' },
};

const TIER_BADGE_VI: Record<ItemFingerprintTier, { label: string; cls: string }> = {
  completed: { label: 'Trang bị lớn', cls: 'border-amber-400/35 bg-amber-400/10 text-amber-200' },
  boots: { label: 'Giày', cls: 'border-sky-400/35 bg-sky-400/10 text-sky-200' },
  enchant: { label: 'Phù phép', cls: 'border-purple-400/35 bg-purple-400/10 text-purple-200' },
  component: { label: 'Mảnh ghép', cls: 'border-slate-700 bg-slate-900 text-slate-300' },
};

const GROUP_LABEL_VI: Record<EncyclopediaItemGroup, string> = {
  physical: 'Vật lý (SMCK)',
  magic: 'Phép (SMPT)',
  defense: 'Chống chịu',
  support: 'Hỗ trợ',
  boots_enchant: 'Giày & Phù phép',
};

export const EncyclopediaPage: React.FC = () => {
  const { encyclopedia } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState<EncyclopediaTab>('items');
  const [itemMode, setItemMode] = useState<ItemGameMode>('ranked');
  const [onlyAramExclusive, setOnlyAramExclusive] = useState(false);
  const [itemTier, setItemTier] = useState<ItemFingerprintTier | 'all'>('completed');
  const [itemGroup, setItemGroup] = useState<EncyclopediaItemGroup | 'all'>('all');
  const [itemQuery, setItemQuery] = useState('');
  const [itemHistory, setItemHistory] = useState<string[]>([]);

  const [runeTree, setRuneTree] = useState<EncyclopediaRuneTree | 'all'>('all');
  const [runeQuery, setRuneQuery] = useState('');

  const [spellQuery, setSpellQuery] = useState('');

  const itemById = useMemo(
    () => new Map((encyclopedia?.items ?? []).map((it) => [it.itemId, it])),
    [encyclopedia],
  );

  const selectedItemId = searchParams.get('item');
  const selectedItem: EncyclopediaItem | null = selectedItemId
    ? itemById.get(selectedItemId) ?? null
    : null;

  useEffect(() => {
    if (selectedItemId && itemById.has(selectedItemId)) {
      setTab('items');
      // E9: Mở link trực tiếp tới đồ độc quyền ARAM tự chuyển sang tab ARAM / AAA ARAM
      const target = itemById.get(selectedItemId);
      if (target?.aramExclusive) {
        setItemMode('aram');
      }
    }
  }, [selectedItemId, itemById]);

  const openItemDetail = (nextId: string, pushPrev = false) => {
    if (pushPrev && selectedItemId && selectedItemId !== nextId) {
      setItemHistory((prev) => [...prev.slice(-6), selectedItemId]);
    } else if (!pushPrev) {
      setItemHistory([]);
    }
    setSearchParams({ item: nextId });
  };

  const closeItemDetail = () => {
    setItemHistory([]);
    setSearchParams({});
  };

  const goBackItem = () => {
    if (itemHistory.length === 0) {
      closeItemDetail();
      return;
    }
    const prevId = itemHistory[itemHistory.length - 1];
    setItemHistory((prev) => prev.slice(0, -1));
    setSearchParams({ item: prevId });
  };

  const modeCounts = useMemo(() => {
    const all = encyclopedia?.items ?? [];
    const ranked = all.filter(
      (i) => (i.gameModes ?? ['ranked', 'aram']).includes('ranked') && !i.aramExclusive,
    ).length;
    const aramAll = all.filter((i) => (i.gameModes ?? ['ranked', 'aram']).includes('aram')).length;
    const aramOnly = all.filter((i) => i.aramExclusive === true).length;
    return { ranked, aramAll, aramOnly };
  }, [encyclopedia]);

  const filteredItems = useMemo(() => {
    if (!encyclopedia) return [];
    return filterEncyclopediaItems(encyclopedia.items, {
      gameMode: itemMode,
      onlyAramExclusive: itemMode === 'aram' && onlyAramExclusive,
      tier: itemTier,
      group: itemGroup,
      query: itemQuery,
    });
  }, [encyclopedia, itemMode, onlyAramExclusive, itemTier, itemGroup, itemQuery]);

  const filteredRunes = useMemo(() => {
    if (!encyclopedia) return [];
    return filterEncyclopediaRunes(encyclopedia.runes, {
      tree: runeTree,
      query: runeQuery,
    });
  }, [encyclopedia, runeTree, runeQuery]);

  const filteredSpells = useMemo(() => {
    if (!encyclopedia) return [];
    return filterEncyclopediaSpells(encyclopedia.spells, spellQuery);
  }, [encyclopedia, spellQuery]);

  if (!encyclopedia) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0e1526] p-6 text-center text-sm text-slate-400">
        Đang tải kho Bách Khoa Tốc Chiến...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Bách Khoa Tốc Chiến */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#121c33] via-[#0d1424] to-[#0a101d] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                Bách Khoa Cơ Bản Tốc Chiến
              </h1>
              <span className="rounded-md border border-teal-400/35 bg-teal-500/15 px-2 py-0.5 text-[11px] font-bold text-teal-200">
                Bản {encyclopedia.patch} · 100% Tiếng Việt
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Tra cứu trọn bộ {encyclopedia.items.length} trang bị, {encyclopedia.runes.length} ngọc tái tổ hợp, {encyclopedia.spells.length} phép bổ trợ và kiến thức nền tảng Tốc Chiến.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 p-1 sm:grid-cols-4">
            {(
              [
                { id: 'items', label: `Trang Bị (${encyclopedia.items.length})`, icon: Swords },
                { id: 'runes', label: `Bảng Ngọc (${encyclopedia.runes.length})`, icon: Sparkles },
                { id: 'spells', label: `Phép (${encyclopedia.spells.length})`, icon: Zap },
                { id: 'basics', label: 'Cơ Bản Game', icon: BookMarked },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                  tab === id
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: TOÀN BỘ TRANG BỊ TỐC CHIẾN                         */}
      {/* ========================================================= */}
      {tab === 'items' && (
        <div className="space-y-3">
          {/* 2 Tab Chế độ rõ ràng: Chế độ Xếp Hạng (mặc định, sạch 100%) vs Chế độ ARAM / AAA ARAM (A1) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-400/30 bg-[#0d1527] p-3">
            <div className="grid w-full grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950 p-1 sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setItemMode('ranked');
                  setOnlyAramExclusive(false);
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                  itemMode === 'ranked'
                    ? 'bg-gradient-to-r from-amber-400 to-teal-300 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Chế Độ Xếp Hạng ({modeCounts.ranked})
              </button>
              <button
                type="button"
                onClick={() => {
                  setItemMode('aram');
                  setItemTier('all');
                }}
                className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                  itemMode === 'aram'
                    ? 'bg-gradient-to-r from-fuchsia-400 to-indigo-400 text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Chế Độ ARAM / AAA ARAM ({modeCounts.aramAll})
              </button>
            </div>

            {itemMode === 'aram' ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setOnlyAramExclusive(false)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                    !onlyAramExclusive
                      ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-200'
                      : 'border-slate-800 bg-slate-900 text-slate-300'
                  }`}
                >
                  Tất cả đồ ARAM ({modeCounts.aramAll})
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyAramExclusive(true)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
                    onlyAramExclusive
                      ? 'border-fuchsia-400 bg-fuchsia-500/25 text-white shadow-sm'
                      : 'border-slate-800 bg-slate-900 text-fuchsia-200/80 hover:border-fuchsia-400/50'
                  }`}
                >
                  Chỉ đồ độc quyền ARAM / AAA ({modeCounts.aramOnly})
                </button>
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-teal-200/90">
                Chỉ hiển thị trang bị chuẩn cửa hàng Đánh Xếp Hạng (đã tách sạch đồ ARAM)
              </span>
            )}
          </div>

          <div className="space-y-2.5 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-3.5">
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={itemQuery}
                  onChange={(e) => setItemQuery(e.target.value)}
                  placeholder="Tìm tên trang bị hoặc chỉ số (VD: Tam Hợp, xuyên giáp, hồi máu)..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ITEM_TIER_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setItemTier(t.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                      itemTier === t.id
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
              <div className="flex flex-wrap gap-1.5">
                {ITEM_GROUP_TABS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setItemGroup(g.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      itemGroup === g.id
                        ? 'bg-teal-400 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                Hiển thị {filteredItems.length} /{' '}
                {itemMode === 'ranked' ? modeCounts.ranked : modeCounts.aramAll} trang bị
              </span>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((it) => {
              const tb = TIER_BADGE_VI[it.tier];
              return (
                <button
                  key={it.itemId}
                  type="button"
                  onClick={() => openItemDetail(it.itemId, false)}
                  className="group flex flex-col justify-between gap-2 rounded-2xl border border-slate-800 bg-[#0d1526] p-3.5 text-left transition hover:border-amber-400/55 hover:bg-[#111b31] active:scale-[0.99]"
                >
                  <div className="flex w-full items-start gap-3">
                    <img
                      src={it.iconUrl}
                      alt={it.nameVi}
                      loading="lazy"
                      className="h-12 w-12 shrink-0 rounded-xl border border-amber-400/35 bg-slate-950 object-cover shadow-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-white group-hover:text-amber-200">
                          {it.nameVi}
                        </h3>
                        <span className="shrink-0 rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                          {it.cost}g
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <span
                          className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold ${tb.cls}`}
                        >
                          {tb.label}
                        </span>
                        <span className="inline-block rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300">
                          {GROUP_LABEL_VI[it.group]}
                        </span>
                        {it.aramExclusive && (
                          <span className="inline-block rounded border border-fuchsia-400/45 bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200">
                            Độc quyền ARAM / AAA
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-teal-200/90">
                        {it.statsSummaryVi}
                      </p>
                    </div>
                  </div>
                  <div className="flex w-full items-center justify-between border-t border-slate-800/80 pt-2 text-[11px] text-slate-400">
                    <span>
                      {it.buildFromIds.length > 0
                        ? `Ghép từ ${it.buildFromIds.length} mảnh`
                        : it.aramExclusive
                          ? 'Đồ đặc biệt ARAM / AAA ARAM'
                          : it.buildsIntoIds.length > 0
                            ? `Ghép lên ${it.buildsIntoIds.length} trang bị`
                            : 'Xem mô tả chi tiết'}
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-bold text-amber-300 group-hover:translate-x-0.5 transition">
                      Chi tiết <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: TOÀN BỘ 55 NGỌC TÁI TỔ HỢP                         */}
      {/* ========================================================= */}
      {tab === 'runes' && (
        <div className="space-y-3">
          <div className="space-y-2.5 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-3.5">
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={runeQuery}
                  onChange={(e) => setRuneQuery(e.target.value)}
                  placeholder="Tìm tên ngọc hoặc hiệu ứng (VD: Chinh Phục, lá chắn, tốc đánh)..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                />
              </div>
              <span className="text-xs font-semibold text-slate-400">
                Hiển thị {filteredRunes.length} / {encyclopedia.runes.length} viên ngọc
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {RUNE_TREE_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRuneTree(t.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                    runeTree === t.id
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : `bg-slate-900/90 ${t.accent} hover:brightness-125`
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRunes.map((r) => {
              const badge = RUNE_TREE_BADGE[r.tree];
              return (
                <div
                  key={r.id}
                  className="flex flex-col gap-2 rounded-2xl border border-slate-800 bg-[#0d1526] p-3.5 transition hover:border-amber-400/40"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={r.iconUrl}
                      alt={r.nameVi}
                      loading="lazy"
                      className="h-12 w-12 shrink-0 rounded-full border border-amber-400/40 bg-slate-950 object-contain p-0.5 shadow"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-extrabold text-white">{r.nameVi}</h3>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                          {r.slotLabelVi}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-100">{r.summaryVi}</p>
                  <p className="text-xs leading-relaxed text-slate-400">{r.detailVi}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: TOÀN BỘ PHÉP BỔ TRỢ                                */}
      {/* ========================================================= */}
      {tab === 'spells' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-3.5">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={spellQuery}
                onChange={(e) => setSpellQuery(e.target.value)}
                placeholder="Tìm phép bổ trợ (VD: Tốc Biến, Trừng Phạt, Kiệt Sức, Thanh Tẩy)..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
              />
            </div>
            <span className="text-xs font-semibold text-slate-400">
              {filteredSpells.length} phép bổ trợ
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredSpells.map((sp) => (
              <div
                key={sp.id}
                className="flex flex-col gap-2.5 rounded-2xl border border-slate-800 bg-[#0d1526] p-4 transition hover:border-teal-400/40"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={sp.iconUrl}
                    alt={sp.nameVi}
                    className="h-14 w-14 shrink-0 rounded-xl border border-teal-400/40 bg-slate-950 object-cover shadow"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-extrabold text-white">{sp.nameVi}</h3>
                      <span className="rounded-lg border border-amber-400/35 bg-amber-400/10 px-2 py-0.5 text-xs font-bold text-amber-200">
                        Hồi chiêu: {sp.cooldownSec}s
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] font-semibold text-teal-300">
                      {sp.modesVi}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                      {sp.summaryVi}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs text-slate-300">
                  <strong className="text-amber-300">Khi nào nên cầm:</strong> {sp.whenToPickVi}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: THÔNG TIN CƠ BẢN GAME TỐC CHIẾN                    */}
      {/* ========================================================= */}
      {tab === 'basics' && (
        <div className="space-y-4">
          {encyclopedia.basics.map((section) => (
            <div
              key={section.id}
              className="space-y-3 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4"
            >
              <div className="flex items-start gap-2.5">
                {section.id === 'objective-timers' ? (
                  <Flame className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                ) : section.id === 'core-stats' ? (
                  <Shield className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
                ) : (
                  <BookMarked className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                )}
                <div>
                  <h2 className="text-sm font-extrabold text-white sm:text-base">
                    {section.titleVi}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">{section.subtitleVi}</p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {section.cards.map((card, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-extrabold text-amber-200 sm:text-sm">
                        {card.titleVi}
                      </h3>
                      {card.badgeVi && (
                        <span className="rounded-md border border-teal-400/35 bg-teal-500/10 px-2 py-0.5 text-[10px] font-bold text-teal-200">
                          {card.badgeVi}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                      {card.summaryVi}
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-slate-400">
                      {card.bulletsVi.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Modal Chi Tiết Trang Bị: Mô tả nội tại & Công thức ghép đồ tương tác */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-2 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={closeItemDetail}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-400/40 bg-[#0d1527] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
              <div className="flex items-center gap-2">
                {itemHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={goBackItem}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Quay lại
                  </button>
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Chi Tiết &amp; Công Thức Trang Bị
                </span>
              </div>
              <button
                type="button"
                onClick={closeItemDetail}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Thân Modal cuộn mượt */}
            <div className="space-y-4 overflow-y-auto p-4">
              {/* Tổng quan trang bị */}
              <div className="flex items-start gap-3.5">
                <img
                  src={selectedItem.iconUrl}
                  alt={selectedItem.nameVi}
                  className="h-16 w-16 shrink-0 rounded-2xl border-2 border-amber-400/50 bg-slate-950 object-cover shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-white">{selectedItem.nameVi}</h2>
                    <span className="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-sm font-extrabold text-amber-300">
                      {selectedItem.cost} vàng
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                        TIER_BADGE_VI[selectedItem.tier].cls
                      }`}
                    >
                      {TIER_BADGE_VI[selectedItem.tier].label}
                    </span>
                    <span className="rounded-md border border-teal-400/35 bg-teal-500/10 px-2 py-0.5 text-[11px] font-bold text-teal-200">
                      Hệ: {GROUP_LABEL_VI[selectedItem.group]}
                    </span>
                    {selectedItem.aramExclusive ? (
                      <span className="rounded-md border border-fuchsia-400/45 bg-fuchsia-500/20 px-2 py-0.5 text-[11px] font-bold text-fuchsia-200">
                        Độc quyền ARAM / AAA ARAM
                      </span>
                    ) : (
                      <span className="rounded-md border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                        Xếp Hạng &amp; ARAM
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Chỉ số cộng thêm */}
              <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
                  Chỉ số cộng thêm
                </div>
                <p className="mt-1 text-sm font-bold text-white">{selectedItem.statsSummaryVi}</p>
              </div>

              {/* Nội tại & Mô tả chi tiết */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  Nội tại &amp; Mô tả chi tiết
                </div>
                <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
                  {selectedItem.passivesVi.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                {selectedItem.counterTipVi && (
                  <div className="mt-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100">
                    <strong className="text-amber-300">Mẹo khắc chế:</strong>{' '}
                    {selectedItem.counterTipVi}
                  </div>
                )}
              </div>

              {/* Công thức ghép từ các mảnh (hoặc nhãn đồ đặc biệt ARAM / AAA ARAM - E7) */}
              {selectedItem.buildFromIds.length === 0 && selectedItem.aramExclusive && (
                <div className="rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/10 px-3.5 py-2.5 text-xs font-semibold text-fuchsia-200">
                  Trang bị đặc biệt chế độ ARAM / AAA ARAM (mua hoặc nhận trực tiếp, không ghép từ mảnh nhỏ).
                </div>
              )}

              {selectedItem.buildFromIds.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                      Công thức ghép đồ (Chạm từng mảnh để xem tiếp)
                    </span>
                    {typeof selectedItem.combineCost === 'number' && (
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                        Tiền hợp thành: {selectedItem.combineCost} vàng
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedItem.buildFromIds.map((compId, idx) => {
                      const comp = itemById.get(compId);
                      if (!comp) return null;
                      return (
                        <React.Fragment key={`${compId}-${idx}`}>
                          <button
                            type="button"
                            onClick={() => openItemDetail(comp.itemId, true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-left transition hover:border-amber-400 hover:bg-slate-800"
                          >
                            <img
                              src={comp.iconUrl}
                              alt={comp.nameVi}
                              className="h-9 w-9 rounded-lg border border-amber-400/35 object-cover"
                            />
                            <div>
                              <div className="text-xs font-bold text-white">{comp.nameVi}</div>
                              <div className="text-[10px] font-semibold text-amber-300">
                                {comp.cost} vàng
                              </div>
                            </div>
                          </button>
                          {idx < selectedItem.buildFromIds.length - 1 && (
                            <span className="text-sm font-extrabold text-slate-500">+</span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Có thể ghép lên thành các trang bị lớn hơn */}
              {selectedItem.buildsIntoIds.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                    Có thể ghép lên thành ({selectedItem.buildsIntoIds.length} trang bị)
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {selectedItem.buildsIntoIds.map((upId) => {
                      const up = itemById.get(upId);
                      if (!up) return null;
                      return (
                        <button
                          key={up.itemId}
                          type="button"
                          onClick={() => openItemDetail(up.itemId, true)}
                          className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-left transition hover:border-sky-400/60 hover:bg-slate-800"
                        >
                          <img
                            src={up.iconUrl}
                            alt={up.nameVi}
                            className="h-9 w-9 shrink-0 rounded-lg border border-amber-400/35 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-white">
                              {up.nameVi}
                            </div>
                            <div className="text-[10px] font-semibold text-amber-300">
                              {up.cost} vàng · {GROUP_LABEL_VI[up.group]}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
