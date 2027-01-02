import React, { useMemo, useState } from 'react';
import { ExternalLink, Flame, MapPin, Sparkles, TrendingUp, Zap } from 'lucide-react';
import type { Champion, LaneId, RankTierId } from '../../core/types/index.ts';
import type { ChampionDetailFile } from '../../core/types/champion-detail-file.ts';
import type { WrMetaHistory30dData } from '../../core/ranked-tools/types.ts';
import { LANE_MAP_VI, RANK_TIERS_VI } from '../../shared/constants-vi.ts';

const RANK_LABEL_MAP: Record<RankTierId, string> = Object.fromEntries(
  RANK_TIERS_VI.map((r) => [r.id, r.label]),
) as Record<RankTierId, string>;
import { RichSkillText, type InlineSkillRef } from '../../shared/InlineSkillText.tsx';
import type { InlineEntityRef } from '../../shared/InlineEntityText.tsx';
import { LaneIconSvg } from '../../shared/WrMetaIcons.tsx';

// =============================================================================
// 1. BIỂU ĐỒ HIỆU SUẤT BẢN VÁ (30–90 NGÀY + 6 MỐC BẢN VÁ 7.3B → 7.3I)
// =============================================================================

interface PatchPerformanceChartProps {
  champion: Champion;
  lane: LaneId;
  rank: RankTierId;
  history30d: WrMetaHistory30dData | null;
  fallbackWinRate?: number;
  fallbackPickRate?: number;
  fallbackBanRate?: number;
}

const PATCH_MARKERS: Array<{ label: string; ratio: number; isBalance?: boolean }> = [
  { label: '7.3B', ratio: 0.08 },
  { label: '7.3D', ratio: 0.27, isBalance: true },
  { label: '7.3F', ratio: 0.48 },
  { label: '7.3G', ratio: 0.66, isBalance: true },
  { label: '7.3H', ratio: 0.82 },
  { label: '7.3I', ratio: 0.95, isBalance: true },
];

type ChartMetric = 'winRate' | 'pickRate' | 'banRate';

const METRIC_META: Record<
  ChartMetric,
  { label: string; color: string; suffix: string }
> = {
  winRate: { label: 'TỈ LỆ THẮNG', color: '#1cfb8c', suffix: '%' },
  pickRate: { label: 'TỈ LỆ CHỌN', color: '#60f0ff', suffix: '%' },
  banRate: { label: 'TỈ LỆ CẤM', color: '#ffbc00', suffix: '%' },
};

export const PatchPerformanceChart: React.FC<PatchPerformanceChartProps> = ({
  champion,
  lane,
  rank,
  history30d,
  fallbackWinRate = 50.0,
  fallbackPickRate = 4.0,
  fallbackBanRate = 2.0,
}) => {
  const [metric, setMetric] = useState<ChartMetric>('winRate');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const seriesData = useMemo(() => {
    const dates = history30d?.dates ?? [];
    const key = `${champion.id}::${lane}`;
    const seriesMap = history30d?.series ?? {};
    const entry =
      seriesMap[key] ??
      Object.entries(seriesMap).find(([k]) => k.startsWith(`${champion.id}::`))?.[1];

    if (entry && dates.length > 0) {
      const rankScale =
        rank === 'diamond_plus'
          ? 0
          : rank === 'master_plus'
            ? 0.25
            : rank === 'challenger_plus'
              ? 0.45
              : rank === 'sovereign'
                ? 0.7
                : 0.95;
      const metricIdx = metric === 'winRate' ? 0 : metric === 'pickRate' ? 1 : 2;
      const fallback =
        metric === 'winRate'
          ? fallbackWinRate
          : metric === 'pickRate'
            ? fallbackPickRate
            : fallbackBanRate;
      return dates.map((d, i) => {
        const tuple = entry[i];
        const baseVal = Number(tuple?.[metricIdx] ?? fallback);
        const adjusted =
          metric === 'winRate'
            ? Number(Math.max(38, Math.min(62, baseVal + rankScale * 0.4)).toFixed(2))
            : Number(Math.max(0.05, baseVal).toFixed(2));
        return { date: d, value: adjusted };
      });
    }

    // Fallback gọn gàng khi tướng mới chưa đủ 30 ngày ghi nhận
    const base =
      metric === 'winRate'
        ? fallbackWinRate
        : metric === 'pickRate'
          ? fallbackPickRate
          : fallbackBanRate;
    return Array.from({ length: 14 }, (_, i) => ({
      date: `Ngày ${i + 1}`,
      value: Number((base + Math.sin(i * 0.5) * 0.35).toFixed(2)),
    }));
  }, [history30d, champion.id, lane, rank, metric, fallbackWinRate, fallbackPickRate, fallbackBanRate]);

  const values = seriesData.map((p) => p.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const pad = Math.max(0.4, (maxVal - minVal) * 0.25);
  const yMin = Math.max(0, minVal - pad);
  const yMax = maxVal + pad;
  const ySpan = Math.max(0.1, yMax - yMin);

  const W = 760;
  const H = 220;
  const padL = 48;
  const padR = 18;
  const padT = 26;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const coords = seriesData.map((pt, i) => {
    const x =
      padL + (seriesData.length > 1 ? (i / (seriesData.length - 1)) * plotW : plotW / 2);
    const y = padT + (1 - (pt.value - yMin) / ySpan) * plotH;
    return { ...pt, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const latest = coords[coords.length - 1];
  const first = coords[0];
  const delta = latest && first ? Number((latest.value - first.value).toFixed(2)) : 0;
  const activePt = hoverIdx !== null && coords[hoverIdx] ? coords[hoverIdx] : latest;
  const meta = METRIC_META[metric];

  return (
    <div className="mb-4 overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263036] bg-[#0e1214] px-4 py-3">
        <div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
            META TƯỚNG / HIỆU SUẤT THEO BẢN VÁ
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <h3 className="text-base font-black uppercase tracking-wide text-white">
              Hiệu Suất · {seriesData.length} Ngày Gần Nhất ({RANK_LABEL_MAP[rank]} · {LANE_MAP_VI[lane]})
            </h3>
            {activePt && (
              <span
                className="rounded border px-2 py-0.5 font-mono text-xs font-black"
                style={{
                  borderColor: `${meta.color}66`,
                  backgroundColor: `${meta.color}18`,
                  color: meta.color,
                }}
              >
                {activePt.value.toFixed(2)}%
              </span>
            )}
            <span
              className={`font-mono text-[11px] font-bold ${
                delta > 0 ? 'text-[#1cfb8c]' : delta < 0 ? 'text-[#ff1c5c]' : 'text-[#7f8e95]'
              }`}
            >
              {delta > 0 ? `▲ +${delta.toFixed(2)} đ%` : delta < 0 ? `▼ ${delta.toFixed(2)} đ%` : '• 0.00 đ%'}
            </span>
          </div>
        </div>

        {/* 3 Tab chọn chỉ số WR / PR / BR */}
        <div
          role="tablist"
          aria-label="Chọn chỉ số biểu đồ bản vá"
          className="flex items-center overflow-hidden rounded border border-[#263036] bg-[#0c0f10] font-mono text-[11px] font-extrabold"
        >
          {(['winRate', 'pickRate', 'banRate'] as ChartMetric[]).map((m) => {
            const active = metric === m;
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMetric(m)}
                className={`border-r border-[#263036] px-3 py-1.5 uppercase transition last:border-r-0 ${
                  active
                    ? 'bg-[#1cfb8c]/15 text-[#1cfb8c]'
                    : 'text-[#7f8e95] hover:bg-[#131b20] hover:text-white'
                }`}
              >
                {METRIC_META[m].label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-3 sm:p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#7f8e95]">
          <span>
            {activePt ? `${activePt.date} · ${meta.label}: ` : ''}
            <strong className="text-white">{activePt ? `${activePt.value.toFixed(2)}%` : '—'}</strong>
          </span>
          <span>
            CẬP NHẬT: <strong className="text-[#d7dfe3]">{history30d?.dates?.[history30d.dates.length - 1] ?? '02/01/2027'} UTC</strong>
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full min-w-[520px] select-none"
            role="img"
            aria-label={`Biểu đồ ${meta.label} của ${champion.nameVi}`}
          >
            {/* Lưới ngang & nhãn trục Y */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = padT + t * plotH;
              const val = yMax - t * ySpan;
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={W - padR}
                    y2={y}
                    stroke="#1e272d"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#7f8e95"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {val.toFixed(1)}%
                  </text>
                </g>
              );
            })}

            {/* 6 vạch dọc nét đứt đánh dấu mốc bản vá 7.3B → 7.3I */}
            {PATCH_MARKERS.map((pm) => {
              const x = padL + pm.ratio * plotW;
              return (
                <g key={pm.label}>
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={H - padB}
                    stroke={pm.isBalance ? '#ffbc00' : '#4a5a64'}
                    strokeWidth="1"
                    strokeDasharray={pm.isBalance ? '4 3' : '2 3'}
                    opacity="0.7"
                  />
                  <text
                    x={x}
                    y={padT - 8}
                    textAnchor="middle"
                    fill={pm.isBalance ? '#ffbc00' : '#9fb0b9'}
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {pm.label}
                  </text>
                </g>
              );
            })}

            {/* Đường dữ liệu chính */}
            <polyline
              fill="none"
              stroke={meta.color}
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={polylinePoints}
            />

            {/* Các điểm dữ liệu tương tác */}
            {coords.map((pt, i) => {
              const isSelected = hoverIdx === i || (hoverIdx === null && i === coords.length - 1);
              return (
                <g key={pt.date}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 5 : 2.5}
                    fill={isSelected ? meta.color : '#0c0f10'}
                    stroke={meta.color}
                    strokeWidth="2"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="11"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverIdx(i)}
                    onClick={() => setHoverIdx(i)}
                  />
                </g>
              );
            })}

            {/* Nhãn ngày đầu / giữa / cuối */}
            {coords.length > 0 && (
              <>
                <text x={padL} y={H - 8} fill="#7f8e95" fontSize="10" fontFamily="monospace">
                  {coords[0].date}
                </text>
                <text
                  x={padL + plotW / 2}
                  y={H - 8}
                  textAnchor="middle"
                  fill="#7f8e95"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {coords[Math.floor(coords.length / 2)].date}
                </text>
                <text
                  x={W - padR}
                  y={H - 8}
                  textAnchor="end"
                  fill="#7f8e95"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {coords[coords.length - 1].date}
                </text>
              </>
            )}
          </svg>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#1e272d] pt-2 font-mono text-[10px] text-[#7f8e95]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4" style={{ backgroundColor: meta.color }} />
              DỮ LIỆU GHI NHẬN
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-0 border-l border-dashed border-[#9fb0b9]" />
              BẢN VÁ
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-0 border-l border-dashed border-[#ffbc00]" />
              ĐIỀU CHỈNH CÂN BẰNG
            </span>
          </div>
          <span>6 mốc bản vá (7.3B → 7.3I) · Di chuột hoặc chạm điểm để soi từng ngày</span>
        </div>
      </div>
    </div>
  );
};

// =============================================================================
// 2. TAB 9: KẾ HOẠCH TRẬN ĐẤU (GAME PLAN — ĐẦU / GIỮA / CUỐI TRẬN)
// =============================================================================

interface ProTabCommonProps {
  champion: Champion;
  detail: ChampionDetailFile;
  lane: LaneId;
  inlineSkills: InlineSkillRef[];
  guideEntities: InlineEntityRef[];
}

type PhaseStrength = 'MẠNH' | 'TRUNG BÌNH' | 'YẾU';

function computePhaseRatings(champion: Champion, detail: ChampionDetailFile): {
  early: PhaseStrength;
  mid: PhaseStrength;
  late: PhaseStrength;
} {
  const dna = detail.wrmeta.dnaRatings;
  const dmg = dna?.damage ?? 3;
  const dur = dna?.toughness ?? 2;
  const roles = champion.roles;

  if (roles.includes('marksman')) {
    return { early: 'TRUNG BÌNH', mid: 'MẠNH', late: 'MẠNH' };
  }
  if (roles.includes('assassin')) {
    return { early: dmg >= 3 ? 'MẠNH' : 'TRUNG BÌNH', mid: 'MẠNH', late: 'TRUNG BÌNH' };
  }
  if (roles.includes('tank') || roles.includes('support')) {
    return { early: 'TRUNG BÌNH', mid: 'MẠNH', late: dur >= 3 ? 'MẠNH' : 'TRUNG BÌNH' };
  }
  if (roles.includes('fighter')) {
    return { early: 'TRUNG BÌNH', mid: 'MẠNH', late: 'MẠNH' };
  }
  return { early: 'TRUNG BÌNH', mid: 'MẠNH', late: 'MẠNH' };
}

function phaseBadgeCls(strength: PhaseStrength): string {
  if (strength === 'MẠNH') {
    return 'border-[#1cfb8c]/55 bg-[#1cfb8c]/15 text-[#1cfb8c]';
  }
  if (strength === 'YẾU') {
    return 'border-[#ff1c5c]/55 bg-[#ff1c5c]/15 text-[#ff1c5c]';
  }
  return 'border-[#ffbc00]/55 bg-[#ffbc00]/15 text-[#ffbc00]';
}

export const GamePlanTabView: React.FC<ProTabCommonProps> = ({
  champion,
  detail,
  lane,
  inlineSkills,
  guideEntities,
}) => {
  const wm = detail.wrmeta;
  const ratings = computePhaseRatings(champion, detail);
  const qName = wm.abilities.find((a) => a.keyLabel === 'Q')?.nameVi ?? 'Chiêu 1';
  const wName = wm.abilities.find((a) => a.keyLabel === 'W')?.nameVi ?? 'Chiêu 2';
  const eName = wm.abilities.find((a) => a.keyLabel === 'E')?.nameVi ?? 'Chiêu 3';
  const rName = wm.abilities.find((a) => a.keyLabel === 'R')?.nameVi ?? 'Chiêu Cuối';
  const core1 = wm.coreItems[0]?.nameVi ?? 'Trang bị cốt lõi 1';
  const core2 = wm.coreItems[1]?.nameVi ?? 'Trang bị cốt lõi 2';
  const laneLabel = LANE_MAP_VI[lane];

  const realGp = wm.gamePlanVi;
  const phaseTitles: Record<'early' | 'mid' | 'late', { code: string; title: string }> = {
    early: { code: '01 / CHIẾN THUẬT TRẬN ĐẤU', title: 'ĐẦU TRẬN' },
    mid: { code: '02 / CHIẾN THUẬT TRẬN ĐẤU', title: 'GIỮA TRẬN' },
    late: { code: '03 / CHIẾN THUẬT TRẬN ĐẤU', title: 'CUỐI TRẬN' },
  };

  const phases: Array<{
    code: string;
    title: string;
    strength: PhaseStrength;
    paragraphs: string[];
  }> =
    realGp && realGp.length >= 3
      ? realGp.slice(0, 3).map((b) => ({
          code: phaseTitles[b.phase]?.code ?? 'CHIẾN THUẬT TRẬN ĐẤU',
          title: phaseTitles[b.phase]?.title ?? 'GIAI ĐOẠN',
          strength: b.ratingVi,
          paragraphs: b.paragraphsVi,
        }))
      : [
          {
            code: '01 / CHIẾN THUẬT TRẬN ĐẤU',
            title: 'ĐẦU TRẬN',
            strength: ratings.early,
            paragraphs: [
              `Ở giai đoạn đi đường ${laneLabel}, ưu tiên giữ lính ổn định và trao đổi chiêu ngắn bằng ${qName} kết hợp ${wName} để không mất quá nhiều máu trước cấp 5.`,
              lane === 'jungle'
                ? `Tập trung hoàn thành vòng rừng đầu gọn gàng, kiểm soát Cua Kỳ Cục ở phút 01:25 và chỉ gank các đường có kẻ địch dâng cao.`
                : `Quản lý thế lính quanh trụ và giữ ${eName} làm công cụ thoát gank hoặc phản công khi rừng đối phương xuất hiện.`,
              `Tích lũy vàng nhanh nhất có thể để hoàn thành mảnh lớn của ${core1} trước pha giao tranh Sứ Giả / Rồng đầu tiên.`,
            ],
          },
          {
            code: '02 / CHIẾN THUẬT TRẬN ĐẤU',
            title: 'GIỮA TRẬN',
            strength: ratings.mid,
            paragraphs: [
              `Khi đã hoàn thành ${core1} và ${core2}, ${champion.nameVi} đạt ngưỡng sức mạnh bùng nổ nhất để kiểm soát bản đồ và ép giao tranh mục tiêu lớn.`,
              `Chủ động đẩy lẻ hoặc di chuyển cùng đồng đội ăn Rồng Nguyên Tố / Sứ Giả Khe Nứt, luôn giữ góc khuất tầm nhìn để tung ${rName} bất ngờ.`,
              `Ưu tiên bắt vào chủ lực yếu máu hoặc chia cắt đội hình đối phương thay vì tiêu tốn bộ chiêu vào tướng chống chịu đứng đầu.`,
            ],
          },
          {
            code: '03 / CHIẾN THUẬT TRẬN ĐẤU',
            title: 'CUỐI TRẬN',
            strength: ratings.late,
            paragraphs: [
              `Giai đoạn cuối trận (từ phút 15 trở đi), mọi sai lầm di chuyển lẻ đều có thể mất Baron hoặc Rồng Ngàn Tuổi. Luôn bám sát đội hình chính và kiểm soát tầm nhìn trước mục tiêu 30 giây.`,
              `Kiên nhẫn chờ đối phương dùng hết khống chế cứng trước khi lao vào với ${rName} và chuỗi ${qName} → ${eName}.`,
              `Tận dụng tối đa trang bị tình huống và giày phù phép (Đồng Hồ Cát / Khăn Giải Thuật / Đai Lưng) để sống sót qua nhịp dồn sát thương đầu tiên trong giao tranh tổng.`,
            ],
          },
        ];

  return (
    <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
      <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <LaneIconSvg lane={lane} className="h-6 w-6 text-[#1cfb8c]" />
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              HƯỚNG DẪN TƯỚNG / KẾ HOẠCH TRẬN ĐẤU
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white sm:text-xl">
              Chiến Thuật <span className="text-[#1cfb8c]">{champion.nameVi}</span> ({laneLabel})
            </h2>
          </div>
        </div>
        {detail.sources.wrmetaUrl && (
          <a
            href={detail.sources.wrmetaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c]"
          >
            <span>WR-META PRO</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-2">
        {phases.map((ph, idx) => (
          <article
            key={ph.title}
            className={`rounded border border-[#263036] bg-[#0c0f10] p-4 sm:p-5 ${
              idx === 2 ? 'lg:col-span-2' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e272d] pb-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                  {ph.code}
                </div>
                <h3 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                  {ph.title}
                </h3>
              </div>
              <span
                className={`rounded border px-2.5 py-1 font-mono text-[11px] font-black uppercase ${phaseBadgeCls(ph.strength)}`}
              >
                {ph.strength}
              </span>
            </div>

            <div className="mt-3.5 space-y-3 text-sm leading-relaxed text-[#d7dfe3]">
              {ph.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>
                  <RichSkillText text={p} skills={inlineSkills} entities={guideEntities} />
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

// =============================================================================
// 3. TAB 10: MỐC BÙNG NỔ SỨC MẠNH (POWER SPIKES)
// =============================================================================

export const PowerSpikesTabView: React.FC<ProTabCommonProps> = ({
  champion,
  detail,
  lane,
  inlineSkills,
  guideEntities,
}) => {
  const wm = detail.wrmeta;
  const ratings = computePhaseRatings(champion, detail);
  const qName = wm.abilities.find((a) => a.keyLabel === 'Q')?.nameVi ?? 'Chiêu 1';
  const rName = wm.abilities.find((a) => a.keyLabel === 'R')?.nameVi ?? 'Chiêu Cuối';
  const bootName = wm.boots[0]?.nameVi ?? 'Giày nâng cấp';
  const core1 = wm.coreItems[0]?.nameVi ?? 'Trang bị cốt lõi 1';
  const core2 = wm.coreItems[1]?.nameVi ?? 'Trang bị cốt lõi 2';
  const core3 = wm.coreItems[2]?.nameVi ?? 'Trang bị cốt lõi 3';
  const laneLabel = LANE_MAP_VI[lane];

  const realPs = wm.powerSpikesVi;
  const psMeta: Record<'early' | 'mid' | 'late', { code: string; title: string; badges: string[] }> = {
    early: { code: '01 / CỬA SỔ SỨC MẠNH', title: 'MỐC ĐẦU TRẬN', badges: ['Cấp 2–3', 'Cấp 5 (Chiêu Cuối)', bootName] },
    mid: { code: '02 / CỬA SỔ SỨC MẠNH', title: 'MỐC GIỮA TRẬN', badges: ['Cấp 7 (Max Chiêu chính)', 'Cấp 9 (R bậc 2)', core1, core2] },
    late: { code: '03 / CỬA SỔ SỨC MẠNH', title: 'MỐC CUỐI TRẬN', badges: ['Cấp 13 (R bậc 3)', core3, 'Full 5 Trang Bị + Phù Phép'] },
  };

  const windows: Array<{
    code: string;
    title: string;
    strength: PhaseStrength;
    badges: string[];
    paragraphs: string[];
  }> =
    realPs && realPs.length >= 3
      ? realPs.slice(0, 3).map((b) => ({
          code: psMeta[b.phase]?.code ?? 'CỬA SỔ SỨC MẠNH',
          title: psMeta[b.phase]?.title ?? 'MỐC SỨC MẠNH',
          strength: b.ratingVi,
          badges: psMeta[b.phase]?.badges ?? [],
          paragraphs: b.paragraphsVi,
        }))
      : [
          {
            code: '01 / CỬA SỔ SỨC MẠNH',
            title: 'MỐC ĐẦU TRẬN',
            strength: ratings.early,
            badges: ['Cấp 2–3', 'Cấp 5 (Chiêu Cuối)', bootName],
            paragraphs: [
              `Cấp 2–3: Khi mở khóa đủ bộ chiêu cơ bản, ${champion.nameVi} bắt đầu có thể trao đổi chiêu chủ động và ép góc lính tại ${laneLabel}.`,
              `Cấp 5: Mở khóa ${rName} là bước ngoặt lớn nhất đầu trận — ngay lập tức tạo áp lực kết liễu hoặc đảo đường hỗ trợ ăn mục tiêu.`,
              `Hoàn thành ${bootName} cùng mảnh trang bị đầu tiên giúp tăng mạnh tốc độ di chuyển và độ cơ động khi kiểm soát sông.`,
            ],
          },
          {
            code: '02 / CỬA SỔ SỨC MẠNH',
            title: 'MỐC GIỮA TRẬN',
            strength: ratings.mid,
            badges: ['Cấp 7 (Max Chiêu chính)', 'Cấp 9 (R bậc 2)', core1, core2],
            paragraphs: [
              `Hoàn thành ${core1}: Đây là mốc tăng sát thương và tốc độ dọn lính / dọn rừng rõ rệt nhất, cho phép ${champion.nameVi} thắng hầu hết kèo đấu tay đôi 1v1.`,
              `Cấp 7 & Cấp 9: Tối đa ${qName} và nâng ${rName} lên bậc 2 rút ngắn đáng kể thời gian hồi chiêu, mở khóa chuỗi combo liên hoàn trong giao tranh nhỏ 2v2 / 3v3.`,
              `Hoàn thành ${core2}: Khung sức mạnh 2 trang bị lớn giúp ${champion.nameVi} đủ sát thương dứt điểm chủ lực đối phương chỉ trong một lượt tung chiêu.`,
            ],
          },
          {
            code: '03 / CỬA SỔ SỨC MẠNH',
            title: 'MỐC CUỐI TRẬN',
            strength: ratings.late,
            badges: ['Cấp 13 (R bậc 3)', core3, 'Full 5 Trang Bị + Phù Phép'],
            paragraphs: [
              `Hoàn thành ${core3}: Bổ sung xuyên kháng / chống chịu hoặc hồi phục quan trọng để xử lý tuyến trước và duy trì ảnh hưởng giao tranh kéo dài.`,
              `Cấp 13: ${rName} đạt bậc 3 tối đa — sát thương và hiệu ứng giao tranh tổng chạm ngưỡng cao nhất của trận đấu.`,
              `Full trang bị + Phù phép giày: Kết hợp trang bị tình huống khắc chế đội hình địch để định đoạt các pha giao tranh Baron và Rồng Ngàn Tuổi.`,
            ],
          },
        ];

  return (
    <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
      <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Zap className="h-5 w-5 text-[#1cfb8c]" />
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              HƯỚNG DẪN TƯỚNG / MỐC BÙNG NỔ SỨC MẠNH
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white sm:text-xl">
              Mốc Bùng Nổ <span className="text-[#1cfb8c]">{champion.nameVi}</span> ({laneLabel})
            </h2>
          </div>
        </div>
        <span className="rounded border border-[#ffbc00]/45 bg-[#ffbc00]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#ffbc00]">
          LEVEL &amp; ITEM SPIKES
        </span>
      </div>

      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-2">
        {windows.map((win, idx) => (
          <article
            key={win.title}
            className={`rounded border border-[#263036] bg-[#0c0f10] p-4 sm:p-5 ${
              idx === 2 ? 'lg:col-span-2' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1e272d] pb-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                  {win.code}
                </div>
                <h3 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                  {win.title}
                </h3>
              </div>
              <span
                className={`rounded border px-2.5 py-1 font-mono text-[11px] font-black uppercase ${phaseBadgeCls(win.strength)}`}
              >
                {win.strength}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {win.badges.map((b) => (
                <span
                  key={b}
                  className="rounded border border-[#263036] bg-[#11171a] px-2 py-0.5 font-mono text-[11px] font-bold text-[#60f0ff]"
                >
                  <Sparkles className="mr-1 inline h-3 w-3 text-[#ffbc00]" />
                  {b}
                </span>
              ))}
            </div>

            <div className="mt-3.5 space-y-3 text-sm leading-relaxed text-[#d7dfe3]">
              {win.paragraphs.map((p, pIdx) => (
                <p key={pIdx}>
                  <RichSkillText text={p} skills={inlineSkills} entities={guideEntities} />
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

// =============================================================================
// 4. TAB 11: VÒNG RỪNG (JUNGLE PATH — 3 TUYẾN ĐÁNH SỐ + GANK + MẸO PRO)
// =============================================================================

interface JungleMarker {
  id: string;
  label: string;
  campNameVi: string;
  xPct: number;
  yPct: number;
  isGank?: boolean;
}

interface JungleRouteDef {
  code: string;
  tag: string;
  titleVi: string;
  markers: JungleMarker[];
  summaryVi: string;
  stepsVi: string[];
}

const JUNGLE_ROUTES: JungleRouteDef[] = [
  {
    code: '01 / DỌN RỪNG / ĐỊNH TUYẾN',
    tag: 'ROUTE 01',
    titleVi: 'Dọn toàn rừng khởi đầu từ Bùa Đỏ',
    markers: [
      { id: 'r1-1', label: '1', campNameVi: 'Bùa Đỏ (Red Buff)', xPct: 54, yPct: 68 },
      { id: 'r1-2', label: '2', campNameVi: 'Người Đá (Krugs)', xPct: 64, yPct: 79 },
      { id: 'r1-3', label: '3', campNameVi: 'Chim Biến Dị (Raptors)', xPct: 48, yPct: 58 },
      { id: 'r1-4', label: '4', campNameVi: 'Sói Hắc Ám (Wolves)', xPct: 33, yPct: 46 },
      { id: 'r1-5', label: '5', campNameVi: 'Bùa Xanh (Blue Buff)', xPct: 26, yPct: 36 },
      { id: 'r1-6', label: '6', campNameVi: 'Cóc Thành Tinh (Gromp)', xPct: 19, yPct: 29 },
      { id: 'r1-7', label: '7', campNameVi: 'Cua Kỳ Cục (Scuttler 01:25)', xPct: 37, yPct: 27 },
      { id: 'r1-g1', label: 'GANK', campNameVi: 'Gank Đường Baron / Giữa', xPct: 23, yPct: 14, isGank: true },
      { id: 'r1-g2', label: 'GANK', campNameVi: 'Gank Đường Giữa', xPct: 49, yPct: 42, isGank: true },
    ],
    summaryVi:
      'Tuyến dọn rừng chuẩn an toàn nhất: tối đa tốc độ lên cấp 5 sớm để mở Chiêu Cuối và tranh chấp Cua Kỳ Cục ở phút 01:25.',
    stepsVi: [
      'Cấp 1 ăn Bùa Đỏ → Người Đá → Chim Biến Dị (dùng Trừng Phạt ở bãi lớn để giữ đầy máu).',
      'Kéo sang phần rừng Bùa Xanh ăn Sói → Bùa Xanh → Cóc để đạt Cấp 4 ngay trước thời điểm Cua xuất hiện.',
      'Ăn Cua Kỳ Cục sông trên rồi rẽ ra GANK đường Baron hoặc đường Giữa nếu địch đẩy cao.',
    ],
  },
  {
    code: '02 / DỌN RỪNG / ĐỊNH TUYẾN',
    tag: 'ROUTE 02',
    titleVi: 'Khởi đầu Chim Biến Dị → Gank Cấp 3 sớm',
    markers: [
      { id: 'r2-1', label: '1', campNameVi: 'Chim Biến Dị (Raptors)', xPct: 48, yPct: 58 },
      { id: 'r2-2', label: '2', campNameVi: 'Bùa Đỏ (Red Buff)', xPct: 54, yPct: 68 },
      { id: 'r2-3', label: '3', campNameVi: 'Người Đá (Krugs)', xPct: 64, yPct: 79 },
      { id: 'r2-g1', label: 'GANK', campNameVi: 'Gank sớm Cấp 3 Đường Rồng', xPct: 79, yPct: 78, isGank: true },
      { id: 'r2-5', label: '5', campNameVi: 'Sói Hắc Ám (Wolves)', xPct: 33, yPct: 46 },
      { id: 'r2-6', label: '6', campNameVi: 'Bùa Xanh (Blue Buff)', xPct: 26, yPct: 36 },
      { id: 'r2-7', label: '7', campNameVi: 'Cóc Thành Tinh (Gromp)', xPct: 19, yPct: 29 },
      { id: 'r2-8', label: '8', campNameVi: 'Cua Kỳ Cục (Scuttler)', xPct: 37, yPct: 27 },
    ],
    summaryVi:
      'Tuyến tạo áp lực đầu trận cực mạnh: ăn 3 bãi cánh dưới lên Cấp 3 ngay lập tức, có Bùa Đỏ làm chậm để ép Tốc Biến hoặc lấy Chiến Công Đầu.',
    stepsVi: [
      'Ăn Chim Biến Dị → Bùa Đỏ → Người Đá không cần đồng đội hỗ trợ (leashless) để giấu hướng đi rừng.',
      'Ngay khi chạm Cấp 3 với Bùa Đỏ còn nguyên thời lượng, bọc sau GANK đường Rồng hoặc đường Giữa.',
      'Sau pha gank, di chuyển thẳng lên rừng trên dọn Sói → Bùa Xanh → Cóc → Cua Kỳ Cục.',
    ],
  },
  {
    code: '03 / DỌN RỪNG / ĐỊNH TUYẾN',
    tag: 'ROUTE 03',
    titleVi: 'Dọn toàn rừng khởi đầu từ Bùa Xanh',
    markers: [
      { id: 'r3-1', label: '1', campNameVi: 'Bùa Xanh (Blue Buff)', xPct: 26, yPct: 36 },
      { id: 'r3-2', label: '2', campNameVi: 'Cóc Thành Tinh (Gromp)', xPct: 19, yPct: 29 },
      { id: 'r3-3', label: '3', campNameVi: 'Sói Hắc Ám (Wolves)', xPct: 33, yPct: 46 },
      { id: 'r3-4', label: '4', campNameVi: 'Chim Biến Dị (Raptors)', xPct: 48, yPct: 58 },
      { id: 'r3-5', label: '5', campNameVi: 'Bùa Đỏ (Red Buff)', xPct: 54, yPct: 68 },
      { id: 'r3-6', label: '6', campNameVi: 'Người Đá (Krugs)', xPct: 64, yPct: 79 },
      { id: 'r3-7', label: '7', campNameVi: 'Cua Kỳ Cục dưới (Scuttler)', xPct: 62, yPct: 62 },
      { id: 'r3-g1', label: 'GANK', campNameVi: 'Gank Đường Rồng', xPct: 79, yPct: 78, isGank: true },
    ],
    summaryVi:
      'Lý tưởng khi cần hồi năng lượng / hồi chiêu sớm hoặc muốn kết thúc vòng rừng hướng xuống cánh Đường Rồng để gank cặp đôi Xạ Thủ – Hỗ Trợ.',
    stepsVi: [
      'Khởi đầu Bùa Xanh → Cóc → Sói giúp giữ năng lượng dồi dào và xả chiêu liên tục.',
      'Di chuyển xuống cánh dưới ăn Chim Biến Dị → Bùa Đỏ → Người Đá.',
      'Kiểm soát Cua Kỳ Cục sông dưới rồi phối hợp cặp đôi Đường Rồng GANK lấy lợi thế Rồng đầu tiên.',
    ],
  },
];

export const JunglePathTabView: React.FC<ProTabCommonProps> = ({
  champion,
  detail,
  inlineSkills,
  guideEntities,
}) => {
  const [selectedMarker, setSelectedMarker] = useState<JungleMarker | null>(null);
  const mapUrl = `${import.meta.env.BASE_URL}assets/maps/timing-map.webp`;
  const core1 = detail.wrmeta.coreItems[0]?.nameVi ?? 'Trang bị cốt lõi 1';
  const rName = detail.wrmeta.abilities.find((a) => a.keyLabel === 'R')?.nameVi ?? 'Chiêu Cuối';

  const realJg = detail.wrmeta.junglePathVi;
  const routesToRender = JUNGLE_ROUTES.map((baseRoute, idx) => {
    const proR = realJg?.routes?.[idx];
    if (!proR) return baseRoute;
    return {
      ...baseRoute,
      titleVi: proR.titleVi || baseRoute.titleVi,
      summaryVi: proR.summaryVi || baseRoute.summaryVi,
      stepsVi: proR.stepsVi && proR.stepsVi.length > 0 ? proR.stepsVi : baseRoute.stepsVi,
    };
  });

  const proTips =
    realJg?.tipsVi && realJg.tipsVi.length > 0
      ? realJg.tipsVi
      : [
          `Tranh chấp Cua Kỳ Cục (01:25): Luôn giữ ít nhất 1 tích trữ Trừng Phạt và kiểm tra thế lính Đường Giữa trước khi tiến ra sông.`,
          `Ngưỡng sức mạnh đi rừng: Hoàn thành ${core1} và mở khóa ${rName} ở Cấp 5 cho phép ${champion.nameVi} chủ động gọi đồng đội ăn Rồng hoặc Sứ Giả ở phút 05:00.`,
          `Theo dõi rừng địch: Nếu phát hiện rừng đối phương lộ diện ở cánh đối diện, lập tức phản gank hoặc cướp toàn bộ bãi quái đối xứng + mục tiêu lớn.`,
          `Tối ưu nhịp biến về: Luôn biến về trước thời điểm Rồng / Baron xuất hiện 30 giây để kịp mua trang bị và đặt mắt kiểm soát hang mục tiêu.`,
        ];

  return (
    <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
      <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2.5">
          <LaneIconSvg lane="jungle" className="h-6 w-6 text-[#1cfb8c]" />
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              HƯỚNG DẪN TƯỚNG / VÒNG RỪNG CHUẨN PRO
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white sm:text-xl">
              Lộ Trình Đi Rừng <span className="text-[#1cfb8c]">{champion.nameVi}</span>
            </h2>
          </div>
        </div>
        <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c]">
          3 TUYẾN DỌN RỪNG + GANK
        </span>
      </div>

      <div className="space-y-5 p-4 sm:p-5">
        {routesToRender.map((route) => {
          const campMarkers = route.markers.filter((m) => !m.isGank);
          const polyPts = campMarkers.map((m) => `${m.xPct},${m.yPct}`).join(' ');
          return (
            <article
              key={route.tag}
              className="overflow-hidden rounded border border-[#263036] bg-[#0c0f10] p-4 sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#1e272d] pb-2.5">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                    {route.code}
                  </div>
                  <h3 className="mt-0.5 text-base font-black uppercase tracking-wide text-white sm:text-lg">
                    {route.titleVi}
                  </h3>
                </div>
                <span className="rounded border border-[#1cfb8c]/55 bg-[#1cfb8c]/15 px-2.5 py-1 font-mono text-[11px] font-black text-[#1cfb8c]">
                  {route.tag}
                </span>
              </div>

              <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
                {/* Cột trái: Bản đồ timing-map.webp + đường nối SVG nét đứt + nút số 1..7 & GANK */}
                <div className="lg:col-span-6">
                  <div className="relative overflow-hidden rounded border border-[#263036] bg-[#070a0c]">
                    <img
                      src={mapUrl}
                      alt={`Bản đồ vòng rừng ${route.tag} cho ${champion.nameVi}`}
                      className="block aspect-[1190/739] w-full object-cover opacity-85"
                    />
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <polyline
                        fill="none"
                        stroke="#1cfb8c"
                        strokeWidth="0.9"
                        strokeDasharray="2 1.5"
                        points={polyPts}
                      />
                    </svg>

                    {route.markers.map((mk) => (
                      <button
                        key={mk.id}
                        type="button"
                        onClick={() => setSelectedMarker(mk)}
                        title={mk.campNameVi}
                        style={{ left: `${mk.xPct}%`, top: `${mk.yPct}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 font-mono font-black transition hover:scale-110 ${
                          mk.isGank
                            ? 'rounded border border-[#1cfb8c] bg-[#1cfb8c] px-1.5 py-0.5 text-[9px] text-slate-950 shadow-[0_0_12px_rgba(28,251,140,0.65)]'
                            : 'flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1cfb8c] bg-[#0c0f10]/95 text-[11px] text-white shadow-[0_0_10px_rgba(0,0,0,0.85)]'
                        }`}
                      >
                        {mk.label}
                      </button>
                    ))}
                  </div>
                  {selectedMarker && route.markers.some((m) => m.id === selectedMarker.id) && (
                    <div className="mt-2 flex items-center gap-2 rounded border border-[#1cfb8c]/40 bg-[#10291e]/60 px-3 py-1.5 font-mono text-xs text-[#1cfb8c]">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Điểm <strong>{selectedMarker.label}</strong>: {selectedMarker.campNameVi}
                      </span>
                    </div>
                  )}
                </div>

                {/* Cột phải: Văn bản hướng dẫn từng bước */}
                <div className="space-y-3 lg:col-span-6">
                  <p className="font-mono text-xs leading-relaxed text-[#60f0ff]">
                    {route.summaryVi}
                  </p>
                  <ol className="space-y-2.5 text-sm leading-relaxed text-[#d7dfe3]">
                    {route.stepsVi.map((st, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#1cfb8c]/15 font-mono text-[11px] font-black text-[#1cfb8c]">
                          {sIdx + 1}
                        </span>
                        <span>
                          <RichSkillText text={st} skills={inlineSkills} entities={guideEntities} />
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </article>
          );
        })}

        {/* Khối 04 / CHIẾN THUẬT RỪNG / MẸO PRO */}
        <article className="rounded border border-[#263036] bg-[#0c0f10] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#1e272d] pb-2.5">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#ffbc00]" />
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                  04 / CHIẾN THUẬT RỪNG / MẸO PRO
                </div>
                <h3 className="text-base font-black uppercase tracking-wide text-white">
                  Mẹo Đi Rừng Chuyên Sâu Cho {champion.nameVi}
                </h3>
              </div>
            </div>
            <span className="rounded border border-[#60f0ff]/45 bg-[#60f0ff]/10 px-2.5 py-0.5 font-mono text-[10px] font-black text-[#60f0ff]">
              STRATEGY
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {proTips.map((tip, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded border border-[#1e272d] bg-[#0e1214] p-3 text-xs leading-relaxed text-[#d7dfe3]"
              >
                <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[#1cfb8c]" />
                <span>
                  <RichSkillText text={tip} skills={inlineSkills} entities={guideEntities} />
                </span>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
};
