import React, { useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Dices,
  History,
  LineChart,
  ListOrdered,
  Menu,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Shuffle,
  Swords,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import type { ChampionRole } from '../core/types/index.ts';
import { useAppData } from './DataContext.tsx';
import { searchChampions, searchItems } from '../core/search/index.ts';
import { ChampionAvatar } from './ChampionAvatar.tsx';
import { LANE_MAP_VI } from './constants-vi.ts';
import { RoleIconSvg, WrMetaUiIcon } from './WrMetaIcons.tsx';
import { PostMatchFeedbackBox } from '../features/match-assistant/PostMatchFeedbackBox.tsx';

interface SidebarNavItem {
  to: string;
  label: string;
  shortLabel: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  wrmetaIcon?: string;
  end: boolean;
  hidden?: boolean;
}

const CHAMPION_ROLE_SUBITEMS: Array<{ role: ChampionRole; label: string }> = [
  { role: 'assassin', label: 'Sát Thủ' },
  { role: 'fighter', label: 'Đấu Sĩ' },
  { role: 'mage', label: 'Pháp Sư' },
  { role: 'marksman', label: 'Xạ Thủ' },
  { role: 'support', label: 'Hỗ Trợ' },
  { role: 'tank', label: 'Đỡ Đòn' },
];

const RANKED_TOOL_ITEMS: SidebarNavItem[] = [
  { to: '/meta', label: 'Bảng Xếp Hạng', shortLabel: 'Xếp Hạng', badge: 'TIER', icon: Trophy, wrmetaIcon: 'fa-trophy-alt', end: false },
  { to: '/ranked-tools/tier-maker', label: 'Tự Xếp Hạng', shortLabel: 'Tự Xếp', icon: ListOrdered, wrmetaIcon: 'list', end: false, hidden: true },
  { to: '/ranked-tools/meta-trends', label: 'Xu Hướng Meta', shortLabel: 'Xu Hướng', badge: 'MỚI', icon: Shuffle, wrmetaIcon: 'random-solid', end: false },
  { to: '/ranked-tools/meta-shift', label: 'Biến Động Bậc', shortLabel: 'Biến Động', icon: History, wrmetaIcon: 'history', end: false },
  { to: '/ranked-tools/matchup-prediction', label: 'Dự Đoán Kèo 5v5', shortLabel: 'Kèo 5v5', icon: Swords, wrmetaIcon: 'draft', end: false },
  { to: '/ranked-tools/analytics', label: 'Phân Tích & So Sánh', shortLabel: 'Phân Tích', icon: LineChart, wrmetaIcon: 'fa-user-chart', end: false },
  { to: '/ranked-tools/statistics', label: 'Bảng Thống Kê', shortLabel: 'Thống Kê', icon: BarChart3, wrmetaIcon: 'fa-analytics', end: false },
  { to: '/ranked-tools/top-meta', label: 'Top Meta', shortLabel: 'Top Meta', icon: Zap, wrmetaIcon: 'bolt', end: false },
  { to: '/ranked-tools/timing-map', label: 'Bản Đồ Mục Tiêu', shortLabel: 'Bản Đồ', icon: Clock, wrmetaIcon: 'clock', end: false },
];

const COMMUNITY_TOOL_ITEMS: SidebarNavItem[] = [
  { to: '/cong-dong/builds', label: 'Build Cộng Đồng', shortLabel: 'Builds', badge: 'MỚI', icon: BookOpen, wrmetaIcon: 'community-builds', end: false },
  { to: '/cong-dong/khac-che', label: 'Khắc Chế Cộng Đồng', shortLabel: 'Khắc Chế', icon: Swords, wrmetaIcon: 'fa-comments', end: false },
];

const UTILITY_TOOL_ITEMS: SidebarNavItem[] = [
  { to: '/random', label: 'Giải Trí Random', shortLabel: 'Random', icon: Dices, end: false },
  { to: '/dong-bo', label: 'Đồng Bộ Dữ Liệu', shortLabel: 'Đồng Bộ', icon: RefreshCw, end: false },
];

const MOBILE_NAV_ITEMS: SidebarNavItem[] = [
  { to: '/', label: 'Vào Trận', shortLabel: 'Vào Trận', icon: Swords, end: true },
  RANKED_TOOL_ITEMS[0],
  { to: '/tuong', label: 'Hướng Dẫn Tướng', shortLabel: 'Tướng', icon: BookOpen, end: false },
  { to: '/bach-khoa', label: 'Bách Khoa', shortLabel: 'Bách Khoa', icon: BookMarked, end: false },
  UTILITY_TOOL_ITEMS[0],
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
  const [championsOpen, setChampionsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1280 : false,
  );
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

  const activeRoleQuery = useMemo(() => {
    const sp = new URLSearchParams(location.search);
    return sp.get('role');
  }, [location.search]);

  const breadcrumbs = useMemo(() => {
    const p = location.pathname;
    if (p === '/' || p === '/trong-tran') {
      return [{ label: 'TRỢ LÝ VÀO TRẬN' }];
    }
    if (p.startsWith('/meta')) {
      return [{ label: 'BẢNG XẾP HẠNG META' }];
    }
    if (p.startsWith('/ranked-tools')) {
      return [{ label: 'CÔNG CỤ XẾP HẠNG' }];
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
    if (p.startsWith('/cong-dong/builds')) {
      return [{ label: 'CỘNG ĐỒNG' }, { label: 'BUILD CỘNG ĐỒNG' }];
    }
    if (p.startsWith('/cong-dong/khac-che')) {
      return [{ label: 'CỘNG ĐỒNG' }, { label: 'KHẮC CHẾ CỘNG ĐỒNG' }];
    }
    if (p.startsWith('/random')) {
      return [{ label: 'GIẢI TRÍ RANDOM' }];
    }
    if (p.startsWith('/dong-bo')) {
      return [{ label: 'TRUNG TÂM ĐỒNG BỘ' }];
    }
    return [{ label: 'TỔNG QUAN' }];
  }, [location.pathname, championMap]);

  const isChampionsRoute = location.pathname.startsWith('/tuong');

  const renderLinkItem = (item: SidebarNavItem, mini: boolean, closeDrawer?: boolean) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        title={item.label}
        onClick={() => {
          if (closeDrawer) setMobileMenuOpen(false);
        }}
        className={({ isActive }) =>
          `group relative flex items-center ${
            mini ? 'justify-center px-0 py-2.5' : 'justify-between gap-2 px-3 py-2'
          } rounded font-mono text-xs font-bold tracking-wide transition ${
            isActive
              ? 'border border-[#1cfb8c]/45 bg-[#1cfb8c]/12 text-white shadow-[inset_3px_0_0_#1cfb8c]'
              : 'border border-transparent text-[#c9c9c9] hover:border-[#263036] hover:bg-[#12181b] hover:text-white'
          }`
        }
      >
        <span className={`flex min-w-0 items-center ${mini ? '' : 'gap-2.5'}`}>
          {item.wrmetaIcon ? (
            <WrMetaUiIcon name={item.wrmetaIcon} className="h-[22px] w-[22px]" />
          ) : (
            <Icon className="h-[22px] w-[22px] shrink-0 text-[#1cfb8c]" />
          )}
          {!mini && <span className="truncate">{item.label}</span>}
        </span>
        {!mini && item.badge && (
          <span className="shrink-0 rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-1.5 py-0.5 text-[9px] font-black uppercase text-[#1cfb8c]">
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  };

  const renderChampionsAccordion = (mini: boolean, closeDrawer?: boolean) => (
    <div className="space-y-0.5">
      <div
        className={`flex items-center rounded border transition ${
          isChampionsRoute
            ? 'border-[#1cfb8c]/45 bg-[#1cfb8c]/12 text-white shadow-[inset_3px_0_0_#1cfb8c]'
            : 'border-transparent text-[#c9c9c9] hover:border-[#263036] hover:bg-[#12181b] hover:text-white'
        }`}
      >
        <NavLink
          to="/tuong"
          title="Hướng Dẫn Tướng"
          onClick={() => {
            setChampionsOpen(true);
            if (closeDrawer) setMobileMenuOpen(false);
          }}
          className={`flex min-w-0 flex-1 items-center font-mono text-xs font-bold tracking-wide ${
            mini ? 'justify-center py-2.5' : 'gap-2.5 px-3 py-2'
          }`}
        >
          <WrMetaUiIcon name="champions" className="h-[22px] w-[22px]" />
          {!mini && <span className="truncate">Hướng Dẫn Tướng</span>}
        </NavLink>
        {!mini && (
          <button
            type="button"
            onClick={() => setChampionsOpen((v) => !v)}
            aria-label={championsOpen ? 'Thu gọn 6 vai trò tướng' : 'Mở rộng 6 vai trò tướng'}
            className="px-2.5 py-2 text-[#1cfb8c] hover:text-white"
          >
            {championsOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {!mini && championsOpen && (
        <div className="space-y-0.5 border-l border-[#263036] py-1 pl-3 ml-3">
          {CHAMPION_ROLE_SUBITEMS.map(({ role, label }) => {
            const active = location.pathname === '/tuong' && activeRoleQuery === role;
            return (
              <Link
                key={role}
                to={`/tuong?role=${role}`}
                onClick={() => {
                  if (closeDrawer) setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2.5 rounded px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                  active
                    ? 'bg-[#1cfb8c]/15 text-[#1cfb8c]'
                    : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
                }`}
              >
                <RoleIconSvg role={role} className="h-[22px] w-[22px] shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0c0f10] pb-20 text-[#c9c9c9] md:pb-8">
      {/* =================================================================== */}
      {/* SIDEBAR DỌC CỐ ĐỊNH TỪ md: (768px+) — THU GỌN 60px ↔ MỞ RỘNG 232px */}
      {/* =================================================================== */}
      <aside
        aria-label="Điều hướng chính HALODAE WR"
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#0a0e13] transition-[width] duration-200 md:flex ${
          sidebarCollapsed ? 'w-[60px]' : 'w-[258px]'
        }`}
      >
        {/* Đường ray neon xanh phát sáng chạy dọc rìa phải Sidebar */}
        <div
          aria-hidden="true"
          className="wrm2-sidebar-rail pointer-events-none absolute inset-y-0 right-0 w-[2px]"
        />

        {/* Đầu Sidebar: Logo + Nút Thu gọn / Mở rộng [|<] giống wr-meta.com */}
        <div
          className={`flex h-14 items-center border-b border-[#263036] bg-[#0c0f10] ${
            sidebarCollapsed ? 'justify-center px-1.5' : 'justify-between px-3.5'
          }`}
        >
          {!sidebarCollapsed ? (
            <Link to="/" className="flex min-w-0 items-center gap-2">
              <img
                src="./icon.svg"
                alt="HALODAE WR"
                className="h-7 w-7 shrink-0 rounded border border-[#1cfb8c]/55 bg-[#0c0f10]"
              />
              <div className="min-w-0 leading-tight">
                <div className="truncate font-mono text-sm font-black tracking-wider text-white">
                  HALODAE<span className="text-[#1cfb8c]">WR</span>
                </div>
                <p className="truncate font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#7f8e95]">
                  TỐC CHIẾN HUD
                </p>
              </div>
            </Link>
          ) : (
            <Link to="/" title="HALODAE WR" className="shrink-0">
              <img
                src="./icon.svg"
                alt="HALODAE WR"
                className="h-7 w-7 rounded border border-[#1cfb8c]/55 bg-[#0c0f10]"
              />
            </Link>
          )}

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              title="Thu gọn thanh bên"
              aria-label="Thu gọn thanh bên"
              className="rounded border border-[#263036] bg-[#0e1214] p-1 text-[#7f8e95] hover:border-[#1cfb8c] hover:text-[#1cfb8c]"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Nút mở rộng nhanh khi ở chế độ Mini Sidebar */}
        {sidebarCollapsed && (
          <div className="flex justify-center border-b border-[#263036]/70 py-1.5">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Mở rộng thanh bên"
              aria-label="Mở rộng thanh bên"
              className="rounded border border-[#263036] bg-[#0e1214] p-1 text-[#1cfb8c] hover:border-[#1cfb8c]"
            >
              <PanelLeftOpen className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Các nhóm mục điều hướng */}
        <div
          className={`flex-1 space-y-5 overflow-y-auto py-4 ${
            sidebarCollapsed ? 'px-1.5' : 'px-3'
          }`}
        >
          <div className="space-y-1">
            {!sidebarCollapsed && (
              <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                KHÁM PHÁ
              </div>
            )}
            <nav className="space-y-1">
              {renderLinkItem(
                { to: '/', label: 'Vào Trận', shortLabel: 'Vào Trận', badge: 'LIVE', icon: Swords, end: true },
                sidebarCollapsed,
              )}
              {renderChampionsAccordion(sidebarCollapsed)}
              {renderLinkItem(
                { to: '/bach-khoa', label: 'Bách Khoa', shortLabel: 'Bách Khoa', icon: BookMarked, wrmetaIcon: 'axe', end: false },
                sidebarCollapsed,
              )}
            </nav>
          </div>

          <div className="space-y-1">
            {!sidebarCollapsed && (
              <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                CÔNG CỤ XẾP HẠNG
              </div>
            )}
            <nav className="space-y-1">
              {RANKED_TOOL_ITEMS.filter((it) => !it.hidden).map((it) => renderLinkItem(it, sidebarCollapsed))}
            </nav>
          </div>

          <div className="space-y-1">
            {!sidebarCollapsed && (
              <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                CỘNG ĐỒNG
              </div>
            )}
            <nav className="space-y-1">
              {COMMUNITY_TOOL_ITEMS.map((it) => renderLinkItem(it, sidebarCollapsed))}
            </nav>
          </div>

          <div className="space-y-1">
            {!sidebarCollapsed && (
              <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                TIỆN ÍCH
              </div>
            )}
            <nav className="space-y-1">
              {UTILITY_TOOL_ITEMS.map((it) => renderLinkItem(it, sidebarCollapsed))}
            </nav>
          </div>
        </div>

        {/* Đáy Sidebar: Góp ý & trạng thái kho dữ liệu */}
        <div className={`space-y-2 border-t border-[#263036] bg-[#0c0f10] ${sidebarCollapsed ? 'p-1.5' : 'p-3'}`}>
          <button
            type="button"
            onClick={() => openFeedbackModal()}
            title="Góp ý sau trận"
            className={`flex w-full items-center justify-center rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 font-mono text-[11px] font-bold uppercase tracking-wider text-[#1cfb8c] transition hover:bg-[#1cfb8c]/20 ${
              sidebarCollapsed ? 'p-2' : 'gap-2 px-3 py-2'
            }`}
          >
            <MessageSquarePlus className="h-3.5 w-3.5 shrink-0" />
            {!sidebarCollapsed && <span>Góp ý sau trận</span>}
          </button>

          {!sidebarCollapsed && (
            <div className="flex items-center justify-between rounded border border-[#263036] bg-[#0e1214] px-2.5 py-1.5 font-mono text-[10px]">
              <span className="text-[#7f8e95]">KHO DỮ LIỆU</span>
              <span
                className={`flex items-center gap-1.5 font-bold ${
                  hasErrorSource ? 'text-[#ffbc00]' : 'text-[#34f5a1]'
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
          )}
        </div>
      </aside>

      {/* =================================================================== */}
      {/* DRAWER TRƯỢT CHO ĐIỆN THOẠI (< md)                                  */}
      {/* =================================================================== */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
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
                {renderLinkItem(
                  { to: '/', label: 'Vào Trận', shortLabel: 'Vào Trận', badge: 'LIVE', icon: Swords, end: true },
                  false,
                  true,
                )}
                {renderChampionsAccordion(false, true)}
                {renderLinkItem(
                  { to: '/bach-khoa', label: 'Bách Khoa', shortLabel: 'Bách Khoa', icon: BookMarked, end: false },
                  false,
                  true,
                )}
              </div>
              <div className="space-y-1">
                <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                  CÔNG CỤ XẾP HẠNG
                </div>
                {RANKED_TOOL_ITEMS.filter((it) => !it.hidden).map((it) => renderLinkItem(it, false, true))}
              </div>
              <div className="space-y-1">
                <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                  CỘNG ĐỒNG
                </div>
                {COMMUNITY_TOOL_ITEMS.map((it) => renderLinkItem(it, false, true))}
              </div>
              <div className="space-y-1">
                <div className="px-3 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#536168]">
                  TIỆN ÍCH
                </div>
                {UTILITY_TOOL_ITEMS.map((it) => renderLinkItem(it, false, true))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* KHUNG PHẢI: TOP UTILITY BAR MẢNH + NỘI DUNG CHÍNH                   */}
      {/* =================================================================== */}
      <div
        className={`transition-[padding] duration-200 ${
          sidebarCollapsed ? 'md:pl-[60px]' : 'md:pl-[258px]'
        }`}
      >
        <header className="sticky top-0 z-30 border-b border-[#263036] bg-[#0c0f10]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-3 sm:px-5">
            {/* Nút mở drawer trên điện thoại (< md) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu điều hướng"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c] hover:text-[#1cfb8c] md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Logo rút gọn trên điện thoại (< md) */}
            <Link to="/" className="flex shrink-0 items-center gap-2 md:hidden">
              <img
                src="./icon.svg"
                alt="HALODAE WR"
                className="h-7 w-7 rounded border border-[#1cfb8c]/50"
              />
              <span className="font-mono text-sm font-black tracking-wider text-white">
                HALODAE<span className="text-[#1cfb8c]">WR</span>
              </span>
            </Link>

            {/* Breadcrumb đường dẫn chuẩn WR-Meta (từ md: trở lên) */}
            <div className="hidden min-w-0 items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#7f8e95] md:flex">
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
        <main className="mx-auto max-w-[1440px] px-3 py-4 sm:px-5 sm:py-5">{children}</main>
      </div>

      {/* Modal Góp Ý Sau Trận toàn cục */}
      <PostMatchFeedbackBox
        open={feedbackModalOpen}
        onClose={closeFeedbackModal}
        currentMatchId={feedbackModalContext.matchId}
        presetId={feedbackModalContext.presetId}
      />

      {/* Thanh điều hướng đáy chỉ hiện trên điện thoại (< md) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#263036] bg-[#0a0e13]/95 backdrop-blur-md md:hidden">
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
