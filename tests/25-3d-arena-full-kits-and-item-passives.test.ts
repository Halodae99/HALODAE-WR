import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type {
  DictionaryData,
  MechanicsWikiData,
} from '../src/core/types/index.ts';
import type { LiveMatchState, ScannedPlayerStats } from '../src/core/types/tactics.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import {
  buildCombatantStatSheet,
  extractPassiveFlags,
  runAutoTestMatrix,
  runCombatSimulation,
} from '../src/core/combat-sim/index.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function readDataJson<T>(filename: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8')) as T;
}

function makePlayer(
  overrides: Partial<ScannedPlayerStats> & {
    team: 'ally' | 'enemy';
    championId: string;
  },
): ScannedPlayerStats {
  return {
    slotIndex: 0,
    level: 10,
    kills: 2,
    deaths: 1,
    assists: 1,
    gold: 7000,
    keystoneId: null,
    spellIds: ['flash'],
    itemIds: [],
    ...overrides,
  };
}

describe('25 — Sân Đấu 3D WebGL, 720 Công Thức Kỹ Năng Thật, 29 Cơ Chế Tướng & Trọn Bộ 28 Nội Tại Trang Bị / 12 Ngọc (Spec 011)', () => {
  it('S1: mechanics-wiki.json phủ đủ 144/144 tướng × 5 chiêu = 720 công thức skillKits hợp lệ, không NaN/âm, 0 chữ Trung Quốc và đúng cơ chế tướng tiêu biểu', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    expect(dict.champions.length).toBe(144);
    expect(Object.keys(mech.champions).length).toBe(144);

    let totalKits = 0;
    const expectedSlots = ['P', '1', '2', '3', 'R'];

    for (const champ of dict.champions) {
      const entry = mech.champions[champ.id] as MechanicsWikiData['champions'][string] & {
        skillKits?: Array<{
          slot: string;
          nameVi: string;
          baseDmgMin: number;
          baseDmgMax: number;
          adRatio: number;
          bonusAdRatio: number;
          apRatio: number;
          maxHpRatio: number;
          damageType: string;
          cooldownSec: number;
          range: number;
          isAoe: boolean;
          ccType?: string | null;
          ccDurSec?: number;
          grantsUndying?: boolean;
          grantsUntargetable?: boolean;
          pullsTarget?: boolean;
          visualKind: string;
        }>;
      };

      expect(entry).toBeDefined();
      expect(Array.isArray(entry.skillKits)).toBe(true);
      expect(entry.skillKits!.length).toBe(5);
      expect(entry.skillKits!.map((s) => s.slot)).toEqual(expectedSlots);

      for (const sk of entry.skillKits!) {
        totalKits += 1;
        expect(typeof sk.nameVi).toBe('string');
        expect(sk.nameVi.trim().length).toBeGreaterThan(0);
        expect(containsChineseCharacters(sk.nameVi)).toBe(false);
        expect(Number.isFinite(sk.baseDmgMin)).toBe(true);
        expect(Number.isFinite(sk.baseDmgMax)).toBe(true);
        expect(sk.baseDmgMin).toBeGreaterThanOrEqual(0);
        expect(sk.baseDmgMax).toBeGreaterThanOrEqual(sk.baseDmgMin);
        expect(Number.isFinite(sk.adRatio) && sk.adRatio >= 0).toBe(true);
        expect(Number.isFinite(sk.bonusAdRatio) && sk.bonusAdRatio >= 0).toBe(true);
        expect(Number.isFinite(sk.apRatio) && sk.apRatio >= 0).toBe(true);
        expect(Number.isFinite(sk.maxHpRatio) && sk.maxHpRatio >= 0).toBe(true);
        expect(Number.isFinite(sk.cooldownSec) && sk.cooldownSec >= 0 && sk.cooldownSec <= 220).toBe(
          true,
        );
        expect(Number.isFinite(sk.range) && sk.range >= 0 && sk.range <= 2000).toBe(true);
        expect(['physical', 'magic', 'true', 'mixed']).toContain(sk.damageType);
        expect(typeof sk.visualKind).toBe('string');
        expect(sk.visualKind.length).toBeGreaterThan(0);
      }

      expect(containsChineseCharacters(JSON.stringify(entry.skillKits))).toBe(false);
    }

    expect(totalKits).toBe(720);

    // Đối chiếu thực tế các kỹ năng tiêu biểu đã trích từ Wiki Wild Rift
    type KitRow = {
      slot: string;
      ccType?: string | null;
      grantsUndying?: boolean;
      pullsTarget?: boolean;
      visualKind?: string;
      apRatio?: number;
      baseDmgMax?: number;
    };
    const getKit = (cid: string, slot: string): KitRow | undefined =>
      (mech.champions[cid] as { skillKits?: KitRow[] }).skillKits?.find((k) => k.slot === slot);

    expect(getKit('tryndamere', 'R')?.grantsUndying).toBe(true);
    expect(getKit('blitzcrank', '1')?.pullsTarget).toBe(true);
    expect(getKit('aatrox', '1')?.ccType).toBe('knockup');
    expect(getKit('yasuo', '2')?.visualKind).toBe('windwall');
    expect((getKit('ahri', '1')?.apRatio ?? 0)).toBeGreaterThan(0);
    expect((getKit('syndra', 'R')?.baseDmgMax ?? 0)).toBeGreaterThan(0);
  });

  it('S3: Đủ 15 cờ nội tại trang bị / giày / phù phép mới hoạt động thật trong mô phỏng (Giày Thép Gai, Giày Thủy Ngân, Rìu Đen, Luden, Nguyệt Đao, Giáp Tâm Linh, Vũ Điệu Tử Thần)', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    const flags = extractPassiveFlags([
      'ludens-echo',
      'black-cleaver',
      'eclipse',
      'deaths-dance',
      'spirit-visage',
      'force-of-nature',
      'crown-shattered-queen',
      'the-collector',
      'sundered-sky',
      'heartsteel',
      'sunfire-aegis',
      'divine-sunderer',
      'enchant-gargoyle',
      'boots-plated-steelcaps',
      'boots-mercury-treads',
    ]) as unknown as Record<string, unknown>;

    for (const key of [
      'hasLudenEcho',
      'hasBlackCleaver',
      'hasEclipse',
      'hasDeathsDance',
      'hasSpiritVisage',
      'hasForceOfNature',
      'hasCrownShield',
      'hasCollector',
      'hasSunderedSky',
      'hasHeartsteel',
      'hasSunfireBurn',
      'hasDivineSunderer',
      'hasGargoyleEnchant',
      'hasPlatedSteelcaps',
      'hasMercuryTreads',
    ]) {
      expect(flags[key]).toBe(true);
    }

    // 1. Giày Thép Gai giảm sát thương đánh tay vật lý thực sự so với Giày Thủy Ngân trước Xạ thủ Lucian
    const lucianEnemy = makePlayer({
      team: 'enemy',
      championId: 'lucian',
      level: 10,
      itemIds: ['infinity-edge', 'bloodthirster'],
    });
    const simSteelcaps = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'garen',
          level: 10,
          itemIds: ['boots-plated-steelcaps'],
        }),
      ],
      enemyPlayers: [lucianEnemy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const simMercsVsAd = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'garen',
          level: 10,
          itemIds: ['boots-mercury-treads'],
        }),
      ],
      enemyPlayers: [lucianEnemy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const garenSteel = simSteelcaps.combatants.find((c) => c.championId === 'garen')!;
    const garenMercAd = simMercsVsAd.combatants.find((c) => c.championId === 'garen')!;
    const dpsTakenSteel = garenSteel.damageTaken / Math.max(0.25, simSteelcaps.durationSec);
    const dpsTakenMercAd = garenMercAd.damageTaken / Math.max(0.25, simMercsVsAd.durationSec);
    expect(dpsTakenSteel).toBeLessThan(dpsTakenMercAd);

    // 2. Giày Thủy Ngân giảm thời lượng khống chế cứng & sát thương phép trước Pháp sư CC Ahri
    const ahriEnemy = makePlayer({
      team: 'enemy',
      championId: 'ahri',
      level: 10,
      itemIds: ['ludens-echo', 'rabadon-deathcap'],
    });
    const simMercsVsAp = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'garen',
          level: 10,
          itemIds: ['boots-mercury-treads', 'force-of-nature'],
        }),
      ],
      enemyPlayers: [ahriEnemy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const simSteelVsAp = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'garen',
          level: 10,
          itemIds: ['boots-plated-steelcaps', 'force-of-nature'],
        }),
      ],
      enemyPlayers: [ahriEnemy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const ahriCcOnMerc = simMercsVsAp.combatants.find((c) => c.championId === 'ahri')!.ccAppliedSec;
    const ahriCcOnSteel = simSteelVsAp.combatants.find((c) => c.championId === 'ahri')!.ccAppliedSec;
    expect(ahriCcOnMerc).toBeLessThan(ahriCcOnSteel);

    // 3. Rìu Đen trừ giáp thật trên khung hình & Nguyệt Đao tự tạo lá chắn
    const simCleaverEclipse = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'aatrox',
          level: 10,
          itemIds: ['black-cleaver', 'eclipse'],
        }),
      ],
      enemyPlayers: [
        makePlayer({
          team: 'enemy',
          championId: 'malphite',
          level: 11,
          itemIds: ['sunfire-aegis', 'randuins-omen'],
        }),
      ],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const aatroxRep = simCleaverEclipse.combatants.find((c) => c.championId === 'aatrox')!;
    expect(aatroxRep.shieldingDone).toBeGreaterThan(0);
    const maxArmorShred = Math.max(
      0,
      ...(simCleaverEclipse.frames ?? []).flatMap((f) =>
        f.units
          .filter((u) => u.championId === 'malphite')
          .map((u) => (u as unknown as { armorShredPct?: number }).armorShredPct ?? 0),
      ),
    );
    expect(maxArmorShred).toBeGreaterThan(0);
    expect(maxArmorShred).toBeLessThanOrEqual(24);

    // 4. Vọng Âm Luden phát tia sét lan lightning_chain trong giao tranh nhiều mục tiêu
    const simLuden = runCombatSimulation({
      mode: '5v5',
      scenarioId: 'standard_front_to_back',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          slotIndex: 0,
          championId: 'syndra',
          level: 10,
          itemIds: ['ludens-echo'],
        }),
      ],
      enemyPlayers: [
        makePlayer({ team: 'enemy', slotIndex: 0, championId: 'garen', level: 10 }),
        makePlayer({ team: 'enemy', slotIndex: 1, championId: 'lucian', level: 10 }),
        makePlayer({ team: 'enemy', slotIndex: 2, championId: 'blitzcrank', level: 10 }),
      ],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const hasLudenChain = (simLuden.frames ?? []).some((f) =>
      f.actions.some((a) => (a as unknown as { vfxKind?: string }).vfxKind === 'lightning_chain'),
    );
    expect(hasLudenChain).toBe(true);

    // 5. Giáp Tâm Linh tăng +30% hồi máu nhận vào & Vũ Điệu Tử Thần không gây vòng lặp vô hạn
    const tankDummy = makePlayer({
      team: 'enemy',
      championId: 'malphite',
      level: 12,
      itemIds: ['randuins-omen', 'heartsteel', 'sunfire-aegis'],
    });
    const simNoVisage = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'aatrox',
          level: 10,
          itemIds: ['bloodthirster', 'deaths-dance'],
        }),
      ],
      enemyPlayers: [tankDummy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const simWithVisage = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'aatrox',
          level: 10,
          itemIds: ['bloodthirster', 'deaths-dance', 'spirit-visage'],
        }),
      ],
      enemyPlayers: [tankDummy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const healNoVis = simNoVisage.combatants.find((c) => c.championId === 'aatrox')!.healingDone;
    const healVis = simWithVisage.combatants.find((c) => c.championId === 'aatrox')!.healingDone;
    expect(Number.isFinite(healNoVis) && Number.isFinite(healVis)).toBe(true);
    expect(simNoVisage.durationSec).toBeLessThanOrEqual(25);
    expect(healVis).toBeGreaterThan(healNoVis);
  });

  it('S5: 5 Ngọc Siêu Cấp mới (Sẵn Sàng Tấn Công, Bước Chân Thần Tốc, Hộ Vệ, Thu Thập Hắc Ám, Tăng Tốc Pha) hoạt động thật', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    // Sẵn Sàng Tấn Công -> bật empowerVulnerable trên mục tiêu
    const simEmpower = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'lucian',
          level: 10,
          keystoneId: 'empowerment',
        }),
      ],
      enemyPlayers: [
        makePlayer({
          team: 'enemy',
          championId: 'malphite',
          level: 10,
          itemIds: ['randuins-omen'],
        }),
      ],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const hasEmpowerVuln = (simEmpower.frames ?? []).some((f) =>
      f.units.some(
        (u) =>
          u.championId === 'malphite' &&
          (u as unknown as { empowerVulnerable?: boolean }).empowerVulnerable === true,
      ),
    );
    expect(hasEmpowerVuln).toBe(true);

    // Bước Chân Thần Tốc -> tạo healingDone > 0 dù không có đồ/kỹ năng hồi máu
    const simFleet = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'lucian',
          level: 10,
          keystoneId: 'fleet-footwork',
        }),
      ],
      enemyPlayers: [makePlayer({ team: 'enemy', championId: 'garen', level: 10 })],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    expect(simFleet.combatants.find((c) => c.championId === 'lucian')!.healingDone).toBeGreaterThan(
      0,
    );

    // Hộ Vệ -> tạo shieldingDone > 0 dù không có đồ lá chắn
    const simGuardian = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'garen',
          level: 10,
          keystoneId: 'guardian',
        }),
      ],
      enemyPlayers: [makePlayer({ team: 'enemy', championId: 'lucian', level: 10 })],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    expect(
      simGuardian.combatants.find((c) => c.championId === 'garen')!.shieldingDone,
    ).toBeGreaterThan(0);

    // Thu Thập Hắc Ám & Tăng Tốc Pha kích hoạt sạch
    const simDhPhase = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'syndra',
          level: 11,
          keystoneId: 'dark-harvest',
          itemIds: ['ludens-echo'],
        }),
      ],
      enemyPlayers: [
        makePlayer({
          team: 'enemy',
          championId: 'ahri',
          level: 10,
          keystoneId: 'phase-rush',
        }),
      ],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const syndraEffects = simDhPhase.combatants
      .find((c) => c.championId === 'syndra')!
      .triggeredEffectsVi.join(' ');
    const ahriEffects = simDhPhase.combatants
      .find((c) => c.championId === 'ahri')!
      .triggeredEffectsVi.join(' ');
    expect(syndraEffects).toContain('Thu Thập Hắc Ám');
    expect(ahriEffects).toContain('Tăng Tốc Pha');
  });

  it('S2 & S4: Cơ chế tướng đặc thù thật (Tryndamere Lv4 vs Lv10 Bất tử chống cả Súng Hải Tặc, Yasuo x2 chí mạng & Tường Gió, Blitzcrank kéo tọa độ 3D, Aatrox hất tung trục Z, Master Yi Q/E chuẩn)', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    // 1. Tryndamere Lv 4 KHÔNG được mở R; Tryndamere Lv 10 bật Từ Chối Tử Thần sống sót >= 4.5s chống cả Súng Hải Tặc!
    const fedCollectorEnemy = makePlayer({
      team: 'enemy',
      championId: 'lucian',
      level: 12,
      itemIds: ['the-collector', 'infinity-edge', 'bloodthirster'],
    });
    const simTryndLv4 = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [makePlayer({ team: 'ally', championId: 'tryndamere', level: 4 })],
      enemyPlayers: [fedCollectorEnemy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const lv4UndyingFrames = (simTryndLv4.frames ?? []).filter((f) =>
      f.units.some(
        (u) => u.championId === 'tryndamere' && (u as unknown as { undying?: boolean }).undying,
      ),
    );
    expect(lv4UndyingFrames.length).toBe(0);

    const simTryndLv10 = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [makePlayer({ team: 'ally', championId: 'tryndamere', level: 10 })],
      enemyPlayers: [fedCollectorEnemy],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const lv10UndyingFrames = (simTryndLv10.frames ?? []).filter((f) =>
      f.units.some(
        (u) =>
          u.championId === 'tryndamere' &&
          (u as unknown as { undying?: boolean }).undying === true &&
          u.alive,
      ),
    );
    // 5.0s bất tử ở bước 0.25s => ít nhất 18 khung hình bất tử còn sống (kể cả khi địch cầm Súng Hải Tặc!)
    expect(lv10UndyingFrames.length).toBeGreaterThanOrEqual(18);

    // 2. Yasuo x2 tỉ lệ chí mạng (chặn trần 100%) + bật Tường Gió windwall khi gặp xạ thủ
    const yasuoSheet = buildCombatantStatSheet({
      player: makePlayer({
        team: 'ally',
        championId: 'yasuo',
        level: 10,
        itemIds: ['infinity-edge'],
      }),
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const yasuoCapped = buildCombatantStatSheet({
      player: makePlayer({
        team: 'ally',
        championId: 'yasuo',
        level: 10,
        itemIds: ['infinity-edge', 'bloodthirster', 'the-collector'],
      }),
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    expect(yasuoSheet.critChance).toBeGreaterThanOrEqual(0.5);
    expect(yasuoCapped.critChance).toBeLessThanOrEqual(1.0);

    const simYasuo = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'yasuo',
          level: 10,
          itemIds: ['infinity-edge'],
        }),
      ],
      enemyPlayers: [makePlayer({ team: 'enemy', championId: 'lucian', level: 10 })],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const hasWindwall = (simYasuo.frames ?? []).some((f) =>
      f.units.some(
        (u) => u.championId === 'yasuo' && (u as unknown as { windwall?: boolean }).windwall,
      ),
    );
    expect(hasWindwall).toBe(true);

    // 3. Blitzcrank kéo thật tọa độ (x, y) mục tiêu địch về gần & kẹp biên sàn đấu [60..940]×[60..360]
    const simBlitz = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [makePlayer({ team: 'ally', championId: 'blitzcrank', level: 10 })],
      enemyPlayers: [makePlayer({ team: 'enemy', championId: 'lucian', level: 10 })],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const hookFrameIdx = (simBlitz.frames ?? []).findIndex((f) =>
      f.actions.some((a) => (a as unknown as { vfxKind?: string }).vfxKind === 'hook'),
    );
    expect(hookFrameIdx).toBeGreaterThanOrEqual(0);
    const prevFrame = simBlitz.frames![Math.max(0, hookFrameIdx - 1)];
    const hookFrame = simBlitz.frames![hookFrameIdx];
    const lucianBefore = prevFrame.units.find((u) => u.championId === 'lucian')!;
    const lucianAfter = hookFrame.units.find((u) => u.championId === 'lucian')!;
    const blitzNow = hookFrame.units.find((u) => u.championId === 'blitzcrank')!;
    expect(Math.abs(lucianAfter.x - blitzNow.x)).toBeLessThan(
      Math.abs(lucianBefore.x - blitzNow.x) - 60,
    );
    expect(lucianAfter.x).toBeGreaterThanOrEqual(60);
    expect(lucianAfter.x).toBeLessThanOrEqual(940);
    expect(lucianAfter.y).toBeGreaterThanOrEqual(60);
    expect(lucianAfter.y).toBeLessThanOrEqual(360);

    // 4. Aatrox hất tung địch bay lên trục Z > 0 rồi rơi về 0
    const simAatrox = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'aatrox',
          level: 10,
          itemIds: ['eclipse'],
        }),
      ],
      enemyPlayers: [makePlayer({ team: 'enemy', championId: 'garen', level: 10 })],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const garenZValues = (simAatrox.frames ?? []).map(
      (f) =>
        (f.units.find((u) => u.championId === 'garen') as unknown as { z?: number } | undefined)
          ?.z ?? 0,
    );
    expect(Math.max(...garenZValues)).toBeGreaterThan(0);
    expect(Math.max(...garenZValues)).toBeLessThanOrEqual(120);
    expect(garenZValues[garenZValues.length - 1]).toBe(0);

    // 5. Master Yi Q không thể chỉ định (untargetable: true) + E gây Sát thương Chuẩn (không cần Thiêu Đốt!)
    const simYi = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'masteryi',
          level: 10,
          spellIds: ['flash'],
        }),
      ],
      enemyPlayers: [makePlayer({ team: 'enemy', championId: 'garen', level: 10 })],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    const yiUntargetable = (simYi.frames ?? []).some((f) =>
      f.units.some(
        (u) =>
          u.championId === 'masteryi' && (u as unknown as { untargetable?: boolean }).untargetable,
      ),
    );
    expect(yiUntargetable).toBe(true);
    expect(simYi.combatants.find((c) => c.championId === 'masteryi')!.trueDamage).toBeGreaterThan(
      0,
    );

    // 6. Đảm bảo tất định 100% khi lặp lại
    const simYiRepeat = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'masteryi',
          level: 10,
          spellIds: ['flash'],
        }),
      ],
      enemyPlayers: [makePlayer({ team: 'enemy', championId: 'garen', level: 10 })],
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    expect(simYi).toEqual(simYiRepeat);
  });

  it('S6, S7 & S8: Sân Đấu 3D Three.js tải lười, có WebGL fallback + GPU dispose, góc nhìn 3D/2D + bật tắt nhãn chiêu, hiệu năng Quét Tự Động < 200ms và 0 chữ "0% AI"', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');

    // Kiểm tra package.json có three
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf-8')) as {
      dependencies?: Record<string, string>;
    };
    expect(pkg.dependencies?.three).toBeDefined();

    // Kiểm tra BattleArena3D.tsx tồn tại, dùng Three.js, có fallback WebGL, dispose GPU & 0 chuỗi "0% AI"
    const arena3dPath = path.join(SRC_DIR, 'features/match-assistant/BattleArena3D.tsx');
    expect(fs.existsSync(arena3dPath)).toBe(true);
    const arena3dSrc = fs.readFileSync(arena3dPath, 'utf-8');
    expect(arena3dSrc).toContain('three');
    expect(arena3dSrc).toContain('webglcontextlost');
    expect(arena3dSrc).toContain('dispose');
    expect(arena3dSrc).not.toMatch(/0%\s*AI/i);

    // Kiểm tra TacticalSimulatorPanel.tsx tải lười BattleArena3D & có 3 chế độ góc nhìn
    const panelSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/match-assistant/TacticalSimulatorPanel.tsx'),
      'utf-8',
    );
    expect(panelSrc).toMatch(/lazy\s*\(/);
    expect(panelSrc).toContain('BattleArena3D');
    expect(panelSrc).toContain('Suspense');
    expect(panelSrc).toContain('3D Nghiêng');
    expect(panelSrc).toContain('3D Trên Cao');
    expect(panelSrc).not.toMatch(/0%\s*AI/i);

    // Kiểm tra khung hình xuất nhãn chiêu tiếng Việt (0 chữ Trung) + Quét Tự Động 5v5 chạy < 200ms
    const live5v5: LiveMatchState = {
      matchTimeSec: 540,
      matchTimeText: '09:00',
      phase: 'mid',
      phaseLabelVi: 'Giữa trận (6–13 phút)',
      allyTotalKills: 6,
      enemyTotalKills: 8,
      allyTotalGold: 28000,
      enemyTotalGold: 30000,
      goldDiff: -2000,
      players: [
        makePlayer({ team: 'ally', slotIndex: 0, championId: 'tryndamere', itemIds: ['infinity-edge'] }),
        makePlayer({ team: 'ally', slotIndex: 1, championId: 'masteryi', itemIds: ['blade-of-the-ruined-king'] }),
        makePlayer({ team: 'ally', slotIndex: 2, championId: 'yasuo', itemIds: ['infinity-edge'] }),
        makePlayer({ team: 'ally', slotIndex: 3, championId: 'sivir', itemIds: ['bloodthirster'] }),
        makePlayer({ team: 'ally', slotIndex: 4, championId: 'soraka', itemIds: ['harmonic-echo'] }),
        makePlayer({ team: 'enemy', slotIndex: 0, championId: 'aatrox', itemIds: ['eclipse', 'black-cleaver'] }),
        makePlayer({ team: 'enemy', slotIndex: 1, championId: 'shyvana', itemIds: ['trinity-force'] }),
        makePlayer({ team: 'enemy', slotIndex: 2, championId: 'syndra', itemIds: ['ludens-echo'] }),
        makePlayer({ team: 'enemy', slotIndex: 3, championId: 'lucian', itemIds: ['the-collector'] }),
        makePlayer({ team: 'enemy', slotIndex: 4, championId: 'blitzcrank', itemIds: ['sunfire-aegis'] }),
      ],
    };

    const matrix = runAutoTestMatrix({
      mode: '5v5',
      liveState: live5v5,
      focusAllySlot: 0,
      champions: dict.champions,
      items: dict.items,
      mechanics: mech,
    });
    expect(matrix.elapsedMs).toBeLessThan(200);

    const actions = (matrix.baseline.frames ?? []).flatMap((f) => f.actions) as Array<{
      vfxKind?: string;
      labelVi?: string;
    }>;
    expect(actions.some((a) => typeof a.vfxKind === 'string' && a.vfxKind.length > 0)).toBe(true);
    const labeled = actions.filter((a) => typeof a.labelVi === 'string' && a.labelVi.length > 0);
    expect(labeled.length).toBeGreaterThanOrEqual(2);
    for (const a of labeled) {
      expect(containsChineseCharacters(a.labelVi!)).toBe(false);
    }
  });
});
