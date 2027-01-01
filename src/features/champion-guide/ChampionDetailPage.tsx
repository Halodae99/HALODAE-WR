import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  ExternalLink,
  Flame,
  Play,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { RichSkillText, type InlineSkillRef } from '../../shared/InlineSkillText.tsx';
import { buildGuideInlineEntities } from '../../shared/guide-entities.ts';
import { LaneIconSvg, RoleIconSvg, TierHexOutlineSvg } from '../../shared/WrMetaIcons.tsx';
import { ChampionWrMetaBuildSection } from './ChampionWrMetaBuildSection.tsx';
import { ChampionGameplayGuideSection } from './ChampionGameplayGuideSection.tsx';
import { ChampionCounterAndSynergySection } from './ChampionCounterAndSynergySection.tsx';
import { useChampionDetailFile } from './useChampionDetailFile.ts';
import { LANE_MAP_VI, LANES_VI, ROLE_MAP_VI } from '../../shared/constants-vi.ts';

type WrMetaTabId =
  | 'build'
  | 'dna'
  | 'patch'
  | 'counters'
  | 'counter-items'
  | 'combo'
  | 'tips'
  | 'con';

const WRMETA_TABS: Array<{ id: WrMetaTabId; labelVi: string }> = [
  { id: 'build', labelVi: 'Trang Bị & Ngọc' },
  { id: 'dna', labelVi: 'DNA & Kỹ Năng' },
  { id: 'patch', labelVi: 'Bản Vá' },
  { id: 'counters', labelVi: 'Khắc Chế' },
  { id: 'counter-items', labelVi: 'Đồ Khắc Chế' },
  { id: 'combo', labelVi: 'Combo' },
  { id: 'tips', labelVi: 'Mẹo Chơi' },
  { id: 'con', labelVi: 'Mạnh & Yếu' },
];

/**
 * Chuyển đổi tham số `?tab=` sang đúng 8 tab chuẩn WR-Meta.
 * Giữ tương thích ngược cho các liên kết bookmark cũ:
 * - mặc định / `build` (Tổng Quan & Build) -> `build`
 * - `guide` (Cách Chơi & Combo) -> `combo`
 * - `matchups` (Kèo, Đồng Minh & Đồ Khắc Chế) -> `counters`
 * - `stats` / `deep` (Chỉ Số, Độc Lạ & Bản Vá) -> `dna`
 */
function resolveTabParam(raw: string | null): WrMetaTabId {
  switch (raw) {
    case 'dna':
    case 'stats':
    case 'deep':
      return 'dna';
    case 'patch':
      return 'patch';
    case 'counters':
    case 'matchups':
      return 'counters';
    case 'counter-items':
      return 'counter-items';
    case 'combo':
    case 'guide':
      return 'combo';
    case 'tips':
      return 'tips';
    case 'con':
      return 'con';
    default:
      return 'build';
  }
}

export const ChampionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSkillIdx, setSelectedSkillIdx] = useState<number>(0);
  const [heroQuickSkillIdx, setHeroQuickSkillIdx] = useState<number | null>(null);

  const { championMap, upcomingChampionMap, itemMap, runeMap, spellMap, encyclopedia } = useAppData();

  const activeTab = resolveTabParam(searchParams.get('tab'));
  const champion = id ? championMap.get(id) : undefined;
  const upcomingChampion = !champion && id ? upcomingChampionMap.get(id) : undefined;
  const { detail: championDetail, loading: detailLoading } = useChampionDetailFile(
    champion ? id : undefined,
  );

  const inlineSkills = useMemo<InlineSkillRef[]>(() => {
    if (!championDetail) return [];
    return championDetail.wrmeta.abilities.map((ab) => ({
      keyLabel: ab.keyLabel,
      nameVi: ab.nameVi,
      nameEn: ab.nameEn,
      iconUrl: ab.iconUrl,
    }));
  }, [championDetail]);

  const guideEntities = useMemo(
    () =>
      buildGuideInlineEntities({
        detail: championDetail,
        itemMap,
        runeMap,
        spellMap,
      }),
    [championDetail, itemMap, runeMap, spellMap],
  );

  if (!champion && upcomingChampion) {
    const activeUpcomingSkill = upcomingChampion.skills[selectedSkillIdx] ?? upcomingChampion.skills[0];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/tuong"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#7f8e95] hover:text-[#1cfb8c]"
          >
            <ArrowLeft className="h-4 w-4" />
            Danh Sách Tướng
          </Link>
          <a
            href={upcomingChampion.wrmetaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
          >
            <span>Nguồn WR-Meta.com</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <header className="relative overflow-hidden rounded border border-[#ffbc00]/45 bg-[#0e1214]">
          {upcomingChampion.posterUrl && (
            <div className="pointer-events-none absolute inset-0">
              <img
                src={upcomingChampion.posterUrl}
                alt={upcomingChampion.nameVi}
                className="h-full w-full object-cover object-top opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0c0f10] via-[#0c0f10]/75 to-[#0c0f10]/30" />
            </div>
          )}
          <div className="relative z-10 flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded border-2 border-[#ffbc00]/75 bg-[#0c0f10] sm:h-28 sm:w-28">
              <img
                src={upcomingChampion.avatarUrl}
                alt={upcomingChampion.nameVi}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase">
                <span className="rounded border border-[#ffbc00]/65 bg-[#ffbc00]/15 px-2 py-0.5 text-[10px] text-[#ffbc00]">
                  SẮP RA MẮT · TỐC CHIẾN
                </span>
                <span className="text-[#1cfb8c]">
                  {upcomingChampion.primaryLanes.map((l) => LANE_MAP_VI[l]).join(' · ')}
                </span>
              </div>
              <h1 className="flex flex-wrap items-center gap-2 text-2xl font-black uppercase tracking-wide text-white sm:text-[28px]">
                <span className="inline-flex items-center gap-1 text-[#1cfb8c]">
                  {upcomingChampion.roles.map((r) => (
                    <RoleIconSvg key={r} role={r} className="h-6 w-6 shrink-0" />
                  ))}
                </span>
                <span className="text-[#1cfb8c]">{upcomingChampion.nameVi}</span>
                <span className="text-white">— {upcomingChampion.titleVi}</span>
              </h1>
              <p className="max-w-2xl font-mono text-xs leading-relaxed text-[#c9c9c9]">
                Vai trò dự kiến:{' '}
                <strong className="text-white">
                  {upcomingChampion.roles.map((r) => ROLE_MAP_VI[r]).join(' / ')}
                </strong>
                . Tướng hiện đang ở trạng thái <strong className="text-[#ffbc00]">Sắp Ra Mắt</strong>{' '}
                trên WR-Meta; bộ trang bị, bảng ngọc và chỉ số rank 5 bậc sẽ tự động mở khóa ngay khi
                chính thức phát hành tại Tốc Chiến.
              </p>
            </div>
          </div>
        </header>

        <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              THÔNG TIN TƯỚNG / BỘ KỸ NĂNG THAM KHẢO
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
              Kỹ Năng Của <span className="text-[#1cfb8c]">{upcomingChampion.nameVi}</span>
            </h2>
          </div>
          <div className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              {upcomingChampion.skills.map((sk, idx) => {
                const active = idx === selectedSkillIdx;
                return (
                  <button
                    key={sk.slot}
                    type="button"
                    onClick={() => setSelectedSkillIdx(idx)}
                    className={`relative h-14 w-14 overflow-hidden rounded border-2 transition ${
                      active
                        ? 'scale-105 border-[#1cfb8c] shadow-[0_0_18px_rgba(28,251,140,0.3)]'
                        : 'border-[#263036] opacity-80 hover:border-[#43515a] hover:opacity-100'
                    }`}
                  >
                    <img src={sk.iconUrl} alt={sk.nameVi} className="h-full w-full object-cover" />
                    <span className="absolute right-0.5 top-0.5 rounded bg-black/90 px-1 font-mono text-[10px] font-black text-[#1cfb8c]">
                      {sk.keyLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            {activeUpcomingSkill && (
              <div className="rounded border border-[#263036] bg-[#0c0f10] p-4">
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
                  {activeUpcomingSkill.slot === 'P'
                    ? 'NỘI TẠI'
                    : `KỸ NĂNG ${activeUpcomingSkill.keyLabel}`}
                </div>
                <h3 className="mt-1 text-base font-black uppercase text-white">
                  {activeUpcomingSkill.nameVi}
                </h3>
                <p className="mt-2 font-mono text-xs leading-relaxed text-[#d7dfe3]">
                  {activeUpcomingSkill.descriptionVi}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  if (!champion) {
    return (
      <div className="space-y-3 rounded border border-[#263036] bg-[#0e1214] p-6 text-center">
        <p className="text-sm text-slate-300">Không tìm thấy thông tin tướng này.</p>
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 rounded bg-[#1cfb8c] px-4 py-2 font-mono text-xs font-black uppercase text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Danh Sách Tướng
        </Link>
      </div>
    );
  }

  const handleTabChange = (tab: WrMetaTabId) => {
    if (tab === 'build') setSearchParams({});
    else setSearchParams({ tab });
  };

  const wm = championDetail?.wrmeta;
  const encItems = encyclopedia?.items ?? [];
  const heroSplashUrl = wm?.heroSplashUrl;
  const wrmetaLink = championDetail?.sources.wrmetaUrl;
  const patchLabel = wm?.wrmetaPatchLabel || championDetail?.patch || '';
  const primaryLaneLabel =
    wm?.laneTitleVi ?? (champion.primaryLanes[0] ? LANE_MAP_VI[champion.primaryLanes[0]] : '');
  const rolesDisplay =
    wm?.heroRolesVi && wm.heroRolesVi.length > 0
      ? wm.heroRolesVi
      : champion.roles.map((r) => ROLE_MAP_VI[r]);
  const metaStats = wm?.heroMetaStats;
  const quickHeroSkill =
    heroQuickSkillIdx !== null && wm?.abilities[heroQuickSkillIdx]
      ? wm.abilities[heroQuickSkillIdx]
      : null;

  const activeLaneId = useMemo(() => {
    const t = (wm?.laneTitleVi ?? '').toLowerCase();
    if (t.includes('baron')) return 'baron' as const;
    if (t.includes('rừng')) return 'jungle' as const;
    if (t.includes('giữa') || t.includes('mid')) return 'mid' as const;
    if (t.includes('rồng') || t.includes('xạ thủ') || t.includes('duo')) return 'dragon' as const;
    if (t.includes('hỗ trợ')) return 'support' as const;
    return champion.primaryLanes[0] ?? 'mid';
  }, [wm?.laneTitleVi, champion.primaryLanes]);

  const scrollToCommunityBuilds = () => {
    if (activeTab !== 'build') {
      handleTabChange('build');
      setTimeout(() => {
        document.getElementById('wrm2-community-builds')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('wrm2-community-builds')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const trendPositive = metaStats ? !metaStats.trendText.trim().startsWith('-') : true;

  return (
    <div className="space-y-4">
      {/* Thanh breadcrumb nhỏ trên cùng */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#7f8e95] hover:text-[#1cfb8c]"
        >
          <ArrowLeft className="h-4 w-4" />
          Danh Sách Tướng
        </Link>

        {wrmetaLink && (
          <a
            href={wrmetaLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
          >
            <span>Nguồn WR-Meta.com</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {/* ================================================================= */}
      {/* HERO HEADER Y HỆT .champ-profile-hero CỦA WR-META.COM (ẢNH 2–3)   */}
      {/* ================================================================= */}
      <header className="relative overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        {/* Ảnh splash nền sáng rõ ở góc phải giống wr-meta.com/1-ahri.html */}
        {heroSplashUrl && (
          <div className="pointer-events-none absolute inset-0">
            <img
              src={heroSplashUrl}
              alt={champion.nameVi}
              className="h-full w-full object-cover object-top opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c0f10] via-[#0c0f10]/70 to-[#0c0f10]/25" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0f10] via-transparent to-transparent" />
          </div>
        )}

        <div className="relative z-10 p-4 sm:p-5">
          <div className="grid gap-5 xl:grid-cols-12 xl:items-center">
            {/* Cột trái: Avatar + Icon Vai Trò + Tiêu đề 1 dòng + Mô tả WR-Meta + 5 kỹ năng viền màu */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start xl:col-span-8">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded border-2 border-[#1cfb8c]/65 bg-[#0c0f10] shadow-[0_0_24px_rgba(28,251,140,0.18)] sm:h-28 sm:w-28">
                {heroSplashUrl || champion.avatarUrl ? (
                  <img
                    src={heroSplashUrl || champion.avatarUrl}
                    alt={champion.nameVi}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <ChampionAvatar champion={champion} size="lg" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase">
                  {primaryLaneLabel && (
                    <span className="text-[#1cfb8c]">{primaryLaneLabel}</span>
                  )}
                  {patchLabel && (
                    <span className="rounded border border-[#1cfb8c]/55 bg-[#0c0f10]/80 px-2 py-0.5 text-[10px] text-[#1cfb8c]">
                      BẢN {patchLabel}
                    </span>
                  )}
                </div>

                {/* Icon vai trò xanh neon ngay trước tên tướng giống Ảnh 2 */}
                <h1 className="flex flex-wrap items-center gap-2 text-2xl font-black uppercase leading-tight tracking-wide text-white sm:text-[28px]">
                  <span className="inline-flex items-center gap-1 text-[#1cfb8c]">
                    {rolesDisplay.slice(0, 2).map((roleLabel) => (
                      <RoleIconSvg
                        key={roleLabel}
                        role={roleLabel}
                        className="h-6 w-6 shrink-0"
                      />
                    ))}
                  </span>
                  <span className="text-[#1cfb8c]">{champion.nameVi}</span>
                  <span className="text-white">Hướng Dẫn Lên Đồ</span>
                </h1>

                {wm?.updatedDateVi && (
                  <div className="font-mono text-xs font-bold text-white/90">
                    Cập nhật hướng dẫn {champion.nameVi} Tốc Chiến: {wm.updatedDateVi}
                  </div>
                )}

                <p className="max-w-2xl font-mono text-xs leading-relaxed text-[#c9c9c9]">
                  Liên Minh Huyền Thoại: Tốc Chiến{' '}
                  <strong className="text-white">{champion.nameVi}</strong>, vai trò —{' '}
                  <strong className="text-white">{rolesDisplay.join(' / ')}</strong>. Sử dụng hướng
                  dẫn này để làm chủ lối chơi, bộ trang bị cốt lõi, bảng ngọc, phép bổ trợ và thứ tự
                  nâng kỹ năng tối ưu.
                </p>

                {/* Dải 5 icon kỹ năng nhanh P · Q · W · E · R với viền màu riêng từng phím */}
                {wm && wm.abilities.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {wm.abilities.map((ab, idx) => {
                      const active = heroQuickSkillIdx === idx;
                      const keyBorderCls =
                        ab.keyLabel === 'Q'
                          ? 'border-[#ffbc00]/80'
                          : ab.keyLabel === 'W'
                            ? 'border-[#60f0ff]/80'
                            : ab.keyLabel === 'E'
                              ? 'border-[#2bff65]/80'
                              : ab.keyLabel === 'R'
                                ? 'border-[#ff1c5c]/85'
                                : 'border-[#a56cff]/75';
                      const keyBadgeCls =
                        ab.keyLabel === 'Q'
                          ? 'text-[#ffbc00]'
                          : ab.keyLabel === 'W'
                            ? 'text-[#60f0ff]'
                            : ab.keyLabel === 'E'
                              ? 'text-[#2bff65]'
                              : ab.keyLabel === 'R'
                                ? 'text-[#ff1c5c]'
                                : 'text-[#a56cff]';
                      return (
                        <button
                          key={ab.slot}
                          type="button"
                          onClick={() =>
                            setHeroQuickSkillIdx(heroQuickSkillIdx === idx ? null : idx)
                          }
                          title={`${ab.keyLabel}: ${ab.nameVi} — Bấm xem nhanh`}
                          className={`group relative h-11 w-11 overflow-hidden rounded border-2 bg-[#0c0f10] transition ${
                            active
                              ? 'border-[#1cfb8c] shadow-[0_0_16px_rgba(28,251,140,0.45)]'
                              : `${keyBorderCls} hover:border-[#1cfb8c]`
                          }`}
                        >
                          {ab.iconUrl ? (
                            <img
                              src={ab.iconUrl}
                              alt={ab.nameVi}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center font-mono text-xs font-black text-white">
                              {ab.keyLabel}
                            </span>
                          )}
                          <span
                            className={`absolute right-0 top-0 rounded-bl bg-black/90 px-1 font-mono text-[9px] font-black leading-tight ${keyBadgeCls}`}
                          >
                            {ab.keyLabel}
                          </span>
                        </button>
                      );
                    })}
                    <span className="font-mono text-[10px] text-[#7f8e95]">
                      Bấm kỹ năng xem nhanh
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Cột phải: 6 chỉ số Meta trong suốt 2x3 trên xl+ & tự chuyển 1 hàng ngang 6 cột (md:grid-cols-6) ở cửa sổ chia đôi (Ảnh 2 & 3) */}
            {metaStats && (
              <div className="border-t border-[#263036]/80 pt-3 xl:col-span-4 xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
                <div className="grid grid-cols-3 divide-x divide-[#263036]/60 text-center font-mono md:grid-cols-6 xl:grid-cols-2 xl:divide-y">
                  <div className="flex flex-col items-center justify-center px-2 py-2.5">
                    <span className="wrm2-hex-badge-wrap inline-flex items-center justify-center">
                      <TierHexOutlineSvg tier={metaStats.tier} size="md" />
                    </span>
                    <span className="mt-1 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      HẠNG <span className="text-[#ff1c5c]">▼</span>
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center px-2 py-2.5">
                    <span className="text-lg font-black text-[#ffbc00]">
                      {metaStats.winRateText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      TỈ LỆ THẮNG <span className="text-[#ff1c5c]">▼</span>
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center px-2 py-2.5">
                    <span className="text-base font-black text-white">
                      {metaStats.pickRateText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      TỈ LỆ CHỌN <span className="text-[#ff1c5c]">▼</span>
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center px-2 py-2.5">
                    <span className="text-base font-black text-white">
                      {metaStats.banRateText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      TỈ LỆ CẤM <span className="text-[#1cfb8c]">▲</span>
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center px-2 py-2.5">
                    <span
                      className={`text-base font-black ${
                        trendPositive ? 'text-[#1cfb8c]' : 'text-[#ff1c5c]'
                      }`}
                    >
                      {metaStats.trendText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      XU HƯỚNG <span className={trendPositive ? 'text-[#1cfb8c]' : 'text-[#ff1c5c]'}>{trendPositive ? '▲' : '▼'}</span>
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center px-2 py-2.5">
                    <span className="text-base font-black text-white">
                      {metaStats.championScoreText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      ĐIỂM TƯỚNG
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* HỘP XEM NHANH KỸ NĂNG NGAY TẠI HERO KHI BẤM P/Q/W/E/R */}
          {quickHeroSkill && (
            <div className="mt-4 rounded border border-[#1cfb8c]/50 bg-[#0c0f10]/95 p-3.5 shadow-2xl">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  {quickHeroSkill.iconUrl && (
                    <img
                      src={quickHeroSkill.iconUrl}
                      alt={quickHeroSkill.nameVi}
                      className="h-12 w-12 shrink-0 rounded border border-[#1cfb8c]/60 object-cover"
                    />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#1cfb8c] px-1.5 py-0.5 font-mono text-[10px] font-black text-slate-950">
                        {quickHeroSkill.keyLabel}
                      </span>
                      <span className="text-sm font-black uppercase text-white">
                        {quickHeroSkill.nameVi}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#60f0ff]">
                        Hồi chiêu: {quickHeroSkill.cooldownText}
                      </span>
                      {quickHeroSkill.costText && (
                        <span className="font-mono text-[11px] text-[#a56cff]">
                          · {quickHeroSkill.costText}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#c9c9c9]">
                      <RichSkillText
                        text={quickHeroSkill.descriptionVi}
                        skills={inlineSkills}
                        entities={guideEntities}
                      />
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (heroQuickSkillIdx !== null) setSelectedSkillIdx(heroQuickSkillIdx);
                      setHeroQuickSkillIdx(null);
                      handleTabChange('dna');
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#1cfb8c]/50 bg-[#1cfb8c]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#1cfb8c] hover:bg-[#1cfb8c]/25"
                  >
                    <Play className="h-3 w-3" />
                    Xem video &amp; mẹo
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroQuickSkillIdx(null)}
                    aria-label="Đóng xem nhanh kỹ năng"
                    className="rounded border border-[#263036] p-1 text-[#7f8e95] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ================================================================= */}
      {/* THANH CÔNG CỤ 5 ĐƯỜNG & PHÍM TẮT NGAY DƯỚI HERO (GIỐNG ẢNH 3)     */}
      {/* ================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono">
        <div className="flex flex-wrap items-center gap-2">
          {/* 5 Biểu tượng đường — đánh sáng đường chính của tướng */}
          <div className="flex items-center overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
            {LANES_VI.map((l) => {
              const isPrimary = l.id === activeLaneId;
              return (
                <Link
                  key={l.id}
                  to={`/tuong?lane=${l.id}`}
                  title={l.label}
                  className={`flex h-9 w-10 items-center justify-center border-r border-[#263036] transition last:border-r-0 ${
                    isPrimary
                      ? 'bg-[#1cfb8c]/15 text-[#1cfb8c] shadow-[inset_0_-2px_0_#1cfb8c]'
                      : 'text-[#536168] hover:bg-[#12181b] hover:text-white'
                  }`}
                >
                  <LaneIconSvg lane={l.id} className="h-4 w-4" />
                </Link>
              );
            })}
          </div>

          <span className="rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs font-bold text-white">
            {metaStats?.rankLabelVi ?? 'Kim Cương+'}
          </span>

          <Link
            to="/meta"
            className="inline-flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs font-bold text-[#c9c9c9] transition hover:border-[#ffbc00] hover:text-[#ffbc00]"
          >
            <Trophy className="h-3.5 w-3.5 text-[#ffbc00]" />
            <span>Bảng Xếp Hạng</span>
          </Link>

          <Link
            to="/bach-khoa"
            className="inline-flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs font-bold text-[#c9c9c9] transition hover:border-[#60f0ff] hover:text-[#60f0ff]"
          >
            <BookMarked className="h-3.5 w-3.5 text-[#60f0ff]" />
            <span>Bách Khoa</span>
          </Link>

          <button
            type="button"
            onClick={scrollToCommunityBuilds}
            className="inline-flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs font-bold text-[#c9c9c9] transition hover:border-[#1cfb8c] hover:text-[#1cfb8c]"
          >
            <Users className="h-3.5 w-3.5 text-[#1cfb8c]" />
            <span>Build Cộng Đồng</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[10px]">
          {patchLabel && (
            <span className="rounded border border-[#1cfb8c]/55 bg-[#1cfb8c]/10 px-2 py-1 font-black uppercase text-[#1cfb8c]">
              BẢN {patchLabel}
            </span>
          )}
          {wm?.updatedDateVi && (
            <span className="hidden text-[#7f8e95] sm:inline">{wm.updatedDateVi}</span>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* THANH 8 TAB NGANG + ĐƯỜNG TIẾN TRÌNH XANH NEON (ẢNH 3–4)          */}
      {/* ================================================================= */}
      <nav
        aria-label="Mục hướng dẫn tướng WR-Meta"
        className="wrm2-tab-rail flex overflow-x-auto rounded border border-[#263036] bg-[#0e1214]"
      >
        {WRMETA_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 whitespace-nowrap border-r border-r-[#263036] px-3 py-2.5 text-center font-mono text-[11px] font-extrabold uppercase tracking-wider transition last:border-r-0 ${
                active
                  ? 'wrm2-neon-tab-active bg-[#1cfb8c]/12 text-[#1cfb8c]'
                  : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
              }`}
            >
              {tab.labelVi}
            </button>
          );
        })}
      </nav>

      {!detailLoading && !championDetail && (
        <div className="flex items-center gap-2 rounded border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            Không tải được tệp dữ liệu chi tiết của {champion.nameVi} (có thể do kết nối mạng gián đoạn). Vui lòng tải lại trang.
          </span>
        </div>
      )}

      {/* ================================================================= */}
      {/* NỘI DUNG TỪNG TAB — 100% NGUYÊN BẢN WR-META                       */}
      {/* ================================================================= */}
      {detailLoading ? (
        <div className="rounded border border-[#263036] bg-[#0e1214] p-6 text-center font-mono text-xs text-[#7f8e95]">
          Đang tải hướng dẫn {champion.nameVi} từ WR-Meta...
        </div>
      ) : !championDetail ? (
        <div className="space-y-3 rounded border border-[#263036] bg-[#0e1214] p-5 text-xs text-slate-300">
          <div className="font-mono font-bold uppercase text-[#1cfb8c]">
            Tạm thời không tải được hồ sơ chi tiết của {champion.nameVi}
          </div>
          <p className="text-[#7f8e95]">
            Hệ thống chỉ hiển thị dữ liệu thật từ wr-meta.com và wrchina.gg. Vui lòng thử tải lại trang để đọc dữ liệu mới nhất.
          </p>
        </div>
      ) : (
        <>
          {activeTab === 'build' && (
            <ChampionWrMetaBuildSection
              champion={champion}
              detail={championDetail}
              itemMap={itemMap}
              runeMap={runeMap}
              spellMap={spellMap}
              guideEntities={guideEntities}
              view="build"
            />
          )}

          {activeTab === 'dna' && (
            <ChampionWrMetaBuildSection
              champion={champion}
              detail={championDetail}
              itemMap={itemMap}
              runeMap={runeMap}
              spellMap={spellMap}
              guideEntities={guideEntities}
              view="dna"
              selectedSkillIdx={selectedSkillIdx}
              onSelectSkillIdx={setSelectedSkillIdx}
            />
          )}

          {activeTab === 'patch' && (
            <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
              <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#1cfb8c]" />
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                      HỒ SƠ TƯỚNG / LỊCH SỬ CÂN BẰNG
                    </div>
                    <h2 className="text-lg font-black uppercase tracking-wide text-white">
                      Lịch Sử Bản Vá <span className="text-[#1cfb8c]">{champion.nameVi}</span>
                    </h2>
                  </div>
                </div>
                {wrmetaLink && (
                  <a
                    href={wrmetaLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c]"
                  >
                    <span>WR-META.COM</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="space-y-3 p-4 sm:p-5">
                {championDetail.wrmeta.patchChanges.length > 0 ? (
                  championDetail.wrmeta.patchChanges.map((p, idx) => (
                    <div
                      key={`${p.patch}-${idx}`}
                      className="rounded border border-[#263036] bg-[#0c0f10] p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-mono">
                          <span className="font-black text-white">BẢN {p.patch}</span>
                          <span className="text-[11px] text-[#7f8e95]">{p.dateText}</span>
                        </div>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-black uppercase ${
                            p.changeType === 'buff'
                              ? 'border-[#1cfb8c]/45 bg-[#1cfb8c]/15 text-[#1cfb8c]'
                              : p.changeType === 'nerf'
                                ? 'border-[#ff1c5c]/45 bg-[#ff1c5c]/15 text-[#ff1c5c]'
                                : p.changeType === 'rework'
                                  ? 'border-[#a56cff]/45 bg-[#a56cff]/15 text-[#a56cff]'
                                  : 'border-[#60f0ff]/45 bg-[#60f0ff]/15 text-[#60f0ff]'
                          }`}
                        >
                          {p.changeType === 'buff'
                            ? 'Tăng sức mạnh'
                            : p.changeType === 'nerf'
                              ? 'Giảm sức mạnh'
                              : p.changeType === 'rework'
                                ? 'Làm lại'
                                : 'Điều chỉnh'}
                        </span>
                      </div>

                      <div className="mt-2.5 space-y-2">
                        {p.sections.map((sec, sIdx) => (
                          <div key={sIdx} className="border-t border-[#263036] pt-2">
                            <div className="font-mono text-[11px] font-bold uppercase text-[#ffbc00]">
                              <RichSkillText
                                text={sec.headingVi}
                                skills={inlineSkills}
                                entities={guideEntities}
                              />
                            </div>
                            <ul className="mt-1 space-y-1 text-[#c9c9c9]">
                              {sec.linesVi.map((line, lIdx) => (
                                <li key={lIdx}>
                                  •{' '}
                                  <RichSkillText
                                    text={line}
                                    skills={inlineSkills}
                                    entities={guideEntities}
                                  />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#7f8e95]">
                    Trang gốc chưa ghi nhận lịch sử bản vá cho {champion.nameVi}.
                  </p>
                )}
              </div>
            </section>
          )}

          {activeTab === 'counters' && (
            <ChampionCounterAndSynergySection
              champion={champion}
              detail={championDetail}
              championMap={championMap}
              itemMap={itemMap}
              encyclopediaItems={encItems}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="counters"
            />
          )}

          {activeTab === 'counter-items' && (
            <ChampionCounterAndSynergySection
              champion={champion}
              detail={championDetail}
              championMap={championMap}
              itemMap={itemMap}
              encyclopediaItems={encItems}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="counter-items"
            />
          )}

          {activeTab === 'combo' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              wrchinaGuide={championDetail.wrchinaGuide}
              wrchinaGuideUrl={championDetail.sources.wrchinaGuideUrl}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="combo"
            />
          )}

          {activeTab === 'tips' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              wrchinaGuide={championDetail.wrchinaGuide}
              wrchinaGuideUrl={championDetail.sources.wrchinaGuideUrl}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="tips"
            />
          )}

          {activeTab === 'con' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              wrchinaGuide={championDetail.wrchinaGuide}
              wrchinaGuideUrl={championDetail.sources.wrchinaGuideUrl}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="con"
            />
          )}
        </>
      )}
    </div>
  );
};
