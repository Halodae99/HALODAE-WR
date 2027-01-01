import React from 'react';
import type { Champion } from '../../core/types/index.ts';

/**
 * Huy hiệu bậc lục giác chuẩn 1:1 WR-Meta:
 * Nền tối #0d1317, viền lục giác phát sáng sắc nét, chữ màu nổi bật cực dễ đọc (S+ xanh neon, S xanh dương điện, A vàng hổ phách, B xám xanh).
 */
export const HexTierBadge: React.FC<{ tier: string; size?: 'xs' | 'sm' | 'md' }> = ({
  tier,
  size = 'sm',
}) => {
  const t = String(tier || 'A').toUpperCase();
  const palette =
    t === 'S+'
      ? { stroke: '#1cfb8c', text: '#1cfb8c', fill: '#0b1e16' }
      : t === 'S'
        ? { stroke: '#60b6ff', text: '#7ac7ff', fill: '#0c1824' }
        : t === 'A'
          ? { stroke: '#ffbc00', text: '#ffd147', fill: '#1f190b' }
          : t === 'B'
            ? { stroke: '#8fa3b0', text: '#c2d0d9', fill: '#13191e' }
            : { stroke: '#5a6872', text: '#9aa8b2', fill: '#101417' };

  const px = size === 'xs' ? 24 : size === 'md' ? 34 : 28;
  const fontSize = size === 'xs' ? 9.5 : size === 'md' ? 12.5 : 10.5;

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center select-none"
      style={{ width: px, height: px }}
      aria-label={`Bậc ${t}`}
    >
      <svg
        viewBox="0 0 32 32"
        width={px}
        height={px}
        className="block"
        aria-hidden="true"
      >
        <polygon
          points="16,2 28.5,9 28.5,23 16,30 3.5,23 3.5,9"
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <text
          x="16"
          y="16.5"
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
        ? 'h-11 w-11'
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
