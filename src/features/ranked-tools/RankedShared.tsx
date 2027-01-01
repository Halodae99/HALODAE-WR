import React from 'react';
import type { Champion } from '../../core/types/index.ts';

/**
 * Huy hiệu bậc lục giác chuẩn WR-Meta (S+ đỏ neon, S cam, A vàng, B xanh dương, C xám).
 */
export const HexTierBadge: React.FC<{ tier: string; size?: 'xs' | 'sm' | 'md' }> = ({
  tier,
  size = 'sm',
}) => {
  const t = String(tier || 'A').toUpperCase();
  const colorCls =
    t === 'S+'
      ? 'bg-[#ff1c5c] text-white shadow-[0_0_12px_rgba(255,28,92,0.4)]'
      : t === 'S'
        ? 'bg-[#ffaa38] text-[#0c0f10]'
        : t === 'A'
          ? 'bg-[#ffbc00] text-[#0c0f10]'
          : t === 'B'
            ? 'bg-[#60f0ff] text-[#0c0f10]'
            : 'bg-[#2a343b] text-[#c9c9c9]';

  const dimCls =
    size === 'xs'
      ? 'h-5 w-5 text-[9px]'
      : size === 'md'
        ? 'h-8 w-8 text-xs'
        : 'h-6 w-6 text-[10px]';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-mono font-black leading-none ${colorCls} ${dimCls}`}
      style={{ clipPath: 'polygon(25% 4%, 75% 4%, 100% 50%, 75% 96%, 25% 96%, 0% 50%)' }}
    >
      {t}
    </span>
  );
};

/**
 * Ảnh chân dung tướng chuẩn WR-Meta — luôn hiển thị <img> thật (không bao giờ rơi về ô chữ 2 ký tự).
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
