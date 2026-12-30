import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type {
  BuildsWrMetaData,
  DictionaryData,
  Item,
  MechanicsWikiData,
} from '../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../src/core/types/encyclopedia.ts';
import type { LiveMatchState, ScannedPlayerStats } from '../src/core/types/tactics.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import { recommendInGameCounters } from '../src/core/counter-engine/index.ts';
import { rollRandomBuild } from '../src/core/random-engine/index.ts';
import {
  extractPassiveFlags,
  runAutoTestMatrix,
  runCombatSimulation,
} from '../src/core/combat-sim/index.ts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');

const REMOVED_ITEM_IDS = [
  'crown-shattered-queen',
  'spirit-visage',
  'enchant-repulsor',
  'blackfire-torch',
] as const;

const NEW_LIVE_RANKED_ITEM_IDS = [
  'banshee-s-veil',
  'kaenic-rookern',
  'hollow-radiance',
  'sundered-sky',
  'searing-crown',
] as const;

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf-8')) as T;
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

describe('26 — Thanh Lọc 4 Đồ Bị Xóa Khỏi Xếp Hạng, Bổ Sung 5 Đồ Bản 7.0–7.2 & Chặn Đề Xuất Đồ Không Ảnh (Spec 012)', () => {
  it('H1 & H6: 100% trang bị trong dictionary.json tồn tại ở Xếp Hạng (game-encyclopedia.json), có iconUrl hợp lệ, 0 món bị xóa, đủ 5 món mới và 0 chữ Trung', () => {
    const dict = readJson<DictionaryData>('dictionary.json');
    const enc = readJson<GameEncyclopediaData>('game-encyclopedia.json');
    const rankedEncMap = new Map(
      enc.items
        .filter((it) => Array.isArray(it.gameModes) && it.gameModes.includes('ranked'))
        .map((it) => [it.itemId, it]),
    );

    expect(dict.items.length).toBeGreaterThanOrEqual(60);

    const dictIds = new Set(dict.items.map((i) => i.id));
    for (const deadId of REMOVED_ITEM_IDS) {
      expect(dictIds.has(deadId), `Vẫn còn món đã bị xóa: ${deadId}`).toBe(false);
    }
    for (const newId of NEW_LIVE_RANKED_ITEM_IDS) {
      expect(dictIds.has(newId), `Thiếu món Xếp Hạng bản 7.0–7.2: ${newId}`).toBe(true);
    }

    for (const it of dict.items) {
      expect(
        typeof it.iconUrl === 'string' && /^https?:\/\//.test(it.iconUrl),
        `Thiếu iconUrl hợp lệ cho món ${it.id} (${it.nameVi})`,
      ).toBe(true);
      expect(
        rankedEncMap.has(it.id),
        `Món ${it.id} (${it.nameVi}) không tồn tại trong kho Xếp Hạng game-encyclopedia.json`,
      ).toBe(true);
      expect(containsChineseCharacters(it.nameVi)).toBe(false);
      expect(containsChineseCharacters(it.statsSummaryVi)).toBe(false);
    }

    // H4: Dây Chuyền Chữ Thập gắn nhóm duy nhất 'annul'
    const banshee = dict.items.find((i) => i.id === 'banshee-s-veil')!;
    expect(banshee.uniquePassiveGroups).toContain('annul');
  });

  it('H2: builds-wrmeta.json sạch 100%, không còn bất kỳ tham chiếu nào tới 4 món đã bị Riot gỡ khỏi Xếp Hạng', () => {
    const buildsData = readJson<BuildsWrMetaData>('builds-wrmeta.json');
    const deadSet = new Set<string>(REMOVED_ITEM_IDS);

    const violations: string[] = [];
    for (const [champId, b] of Object.entries(buildsData.builds)) {
      const refs = [
        ...(b.coreItemIds ?? []),
        ...(b.situationalItemIds ?? []),
        b.bootId,
        b.enchantId,
      ].filter(Boolean);
      for (const id of refs) {
        if (deadSet.has(id)) {
          violations.push(`${champId}:${id}`);
        }
      }
      // Không trùng lặp món trong cùng danh sách core hoặc situational
      expect(new Set(b.coreItemIds).size).toBe(b.coreItemIds.length);
      expect(new Set(b.situationalItemIds).size).toBe(b.situationalItemIds.length);
    }
    expect(violations).toEqual([]);
  });

  it('H3: Bộ đề xuất Khắc Chế, Quét Tự Động và Random Giải Trí tự chặn mọi món thiếu iconUrl trên dữ liệu thật & gợi ý đúng Dây Chuyền Chữ Thập / Vòng Sắt Cổ Tự', () => {
    const dict = readJson<DictionaryData>('dictionary.json');
    const enc = readJson<GameEncyclopediaData>('game-encyclopedia.json');
    const mech = readJson<MechanicsWikiData>('mechanics-wiki.json');

    // Tiêm thử 1 món "ma" không có iconUrl để xác minh lá chắn Runtime chặn đứng hoàn toàn
    const ghostItem: Item = {
      id: 'ghost-removed-item',
      nameVi: 'Đồ Ma Không Ảnh',
      cost: 3000,
      category: 'completed',
      forClasses: ['magic', 'tank', 'physical'],
      uniquePassiveGroups: ['ghost_test'],
      statsSummaryVi: '+90 SMPT, +50 Giáp',
      counterThreats: ['heavy_burst', 'heavy_cc', 'heavy_mr'],
    };
    const pollutedItems = [...dict.items, ghostItem];

    // 1. Counter Engine cho Pháp sư Ahri gặp sốc sát thương + CC -> phải ra Dây Chuyền Chữ Thập & TUYỆT ĐỐI không ra ghostItem
    const ahri = dict.champions.find((c) => c.id === 'ahri')!;
    const mageRec = recommendInGameCounters(
      {
        userChampion: ahri,
        selectedThreats: ['heavy_burst', 'heavy_cc'],
        enemyItemIds: [],
      },
      pollutedItems,
    );
    const mageRecIds = mageRec.recommendedItems.map((r) => r.item.id);
    expect(mageRecIds).toContain('banshee-s-veil');
    expect(mageRecIds).not.toContain('ghost-removed-item');
    expect(mageRecIds).not.toContain('crown-shattered-queen');
    for (const r of mageRec.recommendedItems) {
      expect(/^https?:\/\//.test(r.item.iconUrl ?? '')).toBe(true);
    }

    // 2. Counter Engine cho Đỡ đòn Malphite gặp nhiều sát thương phép -> có Vòng Sắt Cổ Tự
    const malphite = dict.champions.find((c) => c.id === 'malphite')!;
    const tankRec = recommendInGameCounters(
      {
        userChampion: malphite,
        selectedThreats: ['heavy_mr'],
        enemyItemIds: [],
      },
      pollutedItems,
    );
    expect(tankRec.recommendedItems.map((r) => r.item.id)).toContain('kaenic-rookern');
    expect(tankRec.recommendedItems.map((r) => r.item.id)).not.toContain('ghost-removed-item');

    // 3. Auto-Test Matrix không bao giờ gợi ý đồ thiếu iconUrl hoặc đồ đã bị xóa
    const liveState: LiveMatchState = {
      matchTimeSec: 540,
      matchTimeText: '09:00',
      phase: 'mid',
      phaseLabelVi: 'Giữa trận (6–13 phút)',
      allyTotalKills: 4,
      enemyTotalKills: 7,
      allyTotalGold: 26000,
      enemyTotalGold: 29000,
      goldDiff: -3000,
      players: [
        makePlayer({ team: 'ally', slotIndex: 0, championId: 'ahri', itemIds: ['ludens-echo'] }),
        makePlayer({ team: 'enemy', slotIndex: 0, championId: 'syndra', itemIds: ['ludens-echo', 'rabadon-deathcap'], keystoneId: 'electrocute' }),
        makePlayer({ team: 'enemy', slotIndex: 1, championId: 'evelynn', itemIds: ['lich-bane', 'rabadon-deathcap'], keystoneId: 'electrocute' }),
      ],
    };
    const matrix = runAutoTestMatrix({
      mode: '5v5',
      liveState,
      focusAllySlot: 0,
      champions: dict.champions,
      items: pollutedItems,
      encyclopediaItems: enc.items,
      mechanics: mech,
    });
    const testedIds = matrix.rankings
      .map((r) => r.extraItemId)
      .filter((x): x is string => Boolean(x));
    expect(testedIds).not.toContain('ghost-removed-item');
    expect(testedIds).not.toContain('crown-shattered-queen');
    expect(testedIds).not.toContain('spirit-visage');

    // 4. Random Build không bao giờ quay ra món thiếu iconUrl
    const pollutedDict: DictionaryData = { ...dict, items: pollutedItems };
    for (let s = 0; s < 15; s++) {
      let seed = (s + 1) * 1337;
      const rng = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      const rolled = rollRandomBuild({ dictionary: pollutedDict, mode: 'playable', rng });
      for (const it of [...rolled.items, rolled.boots, rolled.enchant]) {
        expect(it.id).not.toBe('ghost-removed-item');
        expect(/^https?:\/\//.test(it.iconUrl ?? '')).toBe(true);
      }
    }
  });

  it('H5: Nội tại thật bản 7.0–7.2 (Dây Chuyền Chữ Thập, Vòng Sắt Cổ Tự, Áo Choàng Nhật Thực) hoạt động thật trong mô phỏng 3D', () => {
    const dict = readJson<DictionaryData>('dictionary.json');
    const enc = readJson<GameEncyclopediaData>('game-encyclopedia.json');
    const mech = readJson<MechanicsWikiData>('mechanics-wiki.json');

    const flags = extractPassiveFlags([
      'banshee-s-veil',
      'kaenic-rookern',
      'hollow-radiance',
      'searing-crown',
    ]) as unknown as Record<string, unknown>;
    expect(flags.hasBansheeVeil).toBe(true);
    expect(flags.hasKaenicRookern).toBe(true);
    expect(flags.hasSunfireBurn).toBe(true);
    expect(flags.hasSearingCrown).toBe(true);

    // Dây Chuyền Chữ Thập chặn kỹ năng đầu tiên của Syndra & ghi nhận hiệu ứng
    const simBanshee = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({ team: 'ally', championId: 'ahri', level: 10, itemIds: ['banshee-s-veil'] }),
      ],
      enemyPlayers: [
        makePlayer({ team: 'enemy', championId: 'syndra', level: 10, itemIds: ['ludens-echo'] }),
      ],
      champions: dict.champions,
      items: dict.items,
      encyclopediaItems: enc.items,
      mechanics: mech,
    });
    const ahriEffects = simBanshee.combatants
      .find((c) => c.championId === 'ahri')!
      .triggeredEffectsVi.join(' ');
    expect(ahriEffects).toContain('Dây Chuyền Chữ Thập');

    // Vòng Sắt Cổ Tự tạo Khiên Phép khởi giao tranh & Áo Choàng Nhật Thực đốt phép
    const simKaenic = runCombatSimulation({
      mode: '1v1',
      scenarioId: 'duel_all_in',
      allyPlayers: [
        makePlayer({
          team: 'ally',
          championId: 'garen',
          level: 10,
          itemIds: ['kaenic-rookern', 'searing-crown'],
        }),
      ],
      enemyPlayers: [
        makePlayer({ team: 'enemy', championId: 'syndra', level: 10, itemIds: ['ludens-echo'] }),
      ],
      champions: dict.champions,
      items: dict.items,
      encyclopediaItems: enc.items,
      mechanics: mech,
    });
    const garenRep = simKaenic.combatants.find((c) => c.championId === 'garen')!;
    expect(garenRep.shieldingDone).toBeGreaterThan(0);
    expect(garenRep.magicDamage).toBeGreaterThan(0);
    expect(garenRep.triggeredEffectsVi.join(' ')).toContain('Vòng Sắt Cổ Tự');
  });
});
