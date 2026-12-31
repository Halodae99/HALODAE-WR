import React from 'react';
import type { Champion } from '../core/types/index.ts';

export const ChampionAvatar: React.FC<{
  champion: Champion;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ champion, size = 'md', className = '' }) => {
  const sizeClass =
    size === 'xs'
      ? 'h-7 w-7 text-[10px]'
      : size === 'sm'
        ? 'h-9 w-9 text-xs'
        : size === 'lg'
          ? 'h-16 w-16 text-lg'
          : 'h-11 w-11 text-sm';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded border border-[#263036] bg-[#12181b] ${sizeClass} ${className}`}
    >
      <img
        src={champion.avatarUrl}
        alt={champion.nameVi}
        loading="lazy"
        className="h-full w-full object-cover object-top"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />
      <span className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center font-mono font-black text-[#1cfb8c]">
        {champion.nameVi.slice(0, 2).toUpperCase()}
      </span>
    </div>
  );
};
