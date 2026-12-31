import React from 'react';
import type { ChampionRole, LaneId } from '../core/types/index.ts';

/**
 * 6 Biểu tượng vai trò vector chuẩn phong cách WR-Meta (tô màu xanh neon #1cfb8c hoặc currentColor).
 */
export const RoleIconSvg: React.FC<{
  role: ChampionRole | string;
  className?: string;
}> = ({ role, className = 'h-4 w-4' }) => {
  const key = role.toLowerCase();
  if (key.includes('assassin') || key.includes('sát thủ')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2L9.2 7.2L12 10.6L14.8 7.2L12 2ZM5.5 9.2L3 14.5L9.5 18.8L8.2 13.4L5.5 9.2ZM18.5 9.2L15.8 13.4L14.5 18.8L21 14.5L18.5 9.2ZM12 12.2L9.8 15.2L12 22L14.2 15.2L12 12.2Z" />
      </svg>
    );
  }
  if (key.includes('fighter') || key.includes('đấu sĩ')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M7 3L9 6L12 3L15 6L17 3L19 7H5L7 3ZM6 9H18V14.5C18 17.8 15.3 20.4 12 21.5C8.7 20.4 6 17.8 6 14.5V9ZM9 11V14.5L12 16.5L15 14.5V11H9Z" />
      </svg>
    );
  }
  if (key.includes('mage') || key.includes('pháp sư')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2C10.2 5.4 8.5 7.4 8.5 10.2C8.5 12.2 10.1 13.8 12 13.8C13.9 13.8 15.5 12.2 15.5 10.2C15.5 7.4 13.8 5.4 12 2ZM12 11.4C11.1 11.4 10.5 10.8 10.5 9.9C10.5 8.8 11.2 7.8 12 6.5C12.8 7.8 13.5 8.8 13.5 9.9C13.5 10.8 12.9 11.4 12 11.4ZM4 15.5L12 18.2L20 15.5L18.8 18.2L12 21.5L5.2 18.2L4 15.5Z" />
      </svg>
    );
  }
  if (key.includes('marksman') || key.includes('xạ thủ')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2L14 6.5L19.5 7.5L15.5 11.5L17 17L12 14.2L7 17L8.5 11.5L4.5 7.5L10 6.5L12 2ZM12 16.2L13.6 22H10.4L12 16.2Z" />
      </svg>
    );
  }
  if (key.includes('support') || key.includes('hỗ trợ')) {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M4 5.5C7.2 6.2 9.4 8.2 10.6 11.2L8.2 13.2C6.4 11.5 4.8 9.2 4 5.5ZM20 5.5C19.2 9.2 17.6 11.5 15.8 13.2L13.4 11.2C14.6 8.2 16.8 6.2 20 5.5ZM12 4L14.2 8.8L12 21.5L9.8 8.8L12 4Z" />
      </svg>
    );
  }
  // tank / đỡ đòn
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.5L4 5.8V12.2C4 17 7.4 20.6 12 22C16.6 20.6 20 17 20 12.2V5.8L12 2.5ZM12 5.2L17.4 7.4V12.1C17.4 15.5 15.1 18.2 12 19.4C8.9 18.2 6.6 15.5 6.6 12.1V7.4L12 5.2ZM9.2 9.2H14.8V11.2H13V16H11V11.2H9.2V9.2Z" />
    </svg>
  );
};

/**
 * 5 Biểu tượng vị trí đường Tốc Chiến (Baron, Rừng, Giữa, Rồng, Hỗ Trợ).
 */
export const LaneIconSvg: React.FC<{
  lane: LaneId;
  className?: string;
}> = ({ lane, className = 'h-4 w-4' }) => {
  if (lane === 'baron') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M4 4H16V7.5H7.5V16H4V4Z" />
        <path d="M10.5 10.5H20V20H10.5V10.5Z" opacity="0.35" />
      </svg>
    );
  }
  if (lane === 'jungle') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 3C9.6 6.8 8.8 10.2 10.4 14.2C8.3 12.4 7 10.1 6.5 7.4C4.8 10.8 5.4 14.8 8.4 17.6L12 21L15.6 17.6C18.6 14.8 19.2 10.8 17.5 7.4C17 10.1 15.7 12.4 13.6 14.2C15.2 10.2 14.4 6.8 12 3Z" />
      </svg>
    );
  }
  if (lane === 'mid') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M4 4H10L4 10V4ZM20 20H14L20 14V20Z" opacity="0.35" />
        <path d="M18.6 3.5L20.5 5.4L5.4 20.5L3.5 18.6L18.6 3.5Z" />
      </svg>
    );
  }
  if (lane === 'dragon') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M4 4H13.5V13.5H4V4Z" opacity="0.35" />
        <path d="M20 20H8V16.5H16.5V8H20V20Z" />
      </svg>
    );
  }
  // support
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4 7.5L9.2 10L7.8 13.2L4 7.5ZM20 7.5L16.2 13.2L14.8 10L20 7.5ZM12 5L14.2 9.5L12 20L9.8 9.5L12 5Z" />
    </svg>
  );
};

/**
 * Huy hiệu Hạng Tier hình lục giác viền rỗng phát sáng chuẩn wr-meta.com (Ảnh 2 & 3).
 */
export const TierHexOutlineSvg: React.FC<{
  tier: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ tier, size = 'md' }) => {
  const isS = tier.startsWith('S');
  const isA = tier === 'A';
  const stroke = isS ? '#ff1c5c' : isA ? '#ffbc00' : '#60f0ff';
  const textCls = isS ? 'text-[#ff1c5c]' : isA ? 'text-[#ffbc00]' : 'text-[#60f0ff]';
  const dim =
    size === 'sm' ? 'h-8 w-8 text-[11px]' : size === 'lg' ? 'h-12 w-12 text-lg' : 'h-10 w-10 text-base';

  return (
    <div className={`relative inline-flex items-center justify-center font-mono font-black ${dim}`}>
      <svg
        viewBox="0 0 44 44"
        fill="none"
        className="wrm2-hex-badge absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <polygon
          points="22,2 40,12 40,32 22,42 4,32 4,12"
          fill="rgba(12, 15, 16, 0.72)"
          stroke={stroke}
          strokeWidth="2.4"
        />
      </svg>
      <span className={`relative z-10 leading-none ${textCls}`}>{tier}</span>
    </div>
  );
};
