import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookMarked,
  ChevronRight,
  Eye,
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
  WrMetaItemCategory,
} from '../../core/types/encyclopedia.ts';
import type { ItemFingerprintTier } from '../../core/types/scanner.ts';
import {
  filterEncyclopediaItems,
  filterEncyclopediaRunes,
  filterEncyclopediaSpells,
} from '../../core/encyclopedia-engine/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { RichSkillText } from '../../shared/InlineSkillText.tsx';
import { RuneTreeIconSvg } from '../../shared/WrMetaIcons.tsx';

type EncyclopediaTab = 'items' | 'runes' | 'spells' | 'trinkets' | 'basics';

const WRMETA_ITEM_SECTIONS: Array<{
  id: WrMetaItemCategory;
  titleVi: string;
  accentCls: string;
  borderCls: string;
}> = [
  { id: 'fighter', titleVi: 'Trang Bị Đấu Sĩ', accentCls: 'text-[#ff9138]', borderCls: 'border-[#ff9138]/55' },
  { id: 'assassin', titleVi: 'Trang Bị Sát Thủ', accentCls: 'text-[#ff3b6b]', borderCls: 'border-[#ff3b6b]/55' },
  { id: 'marksman', titleVi: 'Trang Bị Xạ Thủ', accentCls: 'text-[#ffbc00]', borderCls: 'border-[#ffbc00]/55' },
  { id: 'magic', titleVi: 'Trang Bị Pháp Sư', accentCls: 'text-[#a56cff]', borderCls: 'border-[#a56cff]/55' },
  { id: 'defense', titleVi: 'Trang Bị Chống Chịu', accentCls: 'text-[#2bff65]', borderCls: 'border-[#2bff65]/55' },
  { id: 'support', titleVi: 'Trang Bị Hỗ Trợ', accentCls: 'text-[#60f0ff]', borderCls: 'border-[#60f0ff]/55' },
  { id: 'boots_t2', titleVi: 'Giày · Bậc 2', accentCls: 'text-[#6093ff]', borderCls: 'border-[#6093ff]/55' },
  { id: 'boots_t3', titleVi: 'Giày · Bậc 3 (T3)', accentCls: 'text-[#c084fc]', borderCls: 'border-[#c084fc]/60' },
  { id: 'mid_tier', titleVi: 'Trang Bị Trung Cấp', accentCls: 'text-[#c9c9c9]', borderCls: 'border-[#43515a]' },
  { id: 'basic', titleVi: 'Trang Bị Cơ Bản', accentCls: 'text-[#9ca8af]', borderCls: 'border-[#263036]' },
];

const RUNE_TREE_SECTIONS: Array<{
  id: EncyclopediaRuneTree;
  titleVi: string;
  svgTree: 'domination' | 'precision' | 'resolve' | 'sorcery' | 'inspiration';
  textCls: string;
  borderCls: string;
}> = [
  { id: 'keystone', titleVi: 'Ngọc Siêu Cấp (Keystone)', svgTree: 'precision', textCls: 'text-[#ffbc00]', borderCls: 'border-[#ffbc00]/70' },
  { id: 'domination', titleVi: 'Nhánh Áp Đảo', svgTree: 'domination', textCls: 'text-[#ff1c5c]', borderCls: 'border-[#ff1c5c]/70' },
  { id: 'precision', titleVi: 'Nhánh Chuẩn Xác', svgTree: 'precision', textCls: 'text-[#ffaa38]', borderCls: 'border-[#ffaa38]/70' },
  { id: 'resolve', titleVi: 'Nhánh Kiên Định', svgTree: 'resolve', textCls: 'text-[#2bff65]', borderCls: 'border-[#2bff65]/70' },
  { id: 'inspiration', titleVi: 'Nhánh Pháp Thuật / Cảm Hứng', svgTree: 'sorcery', textCls: 'text-[#6093ff]', borderCls: 'border-[#6093ff]/70' },
];

const EMPTY_SKILLS: never[] = [];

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
  { id: 'all', label: 'Tất cả (55)', accent: 'text-[#c9c9c9] border-[#263036]' },
  { id: 'keystone', label: 'Ngọc Siêu Cấp', accent: 'text-[#ffbc00] border-[#ffbc00]/45' },
  { id: 'domination', label: 'Áp Đảo', accent: 'text-[#ff1c5c] border-[#ff1c5c]/45' },
  { id: 'precision', label: 'Chuẩn Xác', accent: 'text-[#ffaa38] border-[#ffaa38]/45' },
  { id: 'resolve', label: 'Kiên Định', accent: 'text-[#1cfb8c] border-[#1cfb8c]/45' },
  { id: 'inspiration', label: 'Pháp Thuật / Cảm Hứng', accent: 'text-[#60f0ff] border-[#60f0ff]/45' },
];

const RUNE_TREE_BADGE: Record<EncyclopediaRuneTree, { label: string; cls: string }> = {
  keystone: { label: 'Siêu Cấp', cls: 'border-[#ffbc00]/45 bg-[#ffbc00]/12 text-[#ffbc00]' },
  domination: { label: 'Áp Đảo', cls: 'border-[#ff1c5c]/45 bg-[#ff1c5c]/12 text-[#ff1c5c]' },
  precision: { label: 'Chuẩn Xác', cls: 'border-[#ffaa38]/45 bg-[#ffaa38]/12 text-[#ffaa38]' },
  resolve: { label: 'Kiên Định', cls: 'border-[#1cfb8c]/45 bg-[#1cfb8c]/12 text-[#1cfb8c]' },
  inspiration: { label: 'Pháp Thuật / Cảm Hứng', cls: 'border-[#60f0ff]/45 bg-[#60f0ff]/12 text-[#60f0ff]' },
};

const TIER_BADGE_VI: Record<ItemFingerprintTier, { label: string; cls: string }> = {
  completed: { label: 'Trang bị lớn', cls: 'border-[#ffbc00]/45 bg-[#ffbc00]/10 text-[#ffbc00]' },
  boots: { label: 'Giày', cls: 'border-[#60f0ff]/45 bg-[#60f0ff]/10 text-[#60f0ff]' },
  enchant: { label: 'Phù phép', cls: 'border-[#a56cff]/45 bg-[#a56cff]/10 text-[#a56cff]' },
  component: { label: 'Mảnh ghép', cls: 'border-[#263036] bg-[#12181b] text-[#c9c9c9]' },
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
  const [itemTier, setItemTier] = useState<ItemFingerprintTier | 'all'>('all');
  const [itemGroup, setItemGroup] = useState<EncyclopediaItemGroup | 'all'>('all');
  const [itemQuery, setItemQuery] = useState('');
  const [itemHistory, setItemHistory] = useState<string[]>([]);

  const [runeTree, setRuneTree] = useState<EncyclopediaRuneTree | 'all'>('all');
  const [runeQuery, setRuneQuery] = useState('');
  const [selectedRuneId, setSelectedRuneId] = useState<string | null>(null);

  const [spellQuery, setSpellQuery] = useState('');

  const itemById = useMemo(
    () => new Map((encyclopedia?.items ?? []).map((it) => [it.itemId, it])),
    [encyclopedia],
  );

  const selectedItemId = searchParams.get('item');
  const selectedItem: EncyclopediaItem | null = selectedItemId
    ? itemById.get(selectedItemId) ?? null
    : null;

  const selectedRune = useMemo(() => {
    if (!selectedRuneId || !encyclopedia) return null;
    return encyclopedia.runes.find((r) => r.id === selectedRuneId) ?? null;
  }, [encyclopedia, selectedRuneId]);

  useEffect(() => {
    if (!selectedItem && !selectedRune) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedRune) setSelectedRuneId(null);
        if (selectedItem) {
          setItemHistory([]);
          setSearchParams({});
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem, selectedRune, setSearchParams]);

  useEffect(() => {
    if (selectedItemId && itemById.has(selectedItemId)) {
      setTab('items');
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
      <div className="rounded border border-[#263036] bg-[#0e1214] p-6 text-center font-mono text-xs text-[#7f8e95]">
        Đang tải kho Bách Khoa Tốc Chiến...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Bách Khoa Tốc Chiến chuẩn WR-Meta Tactical Dark HUD */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-col gap-3 border-b border-[#263036] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              01 / BÁCH KHOA TRANG BỊ, NGỌC &amp; PHÉP
            </div>
            <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
              Bách Khoa <span className="text-[#1cfb8c]">Tốc Chiến</span>
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Trọn bộ {encyclopedia.items.length} trang bị, {encyclopedia.runes.length} ngọc tái tổ hợp, {encyclopedia.spells.length} phép bổ trợ &amp; kiến thức nền tảng.
            </p>
          </div>

          <span className="self-start rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#1cfb8c] lg:self-center">
            100% TIẾNG VIỆT
          </span>
        </div>

        {/* 5 Tab ngang chuẩn wr-meta.com/items/ với đường neon WR-Meta */}
        <div className="wrm2-tab-rail grid grid-cols-2 bg-[#0c0f10] font-mono sm:grid-cols-5">
          {(
            [
              { id: 'items', label: `Trang Bị (${encyclopedia.items.length})`, icon: Swords },
              { id: 'runes', label: `Bảng Ngọc (${encyclopedia.runes.length})`, icon: Sparkles },
              { id: 'spells', label: `Phép (${encyclopedia.spells.length})`, icon: Zap },
              { id: 'trinkets', label: `Phụ Kiện (${encyclopedia.trinkets?.length ?? 0})`, icon: Eye },
              { id: 'basics', label: 'Cơ Bản Game', icon: BookMarked },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 border-r border-[#263036] px-3 py-2.5 text-xs font-extrabold uppercase tracking-wider transition last:border-r-0 ${
                tab === id
                  ? 'wrm2-neon-tab-active bg-[#1cfb8c]/12 text-[#1cfb8c]'
                  : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ========================================================= */}
      {/* TAB 1: TOÀN BỘ TRANG BỊ TỐC CHIẾN                         */}
      {/* ========================================================= */}
      {tab === 'items' && (
        <div className="space-y-3">
          {/* Chế độ Xếp Hạng vs ARAM */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] p-3">
            <div className="grid w-full grid-cols-2 gap-1.5 rounded border border-[#263036] bg-[#0c0f10] p-1 font-mono sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  setItemMode('ranked');
                  setOnlyAramExclusive(false);
                }}
                className={`rounded px-3.5 py-2 text-xs font-black uppercase transition ${
                  itemMode === 'ranked'
                    ? 'bg-[#1cfb8c] text-[#0c0f10]'
                    : 'text-[#c9c9c9] hover:text-white'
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
                className={`rounded px-3.5 py-2 text-xs font-black uppercase transition ${
                  itemMode === 'aram'
                    ? 'bg-[#a56cff] text-white'
                    : 'text-[#c9c9c9] hover:text-white'
                }`}
              >
                Chế Độ ARAM / AAA ARAM ({modeCounts.aramAll})
              </button>
            </div>

            {itemMode === 'aram' ? (
              <div className="flex flex-wrap items-center gap-1.5 font-mono">
                <button
                  type="button"
                  onClick={() => setOnlyAramExclusive(false)}
                  className={`rounded border px-2.5 py-1.5 text-[11px] font-bold uppercase transition ${
                    !onlyAramExclusive
                      ? 'border-[#a56cff] bg-[#a56cff]/20 text-white'
                      : 'border-[#263036] bg-[#0c0f10] text-[#7f8e95]'
                  }`}
                >
                  Tất cả đồ ARAM ({modeCounts.aramAll})
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyAramExclusive(true)}
                  className={`rounded border px-2.5 py-1.5 text-[11px] font-bold uppercase transition ${
                    onlyAramExclusive
                      ? 'border-[#a56cff] bg-[#a56cff]/25 text-white'
                      : 'border-[#263036] bg-[#0c0f10] text-[#a56cff] hover:border-[#a56cff]'
                  }`}
                >
                  Chỉ đồ độc quyền ARAM / AAA ({modeCounts.aramOnly})
                </button>
              </div>
            ) : (
              <span className="font-mono text-[11px] text-[#7f8e95]">
                Chỉ hiển thị trang bị chuẩn cửa hàng Đánh Xếp Hạng (đã tách sạch đồ ARAM)
              </span>
            )}
          </div>

          {/* Tìm kiếm & Lọc bậc + hệ */}
          <div className="space-y-2.5 rounded border border-[#263036] bg-[#0e1214] p-3.5">
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
              <div className="relative max-w-md flex-1">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#1cfb8c]" />
                <input
                  type="text"
                  value={itemQuery}
                  onChange={(e) => setItemQuery(e.target.value)}
                  placeholder="Tìm tên trang bị hoặc chỉ số (VD: Tam Hợp, xuyên giáp, hồi máu)..."
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] py-2 pl-9 pr-3 font-mono text-xs text-white placeholder-[#536168] outline-none focus:border-[#1cfb8c]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono">
                {ITEM_TIER_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setItemTier(t.id)}
                    className={`rounded border px-2.5 py-1.5 text-xs font-bold uppercase transition ${
                      itemTier === t.id
                        ? 'border-[#ffbc00] bg-[#ffbc00]/15 text-[#ffbc00]'
                        : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263036] pt-2.5 font-mono">
              <div className="flex flex-wrap gap-1.5">
                {ITEM_GROUP_TABS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setItemGroup(g.id)}
                    className={`rounded border px-2.5 py-1 text-[11px] font-bold uppercase transition ${
                      itemGroup === g.id
                        ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                        : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[#7f8e95]">
                HIỂN THỊ {filteredItems.length} /{' '}
                {itemMode === 'ranked' ? modeCounts.ranked : modeCounts.aramAll} TRANG BỊ
              </span>
            </div>
          </div>

          {itemMode === 'ranked' && itemTier === 'all' && itemGroup === 'all' && !itemQuery.trim() ? (
            <div className="space-y-4">
              {WRMETA_ITEM_SECTIONS.map((sec) => {
                const secItems = filteredItems.filter((it) =>
                  it.wrmetaCategories && it.wrmetaCategories.length > 0
                    ? it.wrmetaCategories.includes(sec.id)
                    : it.wrmetaCategory === sec.id,
                );
                if (secItems.length === 0) return null;
                return (
                  <section
                    key={sec.id}
                    className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]"
                  >
                    <header className="wrm2-grid-header flex items-center justify-between gap-2 border-b border-[#263036] px-4 py-3">
                      <h2 className={`font-mono text-sm font-black uppercase tracking-wider ${sec.accentCls}`}>
                        {sec.titleVi}
                      </h2>
                      <span className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-0.5 font-mono text-[11px] font-bold text-[#9ca8af]">
                        {secItems.length} MÓN
                      </span>
                    </header>
                    <div className="grid grid-cols-2 gap-2.5 p-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                      {secItems.map((it) => (
                        <button
                          key={it.itemId}
                          type="button"
                          onClick={() => openItemDetail(it.itemId, false)}
                          className="group flex flex-col items-center gap-2 rounded border border-[#263036] bg-[#0c0f10] p-2.5 text-center transition hover:border-[#1cfb8c] hover:bg-[#12181b]"
                        >
                          <div
                            className={`wrm2-bevel relative h-14 w-14 overflow-hidden border-2 bg-[#0e1214] transition group-hover:border-[#1cfb8c] ${sec.borderCls}`}
                          >
                            <img
                              src={it.iconUrl}
                              alt={it.nameVi}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            <span className="absolute bottom-0 right-0 rounded-tl bg-black/85 px-1 py-0.5 font-mono text-[9px] font-black text-[#ffbc00]">
                              {it.cost}g
                            </span>
                          </div>
                          <span className="line-clamp-2 min-h-[28px] text-[11px] font-bold leading-tight text-[#e5e7eb] group-hover:text-[#1cfb8c]">
                            {it.nameVi}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((it) => {
                const tb = TIER_BADGE_VI[it.tier];
                return (
                  <button
                    key={it.itemId}
                    type="button"
                    onClick={() => openItemDetail(it.itemId, false)}
                    className="group flex flex-col justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] p-3.5 text-left transition hover:border-[#1cfb8c] hover:bg-[#12181b]"
                  >
                    <div className="flex w-full items-start gap-3">
                      <img
                        src={it.iconUrl}
                        alt={it.nameVi}
                        loading="lazy"
                        className="wrm2-bevel h-12 w-12 shrink-0 border border-[#43515a] bg-[#0c0f10] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-black uppercase text-white group-hover:text-[#1cfb8c]">
                            {it.nameVi}
                          </h3>
                          <span className="shrink-0 rounded border border-[#ffbc00]/40 bg-[#ffbc00]/10 px-1.5 py-0.5 font-mono text-[11px] font-black text-[#ffbc00]">
                            {it.cost}g
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1 font-mono">
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${tb.cls}`}
                          >
                            {tb.label}
                          </span>
                          <span className="inline-block rounded border border-[#263036] bg-[#0c0f10] px-1.5 py-0.5 text-[10px] text-[#7f8e95]">
                            {GROUP_LABEL_VI[it.group]}
                          </span>
                          {it.aramExclusive && (
                            <span className="inline-block rounded border border-[#a56cff]/45 bg-[#a56cff]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#a56cff]">
                              ARAM / AAA
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#60f0ff]">
                          <RichSkillText text={it.statsSummaryVi} skills={EMPTY_SKILLS} />
                        </p>
                      </div>
                    </div>
                    <div className="flex w-full items-center justify-between border-t border-[#263036]/80 pt-2 font-mono text-[11px] text-[#7f8e95]">
                      <span>
                        {it.buildFromIds.length > 0
                          ? `Ghép từ ${it.buildFromIds.length} mảnh`
                          : it.aramExclusive
                            ? 'Đồ đặc biệt ARAM / AAA'
                            : it.buildsIntoIds.length > 0
                              ? `Ghép lên ${it.buildsIntoIds.length} trang bị`
                              : 'Xem mô tả chi tiết'}
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-bold uppercase text-[#1cfb8c] transition group-hover:translate-x-0.5">
                        Chi tiết <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: TOÀN BỘ 55 NGỌC TÁI TỔ HỢP                         */}
      {/* ========================================================= */}
      {tab === 'runes' && (
        <div className="space-y-3">
          <div className="space-y-2.5 rounded border border-[#263036] bg-[#0e1214] p-3.5">
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
              <div className="relative max-w-md flex-1">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#1cfb8c]" />
                <input
                  type="text"
                  value={runeQuery}
                  onChange={(e) => setRuneQuery(e.target.value)}
                  placeholder="Tìm tên ngọc hoặc hiệu ứng (VD: Chinh Phục, lá chắn, tốc đánh)..."
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] py-2 pl-9 pr-3 font-mono text-xs text-white placeholder-[#536168] outline-none focus:border-[#1cfb8c]"
                />
              </div>
              <span className="font-mono text-xs text-[#7f8e95]">
                HIỂN THỊ {filteredRunes.length} / {encyclopedia.runes.length} VIÊN NGỌC
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono">
              {RUNE_TREE_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRuneTree(t.id)}
                  className={`rounded border px-2.5 py-1.5 text-xs font-bold uppercase transition ${
                    runeTree === t.id
                      ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                      : `bg-[#0c0f10] ${t.accent} hover:brightness-125`
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {RUNE_TREE_SECTIONS.map((treeSec) => {
              const treeRunes = filteredRunes.filter((r) => r.tree === treeSec.id);
              if (treeRunes.length === 0) return null;
              return (
                <section
                  key={treeSec.id}
                  className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]"
                >
                  <header className="wrm2-grid-header flex items-center justify-between gap-2 border-b border-[#263036] px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 bg-[#0c0f10] ${treeSec.borderCls} ${treeSec.textCls}`}
                      >
                        <RuneTreeIconSvg tree={treeSec.svgTree} className="h-4 w-4" />
                      </span>
                      <h2 className={`font-mono text-sm font-black uppercase tracking-wider ${treeSec.textCls}`}>
                        {treeSec.titleVi}
                      </h2>
                    </div>
                    <span className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-0.5 font-mono text-[11px] font-bold text-[#9ca8af]">
                      {treeRunes.length} NGỌC
                    </span>
                  </header>
                  <div className="grid grid-cols-2 gap-3 p-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {treeRunes.map((r) => {
                      const badge = RUNE_TREE_BADGE[r.tree];
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setSelectedRuneId(r.id)}
                          title={`${r.nameVi} — Bấm xem thông số chi tiết`}
                          className="group flex flex-col items-center gap-2 rounded border border-[#263036] bg-[#0c0f10] p-3 text-center transition hover:border-[#1cfb8c] hover:bg-[#11181c]"
                        >
                          <img
                            src={r.iconUrl}
                            alt={r.nameVi}
                            loading="lazy"
                            className={`h-14 w-14 rounded-full border-2 bg-[#0e1214] object-cover transition group-hover:scale-105 ${treeSec.borderCls}`}
                          />
                          <div className="w-full space-y-1">
                            <h3 className="line-clamp-2 text-xs font-black uppercase leading-tight text-white group-hover:text-[#1cfb8c]">
                              {r.nameVi}
                            </h3>
                            <div className="flex flex-wrap items-center justify-center gap-1 font-mono">
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] p-3.5">
            <div className="relative max-w-md flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#1cfb8c]" />
              <input
                type="text"
                value={spellQuery}
                onChange={(e) => setSpellQuery(e.target.value)}
                placeholder="Tìm phép bổ trợ (VD: Tốc Biến, Trừng Phạt, Kiệt Sức, Thanh Tẩy)..."
                className="w-full rounded border border-[#263036] bg-[#0c0f10] py-2 pl-9 pr-3 font-mono text-xs text-white placeholder-[#536168] outline-none focus:border-[#1cfb8c]"
              />
            </div>
            <span className="font-mono text-xs text-[#7f8e95]">
              {filteredSpells.length} PHÉP BỔ TRỢ
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredSpells.map((sp) => (
              <div
                key={sp.id}
                className="flex flex-col gap-2.5 rounded border border-[#263036] bg-[#0e1214] p-4 transition hover:border-[#1cfb8c]/70"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={sp.iconUrl}
                    alt={sp.nameVi}
                    className="h-14 w-14 shrink-0 rounded border border-[#43515a] bg-[#0c0f10] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-black uppercase text-white">{sp.nameVi}</h3>
                      <span className="rounded border border-[#ffbc00]/40 bg-[#ffbc00]/10 px-2 py-0.5 font-mono text-xs font-bold text-[#ffbc00]">
                        Hồi chiêu: {sp.cooldownSec}s
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] font-bold text-[#1cfb8c]">
                      {sp.modesVi}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#c9c9c9]">
                      <RichSkillText text={sp.summaryVi} skills={EMPTY_SKILLS} />
                    </p>
                  </div>
                </div>
                <div className="rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs text-[#c9c9c9]">
                  <strong className="font-mono uppercase text-[#ffbc00]">Khi nào nên cầm:</strong>{' '}
                  <RichSkillText text={sp.whenToPickVi} skills={EMPTY_SKILLS} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: PHỤ KIỆN / MẮT (TRINKETS) CHUẨN WR-META.COM/ITEMS  */}
      {/* ========================================================= */}
      {tab === 'trinkets' && (
        <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="wrm2-grid-header flex items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                KIỂM SOÁT TẦM NHÌN / PHỤ KIỆN
              </div>
              <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                Phụ Kiện Tốc Chiến <span className="text-[#1cfb8c]">(Trinkets)</span>
              </h2>
            </div>
            <span className="rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1 font-mono text-[11px] font-bold text-[#9ca8af]">
              {encyclopedia.trinkets?.length ?? 0} PHỤ KIỆN
            </span>
          </div>
          <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-3">
            {(encyclopedia.trinkets ?? []).map((tr) => (
              <article
                key={tr.id}
                className="flex flex-col gap-3 rounded border border-[#263036] bg-[#0c0f10] p-4 transition hover:border-[#1cfb8c]/70"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={tr.iconUrl}
                    alt={tr.nameVi}
                    className="wrm2-bevel h-14 w-14 shrink-0 border-2 border-[#60f0ff]/60 bg-[#0e1214] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-black uppercase text-white">{tr.nameVi}</h3>
                    <div className="mt-0.5 font-mono text-[10px] uppercase text-[#7f8e95]">
                      {tr.nameEn}
                    </div>
                    <span className="mt-1.5 inline-block rounded border border-[#60f0ff]/40 bg-[#60f0ff]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#60f0ff]">
                      Hồi chiêu: {tr.cooldownVi}
                    </span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#d7dfe3]">
                  <RichSkillText text={tr.descriptionVi} skills={EMPTY_SKILLS} />
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* TAB 5: THÔNG TIN CƠ BẢN GAME TỐC CHIẾN                    */}
      {/* ========================================================= */}
      {tab === 'basics' && (
        <div className="space-y-4">
          {encyclopedia.basics.map((section) => (
            <div
              key={section.id}
              className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]"
            >
              <div className="wrm2-grid-header flex items-start gap-2.5 border-b border-[#263036] px-4 py-3">
                {section.id === 'objective-timers' ? (
                  <Flame className="mt-0.5 h-5 w-5 shrink-0 text-[#ffbc00]" />
                ) : section.id === 'core-stats' ? (
                  <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#1cfb8c]" />
                ) : (
                  <BookMarked className="mt-0.5 h-5 w-5 shrink-0 text-[#60f0ff]" />
                )}
                <div>
                  <h2 className="text-sm font-black uppercase text-white sm:text-base">
                    {section.titleVi}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">{section.subtitleVi}</p>
                </div>
              </div>

              <div className="grid gap-3 p-4 md:grid-cols-2">
                {section.cards.map((card, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-[#263036] bg-[#0c0f10] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-mono text-xs font-black uppercase text-[#1cfb8c] sm:text-sm">
                        {card.titleVi}
                      </h3>
                      {card.badgeVi && (
                        <span className="rounded border border-[#60f0ff]/40 bg-[#60f0ff]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#60f0ff]">
                          {card.badgeVi}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-white">
                      {card.summaryVi}
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-[#7f8e95]">
                      {card.bulletsVi.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1cfb8c]" />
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-2 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={closeItemDetail}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded border border-[#1cfb8c]/55 bg-[#0e1214] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wrm2-grid-header flex items-center justify-between gap-3 border-b border-[#263036] px-4 py-3">
              <div className="flex items-center gap-2">
                {itemHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={goBackItem}
                    className="inline-flex items-center gap-1 rounded border border-[#263036] bg-[#0c0f10] px-2 py-1 font-mono text-xs font-bold text-[#c9c9c9] hover:border-[#1cfb8c] hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Quay lại
                  </button>
                )}
                <span className="font-mono text-xs font-black uppercase tracking-wider text-[#1cfb8c]">
                  Chi Tiết &amp; Công Thức Trang Bị
                </span>
              </div>
              <button
                type="button"
                onClick={closeItemDetail}
                className="rounded border border-[#263036] p-1 text-[#7f8e95] hover:border-[#1cfb8c] hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-4">
              <div className="flex items-start gap-3.5">
                <img
                  src={selectedItem.iconUrl}
                  alt={selectedItem.nameVi}
                  className="h-16 w-16 shrink-0 rounded border-2 border-[#1cfb8c]/55 bg-[#0c0f10] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-black uppercase text-white">{selectedItem.nameVi}</h2>
                    <span className="rounded border border-[#ffbc00]/50 bg-[#ffbc00]/15 px-3 py-1 font-mono text-sm font-black text-[#ffbc00]">
                      {selectedItem.cost} vàng
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono">
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-bold uppercase ${
                        TIER_BADGE_VI[selectedItem.tier].cls
                      }`}
                    >
                      {TIER_BADGE_VI[selectedItem.tier].label}
                    </span>
                    <span className="rounded border border-[#60f0ff]/40 bg-[#60f0ff]/10 px-2 py-0.5 text-[11px] font-bold text-[#60f0ff]">
                      Hệ: {GROUP_LABEL_VI[selectedItem.group]}
                    </span>
                    {selectedItem.aramExclusive ? (
                      <span className="rounded border border-[#a56cff]/45 bg-[#a56cff]/15 px-2 py-0.5 text-[11px] font-bold text-[#a56cff]">
                        Độc quyền ARAM / AAA ARAM
                      </span>
                    ) : (
                      <span className="rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-2 py-0.5 text-[11px] font-bold text-[#1cfb8c]">
                        Xếp Hạng &amp; ARAM
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded border border-[#1cfb8c]/35 bg-[#0c0f10] p-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1cfb8c]">
                  Chỉ số cộng thêm
                </div>
                <p className="mt-1 text-sm font-bold text-white">
                  <RichSkillText text={selectedItem.statsSummaryVi} skills={EMPTY_SKILLS} />
                </p>
              </div>

              <div className="space-y-2 rounded border border-[#263036] bg-[#0c0f10] p-3.5">
                <div className="font-mono text-xs font-black uppercase tracking-wider text-[#ffbc00]">
                  Nội tại &amp; Mô tả chi tiết
                </div>
                <ul className="space-y-2 text-xs leading-relaxed text-[#c9c9c9]">
                  {selectedItem.passivesVi.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1cfb8c]" />
                      <span>
                        <RichSkillText text={line} skills={EMPTY_SKILLS} />
                      </span>
                    </li>
                  ))}
                </ul>
                {selectedItem.wrmetaFormulaVi && (
                  <div className="mt-2 rounded border border-[#1cfb8c]/40 bg-[#0a1612] px-3 py-2 font-mono text-xs font-bold text-[#1cfb8c]">
                    <span className="uppercase text-[#60f0ff]">Thông số chi tiết Patch 7.3i: </span>
                    <RichSkillText text={selectedItem.wrmetaFormulaVi} skills={EMPTY_SKILLS} />
                  </div>
                )}
                {selectedItem.wrmetaTipsVi && (
                  <div className="mt-2 rounded border border-[#60f0ff]/35 bg-[#09181f] px-3 py-2 text-xs leading-relaxed text-[#e2eaee]">
                    <strong className="font-mono uppercase text-[#60f0ff]">MẸO SỬ DỤNG TRANG BỊ:</strong>{' '}
                    <RichSkillText text={selectedItem.wrmetaTipsVi} skills={EMPTY_SKILLS} />
                  </div>
                )}
                {selectedItem.counterTipVi && (
                  <div className="mt-2 rounded border border-[#ffbc00]/35 bg-[#ffbc00]/10 px-3 py-2 text-xs text-white">
                    <strong className="font-mono uppercase text-[#ffbc00]">Mẹo khắc chế:</strong>{' '}
                    <RichSkillText text={selectedItem.counterTipVi} skills={EMPTY_SKILLS} />
                  </div>
                )}
              </div>

              {selectedItem.buildFromIds.length === 0 && selectedItem.aramExclusive && (
                <div className="rounded border border-[#a56cff]/40 bg-[#a56cff]/10 px-3.5 py-2.5 text-xs font-semibold text-white">
                  Trang bị đặc biệt chế độ ARAM / AAA ARAM (mua hoặc nhận trực tiếp, không ghép từ mảnh nhỏ).
                </div>
              )}

              {selectedItem.buildFromIds.length > 0 && (
                <div className="space-y-2.5 rounded border border-[#263036] bg-[#0c0f10] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                    <span className="text-xs font-black uppercase tracking-wider text-[#1cfb8c]">
                      Công thức ghép đồ (Chạm từng mảnh để xem tiếp)
                    </span>
                    {typeof selectedItem.combineCost === 'number' && (
                      <span className="rounded border border-[#263036] bg-[#12181b] px-2 py-0.5 text-[11px] font-bold text-[#ffbc00]">
                        Tiền hợp thành: {selectedItem.combineCost}g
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
                            className="inline-flex items-center gap-2 rounded border border-[#263036] bg-[#0e1214] px-2.5 py-2 text-left transition hover:border-[#1cfb8c] hover:bg-[#12181b]"
                          >
                            <img
                              src={comp.iconUrl}
                              alt={comp.nameVi}
                              className="h-9 w-9 rounded border border-[#43515a] object-cover"
                            />
                            <div>
                              <div className="text-xs font-bold text-white">{comp.nameVi}</div>
                              <div className="font-mono text-[10px] font-bold text-[#ffbc00]">
                                {comp.cost}g
                              </div>
                            </div>
                          </button>
                          {idx < selectedItem.buildFromIds.length - 1 && (
                            <span className="font-mono text-sm font-black text-[#1cfb8c]">+</span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedItem.buildsIntoIds.length > 0 && (
                <div className="space-y-2.5 rounded border border-[#263036] bg-[#0c0f10] p-3.5">
                  <div className="font-mono text-xs font-black uppercase tracking-wider text-[#60f0ff]">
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
                          className="flex items-center gap-2.5 rounded border border-[#263036] bg-[#0e1214] p-2 text-left transition hover:border-[#60f0ff] hover:bg-[#12181b]"
                        >
                          <img
                            src={up.iconUrl}
                            alt={up.nameVi}
                            className="h-9 w-9 shrink-0 rounded border border-[#43515a] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-white">
                              {up.nameVi}
                            </div>
                            <div className="font-mono text-[10px] font-bold text-[#ffbc00]">
                              {up.cost}g · {GROUP_LABEL_VI[up.group]}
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
      {/* Modal Chi Tiết Ngọc Bổ Trợ (Chuẩn WR-Meta /items/ Runes, đóng bằng Escape) */}
      {selectedRune && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-2 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setSelectedRuneId(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded border border-[#1cfb8c]/55 bg-[#0e1214] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wrm2-grid-header flex items-center justify-between gap-3 border-b border-[#263036] px-4 py-3">
              <span className="font-mono text-xs font-black uppercase tracking-wider text-[#1cfb8c]">
                CHI TIẾT NGỌC BỔ TRỢ
              </span>
              <button
                type="button"
                onClick={() => setSelectedRuneId(null)}
                className="rounded border border-[#263036] p-1 text-[#7f8e95] hover:border-[#1cfb8c] hover:text-white"
                aria-label="Đóng chi tiết ngọc"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={selectedRune.iconUrl}
                  alt={selectedRune.nameVi}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-[#1cfb8c]/70 bg-[#0c0f10] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-black uppercase text-white">{selectedRune.nameVi}</h2>
                  <div className="mt-1 flex flex-wrap gap-1.5 font-mono">
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        RUNE_TREE_BADGE[selectedRune.tree].cls
                      }`}
                    >
                      {RUNE_TREE_BADGE[selectedRune.tree].label}
                    </span>
                    <span className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-0.5 text-[10px] text-[#9ca8af]">
                      {selectedRune.slotLabelVi}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 rounded border border-[#263036] bg-[#0c0f10] p-3.5">
                <p className="text-sm font-bold text-white">
                  <RichSkillText text={selectedRune.summaryVi} skills={EMPTY_SKILLS} />
                </p>
                <p className="text-xs leading-relaxed text-[#d7dfe3]">
                  <RichSkillText text={selectedRune.detailVi} skills={EMPTY_SKILLS} />
                </p>
              </div>

              {selectedRune.wrmetaFormulaVi && (
                <div className="rounded border border-[#1cfb8c]/40 bg-[#0a1612] px-3.5 py-2.5 font-mono text-xs font-bold text-[#1cfb8c]">
                  <span className="uppercase text-[#60f0ff]">Thông số Patch 7.3i: </span>
                  <RichSkillText text={selectedRune.wrmetaFormulaVi} skills={EMPTY_SKILLS} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
