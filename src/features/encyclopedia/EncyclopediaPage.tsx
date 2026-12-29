import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  Flame,
  Search,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import type {
  EncyclopediaItemGroup,
  EncyclopediaRuneTree,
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

export const EncyclopediaPage: React.FC = () => {
  const { encyclopedia } = useAppData();

  const [tab, setTab] = useState<EncyclopediaTab>('items');
  const [itemTier, setItemTier] = useState<ItemFingerprintTier | 'all'>('completed');
  const [itemGroup, setItemGroup] = useState<EncyclopediaItemGroup | 'all'>('all');
  const [itemQuery, setItemQuery] = useState('');

  const [runeTree, setRuneTree] = useState<EncyclopediaRuneTree | 'all'>('all');
  const [runeQuery, setRuneQuery] = useState('');

  const [spellQuery, setSpellQuery] = useState('');

  const filteredItems = useMemo(() => {
    if (!encyclopedia) return [];
    return filterEncyclopediaItems(encyclopedia.items, {
      tier: itemTier,
      group: itemGroup,
      query: itemQuery,
    });
  }, [encyclopedia, itemTier, itemGroup, itemQuery]);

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
                Hiển thị {filteredItems.length} / {encyclopedia.items.length} trang bị
              </span>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((it) => {
              const tb = TIER_BADGE_VI[it.tier];
              return (
                <div
                  key={it.itemId}
                  className="flex flex-col justify-between gap-2 rounded-2xl border border-slate-800 bg-[#0d1526] p-3.5 transition hover:border-amber-400/40"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={it.iconUrl}
                      alt={it.nameVi}
                      loading="lazy"
                      className="h-12 w-12 shrink-0 rounded-xl border border-amber-400/35 bg-slate-950 object-cover shadow-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-white">{it.nameVi}</h3>
                        <span className="shrink-0 rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-300">
                          {it.cost}g
                        </span>
                      </div>
                      <span
                        className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold ${tb.cls}`}
                      >
                        {tb.label}
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-teal-200/90">
                        {it.statsSummaryVi}
                      </p>
                    </div>
                  </div>
                  {it.counterTipVi && (
                    <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-2.5 py-1.5 text-[11px] text-amber-100/90">
                      <strong className="text-amber-300">Mẹo dùng:</strong> {it.counterTipVi}
                    </div>
                  )}
                </div>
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
    </div>
  );
};
