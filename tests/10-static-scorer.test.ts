import { describe, expect, it } from 'vitest';
import {
  evaluateStaticMatchScorecard,
  inferThreatsFromEnemyChampions,
} from '../src/core/static-scorer/index.ts';
import {
  FIXTURE_BUILDS_WRMETA,
  FIXTURE_CHAMPIONS,
  FIXTURE_META_CN,
} from './fixtures.ts';

describe('10 — Hệ Thống Chấm Điểm Tĩnh 5 Trục (0% AI, Xác Định 100%, S2.2, V5)', () => {
  it('chấm điểm tĩnh hoàn toàn xác định (gọi nhiều lần ra cùng 1 kết quả y hệt) với mọi trục trong [0..100]', () => {
    const params = {
      allyChampionIds: ['malphite', 'leesin', 'orianna', 'jinx', 'lulu'],
      enemyChampionIds: ['aatrox', 'garen', 'yasuo', 'ahri', 'ambessa'],
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    };

    const run1 = evaluateStaticMatchScorecard(params);
    const run2 = evaluateStaticMatchScorecard(params);

    expect(run1).toEqual(run2);
    expect(run1.isReady).toBe(true);
    expect(run1.isPartial).toBe(false);
    expect(run1.ally.totalScore).toBeGreaterThanOrEqual(0);
    expect(run1.ally.totalScore).toBeLessThanOrEqual(100);
    expect(run1.enemy.totalScore).toBeGreaterThanOrEqual(0);
    expect(run1.enemy.totalScore).toBeLessThanOrEqual(100);
    expect(run1.verdictVi.length).toBeGreaterThan(10);
    expect(run1.gamePlanPhaseVi.length).toBeGreaterThan(10);
  });

  it('đội hình cân bằng Phép+Vật lý+Chống chịu+Khống chế đạt điểm Cân Bằng & Giao Tranh cao hơn đội thuần Vật lý thiếu tuyến đầu', () => {
    const res = evaluateStaticMatchScorecard({
      allyChampionIds: ['malphite', 'leesin', 'orianna', 'jinx', 'lulu'],
      enemyChampionIds: ['yasuo', 'jinx', 'leesin', 'garen', 'ambessa'],
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });

    expect(res.ally.damageBalance).toBeGreaterThan(res.enemy.damageBalance);
    expect(res.ally.teamfightControl).toBeGreaterThanOrEqual(res.enemy.teamfightControl);
    expect(res.ally.totalScore).toBeGreaterThan(res.enemy.totalScore);
    expect(res.advantageDelta).toBeGreaterThan(0);
  });

  it('xử lý đúng trường hợp chưa đủ 5v5: 2v2 chấm tạm kèm ghi chú, 0 tướng báo chưa sẵn sàng (V5)', () => {
    const partial = evaluateStaticMatchScorecard({
      allyChampionIds: ['malphite', 'orianna'],
      enemyChampionIds: ['yasuo', 'aatrox'],
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });
    expect(partial.isReady).toBe(true);
    expect(partial.isPartial).toBe(true);
    expect(partial.partialNoticeVi).toBeTruthy();

    const notReady = evaluateStaticMatchScorecard({
      allyChampionIds: ['malphite'],
      enemyChampionIds: [],
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });
    expect(notReady.isReady).toBe(false);
  });

  it('tự suy luận đúng mối đe dọa từ chất tướng đội địch để nối thẳng sang counter-engine', () => {
    const frontlineHealTeam = FIXTURE_CHAMPIONS.filter((c) =>
      ['aatrox', 'garen', 'malphite'].includes(c.id),
    );
    const threatsA = inferThreatsFromEnemyChampions(frontlineHealTeam);
    expect(threatsA).toContain('heavy_heal');
    expect(threatsA).toContain('heavy_armor');

    const burstTeam = FIXTURE_CHAMPIONS.filter((c) => ['ahri', 'yasuo', 'leesin'].includes(c.id));
    const threatsB = inferThreatsFromEnemyChampions(burstTeam);
    expect(threatsB).toContain('heavy_burst');
  });
});
