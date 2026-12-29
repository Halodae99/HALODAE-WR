import { describe, expect, it } from 'vitest';
import {
  buildChampionTwoTrackComparison,
  findHiddenGems,
  findOffRolePicks,
  findRisingTrends,
  queryStandardMeta,
} from '../src/core/meta-engine/index.ts';
import {
  FIXTURE_BUILDS_WRMETA,
  FIXTURE_CHAMPIONS,
  FIXTURE_MECHANICS_WIKI,
  FIXTURE_META_CN,
} from './fixtures.ts';

describe('03 — Nghiên cứu 2 nhánh: Chuẩn Meta & Hay Nhưng Độc Lạ (M1, B1-B3, A3)', () => {
  it('Nhánh 1 (Chuẩn Meta): lọc đúng đường, xếp hạng theo strengthScore và gắn nhãn standard_meta', () => {
    const res = queryStandardMeta(FIXTURE_CHAMPIONS, FIXTURE_META_CN, {
      lane: 'baron',
      rankTier: 'diamond_plus',
      sortBy: 'strengthScore',
    });

    expect(res.isEmpty).toBe(false);
    expect(res.rows.every((r) => r.stat.lane === 'baron')).toBe(true);
    expect(res.rows.every((r) => r.playstyleTrack === 'standard_meta')).toBe(true);
    expect(res.rows[0].champion.id).toBe('aatrox');
  });

  it('Nhánh 2 (Ngọc thô ẩn giấu): lọc đúng tướng chọn thấp thắng cao và báo trống sạch khi ngưỡng quá gắt (B3)', () => {
    const gems = findHiddenGems(FIXTURE_CHAMPIONS, FIXTURE_META_CN, {
      rankTier: 'diamond_plus',
      minWinRate: 51.5,
      maxPickRate: 4.0,
    });

    expect(gems.isEmpty).toBe(false);
    expect(gems.rows.every((r) => r.playstyleTrack === 'off_meta_viable')).toBe(true);
    expect(gems.rows.map((r) => r.champion.id)).toContain('orianna');
    expect(gems.rows.map((r) => r.champion.id)).not.toContain('aatrox');

    const empty = findHiddenGems(FIXTURE_CHAMPIONS, FIXTURE_META_CN, {
      rankTier: 'diamond_plus',
      minWinRate: 68,
      maxPickRate: 0.2,
    });
    expect(empty.isEmpty).toBe(true);
    expect(empty.rows).toHaveLength(0);
    expect(empty.emptyMessageVi).toBeTruthy();
  });

  it('Nhánh 2 (Đi trái đường hiệu quả - B1): nhận diện Malphite Đường Giữa là off-role hiệu quả', () => {
    const offRole = findOffRolePicks(FIXTURE_CHAMPIONS, FIXTURE_META_CN, 'diamond_plus', 50);

    expect(offRole.isEmpty).toBe(false);
    expect(offRole.rows.some((r) => r.champion.id === 'malphite' && r.stat.lane === 'mid' && r.isOffRole)).toBe(true);
    expect(offRole.rows.some((r) => r.champion.id === 'ahri' && r.stat.lane === 'mid')).toBe(false);
  });

  it('Nhánh 2 (Đang bùng nổ - A3): tính trend đúng khi có >= 2 snapshot và fallback sang dailyWinRateDelta khi mới có 1 ngày', () => {
    const multiDay = findRisingTrends(FIXTURE_CHAMPIONS, FIXTURE_META_CN, 'diamond_plus', 'mid');
    expect(multiDay.rows[0].champion.id).toBe('orianna');
    expect(multiDay.rows[0].trendDeltaWinRate).toBeCloseTo(3.0, 1);

    const singleDayMeta = {
      ...FIXTURE_META_CN,
      history: [FIXTURE_META_CN.history[1]],
    };
    const singleDay = findRisingTrends(FIXTURE_CHAMPIONS, singleDayMeta, 'diamond_plus', 'mid');
    expect(singleDay.rows[0].champion.id).toBe('orianna');
    expect(singleDay.rows[0].trendDeltaWinRate).toBeCloseTo(2.4, 1);
  });

  it('Đối chiếu 2 nhánh trên cùng 1 tướng (M1.3 & B2): khi chưa có giáo án cá nhân vẫn trả gợi mở cơ chế từ Wiki', () => {
    const malphite = FIXTURE_CHAMPIONS.find((c) => c.id === 'malphite')!;
    const cmp = buildChampionTwoTrackComparison({
      champion: malphite,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
      mechanics: FIXTURE_MECHANICS_WIKI,
      personalPlaybooks: [],
    });

    expect(cmp.standardMeta.build?.championId).toBe('malphite');
    expect(cmp.offMetaViable.hasOffMetaPlaybook).toBe(false);
    expect(cmp.offMetaViable.offRoleStats.some((s) => s.lane === 'mid')).toBe(true);
    expect(cmp.offMetaViable.wikiHintsVi.length).toBeGreaterThan(0);
  });
});
