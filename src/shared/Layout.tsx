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
  { to: '/meta', label: 'Meta & Độc Lạ', shortLabel: 'Meta', icon: Flame, end: false },
  { to: '/tuong', label: 'Dạy Chơi Tướng', shortLabel: 'Tướng', icon: BookOpen, end: false },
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
    <div className="min-h-screen bg-[#090d16] text-slate-100 pb-20 md:pb-8">
      {/* Header cố định trên cùng */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090d16]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:px-5">
          {/* Logo thương hiệu */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img src="./icon.svg" alt="HALODAE WR" className="h-9 w-9 rounded-lg shadow-sm" />
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-teal-300 bg-clip-text text-base font-extrabold tracking-tight text-transparent sm:text-lg">
                  HALODAE WR
                </span>
                {syncStatus?.patch && (
                  <span className="hidden rounded-md border border-teal-400/30 bg-teal-400/10 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300 sm:inline-block">
                    Bản {syncStatus.patch}
                  </span>
                )}
              </div>
              <p className="hidden text-[11px] text-slate-400 lg:block">
                Nghiên cứu sâu Meta & Trợ lý Tốc Chiến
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
                  `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/35'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Ô tìm nhanh toàn cục (Tướng & Đồ có dấu / không dấu) */}
          <div className="relative ml-auto flex-1 max-w-xs sm:max-w-sm">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm nhanh tướng, trang bị..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-900/90 py-2 pl-9 pr-8 text-sm text-slate-100 placeholder-slate-400 outline-none transition focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20"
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
              <div className="absolute right-0 left-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-slate-700/90 bg-[#0f1626] shadow-2xl">
                {searchResults.champions.length === 0 && searchResults.items.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-400">
                    Không tìm thấy tướng hoặc trang bị khớp "{query}".
                  </div>
                ) : (
                  <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/80">
                    {searchResults.champions.length > 0 && (
                      <div className="p-2">
                        <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Tướng (Mở dạy chơi 30 giây)
                        </div>
                        {searchResults.champions.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onMouseDown={() => {
                              setQuery('');
                              navigate(`/tuong/${c.id}`);
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-slate-800/90"
                          >
                            <ChampionAvatar champion={c} size="xs" />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-white">
                                {c.nameVi}
                              </div>
                              <div className="truncate text-[11px] text-slate-400">
                                {c.primaryLanes.map((l) => LANE_MAP_VI[l]).join(' · ')}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.items.length > 0 && (
                      <div className="p-2">
                        <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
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
                            className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-slate-800/90"
                          >
                            {it.iconUrl && (
                              <img
                                src={it.iconUrl}
                                alt={it.nameVi}
                                className="h-7 w-7 shrink-0 rounded-lg border border-amber-400/35 object-cover"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
                                <span className="truncate">{it.nameVi}</span>
                                <span className="text-[11px] text-slate-400">{it.cost} vàng</span>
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

          {/* Nút mở Bảng Góp Ý giữa màn hình (mọi trang - A1) */}
          <button
            type="button"
            onClick={() => openFeedbackModal()}
            title="Mở bảng góp ý sau trận gửi về Server"
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-400/50 bg-indigo-500/15 px-2.5 py-2 text-xs font-bold text-indigo-200 transition hover:bg-indigo-500/25 hover:text-white"
          >
            <MessageSquarePlus className="h-4 w-4 text-indigo-300" />
            <span className="hidden lg:inline">Góp ý</span>
          </button>

          {/* Nút Trung Tâm Đồng Bộ */}
          <NavLink
            to="/dong-bo"
            title="Trung tâm đồng bộ 3 nguồn & Sao lưu"
            className={({ isActive }) =>
              `relative flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'border-teal-400/50 bg-teal-400/15 text-teal-300'
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
              }`
            }
          >
            <RefreshCw className="h-4 w-4" />
            <span className="hidden lg:inline">Đồng bộ</span>
            <span
              className={`h-2 w-2 rounded-full ${
                hasErrorSource ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
            />
          </NavLink>
        </div>
      </header>

      {/* Nội dung trang chính */}
      <main className="mx-auto max-w-7xl px-3 py-4 sm:px-5 sm:py-6">{children}</main>

      {/* Modal Góp Ý Sau Trận toàn cục nổi giữa màn hình (A1 & C10) */}
      <PostMatchFeedbackBox
        open={feedbackModalOpen}
        onClose={closeFeedbackModal}
        currentMatchId={feedbackModalContext.matchId}
        presetId={feedbackModalContext.presetId}
      />

      {/* Thanh điều hướng đáy cố định cho Điện thoại */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/90 bg-[#0b101d]/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5 gap-1 px-1 py-1.5">
          {NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  isActive
                    ? 'bg-amber-400/15 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{shortLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};
