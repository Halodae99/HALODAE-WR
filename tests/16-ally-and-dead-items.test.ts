import { describe, expect, it } from 'vitest';
import type { ItemVisualFingerprint } from '../src/core/types/scanner.ts';
import {
  computeAllyItemSlotBoxes,
  computeEnemyItemSlotBoxes,
  isEmptyItemSlot,
  matchItemRgbVector,
} from '../src/core/scanner-engine/item-matcher.ts';

function flatBlueRowSlot(): number[] {
  // Mô phỏng ô trống nằm trên hàng xanh sáng của người chơi (độ sáng thấp, cực phẳng stdLum ~ 0, sắc xanh cao)
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    out.push(22, 34, 49);
  }
  return out;
}

function patternedRgb(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number,
): number[] {
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    if (i % 3 === 0) out.push(r1, g1, b1);
    else out.push(r2, g2, b2);
  }
  return out;
}

function toDeadGrayscale(rgb: number[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < rgb.length; i += 3) {
    const lum = Math.round((0.299 * rgb[i] + 0.587 * rgb[i + 1] + 0.114 * rgb[i + 2]) * 0.55);
    out.push(lum, lum, lum);
  }
  return out;
}

describe('16 — Đọc 6 Ô Trang Bị Đội Ta & Tướng Đang Lên Bảng Đếm Số (Đen Trắng)', () => {
  it('tạo đủ 5×6 ô trang bị Đội Ta nằm bên trái Đội Địch và hợp lệ trong [0..1]', () => {
    for (const preset of ['ipad_landscape', 'wide_16_9', 'phone_tall'] as const) {
      const allyGrid = computeAllyItemSlotBoxes(preset);
      const enemyGrid = computeEnemyItemSlotBoxes(preset);
      expect(allyGrid).toHaveLength(5);
      for (let r = 0; r < 5; r++) {
        expect(allyGrid[r]).toHaveLength(6);
        // Ô cuối cùng Đội Ta phải nằm bên trái ô đầu tiên Đội Địch
        expect(allyGrid[r][5].x + allyGrid[r][5].w).toBeLessThan(enemyGrid[r][0].x);
      }
    }
  });

  it('bỏ qua chính xác ô trống phủ nền xanh trên hàng của người chơi', () => {
    expect(isEmptyItemSlot(flatBlueRowSlot())).toBe(true);
  });

  it('vẫn nhận diện đúng trang bị khi tướng Đội Ta đang lên bảng đếm số (icon bị xám đen trắng)', () => {
    const fps: ItemVisualFingerprint[] = [
      {
        itemId: 'lich-bane',
        nameVi: 'Kiếm Tai Ương',
        iconUrl: 'https://example.com/lich.png',
        tier: 'completed',
        enemyThreatSignals: [],
        rgb8x8: patternedRgb(245, 195, 55, 35, 70, 145),
      },
      {
        itemId: 'boots-berserkers',
        nameVi: 'Giày Cuồng Nộ',
        iconUrl: 'https://example.com/zerks.png',
        tier: 'boots',
        enemyThreatSignals: [],
        rgb8x8: patternedRgb(230, 210, 105, 55, 45, 35),
      },
    ];

    const deadLich = toDeadGrayscale(fps[0].rgb8x8);
    expect(isEmptyItemSlot(deadLich)).toBe(false);
    const match = matchItemRgbVector(deadLich, fps, 0);
    expect(match.itemId).toBe('lich-bane');
    expect(match.confidence).toBeGreaterThanOrEqual(80);

    const deadBoots = toDeadGrayscale(fps[1].rgb8x8);
    const bootMatch = matchItemRgbVector(deadBoots, fps, 5);
    expect(bootMatch.itemId).toBe('boots-berserkers');
  });
});
