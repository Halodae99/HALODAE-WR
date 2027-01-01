/**
 * Chuẩn hóa thứ tự hiển thị lưới 2 cột × 5 hàng cho 10 Chỉ Số Cơ Bản DNA
 * khớp 100% bố cục cặp ngữ nghĩa của wr-meta.com (tách biệt với thứ tự vòng tròn kim đồng hồ của biểu đồ Radar):
 *   Hàng 1: Sức Mạnh Công Kích (AD)     | Tốc Độ Đánh (AS)
 *   Hàng 2: Máu Tối Đa (HP)             | Hồi Máu (HP REG)
 *   Hàng 3: Năng Lượng Tối Đa (MANA)    | Hồi Năng Lượng (MP REG)
 *   Hàng 4: Giáp (ARMOR)                | Kháng Phép (MR)
 *   Hàng 5: Tốc Độ Di Chuyển (MS)       | Sát Thương Chí Mạng (CRIT)
 *   (Các chỉ số đặc thù thứ 11 như Energy / Fury / Lifesteal nối gọn phía dưới Hàng 5.)
 */
export const DNA_STAT_GRID_ORDER: readonly (readonly string[])[] = [
  ['attackdamage'],
  ['attackspeed'],
  ['heal', 'health'],
  ['healthregeneration'],
  ['mana'],
  ['manaregeneration'],
  ['armor'],
  ['magicresistance'],
  ['movementspeed'],
  ['criticalstrikechance', 'criticalstrikedamage'],
];

function normDnaKey(keyEn: string): string {
  return keyEn.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function sortDnaStatsForGrid<T extends { keyEn: string }>(stats: readonly T[]): T[] {
  const rankOf = (keyEn: string): number => {
    const k = normDnaKey(keyEn);
    const idx = DNA_STAT_GRID_ORDER.findIndex((aliases) => aliases.includes(k));
    return idx === -1 ? DNA_STAT_GRID_ORDER.length : idx;
  };

  return stats
    .map((item, origIdx) => ({ item, rank: rankOf(item.keyEn), origIdx }))
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.origIdx - b.origIdx))
    .map((x) => x.item);
}

/**
 * Thang điểm Hồ Sơ Lối Chơi (Playstyle Profile) chuẩn 100% wr-meta.com:
 * 3 -> 100, 2 -> 66, 1 -> 33, <= 0 -> 0.
 */
export function playstyleRatingToPct100(rating: number): number {
  if (!Number.isFinite(rating) || rating <= 0) return 0;
  if (rating >= 3) return 100;
  if (rating >= 2) return 66;
  return 33;
}
