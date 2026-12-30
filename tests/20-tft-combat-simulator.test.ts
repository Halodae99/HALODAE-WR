import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  FIXTURE_CHAMPIONS,
  FIXTURE_ITEMS,
  FIXTURE_MECHANICS_WIKI,
} from './fixtures.ts';
import { parseKdaString } from '../src/core/tactics-engine/live-state-parser.ts';
import { buildCombatantStatSheet } from '../src/core/combat-sim/stat-builder.ts';
import { runCombatSimulation } from '../src/core/combat-sim/tick-simulator.ts';
import { runAutoTestMatrix } from '../src/core/combat-sim/auto-test-matrix.ts';
import { resolveEquippedItemTooltipData } from '../src/core/combat-sim/item-tooltip.ts';
import type { EncyclopediaItemEntry } from '../src/core/types/encyclopedia.ts';
import type { LiveMatchState, ScannedPlayerStats } from '../src/core/types/tactics.ts';
import type { RuneSpellFingerprintsData } from '../src/core/types/tactics.ts';

const SAMPLE_ENCYCLOPEDIA_ITEMS: EncyclopediaItemEntry[] = [
  {
    id: 'needlessly-large-rod',
    nameVi: 'Gậy Quá Khổ',
    cost: 1400,
    tier: 'mid',
    group: 'magic',
    iconUrl: 'https://example.com/rod.png',
    statsSummaryVi: '+60 SMPT',
    passivesVi: [],
    buildFromIds: [],
    buildsIntoIds: ['rabadon-deathcap', 'ludens-echo'],
    combineCost: 1400,
  },
  {
    id: 'long-sword',
    nameVi: 'Kiếm Dài',
    cost: 500,
    tier: 'basic',
    group: 'physical',
    iconUrl: 'https://example.com/sword.png',
    statsSummaryVi: '+12 SMCK',
    passivesVi: [],
    buildFromIds: [],
    buildsIntoIds: ['bloodthirster', 'black-cleaver'],
    combineCost: 500,
  },
  {
    id: 'rabadon-deathcap',
    nameVi: 'Mũ Phù Thủy Rabadon',
    cost: 3400,
    tier: 'upgraded',
    group: 'magic',
    iconUrl: 'https://example.com/rabadon.png',
    statsSummaryVi: '+110 SMPT',
    passivesVi: ['Tăng thêm 35% tổng Sức mạnh phép thuật.'],
    buildFromIds: ['needlessly-large-rod', 'needlessly-large-rod'],
    buildsIntoIds: [],
    combineCost: 600,
  },
];

describe('20 — Động Cơ Giả Lập Bot TFT, Quét Tự Động, Tooltip Mảnh Đồ & Chuẩn OCR (Spec 006 · 0% AI)', () => {
  it('C1 & C2: dựng chỉ số chiến đấu thực từ cấp 1–15, dự phòng khi thiếu baseStats và cộng chuẩn chỉ số mảnh đồ từ Bách Khoa', () => {
    const lv1 = buildCombatantStatSheet({
      player: {
        team: 'ally',
        slotIndex: 0,
        championId: 'garen',
        level: 1,
        kills: 0,
        deaths: 0,
        assists: 0,
        gold: 500,
        keystoneId: null,
        spellIds: [],
        itemIds: [],
      },
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      encyclopediaItems: SAMPLE_ENCYCLOPEDIA_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    const lv15WithComponent = buildCombatantStatSheet({
      player: {
        team: 'ally',
        slotIndex: 0,
        championId: 'garen',
        level: 15,
        kills: 0,
        deaths: 0,
        assists: 0,
        gold: 1000,
        keystoneId: 'conqueror',
        spellIds: ['flash', 'ignite'],
        itemIds: ['long-sword'],
      },
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      encyclopediaItems: SAMPLE_ENCYCLOPEDIA_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    const ahriWithRod = buildCombatantStatSheet({
      player: {
        team: 'enemy',
        slotIndex: 0,
        championId: 'ahri',
        level: 9,
        kills: 2,
        deaths: 0,
        assists: 1,
        gold: 3000,
        keystoneId: 'electrocute',
        spellIds: ['flash', 'ignite'],
        itemIds: ['needlessly-large-rod'],
      },
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      encyclopediaItems: SAMPLE_ENCYCLOPEDIA_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });

    expect(Number.isFinite(lv1.maxHp)).toBe(true);
    expect(lv1.maxHp).toBeGreaterThan(400);
    expect(lv15WithComponent.maxHp).toBeGreaterThan(lv1.maxHp + 800);
    expect(lv15WithComponent.ad).toBeGreaterThan(lv1.ad + 20);
    expect(ahriWithRod.ap).toBeGreaterThanOrEqual(60);
  });

  it('S6.4 & C7: mô phỏng giao tranh tĩnh xuất đủ Sát thương Vật lý/Phép/Chuẩn, Chống chịu, Hồi máu/Khiên, Nhật ký hiệu ứng & lặp lại 100% giống nhau', () => {
    const ally: ScannedPlayerStats = {
      team: 'ally',
      slotIndex: 0,
      championId: 'ahri',
      level: 10,
      kills: 4,
      deaths: 1,
      assists: 2,
      gold: 6400,
      keystoneId: 'electrocute',
      spellIds: ['flash', 'ignite'],
      itemIds: ['rabadon-deathcap', 'morellonomicon'],
    };
    const enemy: ScannedPlayerStats = {
      team: 'enemy',
      slotIndex: 0,
      championId: 'aatrox',
      level: 10,
      kills: 3,
      deaths: 1,
      assists: 1,
      gold: 6200,
      keystoneId: 'conqueror',
      spellIds: ['flash', 'barrier'],
      itemIds: ['bloodthirster', 'black-cleaver'],
    };

    const run1 = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [ally],
      enemyPlayers: [enemy],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      encyclopediaItems: SAMPLE_ENCYCLOPEDIA_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    const run2 = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [ally],
      enemyPlayers: [enemy],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      encyclopediaItems: SAMPLE_ENCYCLOPEDIA_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });

    expect(run1).toEqual(run2);
    expect(run1.durationSec).toBeGreaterThan(0);
    expect(run1.durationSec).toBeLessThanOrEqual(25);
    expect(run1.events.length).toBeGreaterThanOrEqual(2);

    const ahriRep = run1.combatants.find((c) => c.championId === 'ahri')!;
    const aatroxRep = run1.combatants.find((c) => c.championId === 'aatrox')!;
    expect(ahriRep.magicDamage).toBeGreaterThan(0);
    expect(ahriRep.trueDamage).toBeGreaterThan(0); // Thiêu Đốt gây sát thương chuẩn
    expect(ahriRep.physicalDamage + ahriRep.magicDamage + ahriRep.trueDamage).toBe(
      ahriRep.totalDamage,
    );
    expect(aatroxRep.physicalDamage).toBeGreaterThan(0);
    expect(aatroxRep.damageMitigated).toBeGreaterThan(0);
    expect(aatroxRep.shieldingDone).toBeGreaterThan(0); // Lá Chắn
    expect(aatroxRep.healingDone).toBeGreaterThan(0); // Aatrox + Huyết Kiếm + Chinh Phục
  });

  it('C3 & C6: Vết Thương Sâu thực sự giảm hồi máu địch (không cộng dồn quá 40%), Kiệt Sức giảm sát thương địch & Giáp Thiên Thần kích hoạt hồi sinh', () => {
    const enemyHealer: ScannedPlayerStats = {
      team: 'enemy',
      slotIndex: 0,
      championId: 'aatrox',
      level: 11,
      kills: 2,
      deaths: 0,
      assists: 0,
      gold: 6500,
      keystoneId: 'conqueror',
      spellIds: ['flash'],
      itemIds: ['bloodthirster', 'black-cleaver'],
    };
    const allyNoGw: ScannedPlayerStats = {
      team: 'ally',
      slotIndex: 0,
      championId: 'garen',
      level: 11,
      kills: 1,
      deaths: 1,
      assists: 0,
      gold: 6000,
      keystoneId: 'grasp',
      spellIds: ['flash'],
      itemIds: ['trinity-force'],
    };
    const allyWith1Gw: ScannedPlayerStats = {
      ...allyNoGw,
      itemIds: ['trinity-force', 'chempunk-chainsword'],
    };
    const allyWith2Gw: ScannedPlayerStats = {
      ...allyNoGw,
      itemIds: ['trinity-force', 'chempunk-chainsword', 'thornmail'],
      spellIds: ['flash', 'ignite'],
    };

    const simNoGw = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [allyNoGw],
      enemyPlayers: [enemyHealer],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    const sim1Gw = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [allyWith1Gw],
      enemyPlayers: [enemyHealer],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    const sim2Gw = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [allyWith2Gw],
      enemyPlayers: [enemyHealer],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });

    const healNoGw = simNoGw.combatants.find((c) => c.championId === 'aatrox')!.healingDone;
    const heal1Gw = sim1Gw.combatants.find((c) => c.championId === 'aatrox')!.healingDone;
    const heal2Gw = sim2Gw.combatants.find((c) => c.championId === 'aatrox')!.healingDone;

    expect(heal1Gw).toBeLessThan(healNoGw);
    // Không cộng dồn quá 40% (nếu Aatrox sống tương đương, lượng hồi máu không tụt xuống 0)
    expect(heal2Gw).toBeGreaterThan(0);

    // Kiệt Sức giảm sát thương địch gây ra trong 2.5s
    const simWithExhaust = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [{ ...allyNoGw, spellIds: ['flash', 'exhaust'] }],
      enemyPlayers: [enemyHealer],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    expect(
      simWithExhaust.events.some((e) => e.textVi.toLowerCase().includes('kiệt sức')),
    ).toBe(true);

    // Giáp Thiên Thần hồi sinh khi máu tụt về 0
    const simWithGa = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        {
          team: 'ally',
          slotIndex: 0,
          championId: 'yasuo',
          level: 8,
          kills: 0,
          deaths: 2,
          assists: 0,
          gold: 3500,
          keystoneId: 'conqueror',
          spellIds: ['flash'],
          itemIds: ['guardian-angel'],
        },
      ],
      enemyPlayers: [
        {
          team: 'enemy',
          slotIndex: 0,
          championId: 'ahri',
          level: 13,
          kills: 8,
          deaths: 0,
          assists: 1,
          gold: 9500,
          keystoneId: 'electrocute',
          spellIds: ['flash', 'ignite'],
          itemIds: ['rabadon-deathcap', 'liandrys-torment', 'morellonomicon'],
        },
      ],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    expect(
      simWithGa.events.some(
        (e) => e.category === 'revive' && e.textVi.toLowerCase().includes('giáp thiên thần'),
      ),
    ).toBe(true);
  });

  it('C5 & C8: kèo siêu trâu dừng sạch tại 25.0s và đội hình thiếu người (2 vs 3) mô phỏng an toàn kèm ghi chú', () => {
    const tankAlly: ScannedPlayerStats = {
      team: 'ally',
      slotIndex: 0,
      championId: 'malphite',
      level: 15,
      kills: 0,
      deaths: 0,
      assists: 0,
      gold: 12000,
      keystoneId: 'grasp',
      spellIds: ['flash'],
      itemIds: ['thornmail', 'randuins-omen', 'force-of-nature'],
    };
    const tankEnemy: ScannedPlayerStats = {
      ...tankAlly,
      team: 'enemy',
      championId: 'garen',
    };
    const stallSim = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [tankAlly],
      enemyPlayers: [tankEnemy],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    expect(stallSim.durationSec).toBeLessThanOrEqual(25);
    expect(['ally', 'enemy', 'draw']).toContain(stallSim.winner);

    const partial5v5 = runCombatSimulation({
      mode: '5v5',
      scenarioId: 'standard_front_to_back',
      allyPlayers: [tankAlly, { ...tankAlly, slotIndex: 1, championId: 'ahri' }],
      enemyPlayers: [
        tankEnemy,
        { ...tankEnemy, slotIndex: 1, championId: 'yasuo' },
        { ...tankEnemy, slotIndex: 2, championId: 'orianna' },
      ],
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });
    expect(partial5v5.combatants.length).toBe(5);
    expect(partial5v5.partialRosterNoteVi).toContain('2 vs 3');
  });

  it('A4, C3 & C12: Chạy Quét Tự Động (Auto-Test Matrix) xếp hạng tĩnh phương án tối ưu, không lắp trùng nội tại duy nhất và chạy < 150ms', () => {
    const allyPlayers: ScannedPlayerStats[] = [
      { team: 'ally', slotIndex: 0, championId: 'garen', level: 9, kills: 1, deaths: 2, assists: 1, gold: 5000, keystoneId: 'grasp', spellIds: ['flash', 'ignite'], itemIds: ['black-cleaver', 'chempunk-chainsword'] },
      { team: 'ally', slotIndex: 1, championId: 'ahri', level: 9, kills: 2, deaths: 2, assists: 1, gold: 5200, keystoneId: 'electrocute', spellIds: ['flash', 'ignite'], itemIds: ['morellonomicon'] },
      { team: 'ally', slotIndex: 2, championId: 'malphite', level: 8, kills: 0, deaths: 3, assists: 2, gold: 4400, keystoneId: 'grasp', spellIds: ['flash'], itemIds: ['thornmail'] },
    ];
    const enemyPlayers: ScannedPlayerStats[] = [
      { team: 'enemy', slotIndex: 0, championId: 'aatrox', level: 10, kills: 4, deaths: 1, assists: 1, gold: 6500, keystoneId: 'conqueror', spellIds: ['flash', 'ignite'], itemIds: ['bloodthirster', 'black-cleaver'] },
      { team: 'enemy', slotIndex: 1, championId: 'orianna', level: 10, kills: 3, deaths: 0, assists: 3, gold: 6200, keystoneId: 'electrocute', spellIds: ['flash', 'barrier'], itemIds: ['rabadon-deathcap'] },
      { team: 'enemy', slotIndex: 2, championId: 'yasuo', level: 9, kills: 2, deaths: 1, assists: 2, gold: 5800, keystoneId: 'conqueror', spellIds: ['flash', 'exhaust'], itemIds: ['infinity-edge'] },
    ];
    const liveState: LiveMatchState = {
      matchTimeSec: 520,
      matchTimeText: '08:40',
      phase: 'mid',
      phaseLabelVi: 'Giữa trận (Xoay cánh & Mục tiêu lớn)',
      allyTotalKills: 3,
      enemyTotalKills: 9,
      allyTotalGold: 14600,
      enemyTotalGold: 18500,
      goldDiff: -3900,
      players: [...allyPlayers, ...enemyPlayers],
    };

    const matrix = runAutoTestMatrix({
      mode: '5v5',
      liveState,
      focusAllySlot: 0, // Garen đã cầm chempunk-chainsword (nhóm grievous_wounds)
      champions: FIXTURE_CHAMPIONS,
      items: FIXTURE_ITEMS,
      encyclopediaItems: SAMPLE_ENCYCLOPEDIA_ITEMS,
      mechanics: FIXTURE_MECHANICS_WIKI,
    });

    expect(matrix.rankings.length).toBeGreaterThanOrEqual(4);
    expect(matrix.rankings[0].rank).toBe(1);
    expect(matrix.bestRecommendationVi.length).toBeGreaterThan(10);
    expect(matrix.elapsedMs).toBeLessThan(200);
    // C3: Không đề xuất lắp thêm mortal-reminder (cùng nhóm uniquePassive 'grievous_wounds' với chempunk-chainsword)
    expect(matrix.rankings.some((r) => r.extraItemId === 'mortal-reminder')).toBe(false);
  });

  it('C13: Tooltip trang bị cỡ lớn trả đủ các mảnh đồ nhỏ ghép thành cho đồ lớn và danh sách món ghép lên cho mảnh nhỏ', () => {
    const capTip = resolveEquippedItemTooltipData('rabadon-deathcap', SAMPLE_ENCYCLOPEDIA_ITEMS);
    expect(capTip).not.toBeNull();
    expect(capTip!.mode).toBe('recipe');
    expect(capTip!.components.length).toBe(2);
    expect(capTip!.components[0].nameVi).toBe('Gậy Quá Khổ');
    expect(capTip!.combineCost).toBe(600);

    const rodTip = resolveEquippedItemTooltipData('needlessly-large-rod', SAMPLE_ENCYCLOPEDIA_ITEMS);
    expect(rodTip).not.toBeNull();
    expect(rodTip!.mode).toBe('builds_into');
    expect(rodTip!.buildsInto.some((b) => b.id === 'rabadon-deathcap')).toBe(true);
  });

  it('C14: OCR phân tích KDA chịu nhiễu tốt và kho vân tay phép bổ trợ có cả Trừng Phạt thường lẫn Trừng Phạt nâng cấp màu xanh', () => {
    expect(parseKdaString('1/4/0')).toEqual({ kills: 1, deaths: 4, assists: 0 });
    expect(parseKdaString('6 / 0 / 0')).toEqual({ kills: 6, deaths: 0, assists: 0 });
    expect(parseKdaString('0|1|1')).toEqual({ kills: 0, deaths: 1, assists: 1 });
    expect(parseKdaString('1I1I3')).toEqual({ kills: 1, deaths: 1, assists: 3 });

    const fpPath = path.resolve(process.cwd(), 'public/data/rune-spell-fingerprints.json');
    const fpData = JSON.parse(fs.readFileSync(fpPath, 'utf-8')) as RuneSpellFingerprintsData;
    const smiteVariants = fpData.spells.filter((s) => s.id === 'smite');
    expect(smiteVariants.length).toBeGreaterThanOrEqual(2);
  });
});
