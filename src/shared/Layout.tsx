import React, { useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookMarked,
  BookOpen,
  ChevronRight,
  Dices,
  Flame,
  Menu,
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

interface SidebarNavItem {
  to: string;
  label: string;
  shortLabel: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  end: boolean;
}

const DISCOVER_ITEMS: SidebarNavItem[] = [
  { to: '/', label: 'Vào Trận', shortLabel: 'Vào Trận', badge: 'LIVE', icon: Swords, end: true },
  { to: '/tuong', label: 'Hướng Dẫn Tướng', shortLabel: 'Tướng', icon: BookOpen, end: false },
  { to: '/bach-khoa', label: 'Bách Khoa', shortLabel: 'Bách Khoa', icon: BookMarked, end: false },
];

const RANKED_TOOL_ITEMS: SidebarNavItem[] = [
  { to: '/meta', label: 'Meta & Xếp Hạng', shortLabel: 'Meta', badge: 'TIER', icon: Flame, end: false },
  { to: '/random', label: 'Giải Trí Random', shortLabel: 'Random', icon: Dices, end: false },
  { to: '/dong-bo', label: 'Đồng Bộ Dữ Liệu', shortLabel: 'Đồng Bộ', icon: RefreshCw, end: false },
];

const MOBILE_NAV_ITEMS: SidebarNavItem[] = [
  DISCOVER_ITEMS[0],
  RANKED_TOOL_ITEMS[0],
  DISCOVER_ITEMS[1],
  DISCOVER_ITEMS[2],
  RANKED_TOOL_ITEMS[1],
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    dictionary,
    championMap,
    syncStatus,
    feedbackModalOpen,
    feedbackModalContext,
    openFeedbackModal,
    closeFeedbackModal,
  } = useAppData();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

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

  const breadcrumbs = useMemo(() => {
    const p = location.pathname;
    if (p === '/' || p === '/trong-tran') {
      return [{ label: 'TRỢ LÝ VÀO TRẬN' }];
    }
    if (p.startsWith('/meta')) {
      return [{ label: 'META & XẾP HẠNG' }];
    }
    if (p.startsWith('/tuong/')) {
      const cid = p.replace('/tuong/', '').split('/')[0];
      const champ = cid ? championMap.get(cid) : undefined;
      return [
        { label: 'HƯỚNG DẪN TƯỚNG', to: '/tuong' },
        { label: (champ?.nameVi ?? cid).toUpperCase() },
      ];
    }
    if (p.startsWith('/tuong')) {
      return [{ label: 'HƯỚNG DẪN TƯỚNG' }];
    }
    if (p.startsWith('/bach-khoa')) {
      return [{ label: 'BÁCH KHOA TRANG BỊ & NGỌC' }];
    }
    if (p.startsWith('/random')) {
      return [{ label: 'GIẢI TRÍ RANDOM' }];
    }
    if (p.startsWith('/dong-bo')) {
      return [{ label: 'TRUNG TÂM ĐỒNG BỘ' }];
    }
    return [{ label: 'TỔNG QUAN' }];
  }, [location.pathname, championMap]);

  const renderSidebarLinks = (items: SidebarNavItem[], closeDrawer?: boolean) =>
    items.map(({ to, label, badge, icon: Icon, end }) => (
      <NavLink
        key={to}
        to={to}
        end={end}
        onClick={() => {
          if (closeDrawer) setMobileMenuOpen(false);
        }}
        className={({ isActive }) =>
          `group relative flex items-center justify-between gap-2 rounded px-3 py-2 font-mono text-xs font-bold tracking-wide transition ${
            isActive
              ? 'border border-[#1cfb8c]/45 bg-[#1cfb8c]/12 text-[#1cfb8c] shadow-[inset_3px_0_0_#1cfb8c]'
              : 'border border-transparent text-[#c9c9c9] hover:border-[#263036] hover:bg-[#12181b] hover:text-white'
          }`
        }
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate">{label}</span>
        </span>
        {badge && (
          <span className="shrink-0 rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-1.5 py-0.5 text-[9px] font-black uppercase text-[#1cfb8c]">
            {badge}
          </span>
        )}
      </NavLink>
    ));

  return (
    <div className="min-h-screen bg-[#0c0f10] pb-20 text-[#c9c9c9] lg:pb-8">
      {/* =================================================================== */}
      {/* SIDEBAR DỌC CỐ ĐỊNH BÊN TRÁI CHUẨN WR-META.COM + ĐƯỜNG RAY NEON     */}
      {/* =================================================================== */}
      <aside
        aria-label="Điều hướng chính HALODAE WR"
        className="fixed inset-y-0 left-0 z-40 hidden w-[232px] flex-col bg-[#0a0e13] lg:flex"
      >
        {/* Đường ray neon xanh phát sáng chạy dọc rìa phải Sidebar */}
        <div
          aria-hidden="true"
          className="wrm2-sidebar-rail pointer-events-none absolute inset-y-0 right-0 w-[2px]"
        />

        {/* Logo thương hiệu */}
        <div className="flex h-14 items-center justify-between border-b border-[#263036] bg-[#0c0f10] px-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="./icon.svg"
              alt="HALODAE WR"
              className="h-8 w-8 rounded border border-[#1cfb8c]/55 bg-[#0c0f10]"
            />
            <div className="leading-tight">
              <div className="flex items-center gap-1">
                <span className="font-mono text-sm font-black tracking-wider text-white">
                  HALODAE<span className="text-[#1cfb8c]">WR</span>
                </span>
              </div>
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#7f8e95]">
                TỐC CHIẾN HUD
              </p>
            </div>
          </Link>
          <span className="rounded border border-[#34f5a1]/45 bg-[#34f5a1]/10 px-1.5 py-0.5 font-mono text-[9px] font-black text-[#34f5a1]">
            VN
          </span>
        </div>

        {/* Các nhóm mục điều hướng */}
        <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
              KHÁM PHÁ
            </div>
            <nav className="space-y-1">{renderSidebarLinks(DISCOVER_ITEMS)}</nav>
          </div>

          <div className="space-y-1">
            <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
              XẾP HẠNG &amp; CÔNG CỤ
            </div>
            <nav className="space-y-1">{renderSidebarLinks(RANKED_TOOL_ITEMS)}</nav>
          </div>
        </div>

        {/* Đáy Sidebar: Góp ý & trạng thái kho dữ liệu */}
        <div className="space-y-2 border-t border-[#263036] bg-[#0c0f10] p-3">
          <button
            type="button"
            onClick={() => openFeedbackModal()}
            className="flex w-full items-center justify-center gap-2 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#1cfb8c] transition hover:bg-[#1cfb8c]/20"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Góp ý sau trận</span>
          </button>

          <div className="flex items-center justify-between rounded border border-[#263036] bg-[#0e1214] px-2.5 py-1.5 font-mono text-[10px]">
            <span className="text-[#7f8e95]">KHO DỮ LIỆU</span>
            <span
              className={`flex items-center gap-1.5 font-bold ${
                hasErrorSource ? 'text-[#ffbc00]' : 'text-[#1cfb8c]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  hasErrorSource ? 'bg-[#ffbc00]' : 'bg-[#1cfb8c]'
                }`}
              />
              {hasErrorSource ? 'CẦN KIỂM TRA' : 'SẴN SÀNG'}
            </span>
          </div>
        </div>
      </aside>

      {/* =================================================================== */}
      {/* DRAWER TRƯỢT CHO ĐIỆN THOẠI / TABLET (< lg)                         */}
      {/* =================================================================== */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-64 max-w-[82vw] flex-col border-r border-[#1cfb8c]/45 bg-[#0a0e13]">
            <div className="flex h-14 items-center justify-between border-b border-[#263036] px-4">
              <span className="font-mono text-sm font-black tracking-wider text-white">
                HALODAE<span className="text-[#1cfb8c]">WR</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Đóng menu"
                className="rounded border border-[#263036] p-1 text-[#7f8e95] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
              <div className="space-y-1">
                <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                  KHÁM PHÁ
                </div>
                {renderSidebarLinks(DISCOVER_ITEMS, true)}
              </div>
              <div className="space-y-1">
                <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                  XẾP HẠNG &amp; CÔNG CỤ
                </div>
                {renderSidebarLinks(RANKED_TOOL_ITEMS, true)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* KHUNG PHẢI: TOP UTILITY BAR MẢNH + NỘI DUNG CHÍNH                   */}
      {/* =================================================================== */}
      <div className="lg:pl-[232px]">
        <header className="sticky top-0 z-30 border-b border-[#263036] bg-[#0c0f10]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1360px] items-center gap-3 px-3 sm:px-6">
            {/* Nút mở drawer trên mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c] hover:text-[#1cfb8c] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Logo rút gọn trên mobile */}
            <Link to="/" className="flex shrink-0 items-center gap-2 lg:hidden">
              <img
                src="./icon.svg"
                alt="HALODAE WR"
                className="h-7 w-7 rounded border border-[#1cfb8c]/50"
              />
              <span className="font-mono text-sm font-black tracking-wider text-white">
                HALODAE<span className="text-[#1cfb8c]">WR</span>
              </span>
            </Link>

            {/* Breadcrumb đường dẫn chuẩn WR-Meta (desktop) */}
            <div className="hidden min-w-0 items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#7f8e95] lg:flex">
              <Link to="/" className="text-[#536168] hover:text-[#1cfb8c]">
                HALODAE-WR
              </Link>
              {breadcrumbs.map((crumb, i) => (
                <React.Fragment key={`${crumb.label}-${i}`}>
                  <ChevronRight className="h-3.5 w-3.5 text-[#43515a]" />
                  {crumb.to ? (
                    <Link to={crumb.to} className="text-[#7f8e95] hover:text-[#1cfb8c]">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="truncate text-white">{crumb.label}</span>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Ô tìm nhanh toàn cục bên phải */}
            <div className="relative ml-auto max-w-xs flex-1 sm:max-w-sm">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#1cfb8c]" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setTimeout(() => setFocused(false), 180)}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm nhanh tướng, trang bị..."
                  className="w-full rounded border border-[#263036] bg-[#0e1214] py-1.5 pl-9 pr-8 font-mono text-xs text-white placeholder-[#536168] outline-none transition focus:border-[#1cfb8c]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 text-[#7f8e95] hover:text-white"
                    aria-label="Xóa tìm kiếm"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {focused && query.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded border border-[#263036] bg-[#0e1214] shadow-2xl">
                  {searchResults.champions.length === 0 && searchResults.items.length === 0 ? (
                    <div className="px-4 py-3 font-mono text-xs text-[#7f8e95]">
                      Không tìm thấy tướng hoặc trang bị khớp &quot;{query}&quot;.
                    </div>
                  ) : (
                    <div className="max-h-96 divide-y divide-[#263036] overflow-y-auto">
                      {searchResults.champions.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1cfb8c]">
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
                              className="flex w-full items-center gap-2.5 rounded px-2 py-1.5 text-left hover:bg-[#12181b]"
                            >
                              <ChampionAvatar champion={c} size="xs" />
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-bold uppercase text-white">
                                  {c.nameVi}
                                </div>
                                <div className="truncate font-mono text-[10px] text-[#7f8e95]">
                                  {c.primaryLanes.map((l) => LANE_MAP_VI[l]).join(' · ')}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.items.length > 0 && (
                        <div className="p-2">
                          <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#ffbc00]">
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
                              className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left hover:bg-[#12181b]"
                            >
                              {it.iconUrl && (
                                <img
                                  src={it.iconUrl}
                                  alt={it.nameVi}
                                  className="h-7 w-7 shrink-0 rounded border border-[#263036] object-cover"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between text-xs font-semibold text-white">
                                  <span className="truncate">{it.nameVi}</span>
                                  <span className="font-mono text-[11px] text-[#ffbc00]">
                                    {it.cost}g
                                  </span>
                                </div>
                                <p className="truncate text-[11px] text-[#7f8e95]">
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

            {/* Nút Góp ý nhanh */}
            <button
              type="button"
              onClick={() => openFeedbackModal()}
              title="Mở bảng góp ý sau trận"
              className="flex shrink-0 items-center gap-1.5 rounded border border-[#263036] bg-[#0e1214] px-2.5 py-1.5 font-mono text-xs font-bold text-[#c9c9c9] transition hover:border-[#1cfb8c] hover:text-[#1cfb8c]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 text-[#1cfb8c]" />
              <span className="hidden sm:inline">Góp ý</span>
            </button>

            {/* Nút Đồng bộ nhanh */}
            <NavLink
              to="/dong-bo"
              title="Trung tâm đồng bộ dữ liệu"
              className={({ isActive }) =>
                `relative flex shrink-0 items-center gap-1.5 rounded border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                  isActive
                    ? 'border-[#1cfb8c]/60 bg-[#1cfb8c]/15 text-[#1cfb8c]'
                    : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#43515a] hover:text-white'
                }`
              }
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đồng bộ</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  hasErrorSource ? 'bg-[#ffbc00]' : 'bg-[#1cfb8c]'
                }`}
              />
            </NavLink>
          </div>
        </header>

        {/* Nội dung trang chính */}
        <main className="mx-auto max-w-[1360px] px-3 py-4 sm:px-6 sm:py-6">{children}</main>
      </div>

      {/* Modal Góp Ý Sau Trận toàn cục */}
      <PostMatchFeedbackBox
        open={feedbackModalOpen}
        onClose={closeFeedbackModal}
        currentMatchId={feedbackModalContext.matchId}
        presetId={feedbackModalContext.presetId}
      />

      {/* Thanh điều hướng đáy cố định cho Điện thoại (< lg) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#263036] bg-[#0a0e13]/95 backdrop-blur-md lg:hidden">
        <div className="grid grid-cols-5 gap-1 px-1 py-1.5">
          {MOBILE_NAV_ITEMS.map(({ to, shortLabel, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded py-1 font-mono text-[10px] font-bold uppercase ${
                  isActive ? 'bg-[#1cfb8c]/15 text-[#1cfb8c]' : 'text-[#7f8e95]'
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
