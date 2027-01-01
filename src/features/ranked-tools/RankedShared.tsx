import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { Champion, LaneId, RankTierId } from '../../core/types/index.ts';
import { LANE_MAP_VI, LANES_VI, RANK_TIERS_VI } from '../../shared/constants-vi.ts';
import { LaneIconSvg } from '../../shared/WrMetaIcons.tsx';

/**
 * Huy hiệu bậc lục giác chuẩn 1:1 WR-Meta:
 * Nền tối #0d1317, viền lục giác phát sáng sắc nét, chữ màu nổi bật cực dễ đọc.
 */
export const HexTierBadge: React.FC<{ tier: string; size?: 'xs' | 'sm' | 'md' }> = ({
  tier,
  size = 'sm',
}) => {
  const t = String(tier || 'A').toUpperCase();
  const palette =
    t === 'S+'
      ? { stroke: '#1cfb8c', text: '#2bff97', fill: '#0b2419' }
      : t === 'S'
        ? { stroke: '#60c4ff', text: '#8ad4ff', fill: '#0d1d2b' }
        : t === 'A'
          ? { stroke: '#ffc414', text: '#ffda59', fill: '#261e0a' }
          : t === 'B'
            ? { stroke: '#a8becb', text: '#e0ecf2', fill: '#182127' }
            : { stroke: '#8798a3', text: '#cbd6dd', fill: '#151b1f' };

  const px = size === 'xs' ? 28 : size === 'md' ? 42 : 36;
  const fontSize = size === 'xs' ? 11 : size === 'md' ? 14.5 : 13;

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center select-none"
      style={{ width: px, height: px }}
      aria-label={`Bậc ${t}`}
    >
      <svg viewBox="0 0 36 36" width={px} height={px} className="block" aria-hidden="true">
        <polygon
          points="18,2 32.5,10 32.5,26 18,34 3.5,26 3.5,10"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <text
          x="18"
          y="18.6"
          textAnchor="middle"
          dominantBaseline="central"
          fill={palette.text}
          fontSize={fontSize}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight="900"
        >
          {t}
        </text>
      </svg>
    </span>
  );
};

/**
 * Ảnh chân dung tướng chuẩn WR-Meta — luôn hiển thị <img> thật.
 */
export const ChampPortrait: React.FC<{
  icon?: string;
  champion?: Champion;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ icon, champion, name, size = 'sm', className = '' }) => {
  const src = icon || champion?.avatarUrl || '';
  const sizeCls =
    size === 'xs'
      ? 'h-6 w-6'
      : size === 'md'
        ? 'h-10 w-10'
        : size === 'lg'
          ? 'h-14 w-14'
          : 'h-8 w-8';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded border border-[#2d383f] bg-[#11171a] ${sizeCls} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          loading="lazy"
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-mono text-[10px] font-black text-[#1cfb8c]">
          {name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
};

/**
 * Icon "Tất cả đường" hình khung vuông đồng bộ với thanh bộ lọc WR-Meta.
 */
const AllLanesIconSvg: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4 4H20V20H4V4ZM7 7V17H17V7H7ZM9.5 9.5H14.5V14.5H9.5V9.5Z" />
  </svg>
);

/**
 * Thanh bộ lọc 1:1 chuẩn WR-Meta (6 ô icon đường liền nhau có gạch chân neon + dropdown Bậc Rank gọn đẹp + slot mở rộng bên phải).
 */
export const WrMetaFilterBar: React.FC<{
  lane: LaneId | 'all';
  onLaneChange?: (lane: LaneId | 'all') => void;
  showAllLane?: boolean;
  rankTier: RankTierId;
  onRankChange: (rank: RankTierId) => void;
  rightSlot?: React.ReactNode;
}> = ({ lane, onLaneChange, showAllLane = true, rankTier, onRankChange, rightSlot }) => {
  return (
    <div className="flex flex-wrap items-center gap-2.5 font-mono">
      {/* 6 ô icon đường liền nhau chuẩn WR-Meta */}
      {onLaneChange && (
        <div className="inline-flex overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
          {showAllLane && (
            <button
              type="button"
              title="Tất cả đường"
              aria-label="Tất cả đường"
              onClick={() => onLaneChange('all')}
              className={`relative flex h-12 w-12 items-center justify-center border-r border-[#1f282e] transition ${
                lane === 'all'
                  ? 'bg-[#10291e] text-[#1cfb8c]'
                  : 'text-[#66b88e] hover:bg-[#131b20] hover:text-[#1cfb8c]'
              }`}
            >
              <AllLanesIconSvg className="h-6 w-6" />
              {lane === 'all' && <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#1cfb8c]" />}
            </button>
          )}
          {LANES_VI.map((l, idx) => {
            const active = lane === l.id;
            return (
              <button
                key={l.id}
                type="button"
                title={l.label}
                aria-label={l.label}
                onClick={() => onLaneChange(l.id)}
                className={`relative flex h-12 w-12 items-center justify-center transition ${
                  idx < LANES_VI.length - 1 ? 'border-r border-[#1f282e]' : ''
                } ${
                  active
                    ? 'bg-[#10291e] text-[#1cfb8c]'
                    : 'text-[#66b88e] hover:bg-[#131b20] hover:text-[#1cfb8c]'
                }`}
              >
                <LaneIconSvg lane={l.id} className="h-6 w-6" />
                {active && <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#1cfb8c]" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Dropdown chọn Bậc Rank chuẩn WR-Meta */}
      <div className="relative">
        <select
          value={rankTier}
          onChange={(e) => onRankChange(e.target.value as RankTierId)}
          aria-label="Chọn bậc rank"
          className="h-12 appearance-none rounded border border-[#263036] bg-[#0c0f10] pl-4 pr-10 text-xs font-bold text-white outline-none transition hover:border-[#3b4b54] focus:border-[#1cfb8c]"
        >
          {RANK_TIERS_VI.map((rk) => (
            <option key={rk.id} value={rk.id}>
              {rk.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1cfb8c]" />
      </div>

      {/* Slot mở rộng (Search / Period / View toggle / Record count) */}
      {rightSlot && <div className="flex flex-1 flex-wrap items-center justify-between gap-2">{rightSlot}</div>}
    </div>
  );
};

export const LaneBadgeInline: React.FC<{ lane: LaneId | 'all' }> = ({ lane }) => {
  if (lane === 'all') {
    return <span className="text-[#9eb0b8]">Đa đường</span>;
  }
  return (
    <span className="inline-flex items-center gap-2 text-xs font-bold text-[#c9d6de]">
      <LaneIconSvg lane={lane} className="h-5 w-5 text-[#1cfb8c]" />
      <span>{LANE_MAP_VI[lane].replace('Đường ', '')}</span>
    </span>
  );
};
