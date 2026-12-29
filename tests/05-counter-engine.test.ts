import { describe, expect, it } from 'vitest';
import {
  inferThreatsFromEnemyItems,
  recommendInGameCounters,
} from '../src/core/counter-engine/index.ts';
import { FIXTURE_CHAMPIONS, FIXTURE_ITEMS } from './fixtures.ts';

describe('05 — Khắc Chế Trong Trận: Lối đánh & Đồ địch -> Đồ Counter (M2.2, C3, C4)', () => {
  it('tự suy luận đúng mối đe dọa từ món đồ địch đang lên', () => {
    const threats = inferThreatsFromEnemyItems(['bloodthirster', 'thornmail'], FIXTURE_ITEMS);
    expect(threats).toContain('heavy_heal');
    expect(threats).toContain('heavy_armor');
  });

  it('lọc cứng đúng hệ sát thương: Xạ thủ vật lý KHÔNG bao giờ bị gợi ý đồ SMPT, Pháp sư KHÔNG bị gợi ý đồ STVL', () => {
    const jinx = FIXTURE_CHAMPIONS.find((c) => c.id === 'jinx')!;
    const ahri = FIXTURE_CHAMPIONS.find((c) => c.id === 'ahri')!;

    const forJinx = recommendInGameCounters(
      {
        userChampion: jinx,
        selectedThreats: ['heavy_heal'],
        enemyItemIds: [],
      },
      FIXTURE_ITEMS,
    );
    expect(forJinx.recommendedItems.some((r) => r.item.id === 'mortal-reminder')).toBe(true);
    expect(forJinx.recommendedItems.some((r) => r.item.id === 'morellonomicon')).toBe(false);

    const forAhri = recommendInGameCounters(
      {
        userChampion: ahri,
        selectedThreats: ['heavy_heal'],
        enemyItemIds: [],
      },
      FIXTURE_ITEMS,
    );
    expect(forAhri.recommendedItems.some((r) => r.item.id === 'morellonomicon')).toBe(true);
    expect(forAhri.recommendedItems.some((r) => r.item.id === 'mortal-reminder')).toBe(false);
  });

  it('ưu tiên hạng #1 cho trang bị khắc chế đồng thời nhiều mối đe dọa nhất (C3)', () => {
    const jinx = FIXTURE_CHAMPIONS.find((c) => c.id === 'jinx')!;
    const res = recommendInGameCounters(
      {
        userChampion: jinx,
        selectedThreats: ['heavy_heal', 'heavy_armor', 'heavy_burst'],
        enemyItemIds: [],
      },
      FIXTURE_ITEMS,
    );

    // Lời Nhắc Tử Vong giải quyết đồng thời cả heavy_heal và heavy_armor
    expect(res.recommendedItems[0].item.id).toBe('mortal-reminder');
    expect(res.recommendedItems[0].matchedThreats).toEqual(
      expect.arrayContaining(['heavy_heal', 'heavy_armor']),
    );
    // Phù phép Đồng Hồ Cát được gợi ý khi địch có sốc sát thương
    expect(res.recommendedEnchants.some((e) => e.item.id === 'enchant-stasis')).toBe(true);
    expect(res.tacticalTipsVi.length).toBeGreaterThan(0);
  });

  it('khi chưa chọn tướng/chất tướng (C4): vẫn trả kết quả phân nhóm theo hệ sát thương để xem ngay', () => {
    const res = recommendInGameCounters(
      {
        userChampion: null,
        userRole: null,
        selectedThreats: ['heavy_heal'],
        enemyItemIds: [],
      },
      FIXTURE_ITEMS,
    );

    expect(res.groupedByClass).toBeDefined();
    expect(res.groupedByClass?.physical?.length).toBeGreaterThan(0);
    expect(res.groupedByClass?.magic?.length).toBeGreaterThan(0);
    expect(res.groupedByClass?.tank?.length).toBeGreaterThan(0);
  });
});
