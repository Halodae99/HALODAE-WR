import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Clock,
  History,
  LineChart,
  ListOrdered,
  Shuffle,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import type { LaneId, RankTierId } from '../../core/types/index.ts';
import type { RankedToolId } from '../../core/ranked-tools/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { LANES_VI, RANK_TIERS_VI } from '../../shared/constants-vi.ts';
import {
  AnalyticsView,
  MetaShiftView,
  MetaTrendsView,
  StatisticsView,
  TopMetaView,
} from './RankedDataViews.tsx';
import {
  MatchupPredictionView,
  TierMakerView,
  TimingMapView,
} from './RankedInteractiveViews.tsx';

const TOOL_META: Record<
  RankedToolId,
  { titleVi: string; subtitleVi: string; icon: React.ComponentType<{ className?: string }> }
> = {
  'tier-maker': {
    titleVi: 'Tự Xếp Hạng (Tier List Maker)',
    subtitleVi: 'Tự tạo bảng xếp hạng tướng Tốc Chiến từ đầu hoặc nạp nhanh từ Tier List hiện tại.',
    icon: ListOrdered,
  },
  'meta-trends': {
    titleVi: 'Xu Hướng Meta (Meta Trends)',
    subtitleVi: 'Theo dõi biến động Tỉ lệ thắng, Chọn, Cấm & Điểm tướng của tối đa 6 tướng cùng lúc.',
    icon: Shuffle,
  },
  'meta-shift': {
    titleVi: 'Biến Động Bậc (Meta Shift)',
    subtitleVi: 'So sánh lịch sử giữa các kỳ cập nhật để xem tướng nào Thăng Hạng ▲ hay Tụt Hạng ▼.',
    icon: History,
  },
  'matchup-prediction': {
    titleVi: 'Dự Đoán Kèo 5v5 (Matchup Prediction)',
    subtitleVi: 'So sánh 2 đội hình 5v5 Xanh vs Đỏ dựa trên Khắc chế 144 tướng, Cộng hợp, Vai trò và Bậc Tier.',
    icon: Swords,
  },
  analytics: {
    titleVi: 'Phân Tích & So Sánh (Analytics)',
    subtitleVi: 'So sánh đối đầu 1-1 hai tướng cùng đường và bậc rank (miễn phí không giới hạn).',
    icon: LineChart,
  },
  statistics: {
    titleVi: 'Bảng Thống Kê (Statistics)',
    subtitleVi: 'Bảng đầy đủ chỉ số Thắng / Chọn / Cấm / Xu hướng / Điểm Tướng (khớp 97,8% WR-Meta) cho mọi bậc rank.',
    icon: BarChart3,
  },
  'top-meta': {
    titleVi: 'Phân Tích Top Meta (Top Meta)',
    subtitleVi: 'So sánh nhóm tướng leo rank ổn định nhất (trung bình 7–30 ngày) và nhóm rủi ro thấp điểm.',
    icon: Zap,
  },
  'timing-map': {
    titleVi: 'Bản Đồ Mục Tiêu (Timing Map)',
    subtitleVi: 'Tra cứu chính xác mốc giây xuất hiện và vị trí Rồng, Sứ Giả, Baron, Cua, Bùa chuẩn Rift Guide.',
    icon: Clock,
  },
};

const QUICK_TOOL_TABS: Array<{ id: RankedToolId | 'meta'; label: string; to: string }> = [
  { id: 'meta', label: 'Bảng Xếp Hạng', to: '/meta' },
  { id: 'meta-trends', label: 'Xu Hướng Meta', to: '/ranked-tools/meta-trends' },
  { id: 'meta-shift', label: 'Biến Động Bậc', to: '/ranked-tools/meta-shift' },
  { id: 'matchup-prediction', label: 'Dự Đoán 5v5', to: '/ranked-tools/matchup-prediction' },
  { id: 'analytics', label: 'Phân Tích', to: '/ranked-tools/analytics' },
  { id: 'statistics', label: 'Thống Kê', to: '/ranked-tools/statistics' },
  { id: 'top-meta', label: 'Top Meta', to: '/ranked-tools/top-meta' },
  { id: 'timing-map', label: 'Bản Đồ Mục Tiêu', to: '/ranked-tools/timing-map' },
];

function resolveToolId(raw?: string): RankedToolId {
  if (raw && raw in TOOL_META) return raw as RankedToolId;
  return 'statistics';
}

export const RankedToolsPage: React.FC = () => {
  const { tool } = useParams<{ tool?: string }>();
  const navigate = useNavigate();
  const { dictionary, championMap, matchups, wrmetaRanked, wrmetaHistory30d } = useAppData();

  const activeTool = resolveToolId(tool);
  const [lane, setLane] = useState<LaneId | 'all'>('all');
  const [rankTier, setRankTier] = useState<RankTierId>('diamond_plus');

  const metaInfo = TOOL_META[activeTool];
  const HeaderIcon = metaInfo.icon;
  const needsLaneRankFilter = activeTool !== 'timing-map' && activeTool !== 'analytics';
  const needsLaneFilter =
    activeTool !== 'timing-map' &&
    activeTool !== 'matchup-prediction' &&
    activeTool !== 'analytics';

  return (
    <div className="space-y-4">
      {/* Header chuẩn WR-Meta Tactical Dark HUD */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-3 border-b border-[#263036] px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#1cfb8c]/50 bg-[#1cfb8c]/12 text-[#1cfb8c]">
              <HeaderIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                CÔNG CỤ XẾP HẠNG / RANKED TOOLS · MIỄN PHÍ 100%
              </div>
              <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
                {metaInfo.titleVi}
              </h1>
              <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">{metaInfo.subtitleVi}</p>
            </div>
          </div>

          <Link
            to="/meta"
            className="inline-flex items-center gap-1.5 rounded border border-[#ffbc00]/50 bg-[#ffbc00]/10 px-3 py-1.5 font-mono text-[11px] font-black uppercase text-[#ffbc00] hover:bg-[#ffbc00]/20"
          >
            <Trophy className="h-3.5 w-3.5" /> Bảng Xếp Hạng
          </Link>
        </div>

        {/* Thanh chuyển nhanh 9 công cụ Ranked Tools */}
        <div className="wrm2-tab-rail flex overflow-x-auto bg-[#0c0f10] font-mono">
          {QUICK_TOOL_TABS.map((t) => {
            const active = t.id === activeTool;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => navigate(t.to)}
                className={`whitespace-nowrap border-r border-[#263036] px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider transition last:border-r-0 ${
                  active
                    ? 'wrm2-neon-tab-active bg-[#1cfb8c]/12 text-[#1cfb8c]'
                    : 'text-[#7f8e95] hover:bg-[#12181b] hover:text-white'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bộ lọc chung: 5 Bậc Rank Việt Nam + 5 Đường */}
      {needsLaneRankFilter && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#7f8e95]">
              <Activity className="h-3.5 w-3.5 text-[#1cfb8c]" /> BẬC RANK:
            </span>
            {RANK_TIERS_VI.map((rk) => (
              <button
                key={rk.id}
                type="button"
                onClick={() => setRankTier(rk.id)}
                className={`rounded border px-2.5 py-1 text-xs font-bold uppercase transition ${
                  rankTier === rk.id
                    ? 'border-[#ffbc00] bg-[#ffbc00]/15 text-[#ffbc00]'
                    : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                }`}
              >
                {rk.label}
              </button>
            ))}
          </div>

          {needsLaneFilter && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLane('all')}
                className={`rounded border px-2.5 py-1 text-xs font-bold uppercase transition ${
                  lane === 'all'
                    ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                    : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                }`}
              >
                Mọi Đường
              </button>
              {LANES_VI.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLane(l.id)}
                  className={`rounded border px-2.5 py-1 text-xs font-bold uppercase transition ${
                    lane === l.id
                      ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                      : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                  }`}
                >
                  {l.shortLabel}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Nội dung từng công cụ */}
      {activeTool === 'statistics' && (
        <StatisticsView wrmetaRanked={wrmetaRanked} championMap={championMap} lane={lane} rankTier={rankTier} />
      )}
      {activeTool === 'meta-trends' && (
        <MetaTrendsView
          wrmetaRanked={wrmetaRanked}
          wrmetaHistory30d={wrmetaHistory30d}
          championMap={championMap}
          lane={lane}
        />
      )}
      {activeTool === 'meta-shift' && (
        <MetaShiftView wrmetaRanked={wrmetaRanked} championMap={championMap} lane={lane} rankTier={rankTier} />
      )}
      {activeTool === 'top-meta' && (
        <TopMetaView wrmetaRanked={wrmetaRanked} championMap={championMap} lane={lane} rankTier={rankTier} />
      )}
      {activeTool === 'analytics' && (
        <AnalyticsView
          wrmetaRanked={wrmetaRanked}
          wrmetaHistory30d={wrmetaHistory30d}
          championMap={championMap}
          rankTier={rankTier}
        />
      )}
      {activeTool === 'matchup-prediction' && (
        <MatchupPredictionView
          champions={dictionary?.champions ?? []}
          championMap={championMap}
          matchups={matchups}
          wrmetaRanked={wrmetaRanked}
          rankTier={rankTier}
        />
      )}
      {activeTool === 'tier-maker' && (
        <TierMakerView
          champions={dictionary?.champions ?? []}
          championMap={championMap}
          wrmetaRanked={wrmetaRanked}
          lane={lane}
          rankTier={rankTier}
        />
      )}
      {activeTool === 'timing-map' && <TimingMapView />}
    </div>
  );
};
