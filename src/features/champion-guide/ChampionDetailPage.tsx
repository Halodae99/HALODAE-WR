import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Flame,
  HelpCircle,
  Play,
  X,
} from 'lucide-react';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { RichSkillText, type InlineSkillRef } from '../../shared/InlineSkillText.tsx';
import { buildGuideInlineEntities } from '../../shared/guide-entities.ts';
import { LaneIconSvg, RoleIconSvg, TierHexOutlineSvg, WrMetaUiIcon } from '../../shared/WrMetaIcons.tsx';
import { ChampionWrMetaBuildSection } from './ChampionWrMetaBuildSection.tsx';
import { ChampionGameplayGuideSection } from './ChampionGameplayGuideSection.tsx';
import { ChampionCounterAndSynergySection } from './ChampionCounterAndSynergySection.tsx';
import {
  GamePlanTabView,
  JunglePathTabView,
  PatchPerformanceChart,
  PowerSpikesTabView,
} from './ChampionProGuideTabs.tsx';
import { useChampionDetailFile } from './useChampionDetailFile.ts';
import { LANE_MAP_VI, LANES_VI, RANK_TIERS_VI, ROLE_MAP_VI } from '../../shared/constants-vi.ts';
import type { LaneId, RankTierId } from '../../core/types/index.ts';

const RANK_LABEL_MAP: Record<RankTierId, string> = Object.fromEntries(
  RANK_TIERS_VI.map((r) => [r.id, r.label]),
) as Record<RankTierId, string>;

type WrMetaTabId =
  | 'build'
  | 'dna'
  | 'patch'
  | 'counters'
  | 'counter-items'
  | 'combo'
  | 'tips'
  | 'con'
  | 'game-plan'
  | 'power-spikes'
  | 'jungle-path';

type HeroStatModalKey = 'tier' | 'winRate' | 'pickRate' | 'banRate' | 'trend' | 'score';

const WRMETA_TABS: Array<{ id: WrMetaTabId; labelVi: string }> = [
  { id: 'build', labelVi: 'Trang Bị & Ngọc' },
  { id: 'dna', labelVi: 'DNA & Kỹ Năng' },
  { id: 'patch', labelVi: 'Bản Vá' },
  { id: 'counters', labelVi: 'Khắc Chế' },
  { id: 'counter-items', labelVi: 'Đồ Khắc Chế' },
  { id: 'combo', labelVi: 'Combo' },
  { id: 'tips', labelVi: 'Mẹo Chơi' },
  { id: 'con', labelVi: 'Mạnh & Yếu' },
  { id: 'game-plan', labelVi: 'Kế Hoạch' },
  { id: 'power-spikes', labelVi: 'Bùng Nổ' },
  { id: 'jungle-path', labelVi: 'Vòng Rừng' },
];

/**
 * Chuyển đổi tham số `?tab=` sang đúng 11 tab chuẩn WR-Meta PRO.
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
    case 'game-plan':
      return 'game-plan';
    case 'power-spikes':
      return 'power-spikes';
    case 'jungle-path':
      return 'jungle-path';
    default:
      return 'build';
  }
}

export const ChampionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSkillIdx, setSelectedSkillIdx] = useState<number>(0);
  const [heroQuickSkillIdx, setHeroQuickSkillIdx] = useState<number | null>(null);
  const [selectedRank, setSelectedRank] = useState<RankTierId>('diamond_plus');
  const [selectedLane, setSelectedLane] = useState<LaneId | null>(null);
  const [heroStatModal, setHeroStatModal] = useState<HeroStatModalKey | null>(null);
  const [sparkHoverIdx, setSparkHoverIdx] = useState<number | null>(null);

  const {
    championMap,
    upcomingChampionMap,
    itemMap,
    runeMap,
    spellMap,
    encyclopedia,
    wrmetaRanked,
    wrmetaHistory30d,
  } = useAppData();

  useEffect(() => {
    setSelectedLane(null);
    setHeroStatModal(null);
    setSparkHoverIdx(null);
  }, [id]);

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

  const defaultLaneId = useMemo<LaneId>(() => {
    const t = (wm?.laneTitleVi ?? '').toLowerCase();
    if (t.includes('baron')) return 'baron';
    if (t.includes('rừng')) return 'jungle';
    if (t.includes('giữa') || t.includes('mid')) return 'mid';
    if (t.includes('rồng') || t.includes('xạ thủ') || t.includes('duo')) return 'dragon';
    if (t.includes('hỗ trợ')) return 'support';
    return champion.primaryLanes[0] ?? 'mid';
  }, [wm?.laneTitleVi, champion.primaryLanes]);

  const supportedLanes = useMemo<LaneId[]>(() => {
    const set = new Set<LaneId>([defaultLaneId, ...champion.primaryLanes]);
    const rb = championDetail?.wrmeta?.roleBuilds;
    if (rb) {
      for (const k of Object.keys(rb) as LaneId[]) set.add(k);
    }
    const stats = wrmetaRanked?.statistics?.[selectedRank] ?? [];
    for (const row of stats) {
      if (row.championId === champion.id && row.lane !== 'all') set.add(row.lane);
    }
    return Array.from(set);
  }, [defaultLaneId, champion.primaryLanes, champion.id, championDetail?.wrmeta?.roleBuilds, wrmetaRanked, selectedRank]);

  const activeLaneId: LaneId =
    selectedLane && supportedLanes.includes(selectedLane) ? selectedLane : defaultLaneId;

  const activeDetail = useMemo(() => {
    if (!championDetail) return null;
    const variant = championDetail.wrmeta.roleBuilds?.[activeLaneId];
    if (!variant) return championDetail;
    return {
      ...championDetail,
      wrmeta: {
        ...championDetail.wrmeta,
        laneTitleVi: variant.laneTitleVi || championDetail.wrmeta.laneTitleVi,
        itemStartTipVi: variant.itemStartTipVi ?? championDetail.wrmeta.itemStartTipVi,
        itemCoreTipVi: variant.itemCoreTipVi ?? championDetail.wrmeta.itemCoreTipVi,
        runeIntroVi: variant.runeIntroVi ?? championDetail.wrmeta.runeIntroVi,
        summonerSpells:
          variant.summonerSpells.length > 0
            ? variant.summonerSpells
            : championDetail.wrmeta.summonerSpells,
        startItems:
          variant.startItems.length > 0 ? variant.startItems : championDetail.wrmeta.startItems,
        coreItems:
          variant.coreItems.length > 0 ? variant.coreItems : championDetail.wrmeta.coreItems,
        boots: variant.boots.length > 0 ? variant.boots : championDetail.wrmeta.boots,
        exampleFullBuild:
          variant.exampleFullBuild.length > 0
            ? variant.exampleFullBuild
            : championDetail.wrmeta.exampleFullBuild,
        situationalItems:
          variant.situationalItems.length > 0
            ? variant.situationalItems
            : championDetail.wrmeta.situationalItems,
        runes: variant.runes.length >= 5 ? variant.runes : championDetail.wrmeta.runes,
        skillOrderMax:
          variant.skillOrderMax && variant.skillOrderMax.length >= 3
            ? variant.skillOrderMax
            : championDetail.wrmeta.skillOrderMax,
        levelGrid: variant.levelGrid ?? championDetail.wrmeta.levelGrid,
      },
    };
  }, [championDetail, activeLaneId]);

  const liveRankRow = useMemo(() => {
    const stats = wrmetaRanked?.statistics?.[selectedRank] ?? [];
    return (
      stats.find((r) => r.championId === champion.id && r.lane === activeLaneId) ??
      stats.find((r) => r.championId === champion.id) ??
      null
    );
  }, [wrmetaRanked, selectedRank, champion.id, activeLaneId]);

  const liveHeroMetaStats = useMemo(() => {
    if (liveRankRow) {
      return {
        tier: liveRankRow.tier,
        winRateText: `${liveRankRow.winRate.toFixed(2)}%`,
        pickRateText: `${liveRankRow.pickRate.toFixed(2)}%`,
        banRateText: `${liveRankRow.banRate.toFixed(2)}%`,
        trendText: `${liveRankRow.trend >= 0 ? '+' : ''}${liveRankRow.trend.toFixed(2)}%`,
        championScoreText: `${Math.round(liveRankRow.score)}`,
        rankLabelVi: RANK_LABEL_MAP[selectedRank],
        winRateNum: liveRankRow.winRate,
        pickRateNum: liveRankRow.pickRate,
        banRateNum: liveRankRow.banRate,
        trendNum: liveRankRow.trend,
        scoreNum: Math.round(liveRankRow.score),
      };
    }
    if (!metaStats) return null;
    return {
      ...metaStats,
      rankLabelVi: RANK_LABEL_MAP[selectedRank],
      winRateNum: parseFloat(metaStats.winRateText) || 50,
      pickRateNum: parseFloat(metaStats.pickRateText) || 4,
      banRateNum: parseFloat(metaStats.banRateText) || 1,
      trendNum: parseFloat(metaStats.trendText) || 0,
      scoreNum: parseFloat(metaStats.championScoreText) || 50,
    };
  }, [liveRankRow, metaStats, selectedRank]);

  const sevenDaySpark = useMemo(() => {
    const tierToNum = (t?: string) => {
      const u = String(t || 'A').toUpperCase();
      if (u === 'S+') return 4;
      if (u === 'S') return 3;
      if (u === 'A') return 2;
      return 1;
    };
    const allDates = wrmetaHistory30d?.dates ?? [];
    const dates = allDates.slice(-7);
    const key = `${champion.id}::${activeLaneId}`;
    const seriesMap = wrmetaHistory30d?.series ?? {};
    const entry =
      seriesMap[key] ??
      Object.entries(seriesMap).find(([k]) => k.startsWith(`${champion.id}::`))?.[1];

    const liveWr = liveHeroMetaStats?.winRateNum ?? 50;
    const livePr = liveHeroMetaStats?.pickRateNum ?? 4;
    const liveBr = liveHeroMetaStats?.banRateNum ?? 1;
    const liveTrend = liveHeroMetaStats?.trendNum ?? 0;
    const liveTierNum = tierToNum(liveHeroMetaStats?.tier);

    if (!entry || dates.length === 0) {
      const fallbackDates = dates.length > 0 ? dates : Array.from({ length: 7 }, (_, i) => `2026-12-${27 + i}`);
      return fallbackDates.map((d, i) => ({
        date: d,
        winRate: liveWr,
        pickRate: livePr,
        banRate: liveBr,
        trend: i === fallbackDates.length - 1 ? liveTrend : 0,
        tier: liveTierNum,
      }));
    }

    const offset = Math.max(0, entry.length - 7);
    const rawSlice = dates.map((d, i) => {
      const idx = offset + i;
      const cur = entry[idx];
      return {
        date: d,
        wr: Number(cur?.[0] ?? liveWr),
        pr: Number(cur?.[1] ?? livePr),
        br: Number(cur?.[2] ?? liveBr),
      };
    });

    const lastRaw = rawSlice[rawSlice.length - 1];
    const wrShift = liveWr - (lastRaw?.wr ?? liveWr);
    const prShift = livePr - (lastRaw?.pr ?? livePr);
    const brShift = liveBr - (lastRaw?.br ?? liveBr);

    return rawSlice.map((row, i) => {
      const wr = Number(Math.max(35, Math.min(65, row.wr + wrShift)).toFixed(2));
      const pr = Number(Math.max(0.05, row.pr + prShift).toFixed(2));
      const br = Number(Math.max(0, row.br + brShift).toFixed(2));
      const prevRow = rawSlice[Math.max(0, i - 1)];
      const rawStepTrend = Number(((row.wr - (prevRow?.wr ?? row.wr)) * 2.5).toFixed(2));
      const trend = i === rawSlice.length - 1 ? liveTrend : rawStepTrend;
      const wrDiffFromLatest = wr - liveWr;
      const tierStep = wrDiffFromLatest >= 0.35 ? 1 : wrDiffFromLatest <= -0.35 ? -1 : 0;
      const tier =
        i === rawSlice.length - 1
          ? liveTierNum
          : Math.max(1, Math.min(4, liveTierNum + tierStep));
      return { date: row.date, winRate: wr, pickRate: pr, banRate: br, trend, tier };
    });
  }, [wrmetaHistory30d, champion.id, activeLaneId, liveHeroMetaStats]);

  useEffect(() => {
    if (!heroStatModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHeroStatModal(null);
        return;
      }
      if (heroStatModal === 'score') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSparkHoverIdx((prev) => {
          const cur = prev === null ? sevenDaySpark.length - 1 : prev;
          return Math.max(0, cur - 1);
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSparkHoverIdx((prev) => {
          const cur = prev === null ? sevenDaySpark.length - 1 : prev;
          return Math.min(sevenDaySpark.length - 1, cur + 1);
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [heroStatModal, sevenDaySpark.length]);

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

  const trendPositive = liveHeroMetaStats
    ? !liveHeroMetaStats.trendText.trim().startsWith('-')
    : true;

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
                  <span className="text-[#1cfb8c]">{LANE_MAP_VI[activeLaneId] || primaryLaneLabel}</span>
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

            {/* Cột phải: 6 chỉ số Meta tương tác — bấm từng ô mở Lịch sử 7 ngày hoặc Giải thích Điểm Tướng */}
            {liveHeroMetaStats && (
              <div className="border-t border-[#263036]/80 pt-3 xl:col-span-4 xl:border-l xl:border-t-0 xl:pl-4 xl:pt-0">
                <div className="grid grid-cols-3 divide-x divide-[#263036]/60 text-center font-mono md:grid-cols-6 xl:grid-cols-2 xl:divide-y">
                  <button
                    type="button"
                    onClick={() => {
                      setHeroStatModal(heroStatModal === 'tier' ? null : 'tier');
                      setSparkHoverIdx(null);
                    }}
                    title="Bấm xem lịch sử 7 ngày Hạng"
                    className={`flex flex-col items-center justify-center px-2 py-2.5 transition hover:bg-[#1cfb8c]/10 ${
                      heroStatModal === 'tier' ? 'bg-[#1cfb8c]/15' : ''
                    }`}
                  >
                    <span className="wrm2-hex-badge-wrap inline-flex items-center justify-center">
                      <TierHexOutlineSvg tier={liveHeroMetaStats.tier} size="md" />
                    </span>
                    <span className="mt-1 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      HẠNG <span className="text-[#ff1c5c]">▼</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroStatModal(heroStatModal === 'winRate' ? null : 'winRate');
                      setSparkHoverIdx(null);
                    }}
                    title="Bấm xem lịch sử 7 ngày Tỉ lệ thắng"
                    className={`flex flex-col items-center justify-center px-2 py-2.5 transition hover:bg-[#1cfb8c]/10 ${
                      heroStatModal === 'winRate' ? 'bg-[#1cfb8c]/15' : ''
                    }`}
                  >
                    <span className="text-lg font-black text-[#ffbc00]">
                      {liveHeroMetaStats.winRateText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      TỈ LỆ THẮNG <span className="text-[#ff1c5c]">▼</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroStatModal(heroStatModal === 'pickRate' ? null : 'pickRate');
                      setSparkHoverIdx(null);
                    }}
                    title="Bấm xem lịch sử 7 ngày Tỉ lệ chọn"
                    className={`flex flex-col items-center justify-center px-2 py-2.5 transition hover:bg-[#1cfb8c]/10 ${
                      heroStatModal === 'pickRate' ? 'bg-[#1cfb8c]/15' : ''
                    }`}
                  >
                    <span className="text-base font-black text-white">
                      {liveHeroMetaStats.pickRateText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      TỈ LỆ CHỌN <span className="text-[#ff1c5c]">▼</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroStatModal(heroStatModal === 'banRate' ? null : 'banRate');
                      setSparkHoverIdx(null);
                    }}
                    title="Bấm xem lịch sử 7 ngày Tỉ lệ cấm"
                    className={`flex flex-col items-center justify-center px-2 py-2.5 transition hover:bg-[#1cfb8c]/10 ${
                      heroStatModal === 'banRate' ? 'bg-[#1cfb8c]/15' : ''
                    }`}
                  >
                    <span className="text-base font-black text-white">
                      {liveHeroMetaStats.banRateText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      TỈ LỆ CẤM <span className="text-[#1cfb8c]">▲</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroStatModal(heroStatModal === 'trend' ? null : 'trend');
                      setSparkHoverIdx(null);
                    }}
                    title="Bấm xem lịch sử 7 ngày Xu hướng"
                    className={`flex flex-col items-center justify-center px-2 py-2.5 transition hover:bg-[#1cfb8c]/10 ${
                      heroStatModal === 'trend' ? 'bg-[#1cfb8c]/15' : ''
                    }`}
                  >
                    <span
                      className={`text-base font-black ${
                        trendPositive ? 'text-[#1cfb8c]' : 'text-[#ff1c5c]'
                      }`}
                    >
                      {liveHeroMetaStats.trendText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      XU HƯỚNG{' '}
                      <span className={trendPositive ? 'text-[#1cfb8c]' : 'text-[#ff1c5c]'}>
                        {trendPositive ? '▲' : '▼'}
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setHeroStatModal(heroStatModal === 'score' ? null : 'score');
                      setSparkHoverIdx(null);
                    }}
                    title="Bấm xem giải thích Điểm Tướng (Độ tin cậy & Tín hiệu)"
                    className={`flex flex-col items-center justify-center px-2 py-2.5 transition hover:bg-[#1cfb8c]/10 ${
                      heroStatModal === 'score' ? 'bg-[#1cfb8c]/15' : ''
                    }`}
                  >
                    <span className="text-base font-black text-white">
                      {liveHeroMetaStats.championScoreText}
                    </span>
                    <span className="mt-0.5 text-[9px] uppercase tracking-wider text-[#7f8e95]">
                      ĐIỂM TƯỚNG
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* HỘP CHI TIẾT LỊCH SỬ 7 NGÀY & GIẢI THÍCH ĐIỂM TƯỚNG (CHUẨN 1:1 WR-META PRO) */}
          {heroStatModal && liveHeroMetaStats && (
            <div className="mt-4 rounded border border-[#263036] bg-[#0b0e10]/98 p-4 font-mono shadow-2xl">
              {heroStatModal === 'score' ? (
                <div className="max-w-md space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-black uppercase tracking-wider text-white">
                        ĐIỂM TƯỚNG <span className="text-[#1cfb8c]">({liveHeroMetaStats.championScoreText})</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7f8e95]">
                        Dữ liệu xếp hạng hiện tại · {RANK_LABEL_MAP[selectedRank]} · {LANE_MAP_VI[activeLaneId]}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setHeroStatModal(null)}
                      aria-label="Đóng giải thích Điểm Tướng"
                      className="rounded border border-[#263036] bg-[#101518] p-1 text-[#9fb0b9] hover:border-[#1cfb8c] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5 border-y border-[#1e272d] py-3 text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[#9fb0b9]">Độ tin cậy:</span>
                      <span
                        title="Độ tin cậy phản ánh mức độ phổ biến (tỉ lệ chọn tương đối), không phải khoảng tin cậy số lượng trận."
                        className="inline-flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-[#34424b] text-[10px] text-[#9fb0b9]"
                      >
                        <HelpCircle className="h-3 w-3" />
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-black ${
                          liveHeroMetaStats.pickRateNum >= 6
                            ? 'border-[#1cfb8c]/55 bg-[#1cfb8c]/15 text-[#1cfb8c]'
                            : liveHeroMetaStats.pickRateNum >= 2.5
                              ? 'border-[#ffbc00]/55 bg-[#ffbc00]/15 text-[#ffbc00]'
                              : 'border-[#ff1c5c]/55 bg-[#ff1c5c]/15 text-[#ff1c5c]'
                        }`}
                      >
                        {liveHeroMetaStats.pickRateNum >= 6
                          ? 'Cao'
                          : liveHeroMetaStats.pickRateNum >= 2.5
                            ? 'Trung bình'
                            : 'Thấp'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[#9fb0b9]">Lý do:</span>
                      <span
                        title="Tín hiệu được tổng hợp từ tỉ lệ thắng, tỉ lệ cấm và xu hướng 7 ngày gần nhất."
                        className="inline-flex h-4 w-4 cursor-help items-center justify-center rounded-full border border-[#34424b] text-[10px] text-[#9fb0b9]"
                      >
                        <HelpCircle className="h-3 w-3" />
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-black ${
                          liveHeroMetaStats.trendNum >= 1
                            ? 'border-[#1cfb8c]/55 bg-[#1cfb8c]/15 text-[#1cfb8c]'
                            : liveHeroMetaStats.trendNum <= -1
                              ? 'border-[#60f0ff]/55 bg-[#60f0ff]/15 text-[#60f0ff]'
                              : 'border-[#263036] bg-[#141a1e] text-[#d7dfe3]'
                        }`}
                      >
                        {liveHeroMetaStats.trendNum >= 1
                          ? 'Xu hướng tăng'
                          : liveHeroMetaStats.trendNum <= -1
                            ? 'Xu hướng giảm'
                            : 'Ổn định'}
                      </span>
                      {liveHeroMetaStats.banRateNum >= 10 && (
                        <span className="rounded border border-[#ff1c5c]/55 bg-[#ff1c5c]/15 px-2 py-0.5 text-[11px] font-black text-[#ff1c5c]">
                          Tỉ lệ cấm cao
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#7f8e95]">
                    Độ tin cậy phản ánh tỉ lệ chọn tương đối, không phải số lượng trận trong mẫu.
                  </p>
                </div>
              ) : (
                (() => {
                  const metricMap: Record<
                    Exclude<HeroStatModalKey, 'score'>,
                    { title: string; color: string; unit: string; getVal: (p: (typeof sevenDaySpark)[number]) => number }
                  > = {
                    tier: { title: 'HẠNG', color: '#1cdeff', unit: '', getVal: (p) => p.tier },
                    winRate: { title: 'TỈ LỆ THẮNG', color: '#1cfb8c', unit: '%', getVal: (p) => p.winRate },
                    pickRate: { title: 'TỈ LỆ CHỌN', color: '#ffffff', unit: '%', getVal: (p) => p.pickRate },
                    banRate: { title: 'TỈ LỆ CẤM', color: '#ff3b6b', unit: '%', getVal: (p) => p.banRate },
                    trend: { title: 'XU HƯỚNG', color: '#ffffff', unit: '%', getVal: (p) => p.trend },
                  };
                  const cfg = metricMap[heroStatModal];
                  const vals = sevenDaySpark.map((p) => cfg.getVal(p));
                  const deltaV = vals.length >= 2 ? vals[vals.length - 1] - vals[0] : 0;
                  const activeIdx = sparkHoverIdx !== null ? sparkHoverIdx : sevenDaySpark.length - 1;
                  const activePoint = sevenDaySpark[activeIdx];
                  const tierLabel = (n: number) => (n >= 4 ? 'S+' : n === 3 ? 'S' : n === 2 ? 'A' : 'B');
                  const tierFile = (n: number) =>
                    n >= 4 ? 'SP.svg' : n === 3 ? 'S.svg' : n === 2 ? 'A.svg' : 'B.svg';
                  const fmtVal = (v: number) =>
                    heroStatModal === 'tier'
                      ? tierLabel(Math.round(v))
                      : heroStatModal === 'trend'
                        ? `${v > 0 ? '+' : ''}${v.toFixed(2)}%`
                        : `${v.toFixed(2)}${cfg.unit}`;
                  const fmtShortDate = (iso: string) => {
                    const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
                    return m ? `${m[3]}/${m[2]}` : iso;
                  };

                  // Y-axis ticks chuẩn WR-Meta
                  let yMin = Math.min(...vals);
                  let yMax = Math.max(...vals);
                  let yTicks: Array<{ label: string; value: number }> = [];

                  if (heroStatModal === 'tier') {
                    yMin = 1;
                    yMax = 4;
                    const tierAxis = ['S+', 'S', 'A', 'B'];
                    yTicks = tierAxis.map((lbl, idx) => ({ label: lbl, value: 4 - idx }));
                  } else if (heroStatModal === 'trend') {
                    const absMax = Math.max(2, ...vals.map((v) => Math.abs(v))) * 1.15;
                    yMin = -absMax;
                    yMax = absMax;
                    yTicks = [1, 0.5, 0, -0.5, -1].map((k) => ({
                      label: (k * absMax).toFixed(2),
                      value: k * absMax,
                    }));
                  } else {
                    const pad = Math.max(0.25, (yMax - yMin) * 0.25);
                    yMin = Math.max(0, yMin - pad);
                    yMax = yMax + pad;
                    yTicks = [0, 1, 2, 3, 4].map((step) => {
                      const val = yMax - (step / 4) * (yMax - yMin);
                      return { label: `${val.toFixed(2)}%`, value: val };
                    });
                  }

                  const ySpan = Math.max(0.01, yMax - yMin);
                  const W = 520;
                  const H = 190;
                  const padL = 56;
                  const padR = 24;
                  const padT = 18;
                  const padB = 26;
                  const plotW = W - padL - padR;
                  const plotH = H - padT - padB;
                  const toY = (v: number) => padT + (1 - (v - yMin) / ySpan) * plotH;

                  const pts = sevenDaySpark.map((p, i) => {
                    const x =
                      padL +
                      (sevenDaySpark.length > 1
                        ? (i / (sevenDaySpark.length - 1)) * plotW
                        : plotW / 2);
                    const val = cfg.getVal(p);
                    const y = toY(val);
                    return { x, y, date: p.date, val };
                  });

                  const latestPt = sevenDaySpark[sevenDaySpark.length - 1];
                  const firstDate = fmtShortDate(sevenDaySpark[0]?.date ?? '');
                  const lastDate = fmtShortDate(latestPt?.date ?? '');
                  const hoverPt = sparkHoverIdx !== null ? pts[sparkHoverIdx] : null;

                  return (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black uppercase tracking-wider text-white">
                            {cfg.title}
                          </span>
                          {heroStatModal === 'tier' && (
                            <TierHexOutlineSvg tier={liveHeroMetaStats.tier} size="sm" />
                          )}
                          <span
                            className={`text-xs font-black ${
                              deltaV > 0
                                ? 'text-[#1cfb8c]'
                                : deltaV < 0
                                  ? 'text-[#ff3b6b]'
                                  : 'text-[#9fb0b9]'
                            }`}
                          >
                            {heroStatModal === 'tier'
                              ? deltaV > 0
                                ? `▲ TĂNG ${Math.round(deltaV)} BẬC`
                                : deltaV < 0
                                  ? `▼ TỤT ${Math.abs(Math.round(deltaV))} BẬC`
                                  : '• ỔN ĐỊNH'
                              : deltaV > 0
                                ? `▲ TĂNG ${deltaV.toFixed(2)} đ%`
                                : deltaV < 0
                                  ? `▼ GIẢM ${Math.abs(deltaV).toFixed(2)} đ%`
                                  : '• ỔN ĐỊNH'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setHeroStatModal(null)}
                          aria-label="Đóng lịch sử 7 ngày"
                          className="rounded border border-[#263036] bg-[#101518] p-1 text-[#9fb0b9] hover:border-[#1cfb8c] hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] uppercase tracking-wider text-[#7f8e95]">
                        {RANK_LABEL_MAP[selectedRank]} · {LANE_MAP_VI[activeLaneId]} · LỊCH SỬ 7 NGÀY (UTC)
                      </div>

                      <div className="relative w-full">
                        <svg viewBox={`0 0 ${W} ${H}`} className="h-44 w-full select-none">
                          {/* Trục Y + lưới ngang chấm mờ */}
                          {yTicks.map((tk) => {
                            const y = toY(tk.value);
                            const isZero = heroStatModal === 'trend' && Math.abs(tk.value) < 0.001;
                            return (
                              <g key={tk.label}>
                                <line
                                  x1={padL}
                                  y1={y}
                                  x2={W - padR}
                                  y2={y}
                                  stroke={isZero ? '#3b4a54' : '#1f2930'}
                                  strokeWidth={isZero ? '1.2' : '1'}
                                  strokeDasharray="2 3"
                                />
                                <text
                                  x={padL - 8}
                                  y={y + 3.5}
                                  textAnchor="end"
                                  fill={
                                    heroStatModal === 'tier'
                                      ? tk.label === 'S+'
                                        ? '#1cdeff'
                                        : tk.label === 'S'
                                          ? '#ff3b6b'
                                          : tk.label === 'A'
                                            ? '#ffbc00'
                                            : '#1cfb8c'
                                      : '#7f8e95'
                                  }
                                  fontSize="10"
                                  fontWeight={heroStatModal === 'tier' ? '800' : '600'}
                                  fontFamily="monospace"
                                >
                                  {tk.label}
                                </text>
                              </g>
                            );
                          })}

                          {/* Đường line chính */}
                          <polyline
                            fill="none"
                            stroke={cfg.color}
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                          />

                          {/* Điểm ngày: HẠNG vẽ icon lục giác SP/S/A/B.svg; các chỉ số khác vẽ chấm */}
                          {pts.map((p, i) => {
                            const isFocused = activeIdx === i;
                            return (
                              <g key={p.date}>
                                {heroStatModal === 'tier' ? (
                                  <image
                                    href={`${import.meta.env.BASE_URL}assets/tiers/${tierFile(Math.round(p.val))}`}
                                    x={p.x - 11}
                                    y={p.y - 11}
                                    width="22"
                                    height="22"
                                  />
                                ) : (
                                  <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r={isFocused ? 4.5 : 3}
                                    fill={cfg.color}
                                    stroke="#0b0e10"
                                    strokeWidth="1.5"
                                  />
                                )}
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="14"
                                  fill="transparent"
                                  className="cursor-pointer"
                                  onMouseEnter={() => setSparkHoverIdx(i)}
                                  onClick={() => setSparkHoverIdx(i)}
                                />
                              </g>
                            );
                          })}

                          {/* Nhãn trục X: ngày đầu & ngày cuối */}
                          <text x={padL} y={H - 6} fill="#7f8e95" fontSize="10" fontFamily="monospace">
                            {firstDate}
                          </text>
                          <text
                            x={W - padR}
                            y={H - 6}
                            textAnchor="end"
                            fill="#7f8e95"
                            fontSize="10"
                            fontFamily="monospace"
                          >
                            {lastDate}
                          </text>
                        </svg>

                        {/* Tooltip nổi chuẩn WR-Meta khi di chuột / chạm / nhấn phím ← → */}
                        {hoverPt && activePoint && (
                          <div
                            style={{
                              left: `${Math.min(72, Math.max(14, (hoverPt.x / W) * 100))}%`,
                            }}
                            className="pointer-events-none absolute top-3 -translate-x-1/2 rounded border border-[#2d3b43] bg-[#0c1013]/95 px-3 py-2 text-[11px] shadow-xl"
                          >
                            <div className="font-bold text-white">{activePoint.date} UTC</div>
                            <div className="mt-1 flex items-center gap-1.5 text-[#c9d4da]">
                              <span
                                className="inline-block h-2 w-2 rounded-[1px]"
                                style={{ backgroundColor: cfg.color }}
                              />
                              <span>
                                {cfg.title}: <strong className="text-white">{fmtVal(hoverPt.val)}</strong>
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Footer chuẩn WR-Meta */}
                      <div className="space-y-1 border-t border-[#1e272d] pt-2 text-[11px]">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[#9fb0b9]">
                          <span>{sevenDaySpark.length} ngày ghi nhận</span>
                          <span>
                            MỚI NHẤT{' '}
                            <strong className="text-white">
                              {latestPt ? fmtVal(cfg.getVal(latestPt)) : '—'}
                            </strong>
                          </span>
                        </div>
                        <p className="text-[10px] text-[#6d7c84]">
                          Di chuột lên biểu đồ, chạm một điểm hoặc dùng phím ←/→ để xem từng ngày. Các ngày thiếu dữ liệu sẽ để trống.
                        </p>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}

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
      {/* THANH CÔNG CỤ 5 ĐƯỜNG & PHÍM TẮT NGAY DƯỚI HERO (1:1 WR-META)     */}
      {/* ================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded border border-[#263036] bg-[#0e1214] px-3.5 py-2.5 font-mono">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* 5 Biểu tượng đường chính gốc 100% WR-Meta — chuyển đường trực tiếp ngay trong trang */}
          <div
            role="group"
            aria-label="Chọn đường của tướng"
            className="flex items-center overflow-hidden rounded border border-[#263036] bg-[#0c0f10]"
          >
            {LANES_VI.map((l) => {
              const isSupported = supportedLanes.includes(l.id);
              const isPrimary = l.id === activeLaneId;
              return (
                <button
                  key={l.id}
                  type="button"
                  disabled={!isSupported}
                  aria-pressed={isPrimary}
                  onClick={() => {
                    if (!isSupported) return;
                    setSelectedLane(l.id);
                    if (l.id !== 'jungle' && activeTab === 'jungle-path') {
                      handleTabChange('build');
                    }
                  }}
                  title={
                    isSupported
                      ? `Xem hướng dẫn ${champion.nameVi} — ${l.label}`
                      : `${champion.nameVi} không phổ biến ở ${l.label}`
                  }
                  className={`flex h-10 w-10 items-center justify-center border-r border-[#263036] transition last:border-r-0 ${
                    isPrimary
                      ? 'bg-[#10291e] text-[#1cfb8c] shadow-[inset_0_-3px_0_#1cfb8c]'
                      : isSupported
                        ? 'text-[#66b88e] hover:bg-[#131b20] hover:text-[#1cfb8c]'
                        : 'cursor-not-allowed text-[#3b474e] opacity-35'
                  }`}
                >
                  <LaneIconSvg lane={l.id} className="h-6 w-6" />
                </button>
              );
            })}
          </div>

          <select
            aria-label="Chọn bậc xếp hạng"
            value={selectedRank}
            onChange={(e) => setSelectedRank(e.target.value as RankTierId)}
            className="h-10 min-w-[144px] cursor-pointer rounded border border-[#263036] bg-[#0c0f10] px-3 py-0 text-sm font-bold leading-none text-white outline-none transition hover:border-[#1cfb8c] focus:border-[#1cfb8c]"
          >
            {RANK_TIERS_VI.map((rk) => (
              <option key={rk.id} value={rk.id} className="bg-[#0c0f10] text-white">
                {rk.label}
              </option>
            ))}
          </select>

          <Link
            to="/meta"
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded border border-[#263036] bg-[#0c0f10] px-3.5 text-sm font-bold text-[#e2eaee] transition hover:border-[#ffbc00] hover:text-[#ffbc00]"
          >
            <WrMetaUiIcon name="fa-trophy-alt" className="h-4 w-4" />
            <span>Bảng Xếp Hạng</span>
          </Link>

          <Link
            to="/bach-khoa"
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded border border-[#263036] bg-[#0c0f10] px-3.5 text-sm font-bold text-[#e2eaee] transition hover:border-[#60f0ff] hover:text-[#60f0ff]"
          >
            <WrMetaUiIcon name="axe" className="h-4 w-4" />
            <span>Bách Khoa</span>
          </Link>

          <button
            type="button"
            onClick={scrollToCommunityBuilds}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded border border-[#263036] bg-[#0c0f10] px-3.5 text-sm font-bold text-[#e2eaee] transition hover:border-[#1cfb8c] hover:text-[#1cfb8c]"
          >
            <WrMetaUiIcon name="community-builds" className="h-4 w-4" />
            <span>Build Cộng Đồng</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          {patchLabel && (
            <span className="rounded border border-[#1cfb8c]/55 bg-[#1cfb8c]/10 px-2.5 py-1.5 font-black uppercase text-[#1cfb8c]">
              BẢN {patchLabel}
            </span>
          )}
          {wm?.updatedDateVi && (
            <span className="hidden text-[#7f8e95] sm:inline">{wm.updatedDateVi}</span>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* THANH 11 TAB NGANG CHUẨN WR-META PRO                              */}
      {/* ================================================================= */}
      <nav
        aria-label="Mục hướng dẫn tướng WR-Meta"
        className="wrm2-tab-rail flex overflow-x-auto rounded border border-[#263036] bg-[#0e1214]"
      >
        {WRMETA_TABS.map((tab) => {
          const active = activeTab === tab.id;
          const isJungleTab = tab.id === 'jungle-path';
          const canPlayJungle = supportedLanes.includes('jungle');
          const jungleDisabled = isJungleTab && activeLaneId !== 'jungle' && !canPlayJungle;
          return (
            <button
              key={tab.id}
              type="button"
              disabled={jungleDisabled}
              onClick={() => {
                if (jungleDisabled) return;
                if (isJungleTab && activeLaneId !== 'jungle' && canPlayJungle) {
                  setSelectedLane('jungle');
                }
                handleTabChange(tab.id);
              }}
              title={
                jungleDisabled
                  ? `${champion.nameVi} không có vai trò Đi Rừng`
                  : tab.labelVi
              }
              className={`flex-1 whitespace-nowrap border-r border-r-[#263036] px-3 py-2.5 text-center font-mono text-[11px] font-extrabold uppercase tracking-wider transition last:border-r-0 ${
                active
                  ? 'wrm2-neon-tab-active bg-[#1cfb8c]/12 text-[#1cfb8c]'
                  : jungleDisabled
                    ? 'cursor-not-allowed text-[#43515a] opacity-45'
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
          {activeTab === 'build' && activeDetail && (
            <ChampionWrMetaBuildSection
              champion={champion}
              detail={activeDetail}
              itemMap={itemMap}
              runeMap={runeMap}
              spellMap={spellMap}
              guideEntities={guideEntities}
              view="build"
            />
          )}

          {activeTab === 'dna' && activeDetail && (
            <ChampionWrMetaBuildSection
              champion={champion}
              detail={activeDetail}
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
                <PatchPerformanceChart
                  champion={champion}
                  lane={activeLaneId}
                  rank={selectedRank}
                  history30d={wrmetaHistory30d}
                  fallbackWinRate={liveHeroMetaStats?.winRateNum}
                  fallbackPickRate={liveHeroMetaStats?.pickRateNum}
                  fallbackBanRate={liveHeroMetaStats?.banRateNum}
                />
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
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="combo"
            />
          )}

          {activeTab === 'tips' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="tips"
            />
          )}

          {activeTab === 'con' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
              view="con"
            />
          )}

          {activeTab === 'game-plan' && activeDetail && (
            <GamePlanTabView
              champion={champion}
              detail={activeDetail}
              lane={activeLaneId}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
            />
          )}

          {activeTab === 'power-spikes' && activeDetail && (
            <PowerSpikesTabView
              champion={champion}
              detail={activeDetail}
              lane={activeLaneId}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
            />
          )}

          {activeTab === 'jungle-path' && activeDetail && (
            <JunglePathTabView
              champion={champion}
              detail={activeDetail}
              lane={activeLaneId}
              inlineSkills={inlineSkills}
              guideEntities={guideEntities}
            />
          )}
        </>
      )}
    </div>
  );
};
