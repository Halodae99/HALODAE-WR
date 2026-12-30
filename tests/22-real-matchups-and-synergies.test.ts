import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type {
  BuildsWrMetaData,
  DictionaryData,
  MetaCnData,
  QuickGuidesData,
} from '../src/core/types/index.ts';
import type { MatchupsData } from '../src/core/types/matchups.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import {
  buildMatchupTacticalBrief,
  buildSynergyTacticalBrief,
} from '../src/core/matchup-engine/index.ts';
import { recommendDraftPicks } from '../src/core/draft-engine/index.ts';
import { evaluateStaticMatchScorecard } from '../src/core/static-scorer/index.ts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');

function readDataJson<T>(filename: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8')) as T;
}

describe('22 — Toàn Bộ Kèo Khắc Chế Thật, Đồng Minh Hợp Rơ & Mẹo Khắc Chế Từng Kèo (Spec 008)', () => {
  it('S8.1, A4, A5 & M2–M6: matchups.json phủ 144/144 tướng, không cắt 6/12 kèo, 0 xung đột, 0 tự khắc chế, 0 chữ Trung Quốc', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const matchups = readDataJson<MatchupsData>('matchups.json');

    expect(dict.champions.length).toBe(144);
    const champIds = new Set(dict.champions.map((c) => c.id));
    expect(Object.keys(matchups.champions).length).toBe(144);

    let totalRealMatchupEdges = 0;
    let champsWithRealWinRate = 0;
    let champsOver15Matchups = 0;

    for (const champ of dict.champions) {
      const intel = matchups.champions[champ.id];
      expect(intel).toBeDefined();
      expect(intel.championId).toBe(champ.id);

      // A4 & M5: Đủ 144/144 tướng có >= 3 đồng minh hợp rơ, không chứa chính mình
      expect(intel.synergies.length).toBeGreaterThanOrEqual(3);
      const synSeen = new Set<string>();
      for (const syn of intel.synergies) {
        expect(syn.championId).not.toBe(champ.id);
        expect(champIds.has(syn.championId)).toBe(true);
        expect(synSeen.has(syn.championId)).toBe(false);
        synSeen.add(syn.championId);
        if (syn.noteVi) {
          expect(containsChineseCharacters(syn.noteVi)).toBe(false);
        }
      }

      // M6: 144/144 tướng có allyTipsVi & enemyTipsVi tiếng Việt thật, 0 ký tự Trung Quốc
      expect(intel.allyTipsVi.length).toBeGreaterThanOrEqual(1);
      expect(intel.enemyTipsVi.length).toBeGreaterThanOrEqual(1);
      for (const t of [...intel.allyTipsVi, ...intel.enemyTipsVi]) {
        expect(t.trim().length).toBeGreaterThanOrEqual(15);
        expect(containsChineseCharacters(t)).toBe(false);
        expect(t).not.toMatch(/<[^>]+>|\{\{[^}]+\}\}/);
      }

      // M3: Không tự khắc chế & không xung đột giữa strongAgainst / weakAgainst / evenMatchups
      const allLists = [
        ...intel.strongAgainst,
        ...intel.weakAgainst,
        ...intel.evenMatchups,
      ];
      const strongIds = new Set(intel.strongAgainst.map((e) => e.championId));
      const weakIds = new Set(intel.weakAgainst.map((e) => e.championId));
      const evenIds = new Set(intel.evenMatchups.map((e) => e.championId));

      expect(strongIds.size).toBe(intel.strongAgainst.length);
      expect(weakIds.size).toBe(intel.weakAgainst.length);
      expect(evenIds.size).toBe(intel.evenMatchups.length);

      for (const e of allLists) {
        expect(e.championId).not.toBe(champ.id);
        expect(champIds.has(e.championId)).toBe(true);
        expect(e.sources.length).toBeGreaterThanOrEqual(1);
        if (e.winRate !== undefined) {
          expect(e.winRate).toBeGreaterThan(15);
          expect(e.winRate).toBeLessThan(85);
        }
      }
      for (const id of strongIds) {
        expect(weakIds.has(id)).toBe(false);
        expect(evenIds.has(id)).toBe(false);
      }
      for (const id of weakIds) {
        expect(evenIds.has(id)).toBe(false);
      }

      totalRealMatchupEdges += allLists.length;
      if (allLists.some((e) => typeof e.winRate === 'number' && e.sources.includes('wrchina'))) {
        champsWithRealWinRate++;
      }
      if (allLists.length > 15) {
        champsOver15Matchups++;
      }
    }

    // A5 & M2: Tuyệt đối KHÔNG cắt trần 6 hay 12 kèo — toàn kho phải rất giàu kèo thật
    expect(champsWithRealWinRate).toBeGreaterThanOrEqual(135);
    expect(champsOver15Matchups).toBeGreaterThanOrEqual(60);
    expect(totalRealMatchupEdges).toBeGreaterThanOrEqual(2200);

    // M2: Kiểm chứng cụ thể các tướng phổ biến có > 15 tổng kèo thật (vượt xa giới hạn 12 cũ)
    for (const popularId of ['ahri', 'yasuo', 'leesin']) {
      const intel = matchups.champions[popularId];
      const count =
        intel.strongAgainst.length +
        intel.weakAgainst.length +
        intel.evenMatchups.length;
      expect(count).toBeGreaterThan(15);
    }

    // M4: Kiểm chứng các tướng từng thiếu URL trên WR-Meta hoặc mới ra đều có dữ liệu thật đầy đủ
    for (const edgeId of ['monkeyking', 'nunu', 'norra', 'mel', 'yunara']) {
      const intel = matchups.champions[edgeId];
      expect(intel).toBeDefined();
      const count =
        intel.strongAgainst.length +
        intel.weakAgainst.length +
        intel.evenMatchups.length;
      expect(count).toBeGreaterThanOrEqual(5);
      expect(intel.synergies.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('S8.2, A2 & M7: buildMatchupTacticalBrief trả đủ 4 mục chiến thuật thật cho cả kèo có % WRChina, kèo tự chọn trái đường & trường hợp biên A===B', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const matchups = readDataJson<MatchupsData>('matchups.json');
    const guides = readDataJson<QuickGuidesData>('quick-guides.json');
    const builds = readDataJson<BuildsWrMetaData>('builds-wrmeta.json');

    const champMap = new Map(dict.champions.map((c) => [c.id, c]));
    const ahri = champMap.get('ahri')!;
    const ahriIntel = matchups.champions.ahri;

    // 1. Kèo thật có % từ WRChina (chọn 1 đối thủ trong weakAgainst hoặc strongAgainst của Ahri có winRate thật)
    const sampleRealEntry =
      ahriIntel.weakAgainst.find((e) => typeof e.winRate === 'number') ??
      ahriIntel.strongAgainst.find((e) => typeof e.winRate === 'number');
    expect(sampleRealEntry).toBeDefined();
    const realOpp = champMap.get(sampleRealEntry!.championId)!;

    const realBrief = buildMatchupTacticalBrief({
      champA: ahri,
      champB: realOpp,
      matchups,
      quickGuides: guides,
      builds,
      items: dict.items,
      champions: dict.champions,
    });

    expect(realBrief.winRate).toBe(sampleRealEntry!.winRate);
    expect(['favorable', 'even', 'unfavorable']).toContain(realBrief.stance);
    // Mục 2: Cách khắc chế đích danh đối thủ lấy trực tiếp từ enemyTipsVi thật của đối thủ
    expect(realBrief.counterTipsAgainstEnemyVi.length).toBeGreaterThanOrEqual(1);
    expect(realBrief.counterTipsAgainstEnemyVi[0]).toBe(
      matchups.champions[realOpp.id].enemyTipsVi[0],
    );
    // Mục 3: Chiêu nguy hiểm thật của đối thủ & chiêu đáp trả thật của mình
    expect(realBrief.dangerousEnemySkills.length).toBeGreaterThanOrEqual(1);
    expect(realBrief.allyCounterSkills.length).toBeGreaterThanOrEqual(1);
    const oppSkillNames = new Set(guides.guides[realOpp.id].skills.map((s) => s.nameVi));
    const ahriSkillNames = new Set(guides.guides.ahri.skills.map((s) => s.nameVi));
    expect(oppSkillNames.has(realBrief.dangerousEnemySkills[0].nameVi)).toBe(true);
    expect(ahriSkillNames.has(realBrief.allyCounterSkills[0].nameVi)).toBe(true);
    // Mục 4: 1–2 món đồ counter sớm cho riêng kèo A vs B
    expect(realBrief.recommendedCounterItems.length).toBeGreaterThanOrEqual(1);
    expect(realBrief.recommendedCounterItems.length).toBeLessThanOrEqual(2);

    // 2. Kèo tự tra cứu bất kỳ ngoài mẫu thống kê (chọn 1 tướng không nằm trong bảng kèo của Ahri)
    const knownOppIds = new Set([
      ...ahriIntel.strongAgainst.map((e) => e.championId),
      ...ahriIntel.weakAgainst.map((e) => e.championId),
      ...ahriIntel.evenMatchups.map((e) => e.championId),
      'ahri',
    ]);
    const customOpp = dict.champions.find((c) => !knownOppIds.has(c.id))!;
    expect(customOpp).toBeDefined();

    const customBrief = buildMatchupTacticalBrief({
      champA: ahri,
      champB: customOpp,
      matchups,
      quickGuides: guides,
      builds,
      items: dict.items,
      champions: dict.champions,
    });
    expect(customBrief.stance).toBe('custom');
    expect(customBrief.counterTipsAgainstEnemyVi.length).toBeGreaterThanOrEqual(1);
    expect(customBrief.dangerousEnemySkills.length).toBeGreaterThanOrEqual(1);
    expect(customBrief.recommendedCounterItems.length).toBeGreaterThanOrEqual(1);

    // 3. Trường hợp biên A === B: tuyệt đối không crash
    const mirrorBrief = buildMatchupTacticalBrief({
      champA: ahri,
      champB: ahri,
      matchups,
      quickGuides: guides,
      builds,
      items: dict.items,
      champions: dict.champions,
    });
    expect(mirrorBrief.championA.id).toBe('ahri');
    expect(mirrorBrief.championB.id).toBe('ahri');
    expect(mirrorBrief.counterTipsAgainstEnemyVi.length).toBeGreaterThanOrEqual(1);
  });

  it('S8.2 & A2: buildSynergyTacticalBrief tạo chuỗi phối hợp combo đúng tên kỹ năng thật của 2 đồng minh', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const matchups = readDataJson<MatchupsData>('matchups.json');
    const guides = readDataJson<QuickGuidesData>('quick-guides.json');

    const champMap = new Map(dict.champions.map((c) => [c.id, c]));
    const ahri = champMap.get('ahri')!;
    const topSyn = matchups.champions.ahri.synergies[0];
    expect(topSyn).toBeDefined();
    const allyChamp = champMap.get(topSyn.championId)!;

    const synBrief = buildSynergyTacticalBrief({
      champA: ahri,
      champB: allyChamp,
      matchups,
      quickGuides: guides,
    });

    expect(synBrief.tier).toBe(topSyn.tier);
    expect(synBrief.comboStepsVi.length).toBeGreaterThanOrEqual(2);
    expect(synBrief.playstyleTipVi.length).toBeGreaterThanOrEqual(20);
    expect(containsChineseCharacters(synBrief.playstyleTipVi)).toBe(false);
    // Phải nhắc đúng tên của cả 2 tướng hoặc kỹ năng thật của họ
    const joinedText = [synBrief.playstyleTipVi, ...synBrief.comboStepsVi].join(' ');
    expect(joinedText).toContain(ahri.nameVi);
    expect(joinedText).toContain(allyChamp.nameVi);
  });

  it('S8.4, A3 & M8: draft-engine và static-scorer phản ánh chính xác winRate% thật & synergies thật khi truyền matchups', () => {
    const dict = readDataJson<DictionaryData>('dictionary.json');
    const metaCn = readDataJson<MetaCnData>('meta-cn.json');
    const builds = readDataJson<BuildsWrMetaData>('builds-wrmeta.json');

    // Tạo matchups giả lập có kiểm soát để chứng minh rõ ràng tác động của % thắng thật & đồng minh thật
    const controlledMatchups: MatchupsData = {
      patch: dict.patch,
      updatedAt: new Date().toISOString(),
      champions: {
        syndra: {
          championId: 'syndra',
          strongAgainst: [
            { championId: 'ahri', winRate: 56.8, pickRate: 4.5, sources: ['wrchina'] },
          ],
          weakAgainst: [],
          evenMatchups: [],
          synergies: [
            { championId: 'leesin', tier: 'ideal', source: 'wrmeta' },
          ],
          allyTipsVi: ['Tích cầu tối đa trước khi tung Chiêu cuối.'],
          enemyTipsVi: ['Né choáng Quét Tan Kẻ Yếu khi có cầu nằm trên đường thẳng.'],
        },
        lux: {
          championId: 'lux',
          strongAgainst: [],
          weakAgainst: [
            { championId: 'ahri', winRate: 43.2, pickRate: 5.1, sources: ['wrchina'] },
          ],
          evenMatchups: [],
          synergies: [],
          allyTipsVi: ['Giữ Khóa Ánh Sáng để bắt mục tiêu.'],
          enemyTipsVi: ['Né Khóa Ánh Sáng trước khi lao vào.'],
        },
      },
    };

    const draft = recommendDraftPicks({
      input: {
        userLane: 'mid',
        allyChampionIds: ['leesin'],
        enemyChampionIds: ['ahri'],
        enemyLaneChampionId: 'ahri',
        rankTier: 'diamond_plus',
      },
      champions: dict.champions,
      metaCn,
      builds,
      matchups: controlledMatchups,
      limit: 30,
    });

    const syndraPick = draft.suggestions.find((s) => s.champion.id === 'syndra');
    const luxPick = draft.suggestions.find((s) => s.champion.id === 'lux');
    expect(syndraPick).toBeDefined();
    expect(luxPick).toBeDefined();
    expect(syndraPick!.counterScore).toBeGreaterThan(luxPick!.counterScore);
    expect(syndraPick!.synergyScore).toBeGreaterThan(luxPick!.synergyScore);
    expect(syndraPick!.reasonsVi.some((r) => r.includes('56.8%'))).toBe(true);

    // Kiểm tra static-scorer cộng điểm khắc chế cao hơn khi có kèo winRate 56.8% so với kèo thua 43.2%
    const scoreStrong = evaluateStaticMatchScorecard({
      allyChampionIds: ['syndra'],
      enemyChampionIds: ['ahri'],
      champions: dict.champions,
      metaCn,
      builds,
      matchups: controlledMatchups,
    });
    const scoreWeak = evaluateStaticMatchScorecard({
      allyChampionIds: ['lux'],
      enemyChampionIds: ['ahri'],
      champions: dict.champions,
      metaCn,
      builds,
      matchups: controlledMatchups,
    });
    expect(scoreStrong.ally.matchupAdvantage).toBeGreaterThan(
      scoreWeak.ally.matchupAdvantage,
    );
  });
});
