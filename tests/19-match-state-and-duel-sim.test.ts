import { describe, expect, it } from 'vitest';
import {
  FIXTURE_BUILDS_WRMETA,
  FIXTURE_CHAMPIONS,
  FIXTURE_ITEMS,
  FIXTURE_META_CN,
} from './fixtures.ts';
import {
  determineGamePhase,
  inferEnemyPlaystyleDirections,
  parseGoldValue,
  parseKdaString,
  parseLevelValue,
  parseMatchClockSeconds,
} from '../src/core/tactics-engine/live-state-parser.ts';
import {
  simulate1v1Duel,
  simulate5v5Teamfight,
} from '../src/core/tactics-engine/combat-simulator.ts';
import type { LiveMatchState, ScannedPlayerStats } from '../src/core/types/tactics.ts';

describe('19 — Hiện Trạng Trận Đấu, 2A Tự Nhận & Giả Lập 1v1 / 5v5 (Spec 006 · 0% AI)', () => {
  it('phân tích chuẩn Thời gian, Giai đoạn trận, KDA, Vàng và Cấp độ từ OCR bảng điểm', () => {
    expect(parseMatchClockSeconds('07:43')).toBe(463);
    expect(parseMatchClockSeconds('15.20')).toBe(920);
    expect(determineGamePhase(320).phase).toBe('early');
    expect(determineGamePhase(463).phase).toBe('mid');
    expect(determineGamePhase(960).phase).toBe('late');

    expect(parseKdaString('6/0/0')).toEqual({ kills: 6, deaths: 0, assists: 0 });
    expect(parseKdaString('1 / 4 / 2')).toEqual({ kills: 1, deaths: 4, assists: 2 });
    expect(parseGoldValue('6.248')).toBe(6248);
    expect(parseGoldValue('4,522')).toBe(4522);
    expect(parseLevelValue('10')).toBe(10);
    expect(parseLevelValue('99')).toBeNull();
  });

  it('2A tự nhận hướng đánh của địch kèm lý do rõ ràng từ chất tướng, đồ địch & ngọc', () => {
    const inferred = inferEnemyPlaystyleDirections({
      enemyChampionIds: ['aatrox', 'soraka', 'darius'],
      enemyItemIds: ['bloodthirster', 'thornmail', 'rabadon-deathcap'],
      enemyPlayers: [
        {
          team: 'enemy',
          slotIndex: 0,
          championId: 'aatrox',
          level: 10,
          kills: 6,
          deaths: 0,
          assists: 2,
          gold: 6800,
          keystoneId: 'conqueror',
          spellIds: ['ignite', 'flash'],
          itemIds: ['bloodthirster'],
        },
      ],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
    });

    const tags = inferred.map((x) => x.threat);
    expect(tags).toContain('heavy_heal');
    expect(tags).toContain('heavy_armor');
    expect(tags).toContain('heavy_burst');
    const healInfo = inferred.find((x) => x.threat === 'heavy_heal');
    expect(healInfo?.reasonsVi.length).toBeGreaterThanOrEqual(1);
  });

  it('giả lập Solo 1v1 phản ánh chuẩn lợi thế chênh cấp, chênh vàng/đồ và phép bổ trợ (0% AI)', () => {
    const fedEnemy: ScannedPlayerStats = {
      team: 'enemy',
      slotIndex: 0,
      championId: 'ahri',
      level: 11,
      kills: 7,
      deaths: 0,
      assists: 1,
      gold: 7200,
      keystoneId: 'electrocute',
      spellIds: ['ignite', 'flash'],
      itemIds: ['ludens-echo', 'rabadon-deathcap'],
    };
    const behindAlly: ScannedPlayerStats = {
      team: 'ally',
      slotIndex: 0,
      championId: 'lux',
      level: 8,
      kills: 0,
      deaths: 4,
      assists: 1,
      gold: 4100,
      keystoneId: 'arcane-comet',
      spellIds: ['flash'],
      itemIds: [],
    };
    const state: LiveMatchState = {
      matchTimeSec: 520,
      matchTimeText: '08:40',
      phase: 'mid',
      phaseLabelVi: 'Giữa trận (Xoay cánh & Mục tiêu)',
      allyTotalKills: 3,
      enemyTotalKills: 12,
      allyTotalGold: 22000,
      enemyTotalGold: 28000,
      goldDiff: -6000,
      players: [behindAlly, fedEnemy],
    };

    const sim = simulate1v1Duel({
      allyPlayer: behindAlly,
      enemyPlayer: fedEnemy,
      liveState: state,
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });

    expect(sim.allyWinProb).toBeLessThan(40);
    expect(sim.allyWinProb + sim.enemyWinProb).toBe(100);
    expect(sim.verdictTone).toBe('unfavorable');
    expect(sim.factors.length).toBeGreaterThanOrEqual(4);
    expect(sim.tacticsVi.length).toBeGreaterThanOrEqual(2);
  });

  it('giả lập Giao tranh 5v5 xác định đúng mục tiêu nguy hiểm nhất địch và đổi chiến thuật khi bị dẫn vàng sâu', () => {
    const allyPlayers: ScannedPlayerStats[] = [
      { team: 'ally', slotIndex: 0, championId: 'garen', level: 8, kills: 1, deaths: 3, assists: 0, gold: 4300, keystoneId: 'grasp', spellIds: ['flash', 'ignite'], itemIds: [] },
      { team: 'ally', slotIndex: 1, championId: 'leesin', level: 8, kills: 1, deaths: 2, assists: 1, gold: 4400, keystoneId: 'conqueror', spellIds: ['flash', 'smite'], itemIds: [] },
      { team: 'ally', slotIndex: 2, championId: 'lux', level: 8, kills: 0, deaths: 3, assists: 1, gold: 4000, keystoneId: 'arcane-comet', spellIds: ['flash', 'barrier'], itemIds: [] },
      { team: 'ally', slotIndex: 3, championId: 'jinx', level: 7, kills: 0, deaths: 4, assists: 1, gold: 3800, keystoneId: 'lethal-tempo', spellIds: ['flash', 'heal'], itemIds: [] },
      { team: 'ally', slotIndex: 4, championId: 'lulu', level: 7, kills: 0, deaths: 2, assists: 2, gold: 3400, keystoneId: 'aery', spellIds: ['flash', 'exhaust'], itemIds: [] },
    ];
    const enemyPlayers: ScannedPlayerStats[] = [
      { team: 'enemy', slotIndex: 0, championId: 'darius', level: 10, kills: 3, deaths: 0, assists: 1, gold: 5600, keystoneId: 'conqueror', spellIds: ['flash', 'ghost'], itemIds: ['black-cleaver'] },
      { team: 'enemy', slotIndex: 1, championId: 'vi', level: 9, kills: 2, deaths: 1, assists: 4, gold: 5200, keystoneId: 'conqueror', spellIds: ['flash', 'smite'], itemIds: ['trinity-force'] },
      { team: 'enemy', slotIndex: 2, championId: 'ahri', level: 10, kills: 6, deaths: 0, assists: 2, gold: 6900, keystoneId: 'electrocute', spellIds: ['flash', 'ignite'], itemIds: ['ludens-echo', 'rabadon-deathcap'] },
      { team: 'enemy', slotIndex: 3, championId: 'kaisa', level: 9, kills: 2, deaths: 1, assists: 2, gold: 5400, keystoneId: 'lethal-tempo', spellIds: ['flash', 'exhaust'], itemIds: ['bloodthirster'] },
      { team: 'enemy', slotIndex: 4, championId: 'nautilus', level: 8, kills: 1, deaths: 0, assists: 6, gold: 4500, keystoneId: 'glacial-augment', spellIds: ['flash', 'ignite'], itemIds: ['thornmail'] },
    ];
    const state: LiveMatchState = {
      matchTimeSec: 463,
      matchTimeText: '07:43',
      phase: 'mid',
      phaseLabelVi: 'Giữa trận (Xoay cánh & Mục tiêu)',
      allyTotalKills: 2,
      enemyTotalKills: 14,
      allyTotalGold: 19900,
      enemyTotalGold: 27600,
      goldDiff: -7700,
      players: [...allyPlayers, ...enemyPlayers],
    };

    const sim5v5 = simulate5v5Teamfight({
      allyPlayers,
      enemyPlayers,
      liveState: state,
      champions: FIXTURE_CHAMPIONS,
      metaCn: FIXTURE_META_CN,
      builds: FIXTURE_BUILDS_WRMETA,
    });

    expect(sim5v5.allyWinProb).toBeLessThan(45);
    expect(sim5v5.allyWinProb + sim5v5.enemyWinProb).toBe(100);
    expect(sim5v5.enemyPriorityTarget?.championId).toBe('ahri');
    expect(sim5v5.recommendedStrategy).not.toBe('fight_5v5');
    expect(sim5v5.actionPlanVi.length).toBeGreaterThanOrEqual(3);
  });
});
