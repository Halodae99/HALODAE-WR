import { describe, expect, it } from 'vitest';
import type { ItemVisualFingerprint } from '../src/core/types/scanner.ts';
import {
  computeEnemyItemSlotBoxes,
  isEmptyItemSlot,
  matchItemRgbVector,
  summarizeDetectedEnemyItems,
} from '../src/core/scanner-engine/item-matcher.ts';

function solidRgb(r: number, g: number, b: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 64; i++) {
    out.push(r, g, b);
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
    if (i % 2 === 0) out.push(r1, g1, b1);
    else out.push(r2, g2, b2);
  }
  return out;
}

const SAMPLE_ITEM_FPS: ItemVisualFingerprint[] = [
  {
    itemId: 'ludens-echo',
    nameVi: 'Vọng Âm Luden',
    iconUrl: 'https://example.com/luden.png',
    tier: 'completed',
    enemyThreatSignals: ['heavy_burst'],
    rgb8x8: patternedRgb(145, 70, 235, 65, 35, 130),
  },
  {
    itemId: 'trinity-force',
    nameVi: 'Tam Hợp Kiếm',
    iconUrl: 'https://example.com/trinity.png',
    tier: 'completed',
    enemyThreatSignals: [],
    rgb8x8: patternedRgb(220, 190, 45, 70, 65, 25),
  },
  {
    itemId: 'eclipse',
    nameVi: 'Nguyệt Đao',
    iconUrl: 'https://example.com/eclipse.png',
    tier: 'completed',
    enemyThreatSignals: ['heavy_shield', 'heavy_burst'],
    rgb8x8: patternedRgb(195, 50, 85, 85, 95, 135),
  },
  {
    itemId: 'boots-plated-steelcaps',
    nameVi: 'Giày Thép Gai',
    iconUrl: 'https://example.com/steelcaps.png',
    tier: 'boots',
    enemyThreatSignals: ['heavy_armor'],
    rgb8x8: patternedRgb(165, 165, 175, 145, 55, 50),
  },
  {
    itemId: 'boots-mercury-treads',
    nameVi: 'Giày Thủy Ngân',
    iconUrl: 'https://example.com/mercs.png',
    tier: 'boots',
    enemyThreatSignals: ['heavy_mr'],
    rgb8x8: patternedRgb(95, 155, 215, 195, 175, 110),
  },
];

describe('15 — Tự Đọc 6 Ô Trang Bị Địch Trên Bảng Điểm (0% AI)', () => {
  it('tạo đủ 5 hàng × 6 ô vuông trang bị địch nằm gọn trong [0..1] cho mọi tỷ lệ màn hình', () => {
    for (const preset of ['ipad_landscape', 'wide_16_9', 'phone_tall'] as const) {
      const grid = computeEnemyItemSlotBoxes(preset);
      expect(grid).toHaveLength(5);
      for (const row of grid) {
        expect(row).toHaveLength(6);
        for (const box of row) {
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.y).toBeGreaterThanOrEqual(0);
          expect(box.x + box.w).toBeLessThanOrEqual(1);
          expect(box.y + box.h).toBeLessThanOrEqual(1);
          expect(box.w).toBeGreaterThan(0.015);
          expect(box.h).toBeGreaterThan(0.02);
        }
        // 6 ô phải tăng dần từ trái sang phải
        for (let s = 1; s < 6; s++) {
          expect(row[s].x).toBeGreaterThan(row[s - 1].x);
        }
      }
    }
  });

  it('nhận diện chính xác ô trang bị trống màu tối và không nhầm với ô có trang bị sáng màu', () => {
    // Ô trống bảng điểm Tốc Chiến màu xanh đen phẳng
    expect(isEmptyItemSlot(solidRgb(18, 24, 34))).toBe(true);
    expect(isEmptyItemSlot(solidRgb(28, 34, 42))).toBe(true);
    // Ô có Tam Hợp Kiếm hoặc Vọng Âm Luden phải được xác định là KHÔNG trống
    expect(isEmptyItemSlot(SAMPLE_ITEM_FPS[0].rgb8x8)).toBe(false);
    expect(isEmptyItemSlot(SAMPLE_ITEM_FPS[1].rgb8x8)).toBe(false);
  });

  it('so khớp chuẩn xác trang bị theo dấu vân tay màu kể cả khi ảnh bị tối hơn nhẹ (0% AI)', () => {
    // Mô phỏng Tam Hợp Kiếm bị tối đi 15% do độ sáng màn hình iPad
    const darkenedTrinity = SAMPLE_ITEM_FPS[1].rgb8x8.map((v) => Math.round(v * 0.85));
    const match = matchItemRgbVector(darkenedTrinity, SAMPLE_ITEM_FPS, 0);
    expect(match.isEmpty).toBe(false);
    expect(match.itemId).toBe('trinity-force');
    expect(match.confidence).toBeGreaterThanOrEqual(75);

    // Ô số 6 (slotIndex = 5) nhận diện chuẩn Giày Thủy Ngân
    const mercMatch = matchItemRgbVector(SAMPLE_ITEM_FPS[4].rgb8x8, SAMPLE_ITEM_FPS, 5);
    expect(mercMatch.itemId).toBe('boots-mercury-treads');
    expect(mercMatch.confidence).toBeGreaterThanOrEqual(80);
  });

  it('tổng hợp danh sách trang bị địch duy nhất và suy ra đúng nhóm mối đe dọa cho Counter', () => {
    const summary = summarizeDetectedEnemyItems(
      [
        {
          enemySlotIndex: 0,
          championId: 'syndra',
          items: [
            { slotIndex: 0, itemId: 'ludens-echo', nameVi: 'Vọng Âm Luden', tier: 'completed', confidence: 91 },
          ],
        },
        {
          enemySlotIndex: 3,
          championId: 'blitzcrank',
          items: [
            { slotIndex: 5, itemId: 'boots-plated-steelcaps', nameVi: 'Giày Thép Gai', tier: 'boots', confidence: 88 },
          ],
        },
        {
          enemySlotIndex: 4,
          championId: 'aatrox',
          items: [
            { slotIndex: 0, itemId: 'eclipse', nameVi: 'Nguyệt Đao', tier: 'completed', confidence: 89 },
            { slotIndex: 5, itemId: 'boots-mercury-treads', nameVi: 'Giày Thủy Ngân', tier: 'boots', confidence: 90 },
          ],
        },
      ],
      SAMPLE_ITEM_FPS,
    );

    expect(summary.detectedItemIds).toEqual([
      'ludens-echo',
      'boots-plated-steelcaps',
      'eclipse',
      'boots-mercury-treads',
    ]);
    expect(summary.inferredThreats).toContain('heavy_burst');
    expect(summary.inferredThreats).toContain('heavy_shield');
    expect(summary.inferredThreats).toContain('heavy_armor');
    expect(summary.inferredThreats).toContain('heavy_mr');
  });
});
