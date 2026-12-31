import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Flame,
  Play,
  X,
} from 'lucide-react';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import type { InlineSkillRef } from '../../shared/InlineSkillText.tsx';
import { ChampionWrMetaBuildSection } from './ChampionWrMetaBuildSection.tsx';
import { ChampionGameplayGuideSection } from './ChampionGameplayGuideSection.tsx';
import { ChampionCounterAndSynergySection } from './ChampionCounterAndSynergySection.tsx';
import { useChampionDetailFile } from './useChampionDetailFile.ts';
import { LANE_MAP_VI, ROLE_MAP_VI } from '../../shared/constants-vi.ts';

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

  const { championMap, itemMap, runeMap, spellMap, encyclopedia } = useAppData();

  const activeTab = resolveTabParam(searchParams.get('tab'));
  const champion = id ? championMap.get(id) : undefined;
  const { detail: championDetail, loading: detailLoading } = useChampionDetailFile(id);

  const inlineSkills = useMemo<InlineSkillRef[]>(() => {
    if (!championDetail) return [];
    return championDetail.wrmeta.abilities.map((ab) => ({
      keyLabel: ab.keyLabel,
      nameVi: ab.nameVi,
      nameEn: ab.nameEn,
      iconUrl: ab.iconUrl,
    }));
  }, [championDetail]);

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

  const tierHexBg =
    metaStats?.tier.startsWith('S')
      ? 'bg-[#ff1c5c] text-white'
      : metaStats?.tier === 'A'
        ? 'bg-[#ffbc00] text-[#0c0f10]'
        : 'bg-[#60f0ff] text-[#0c0f10]';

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
      {/* HERO HEADER Y HỆT .champ-profile-hero CỦA WR-META.COM             */}
      {/* ================================================================= */}
      <header className="relative overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        {/* Ảnh splash nền sáng rõ ở góc phải giống wr-meta.com/1-ahri.html */}
        {heroSplashUrl && (
          <div className="pointer-events-none absolute inset-0">
            <img
              src={heroSplashUrl}
              alt={champion.nameVi}
              className="h-full w-full object-cover object-top opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0c0f10] via-[#0c0f10]/75 to-[#0c0f10]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0f10] via-transparent to-transparent" />
          </div>
        )}

        <div className="relative z-10 p-4 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
            {/* Cột trái: Avatar + Tiêu đề + Vai trò + 5 kỹ năng nhanh P/Q/W/E/R */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start lg:col-span-8">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded border-2 border-[#1cfb8c]/65 bg-[#0c0f10] shadow-[0_0_24px_rgba(28,251,140,0.2)] sm:h-28 sm:w-28">
                {heroSplashUrl ? (
                  <img
                    src={heroSplashUrl}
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
                    <span className="rounded border border-[#1cfb8c]/55 bg-[#1cfb8c]/15 px-2 py-0.5 text-[#1cfb8c]">
                      {primaryLaneLabel}
                    </span>
                  )}
                  {patchLabel && (
                    <span className="rounded border border-[#43515a] bg-[#12181b] px-2 py-0.5 text-[#c9c9c9]">
                      BẢN {patchLabel}
                    </span>
                  )}
                  {wm?.updatedDateVi && (
                    <span className="text-[10px] font-normal text-[#7f8e95]">
                      Cập nhật: {wm.updatedDateVi}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl font-black uppercase leading-tight tracking-wide text-white sm:text-[28px]">
                  <span className="text-[#1cfb8c]">{champion.nameVi}</span>{' '}
                  <span className="text-white">— Hướng Dẫn Lên Đồ</span>
                </h1>

                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                  <span className="uppercase text-[#7f8e95]">Vai trò:</span>
                  {rolesDisplay.map((roleLabel) => (
                    <span
                      key={roleLabel}
                      className="rounded border border-[#263036] bg-[#12181b]/90 px-2 py-0.5 font-bold uppercase text-white"
                    >
                      {roleLabel}
                    </span>
                  ))}
                </div>

                {/* Dải 5 icon kỹ năng nhanh P · Q · W · E · R (bấm mở xem nhanh ngay tại Hero) */}
                {wm && wm.abilities.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {wm.abilities.map((ab, idx) => {
                      const active = heroQuickSkillIdx === idx;
                      const keyBadgeCls =
                        ab.keyLabel === 'Q'
                          ? 'text-[#ffbc00]'
                          : ab.keyLabel === 'W'
                            ? 'text-[#60f0ff]'
                            : ab.keyLabel === 'E'
                              ? 'text-[#2bff65]'
                              : ab.keyLabel === 'R'
                                ? 'text-[#ff1c5c]'
                                : 'text-[#1cfb8c]';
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
                              : 'border-[#43515a] hover:border-[#1cfb8c]'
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
                            className={`absolute bottom-0 right-0 rounded-tl bg-black/90 px-1 font-mono text-[9px] font-black ${keyBadgeCls}`}
                          >
                            {ab.keyLabel}
                          </span>
                        </button>
                      );
                    })}
                    <span className="font-mono text-[10px] text-[#7f8e95]">
                      Bấm kỹ năng để xem nhanh
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Cột phải: Bảng 6 ô chỉ số Meta bán trong suốt đè trực tiếp trên Splash Art */}
            {metaStats && (
              <div className="lg:col-span-4">
                <div className="overflow-hidden rounded border border-[#263036]/90 bg-[#0c0f10]/55 backdrop-blur-sm">
                  <div className="flex items-center justify-between border-b border-[#263036]/80 bg-[#0c0f10]/70 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-[#7f8e95]">
                    <span>HIỆU SUẤT XẾP HẠNG</span>
                    <span className="text-[#1cfb8c]">{metaStats.rankLabelVi ?? 'Kim Cương+'}</span>
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-y divide-[#263036]/75 text-center font-mono">
                    <div className="flex flex-col items-center justify-center p-2.5">
                      <span
                        className={`wrm2-hex-badge inline-flex h-9 w-9 items-center justify-center text-base font-black shadow-[0_0_18px_rgba(255,188,0,0.45)] ${tierHexBg}`}
                      >
                        {metaStats.tier}
                      </span>
                      <span className="mt-1 text-[9px] uppercase tracking-wider text-[#c9c9c9]">
                        HẠNG (TIER)
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2.5">
                      <span className="text-lg font-black text-[#ffbc00]">
                        {metaStats.winRateText}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                        TỈ LỆ THẮNG
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2.5">
                      <span className="text-base font-black text-white">
                        {metaStats.pickRateText}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                        TỈ LỆ CHỌN
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2.5">
                      <span className="text-base font-black text-white">
                        {metaStats.banRateText}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                        TỈ LỆ CẤM
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2.5">
                      <span
                        className={`text-base font-black ${
                          trendPositive ? 'text-[#1cfb8c]' : 'text-[#ff1c5c]'
                        }`}
                      >
                        {metaStats.trendText}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                        XU HƯỚNG
                      </span>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2.5">
                      <span className="text-base font-black text-white">
                        {metaStats.championScoreText}
                      </span>
                      <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                        ĐIỂM TƯỚNG
                      </span>
                    </div>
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
                      {quickHeroSkill.descriptionVi}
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

          {/* =============================================================== */}
          {/* THANH 8 TAB NGANG ĐÚNG 100% THỨ TỰ WR-META.COM/1-AHRI.HTML      */}
          {/* =============================================================== */}
          <nav
            aria-label="Mục hướng dẫn tướng WR-Meta"
            className="wrm2-tab-rail mt-5 flex overflow-x-auto border border-[#263036] bg-[#0c0f10]"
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
            <div className="mt-3 flex items-center gap-2 rounded border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Tướng này đang chờ chạy lô trích xuất chi tiết từ WR-Meta (hiện đã hoàn thiện chuẩn
                mẫu Ahri và Lô 0: Fiora, Lee Sin, Jinx, Thresh).
              </span>
            </div>
          )}
        </div>
      </header>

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
            {champion.nameVi} chưa được chạy lô trích xuất từ WR-Meta
          </div>
          <p className="text-[#7f8e95]">
            Hệ thống chỉ hiển thị dữ liệu thật từ wr-meta.com và không tự bịa nội dung. Tướng này sẽ
            có đầy đủ 8 mục khi chạy lô đồng bộ tiếp theo.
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
                              {sec.headingVi}
                            </div>
                            <ul className="mt-1 space-y-1 text-[#c9c9c9]">
                              {sec.linesVi.map((line, lIdx) => (
                                <li key={lIdx}>• {line}</li>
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
              view="con"
            />
          )}
        </>
      )}
    </div>
  );
};
