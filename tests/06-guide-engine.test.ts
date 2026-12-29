import { describe, expect, it } from 'vitest';
import {
  buildQuickGuidesForAllChampions,
  mergeQuickGuideWithOverride,
} from '../src/core/guide-engine/index.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import {
  FIXTURE_BUILDS_WRMETA,
  FIXTURE_CHAMPIONS,
  FIXTURE_MECHANICS_WIKI,
} from './fixtures.ts';

describe('06 — Cẩm Nang Dạy Chơi Tướng 30 Giây Phủ 100% Tướng (M3, A2, A6, D1, D2)', () => {
  it('phủ đủ 100% danh sách tướng (kể cả tướng mới chỉ có ở CN), đủ 7 khối dễ hiểu và 0 ký tự tiếng Trung', () => {
    const guides = buildQuickGuidesForAllChampions({
      champions: FIXTURE_CHAMPIONS,
      builds: FIXTURE_BUILDS_WRMETA,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });

    expect(Object.keys(guides)).toHaveLength(FIXTURE_CHAMPIONS.length);

    for (const champ of FIXTURE_CHAMPIONS) {
      const g = guides[champ.id];
      expect(g).toBeDefined();
      expect(g.summaryVi.length).toBeGreaterThan(10);
      expect(g.skills).toHaveLength(5);
      expect(g.skills.map((s) => s.slot)).toEqual(['P', '1', '2', '3', 'R']);
      expect(g.combos.length).toBeGreaterThanOrEqual(1);
      expect(g.skillOrder).toHaveLength(3);
      expect(g.spellIds).toHaveLength(2);
      expect(g.phasesVi.early.length).toBeGreaterThan(0);
      expect(g.phasesVi.mid.length).toBeGreaterThan(0);
      expect(g.phasesVi.late.length).toBeGreaterThan(0);
      expect(g.commonMistakesVi.length).toBeGreaterThan(0);

      // Luật 2 / A6: tuyệt đối không lọt ký tự tiếng Trung
      const serialized = JSON.stringify(g);
      expect(containsChineseCharacters(serialized)).toBe(false);
    }

    // Tướng mới Ambessa chưa có ở WR-Meta/Wiki vẫn có cẩm nang & ghi chú nguồn thiếu (A2)
    expect(guides.ambessa.missingExternalSources).toEqual(
      expect.arrayContaining(['wrmeta', 'wiki']),
    );
  });

  it('trộn ghi chú cá nhân ưu tiên lên trên bản gốc và không bị mất khi bản gốc đồng bộ mới (D2)', () => {
    const guides = buildQuickGuidesForAllChampions({
      champions: FIXTURE_CHAMPIONS,
      builds: FIXTURE_BUILDS_WRMETA,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });

    const updatedBase = {
      ...guides.ahri,
      summaryVi: 'Bản gốc mới sau khi đồng bộ patch mới.',
    };

    const merged = mergeQuickGuideWithOverride(updatedBase, {
      championId: 'ahri',
      summaryVi: 'Ghi chú riêng của tôi: luôn giữ Hôn Gió để chặn sát thủ lao vào.',
      customNotesVi: 'Đánh kèo Yasuo nên phá lá chắn trước khi hôn.',
      updatedAt: '2026-12-29T10:00:00Z',
    });

    expect(merged.hasPersonalOverride).toBe(true);
    expect(merged.summaryVi).toContain('Ghi chú riêng của tôi');
    expect(merged.customNotesVi).toContain('Yasuo');

    // Khi không có override (sau khi khôi phục gốc - D1) trả lại y nguyên bản gốc
    const restored = mergeQuickGuideWithOverride(updatedBase, null);
    expect(restored.hasPersonalOverride).toBe(false);
    expect(restored.summaryVi).toBe(updatedBase.summaryVi);
  });
});
