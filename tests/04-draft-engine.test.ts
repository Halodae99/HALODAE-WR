import { describe, expect, it } from 'vitest';
import {
  detectTeamCompGaps,
  isChampionTaken,
  recommendDraftPicks,
} from '../src/core/draft-engine/index.ts';
import {
  FIXTURE_BUILDS_WRMETA,
  FIXTURE_CHAMPIONS,
  FIXTURE_META_CN,
} from './fixtures.ts';

describe('04 — Trợ lý Cấm/Chọn: Counter + Synergy + Blind Pick theo Lane (M2.1, C1, C2)', () => {
  it('Cấm chọn trùng tướng ở 2 bên (C1) và tự loại khỏi danh sách gợi ý', () => {
    expect(isChampionTaken('ahri', ['leesin'], ['ahri'])).toBe(true);
    expect(isChampionTaken('orianna', ['leesin'], ['ahri'])).toBe(false);

    const res = recommendDraftPicks({
      input: {
        userLane: 'mid',
        allyChampionIds: ['leesin'],
        enemyChampionIds: ['ahri'],
      },
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });

    expect(res.takenChampionIds).toEqual(expect.arrayContaining(['leesin', 'ahri']));
    expect(res.suggestions.some((s) => s.champion.id === 'ahri')).toBe(false);
    expect(res.suggestions.some((s) => s.champion.id === 'leesin')).toBe(false);
  });

  it('Chọn đầu tiên theo từng Đường (First Pick / Blind Pick theo Lane - C2): mỗi Lane ra danh sách an toàn riêng', () => {
    const baronFirst = recommendDraftPicks({
      input: {
        userLane: 'baron',
        allyChampionIds: [],
        enemyChampionIds: [],
      },
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });

    const midFirst = recommendDraftPicks({
      input: {
        userLane: 'mid',
        allyChampionIds: [],
        enemyChampionIds: [],
      },
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });

    expect(baronFirst.mode).toBe('blind_pick');
    expect(baronFirst.lane).toBe('baron');
    expect(baronFirst.noticeVi.length).toBeGreaterThan(5);
    expect(baronFirst.suggestions.every((s) => s.champion.primaryLanes.includes('baron'))).toBe(true);

    expect(midFirst.mode).toBe('blind_pick');
    expect(midFirst.lane).toBe('mid');
    expect(midFirst.suggestions.every((s) => s.champion.primaryLanes.includes('mid'))).toBe(true);
    // Tướng blindPickSafe (Ahri/Orianna) phải xếp trên Yasuo (không an toàn chọn sớm)
    const yasuoIdx = midFirst.suggestions.findIndex((s) => s.champion.id === 'yasuo');
    const ahriIdx = midFirst.suggestions.findIndex((s) => s.champion.id === 'ahri');
    expect(ahriIdx).toBeGreaterThanOrEqual(0);
    if (yasuoIdx !== -1) {
      expect(ahriIdx).toBeLessThan(yasuoIdx);
    }
  });

  it('Phát hiện đúng các điểm khuyết của đội hình đồng minh', () => {
    // 3 đồng minh đều sát thương vật lý, không có chống chịu tuyến đầu
    const gaps = detectTeamCompGaps(['leesin', 'jinx', 'yasuo'], FIXTURE_CHAMPIONS);
    const codes = gaps.map((g) => g.code);

    expect(codes).toContain('missing_magic');
    expect(codes).toContain('missing_frontline');
  });

  it('Chấm điểm kết hợp Counter địch + Hợp đội hình ta: ưu tiên Malphite (khắc chế Yasuo/Jinx + bù Phép & Chống chịu)', () => {
    const res = recommendDraftPicks({
      input: {
        userLane: 'baron',
        allyChampionIds: ['leesin', 'jinx', 'yasuo'],
        enemyChampionIds: ['aatrox'],
        enemyLaneChampionId: 'aatrox',
      },
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });

    expect(res.mode).toBe('reactive_draft');
    expect(res.suggestions.length).toBeGreaterThan(0);
    expect(res.suggestions[0].champion.id).toBe('malphite');
    expect(res.suggestions[0].reasonsVi.length).toBeGreaterThan(0);
  });
});
