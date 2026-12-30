import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookMarked,
  BookOpen,
  Dices,
  Flame,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Swords,
  X,
} from 'lucide-react';
import { useAppData } from './DataContext.tsx';
import { searchChampions, searchItems } from '../core/search/index.ts';
import { ChampionAvatar } from './ChampionAvatar.tsx';
import { LANE_MAP_VI } from './constants-vi.ts';
import { PostMatchFeedbackBox } from '../features/match-assistant/PostMatchFeedbackBox.tsx';

const NAV_ITEMS = [
  { to: '/', label: 'Vào Trận', shortLabel: 'Vào Trận', icon: Swords, end: true },
  { to: '/meta', label: 'Meta', shortLabel: 'Meta', icon: Flame, end: false },
  { to: '/tuong', label: 'Hướng Dẫn Tướng', shortLabel: 'Tướng', icon: BookOpen, end: false },
  { to: '/bach-khoa', label: 'Bách Khoa', shortLabel: 'Bách Khoa', icon: BookMarked, end: false },
  { to: '/random', label: 'Random', shortLabel: 'Random', icon: Dices, end: false },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    dictionary,
    syncStatus,
    feedbackModalOpen,
    feedbackModalContext,
    openFeedbackModal,
    closeFeedbackModal,
  } = useAppData();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const searchResults = useMemo(() => {
    if (!dictionary || !query.trim()) return { champions: [], items: [] };
    return {
      champions: searchChampions(dictionary.champions, query).slice(0, 6),
      items: searchItems(dictionary.items, query).slice(0, 4),
    };
  }, [dictionary, query]);

  const hasErrorSource = syncStatus
    ? Object.values(syncStatus.sources).some((s) => s.status === 'error')
    : false;

  return (
    <div className="min-h-screen bg-[#0a0e13] pb-20 text-slate-100 md:pb-8">
      {/* Header cố định phong cách WR-Meta Tactical Dark */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0e13]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:px-5">
          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img src="./icon.svg" alt="HALODAE WR" className="h-9 w-9 rounded border border-[#34f5a1]/40" />
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-base font-black tracking-wider text-white sm:text-lg">
                  HALODAE <span className="text-[#34f5a1]">WR</span>
                </span>
                {syncStatus?.patch && (
                  <span className="hidden rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#34f5a1] sm:inline-block">
                    Bản {syncStatus.patch}
                  </span>
                )}
              </div>
              <p className="hidden font-mono text-[10px] uppercase tracking-wider text-slate-400 lg:block">
                Wild Rift Build &amp; Match Guide
              </p>
            </div>
          </Link>

          {/* Điều hướng trên máy tính */}
          <nav className="ml-2 hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded border px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wide transition ${
                    isActive
                      ? 'border-[#34f5a1]/60 bg-[#34f5a1]/15 text-[#34f5a1]'
                      : 'border-transparent text-slate-300 hover:border-white/10 hover:bg-[#0e141b] hover:text-white'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Ô tìm nhanh toàn cục */}
          <div className="relative ml-auto max-w-xs flex-1 sm:max-w-sm">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm nhanh tướng, trang bị..."
                className="w-full rounded border border-white/15 bg-[#0e141b] py-1.5 pl-9 pr-8 text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-[#34f5a1]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 text-slate-400 hover:text-white"
                  aria-label="Xóa tìm kiếm"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {focused && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-white/15 bg-[#0e141b] shadow-2xl">
                {searchResults.champions.length === 0 && searchResults.items.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-400">
                    Không tìm thấy tướng hoặc trang bị khớp &quot;{query}&quot;.
                  </div>
                ) : (
                  <div className="max-h-96 divide-y divide-white/10 overflow-y-auto">
                    {searchResults.champions.length > 0 && (
                      <div className="p-2">
                        <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#34f5a1]">
                          Tướng
                        </div>
                        {searchResults.champions.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onMouseDown={() => {
                              setQuery('');
                              navigate(`/tuong/${c.id}`);
                            }}
                            className="flex w-full items-center gap-2.5 rounded px-2 py-1.5 text-left hover:bg-white/5"
                          >
                            <ChampionAvatar champion={c} size="xs" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-bold uppercase text-white">
                                {c.nameVi}
                              </div>
                              <div className="truncate font-mono text-[10px] text-slate-400">
                                {c.primaryLanes.map((l) => LANE_MAP_VI[l]).join(' · ')}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.items.length > 0 && (
                      <div className="p-2">
                        <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Trang bị
                        </div>
                        {searchResults.items.map((it) => (
                          <button
                            key={it.id}
                            type="button"
                            onMouseDown={() => {
                              setQuery('');
                              navigate(`/bach-khoa?item=${encodeURIComponent(it.id)}`);
                            }}
                            className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-white/5"
                          >
                            {it.iconUrl && (
                              <img
                                src={it.iconUrl}
                                alt={it.nameVi}
                                className="h-7 w-7 shrink-0 rounded border border-white/15 object-cover"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between text-xs font-semibold text-white">
                                <span className="truncate">{it.nameVi}</span>
                                <span className="font-mono text-[11px] text-amber-300">
                                  {it.cost}g
                                </span>
                              </div>
                              <p className="truncate text-[11px] text-slate-400">
                                {it.statsSummaryVi}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Nút mở Bảng Góp Ý */}
          <button
            type="button"
            onClick={() => openFeedbackModal()}
            title="Mở bảng góp ý sau trận"
            className="flex shrink-0 items-center gap-1.5 rounded border border-white/15 bg-[#0e141b] px-2.5 py-1.5 font-mono text-xs font-bold text-slate-200 transition hover:border-[#34f5a1] hover:text-[#34f5a1]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5 text-[#34f5a1]" />
            <span className="hidden lg:inline">Góp ý</span>
          </button>

          {/* Nút Đồng Bộ */}
          <NavLink
            to="/dong-bo"
            title="Trung tâm đồng bộ dữ liệu"
            className={({ isActive }) =>
              `relative flex shrink-0 items-center gap-1.5 rounded border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                isActive
                  ? 'border-[#34f5a1]/60 bg-[#34f5a1]/15 text-[#34f5a1]'
                  : 'border-white/15 bg-[#0e141b] text-slate-300 hover:border-white/30 hover:text-white'
              }`
            }
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Đồng bộ</span>
            <span
              className={`h-2 w-2 rounded-full ${
                hasErrorSource ? 'bg-amber-400' : 'bg-[#34f5a1]'
              }`}
            />
          </NavLink>
        </div>
      </header>

      {/* Nội dung trang chính */}
      <main className="mx-auto max-w-7xl px-3 py-4 sm:px-5 sm:py-6">{children}</main>

      {/* Modal Góp Ý Sau Trận toàn cục */}
      <PostMatchFeedbackBox
        open={feedbackModalOpen}
        onClose={closeFeedbackModal}
        currentMatchId={feedbackModalContext.matchId}
        presetId={feedbackModalContext.presetId}
      />

      {/* Thanh điều hướng đáy cố định cho Điện thoại */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0a0e13]/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 gap-1 px-1 py-1.5">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded py-1 font-mono text-[10px] font-bold uppercase ${
                  isActive ? 'bg-[#34f5a1]/15 text-[#34f5a1]' : 'text-slate-400'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{shortLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};
