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
 * Biểu tượng "Tất cả đường" chính gốc 100% WR-Meta (all-roles.svg).
 */
export const AllLanesIconSvg: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 1120 1120" fill="currentColor" className={className} aria-hidden="true">
    <path
      d="M1000 772V-150H78L255 27H823V595ZM922 850 745 673H177V105L0 -72V850ZM633 483V217H367V483Z"
      transform="translate(60 910) scale(1 -1)"
    />
  </svg>
);

/**
 * 5 Biểu tượng vị trí đường Tốc Chiến chính gốc 100% WR-Meta (Baron, Rừng, Giữa, Rồng, Hỗ Trợ).
 */
export const LaneIconSvg: React.FC<{
  lane: LaneId;
  className?: string;
}> = ({ lane, className = 'h-5 w-5' }) => {
  if (lane === 'baron') {
    return (
      <svg viewBox="0 0 1027.96 1100.96" fill="currentColor" className={className} aria-hidden="true">
        <path
          d="M 161 43 L 157 47 L 156 47 L 148 54 L 147 54 L 134 66 L 133 66 L 102 96 L 102 97 L 88 112 L 88 113 L 84 117 L 84 118 L 80 122 L 80 123 L 76 127 L 76 128 L 70 135 L 70 136 L 65 142 L 65 143 L 59 151 L 58 154 L 56 156 L 54 160 L 54 162 L 56 164 L 56 165 L 58 167 L 62 174 L 65 177 L 68 183 L 71 186 L 71 187 L 73 189 L 73 190 L 75 192 L 75 193 L 77 195 L 77 196 L 79 198 L 79 199 L 81 201 L 81 202 L 83 204 L 83 205 L 85 207 L 85 208 L 87 210 L 87 211 L 89 213 L 89 214 L 91 216 L 91 217 L 93 219 L 97 226 L 97 222 L 98 221 L 99 213 L 100 212 L 100 208 L 101 207 L 101 204 L 102 203 L 103 198 L 107 190 L 111 186 L 111 185 L 120 178 L 122 178 L 126 176 L 132 176 L 133 177 L 136 177 L 147 183 L 156 192 L 156 193 L 161 200 L 161 202 L 163 206 L 163 209 L 164 210 L 164 213 L 165 214 L 165 219 L 166 220 L 166 239 L 165 240 L 165 244 L 164 245 L 162 253 L 156 265 L 154 267 L 153 270 L 149 274 L 149 276 L 153 279 L 152 280 L 155 283 L 155 284 L 158 287 L 158 288 L 162 292 L 162 293 L 166 296 L 165 297 L 172 304 L 173 307 L 176 310 L 176 311 L 177 311 L 178 313 L 180 314 L 181 312 L 186 307 L 187 304 L 189 303 L 189 302 L 191 301 L 191 300 L 194 297 L 193 296 L 197 293 L 197 292 L 201 288 L 201 287 L 210 276 L 210 274 L 207 271 L 207 270 L 203 265 L 198 255 L 198 253 L 196 250 L 196 248 L 194 244 L 194 240 L 193 239 L 193 220 L 194 219 L 194 214 L 195 213 L 195 210 L 196 209 L 196 206 L 197 205 L 198 200 L 203 193 L 203 192 L 212 183 L 223 177 L 232 176 L 233 177 L 236 177 L 242 180 L 251 189 L 256 198 L 257 204 L 258 205 L 258 208 L 259 209 L 259 212 L 260 213 L 260 217 L 261 218 L 261 223 L 262 224 L 262 226 L 262 225 L 264 223 L 264 222 L 266 220 L 266 219 L 268 217 L 272 210 L 275 207 L 275 206 L 277 204 L 277 203 L 279 201 L 279 200 L 281 198 L 281 197 L 283 195 L 283 194 L 285 192 L 285 191 L 287 189 L 287 188 L 289 186 L 289 185 L 305 162 L 305 160 L 303 156 L 301 154 L 300 151 L 298 149 L 298 148 L 296 146 L 296 145 L 294 143 L 290 136 L 287 133 L 287 132 L 284 129 L 284 128 L 280 124 L 280 123 L 277 120 L 277 119 L 266 107 L 266 106 L 258 98 L 258 97 L 235 74 L 234 74 L 225 65 L 224 65 L 218 59 L 217 59 L 212 54 L 211 54 L 207 50 L 206 50 L 203 47 L 202 47 L 198 43 L 198 45 L 200 49 L 200 52 L 202 56 L 202 59 L 203 60 L 203 62 L 205 66 L 206 73 L 207 74 L 207 76 L 209 80 L 209 83 L 211 87 L 211 90 L 213 94 L 213 97 L 215 101 L 215 104 L 217 108 L 217 111 L 219 115 L 219 118 L 215 120 L 212 120 L 208 122 L 205 122 L 204 123 L 197 124 L 193 126 L 190 126 L 189 127 L 186 127 L 185 128 L 182 128 L 181 129 L 178 129 L 177 128 L 174 128 L 173 127 L 170 127 L 169 126 L 166 126 L 162 124 L 159 124 L 158 123 L 155 123 L 154 122 L 151 122 L 150 121 L 147 121 L 146 120 L 141 119 L 140 118 L 141 111 L 142 110 L 143 104 L 144 103 L 144 101 L 146 97 L 146 94 L 148 90 L 148 87 L 149 86 L 150 80 L 151 79 L 151 77 L 153 73 L 153 70 L 155 66 L 155 63 L 157 59 L 157 56 L 159 52 L 159 49 L 160 48 Z M 179 144 L 180 144 L 184 149 L 184 150 L 198 170 L 198 171 L 187 182 L 180 196 L 178 195 L 178 193 L 172 182 L 161 171 L 162 168 L 164 166 L 166 162 L 169 159 L 169 158 Z"
          fillRule="evenodd"
          clipRule="evenodd"
          transform="translate(-136.95 -96.86) scale(3.6265)"
        />
      </svg>
    );
  }
  if (lane === 'jungle') {
    return (
      <svg viewBox="0 0 1120 1120" fill="currentColor" className={className} aria-hidden="true">
        <path
          d="M192 850Q203 838 215 825Q243 793 272 756Q313 704 350 650Q396 583 433 516Q477 437 506 361Q539 274 554 193Q569 102 561 20Q552 -71 513 -150L487 -118Q453 -79 415 -41Q362 11 309 52Q243 103 181 134L182 163Q183 199 178 238Q171 292 155 343Q134 406 100 460Q59 524 0 573L30 559Q68 540 105 517Q156 486 199 451Q252 409 288 364Q330 311 347 258L349 270Q352 287 354 306Q357 333 357 361Q357 398 353 435Q349 479 339 523Q328 573 310 623Q291 679 263 733Q232 793 192 850ZM1000 600Q989 589 978 578Q951 550 927 517Q893 472 869 425Q839 366 827 307Q812 238 823 172L783 147Q736 116 703 90Q657 52 645 28L646 46Q649 69 653 95Q659 131 668 168Q679 213 695 255Q714 305 739 350Q767 401 802 444Q840 493 887 530Q939 572 1000 600ZM788 850Q779 834 771 818Q750 778 731 735Q703 675 684 618Q659 546 647 483Q633 409 637 350L628 336Q617 319 609 302Q597 279 592 261L580 303Q565 352 551 389Q531 439 516 456L519 462Q567 551 616 629Q711 779 788 850Z"
          transform="translate(60 910) scale(1 -1)"
        />
      </svg>
    );
  }
  if (lane === 'mid') {
    return (
      <svg viewBox="0 0 1008.073 1096.48" fill="currentColor" className={className} aria-hidden="true">
        <path
          d="M498 841Q508 841 511 831L658 98Q621 39 583 -15Q584 -16 586 -18L587 -19Q540 -77 502 -138Q450 -60 385 31L388 34Q381 37 376 43Q368 63 351 86Q350 93 347 105L346 109Q354 150 367 190Q374 246 392 316Q391 321 388 323Q397 340 399 352Q397 365 399 377Q410 385 403 396Q414 404 406 414Q415 434 420 462Q417 468 417 474Q423 478 424 485Q439 565 459 657Q456 662 457.0 666.5Q458 671 463 675Q458 680 459.0 684.0Q460 688 466 690V719Q476 740 481 763Q473 774 484 783L481 786Q488 799 491 818Q489 820 488 822Q493 830 498 841ZM385 650Q394 650 399 648Q401 644 402 636L403 634Q394 618 392 607Q394 596 392 586Q383 580 388 572Q374 543 372 504Q364 493 360 481V462Q350 456 356 449Q346 439 349 426Q339 417 342 405Q327 377 325 350Q316 338 316 323Q313 316 307 311Q290 248 257 169L261 166Q256 157 245 150Q174 260 126 336L129 339Q118 350 114 355Q87 403 57 448Q53 471 76 467Q116 442 161 433Q215 444 261 474L332 556Q330 557 328 559Q341 572 349 584Q347 586 346 588Q354 593 358 600Q371 628 385 650ZM683 547Q679 546 679.0 545.0Q679 544 683 543Q715 509 739 479Q789 443 840 433Q890 442 934 469Q942 469 947 462Q941 432 920 414L921 413Q923 411 924 410Q912 401 904 387Q892 368 883 345L874 339V329L832 267Q826 260 828 249H817Q799 219 784 182Q768 164 759 150Q749 156 743 166Q745 168 747 169Q740 173 738.0 177.5Q736 182 739 189Q723 237 700 286Q701 287 703 289L704 290Q680 339 665 394L668 400Q660 424 647 449Q653 456 644 462V481Q621 558 601 643Q613 656 626 643Q632 637 626 634Q644 621 644 602Q665 569 683 547ZM683 547Q685 546 686 545ZM832 267Q834 266 835 265Z"
          transform="translate(2.333 899.74) scale(1 -1)"
        />
      </svg>
    );
  }
  if (lane === 'dragon') {
    return (
      <svg viewBox="0 0 975.846 1096.48" fill="currentColor" className={className} aria-hidden="true">
        <path
          d="M112 838Q120 834 121 823Q125 642 277 543Q255 641 294 735L333 604Q356 565 385 531Q409 511 442 497Q448 195 443 -138L440 -141L280 18Q279 21 279.5 23.0Q280 25 284 26Q356 51 312 118Q262 187 176 192Q130 314 184 433Q224 355 245 316Q293 272 356 254Q317 482 87 501Q54 622 82 749Q94 789 112 838ZM878 838Q896 807 908 774Q946 637 910 501Q679 481 640 254Q705 273 755 320Q781 368 810 433Q855 350 840 260Q832 217 817 185Q778 192 739 169Q706 141 684 118Q639 47 718 22Q665 -33 557 -141L553 -138Q549 165 555 497Q585 509 608 527Q643 568 663 604Q683 666 702 735Q741 642 720 543Q811 600 851 699Q871 768 878 838Z"
          transform="translate(-10.408 896.74) scale(1 -1)"
        />
      </svg>
    );
  }
  // support
  return (
    <svg viewBox="0 0 1120 1120" fill="currentColor" className={className} aria-hidden="true">
      <path
        d="M527 496 633 -43 500 -150 367 -43 473 496 500 459ZM1000 637Q995 593 966 562Q942 536 901 520Q869 507 828 501Q799 496 768 496H743L852 351L676 281L600 523L716 637ZM284 637 400 523 324 281 148 351 257 496H232Q201 496 172 501Q131 507 99 520Q58 536 34 562Q5 593 0 637ZM625 850 667 776 500 572 333 776 375 850Z"
        transform="translate(60 910) scale(1 -1)"
      />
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
