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

export type RuneTreeKey = 'resolve' | 'domination' | 'precision' | 'sorcery' | 'inspiration';

export interface RuneVisualTheme {
  treeKey: RuneTreeKey;
  hex: string;
  borderCls: string;
  outerRingCls: string;
  textCls: string;
  spineCls: string;
}

const RUNE_TREE_THEMES: Record<RuneTreeKey, RuneVisualTheme> = {
  resolve: {
    treeKey: 'resolve',
    hex: '#2bff65',
    borderCls: 'border-[#2bff65]',
    outerRingCls: 'ring-[#2bff65]/40',
    textCls: 'text-[#2bff65]',
    spineCls: 'bg-[#2bff65]/55',
  },
  domination: {
    treeKey: 'domination',
    hex: '#ff1c5c',
    borderCls: 'border-[#ff1c5c]',
    outerRingCls: 'ring-[#ff1c5c]/40',
    textCls: 'text-[#ff1c5c]',
    spineCls: 'bg-[#ff1c5c]/55',
  },
  precision: {
    treeKey: 'precision',
    hex: '#ffbc00',
    borderCls: 'border-[#ffbc00]',
    outerRingCls: 'ring-[#ffbc00]/40',
    textCls: 'text-[#ffbc00]',
    spineCls: 'bg-[#ffbc00]/55',
  },
  sorcery: {
    treeKey: 'sorcery',
    hex: '#6093ff',
    borderCls: 'border-[#6093ff]',
    outerRingCls: 'ring-[#6093ff]/40',
    textCls: 'text-[#6093ff]',
    spineCls: 'bg-[#6093ff]/55',
  },
  inspiration: {
    treeKey: 'inspiration',
    hex: '#47d7ff',
    borderCls: 'border-[#47d7ff]',
    outerRingCls: 'ring-[#47d7ff]/40',
    textCls: 'text-[#47d7ff]',
    spineCls: 'bg-[#47d7ff]/55',
  },
};

/**
 * Xác định đúng màu & biểu tượng nhánh ngọc chuẩn Tốc Chiến / WR-Meta
 * (Kiên Định xanh lá #2bff65, Áp Đảo đỏ hồng #ff1c5c, Chuẩn Xác vàng #ffbc00,
 * Pháp Thuật xanh lam #6093ff, Cảm Hứng xanh ngọc #47d7ff).
 */
export function getRuneVisualTheme(input: {
  treeVi?: string;
  nameEn?: string;
  nameVi?: string;
  slotKind?: string;
}): RuneVisualTheme {
  const tree = (input.treeVi ?? '').toLowerCase();
  if (tree.includes('kiên định') || tree.includes('resolve')) return RUNE_TREE_THEMES.resolve;
  if (tree.includes('áp đảo') || tree.includes('domination')) return RUNE_TREE_THEMES.domination;
  if (tree.includes('chuẩn xác') || tree.includes('precision')) return RUNE_TREE_THEMES.precision;
  if (tree.includes('pháp thuật') || tree.includes('sorcery')) return RUNE_TREE_THEMES.sorcery;
  if (tree.includes('cảm hứng') || tree.includes('inspiration')) return RUNE_TREE_THEMES.inspiration;

  const combined = `${input.nameEn ?? ''} ${input.nameVi ?? ''}`.toLowerCase();
  // Nhóm Chuẩn Xác (Vàng #ffbc00)
  if (
    /conqueror|chinh phục|lethal tempo|nhịp độ|fleet footwork|bước chân|empowerment|sẵn sàng|kraken|brutal|tàn bạo|triumph|đắc thắng|coup de grace|nhát chém|giant slayer|diệt khổng lồ|last stand|chốt chặn|legend:|huyền thoại|cut down|đốn hạ|battle zeal|nhiệt huyết/.test(
      combined,
    )
  ) {
    return RUNE_TREE_THEMES.precision;
  }
  // Nhóm Kiên Định (Xanh lá #2bff65)
  if (
    /grasp|quyền năng|aftershock|dư chấn|demolish|tàn phá|second wind|ngọn gió|overgrowth|lan tràn|bone plating|giáp cốt|font of life|suối nguồn|courage|dũng khí|perseverance|kiên cường|revitalize|tiếp sức|loyalty|trung thành|nullifying|quả cầu hư không|steadfast/.test(
      combined,
    )
  ) {
    return RUNE_TREE_THEMES.resolve;
  }
  // Nhóm Áp Đảo (Đỏ hồng #ff1c5c)
  if (
    /electrocute|sốc điện|dark harvest|thu thập hắc ám|sudden impact|tác động bất chợt|cheap shot|phát bắn bẩn|mark of the weak|dấu ấn kẻ yếu|eyeball|nhãn cầu|zombie ward|mắt thây ma|ingenious|thợ săn|chain assault|liên hoàn|psychic|tyrant/.test(
      combined,
    )
  ) {
    return RUNE_TREE_THEMES.domination;
  }
  // Nhóm Cảm Hứng (Xanh ngọc #47d7ff)
  if (
    /glacial|ice overlord|băng giá|first strike|đòn phủ đầu|hextech flash|tốc biến ma thuật|sweet tooth|hảo ngọt|pathfinder|thủy thượng|future|thị trường|item crafting/.test(
      combined,
    )
  ) {
    return RUNE_TREE_THEMES.inspiration;
  }
  // Nhóm Pháp Thuật (Xanh lam #6093ff)
  if (
    /aery|phase rush|tăng tốc pha|comet|thiên thạch|manaflow|dải băng|transcendence|thăng tiến|scorch|thiêu rụi|nimbus|áo choàng mây|gathering storm|cuồng phong/.test(
      combined,
    )
  ) {
    return RUNE_TREE_THEMES.sorcery;
  }

  return input.slotKind === 'keystone' ? RUNE_TREE_THEMES.precision : RUNE_TREE_THEMES.sorcery;
}

/**
 * 13 Biểu tượng chỉ số chính chủ từ wr-meta.com/templates/WRM-2/assets/icons/stats/ (đã xác minh HTTP 200).
 */
export const WRMETA_STAT_ICON_URLS = {
  ad: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/ad.webp',
  ap: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/ap.webp',
  hp: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/Heal_power_icon.webp',
  hpreg: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/hpreg.webp',
  as: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/as.webp',
  mana: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/Mana.webp',
  mpreg: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/mpreg.webp',
  ms: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/ms.webp',
  ar: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/ar.webp',
  mres: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/mres.webp',
  csc: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/csc.webp',
  perlevel: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/perlevel.webp',
  cdr: 'https://wr-meta.com/templates/WRM-2/assets/icons/stats/cdr.webp',
} as const;

export function getDnaStatIconUrl(keyEn: string): string {
  const k = keyEn.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (k === 'attackdamage') return WRMETA_STAT_ICON_URLS.ad;
  if (k === 'attackspeed') return WRMETA_STAT_ICON_URLS.as;
  if (k === 'heal' || k === 'health') return WRMETA_STAT_ICON_URLS.hp;
  if (k === 'healthregeneration') return WRMETA_STAT_ICON_URLS.hpreg;
  if (k === 'mana') return WRMETA_STAT_ICON_URLS.mana;
  if (k === 'manaregeneration') return WRMETA_STAT_ICON_URLS.mpreg;
  if (k === 'movementspeed') return WRMETA_STAT_ICON_URLS.ms;
  if (k === 'armor') return WRMETA_STAT_ICON_URLS.ar;
  if (k === 'magicresistance') return WRMETA_STAT_ICON_URLS.mres;
  if (k === 'criticalstrikechance' || k === 'criticalstrikedamage') return WRMETA_STAT_ICON_URLS.csc;
  return WRMETA_STAT_ICON_URLS.ad;
}

/**
 * 4 Biểu tượng Hồ Sơ Lối Chơi (Sát Thương, Chống Chịu, Tiện Ích, Độ Khó) chuẩn Tab DNA của WR-Meta.
 */
export const PlaystyleAxisIconSvg: React.FC<{
  axis: 'damage' | 'toughness' | 'utility' | 'difficulty';
  className?: string;
}> = ({ axis, className = 'h-4 w-4' }) => {
  if (axis === 'damage') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M20.7 3.3L15.6 4.2L12 7.8L8.4 4.2L3.3 3.3L4.2 8.4L7.8 12L5.2 14.6L3.6 13.8L2.5 14.9L5.1 17.5L3 19.6L4.4 21L6.5 18.9L9.1 21.5L10.2 20.4L9.4 18.8L12 16.2L14.6 18.8L13.8 20.4L14.9 21.5L17.5 18.9L19.6 21L21 19.6L18.9 17.5L21.5 14.9L20.4 13.8L18.8 14.6L16.2 12L19.8 8.4L20.7 3.3Z" />
      </svg>
    );
  }
  if (axis === 'toughness') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 2L4 5.5V11.8C4 16.8 7.4 20.7 12 22C16.6 20.7 20 16.8 20 11.8V5.5L12 2Z" />
      </svg>
    );
  }
  if (axis === 'utility') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M11 4C9.6 4 8.5 5.2 8.5 6.8V12.5L5.2 14.8C4.4 15.4 4.2 16.5 4.8 17.3L6.2 19.2C6.8 20 7.9 20.2 8.7 19.6L11.5 17.5V5.2C11.5 4.5 11.3 4 11 4ZM13 4C12.7 4 12.5 4.5 12.5 5.2V17.5L15.3 19.6C16.1 20.2 17.2 20 17.8 19.2L19.2 17.3C19.8 16.5 19.6 15.4 18.8 14.8L15.5 12.5V6.8C15.5 5.2 14.4 4 13 4Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11V19.5H5.5C4.7 19.5 4 18.8 4 18V5.5ZM13 4H18.5C19.3 4 20 4.7 20 5.5V18C20 18.8 19.3 19.5 18.5 19.5H13V4Z" />
    </svg>
  );
};

/**
 * 5 Biểu tượng nhánh ngọc vector nhúng trực tiếp đường nét SVG gốc 100% từ wr-meta.com
 * (rune-sorcery.svg, rune-precision.svg, rune-resolve.svg, rune-domination.svg).
 */
export const RuneTreeIconSvg: React.FC<{
  tree: RuneTreeKey | string;
  className?: string;
}> = ({ tree, className = 'h-6 w-6' }) => {
  const key = getRuneVisualTheme({ treeVi: tree }).treeKey;

  if (key === 'resolve') {
    return (
      <svg viewBox="0 0 779.169 1112.243" fill="currentColor" className={className} aria-hidden="true">
        <path
          d="M428 833Q395 817 375.5 802.0Q356 787 346 770Q338 756 336.0 746.5Q334 737 334 709V675L326 667L321 663Q314 656 311 655L305 651L295 664Q285 678 282 681L279 685L271 682Q245 669 222.0 654.0Q199 639 186 626L183 623Q175 616 172.5 610.5Q170 605 169 590Q169 579 169 539V452L179 437Q198 408 202 386Q207 360 207.0 300.5Q207 241 202 224Q195 200 178 179L169 166V67L207 42Q247 14 372 -65L392 -78Q453 -116 478 -133Q499 -147 502 -147L642 -59Q739 0 809 49L829 64V112Q829 144 828 153Q828 166 825 174Q823 180 815 194L814 195Q805 210 800 220L797 228V327Q797 369 797 381Q798 397 801 405Q803 411 810 422L815 431Q823 443 825 449Q828 457 829 473Q829 484 829 523V612L819 621Q775 658 737 679L723 686L716 676Q710 668 703 657L697 648Q696 648 682 662Q673 671 670.5 674.5Q668 678 667.5 681.5Q667 685 665 724Q665 737 663 758V766Q660 773 650 782Q632 799 605 815Q595 822 571.0 834.5Q547 847 546 846L543 812Q541 774 540 768L539 759H462L461 786Q460 808 458.0 826.0Q456 844 455.0 845.0Q454 846 428 833ZM530 594 547 582 546 323Q546 65 544 59Q543 55 530.0 38.0Q517 21 515.0 20.0Q513 19 500.0 22.0Q487 25 483.5 27.0Q480 29 468 41L456 53L455 67Q454 76 454 331V582L464 589Q487 606 495 609L502 612L508 609ZM341 461Q341 456 341 428L342 285V141L330 142Q315 143 307.5 146.5Q300 150 293 159Q289 165 287.5 173.5Q286 182 285 210V299Q285 371 285 391Q286 419 288 431Q290 440 296 454Q304 474 309.0 479.5Q314 485 327 489L329 490Q335 492 337.0 491.5Q339 491 339.5 486.5Q340 482 341 467ZM703 479 715 468V360Q717 198 712 170Q712 166 710.0 163.0Q708 160 703 155Q696 148 686.5 142.0Q677 136 673.0 136.0Q669 136 665.5 140.0Q662 144 660 149Q659 152 659 316V450Q660 479 661.0 480.0Q662 481 673.0 485.5Q684 490 688 491Q689 491 693.5 487.5Q698 484 703 479Z"
          transform="translate(-109.416 905.659) scale(1 -1)"
        />
      </svg>
    );
  }
  if (key === 'domination') {
    return (
      <svg viewBox="0 0 1005.051 1078.560" fill="currentColor" className={className} aria-hidden="true">
        <path
          d="M477 836Q492 835 495 818Q535 615 607 429Q589 406 560 382Q632 307 602 207Q541 149 505 68Q498 54 486 63Q421 165 380 234Q371 282 384 327Q416 362 440 396Q413 432 366 429Q382 518 444 586Q459 658 412 711Q453 774 477 836ZM218 605Q260 598 255 554Q216 466 194 364Q189 301 204 244Q217 168 292 169Q290 205 319 225Q482 124 444 -62Q413 -36 394 -2Q369 22 347 -2Q397 -67 338 -127Q287 -49 199 -25Q166 -37 125 -44Q129 -14 144 21Q113 82 65 160Q44 238 56 318Q79 359 120 382Q123 429 102 466Q169 541 218 605ZM755 605Q822 549 880 475Q880 434 857 401Q897 355 935 318Q959 196 889 95Q862 62 838 26Q861 -5 866 -44Q833 -39 787 -25Q702 -52 653 -127Q594 -75 634 -11Q631 16 607 7Q574 -32 532 -53Q512 129 671 225Q725 115 778 225Q823 346 769 466Q747 501 727 549Q733 580 755 605Z"
          transform="translate(6.144 893.780) scale(1 -1)"
        />
      </svg>
    );
  }
  if (key === 'precision') {
    return (
      <svg viewBox="0 0 930.560 1078.560" fill="currentColor" className={className} aria-hidden="true">
        <path
          d="M486 836Q512 827 519 799Q541 750 551 702Q533 613 495 531Q400 683 486 836ZM134 716Q220 704 292 669Q351 679 398 707Q433 682 412 646Q361 599 296 558Q174 630 88 693Q104 702 134 716ZM810 716Q860 717 903 693Q815 628 694 558Q620 604 569 669Q571 695 593 707Q640 679 699 669Q762 681 810 716ZM144 595Q144 604 153 605Q270 542 357 489Q304 442 352 392Q540 472 403 332Q476 282 495 197Q516 283 588 332Q449 475 639 392Q687 442 634 489Q721 542 838 605Q835 497 732 447Q720 431 718 406Q760 318 810 248Q740 247 667 262Q650 262 630 253Q594 144 537 -53Q520 -93 495 -127Q410 27 389 197L361 253Q341 262 324 262Q252 244 181 248Q237 329 273 406Q272 428 259 447Q214 476 185 503Q161 553 144 595Z"
          transform="translate(-30.220 893.780) scale(1 -1)"
        />
      </svg>
    );
  }
  // Pháp Thuật (sorcery) & Cảm Hứng (inspiration): đường nét gốc rune-sorcery.svg của wr-meta.com
  return (
    <svg viewBox="0 0 77 78" fill="currentColor" className={className} aria-hidden="true">
      <path d="M53 33.49 L43 33.86 L42 33.24 L39.44 30 L35.68 27 L34.06 22 L31.21 19 L29.8 13 L36.02 2 L37 1.55 L39 4.72 L41.58 7 L43.73 15 L44.75 17 L49 20.39 L58 25.57 L59.33 27 L58.22 31 L53 33.49 Z M33 31.07 L32 30.97 L25.67 24 L25.3 21 L27 18.93 L28 19.17 L31.81 26 L33.52 28 L33.78 29 L33 31.07 Z M28 37.35 L20 34.63 L18.6 33 L16.83 29 L18.43 27 L18.49 23 L19 22.42 L22 23.26 L26.52 29 L29.76 35 L29.73 36 L28 37.35 Z M60 41.33 L46 40.43 L45.39 39 L47 37.1 L48 36.7 L58 34.4 L62.74 36 L62.9 37 L61.55 40 L60 41.33 Z M38 74.65 L37 74.92 L31.51 70 L30.83 69 L29.03 61 L26.36 55 L23.75 52 L20.46 50 L16.09 43 L13.01 40 L12.77 39 L16 36.13 L31 40.58 L33.38 43 L36.24 49 L36.56 56 L37.66 60 L39.92 64 L43.94 68 L43.67 69 L38 74.65 Z M46 63.39 L45 63.59 L43.71 63 L41.61 59 L39.79 53 L39.56 49 L41.53 44 L43 41.84 L48 43.33 L55 43.47 L55.76 45 L55.38 49 L49.91 54 L48.63 56 L46 63.39 Z" />
    </svg>
  );
};
