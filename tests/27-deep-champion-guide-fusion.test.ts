import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type {
  BuildsWrMetaData,
  DictionaryData,
  QuickGuidesData,
} from '../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../src/core/types/encyclopedia.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

const REMOVED_ITEM_IDS = new Set([
  'crown-shattered-queen',
  'spirit-visage',
  'enchant-repulsor',
  'blackfire-torch',
]);

interface DeepGuidesFileShape {
  patch: string;
  updatedAt: string;
  guides: Record<
    string,
    {
      championId: string;
      difficulty: number;
      ratings: { damage: number; toughness: number; utility: number; difficulty: number };
      rankStats: Array<{
        rankTier: string;
        lane: string;
        tier: string;
        winRate: number;
        pickRate: number;
        banRate: number;
        laneRank: number;
        laneTotal: number;
      }>;
      buildsByRank: Record<
        string,
        {
          coreCombos: Array<{ itemIds: string[]; winRate: number; pickRate: number }>;
          runePages: Array<{ runeIds: string[]; winRate: number; pickRate: number }>;
        }
      >;
      topPlayersSummary?: {
        updatedDate?: string;
        sampleCount: number;
        topItems: Array<{ itemId: string; usagePct: number }>;
        topRunes: Array<{ runeId: string; usagePct: number }>;
        players: Array<{
          rank: number;
          tagVi: string;
          itemIds: string[];
          runeIds: string[];
          spellIds: string[];
        }>;
      };
      levelGrid: Record<'1' | '2' | '3' | 'R', number[]>;
      skillBreakdowns: Array<{
        slot: string;
        nameVi: string;
        cooldownText: string;
        descriptionVi: string;
      }>;
      editorialGuide: {
        introVi: string;
        strengthsVi: string[];
        weaknessesVi: string[];
        combos: Array<{ titleVi: string; stepsVi: string[]; noteVi: string }>;
        earlyGameVi: string[];
        midLateGameVi: string[];
        powerSpikesVi: string[];
        proTipsVi: string[];
        mistakesVi: string[];
      };
      detailedCounters: Array<{
        enemyId: string;
        difficultyVi: string;
        whyCounterVi: string;
        howToPlayVi: string;
      }>;
      synergiesByLane: Record<
        string,
        Array<{ allyId: string; isTopPick?: boolean; reasonVi: string }>
      >;
      counterItemsAgainstMe: Array<{
        groupVi: string;
        itemIds: string[];
        tipVi: string;
      }>;
    }
  >;
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf-8')) as T;
}

describe('27 — Nâng Cấp Toàn Diện Trang Hướng Dẫn Tướng 144/144 Tướng: WRChina + WR-Meta + LoL Wiki (Spec 013)', () => {
  it('G1, G3 & G4: public/data/deep-guides.json phủ 144/144 tướng, < 2.5 MB, 0 chữ Trung, lưới nâng chiêu 1->15 chuẩn và đủ độ phủ số liệu thật', () => {
    const deepPath = path.join(DATA_DIR, 'deep-guides.json');
    expect(fs.existsSync(deepPath)).toBe(true);

    const stat = fs.statSync(deepPath);
    expect(stat.size).toBeLessThan(2.5 * 1024 * 1024);

    const raw = fs.readFileSync(deepPath, 'utf-8');
    expect(containsChineseCharacters(raw)).toBe(false);

    const dict = readJson<DictionaryData>('dictionary.json');
    const enc = readJson<GameEncyclopediaData>('game-encyclopedia.json');
    const deep = JSON.parse(raw) as DeepGuidesFileShape;

    const rankedEncIds = new Set(
      enc.items
        .filter((it) => Array.isArray(it.gameModes) && it.gameModes.includes('ranked'))
        .map((it) => it.itemId),
    );

    expect(dict.champions.length).toBe(144);
    expect(Object.keys(deep.guides).length).toBe(144);

    let withRealCoreCombos = 0;
    let withRealRunePages = 0;
    let withRealRankStats = 0;
    let withDetailedCounters = 0;
    let withLaneSynergies = 0;

    for (const champ of dict.champions) {
      const g = deep.guides[champ.id];
      expect(g, `Thiếu deep guide cho ${champ.id}`).toBeDefined();
      expect([1, 2, 3]).toContain(g.difficulty);
      expect(g.ratings.damage).toBeGreaterThanOrEqual(1);
      expect(g.ratings.damage).toBeLessThanOrEqual(3);

      // G4: Kiểm tra lưới nâng kỹ năng cấp 1..15 chuẩn Tốc Chiến
      expect(g.levelGrid.R).toEqual([5, 9, 13]);
      expect(g.levelGrid['1'].length).toBe(4);
      expect(g.levelGrid['2'].length).toBe(4);
      expect(g.levelGrid['3'].length).toBe(4);
      const allLevels = [
        ...g.levelGrid['1'],
        ...g.levelGrid['2'],
        ...g.levelGrid['3'],
        ...g.levelGrid.R,
      ].sort((a, b) => a - b);
      expect(allLevels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);

      // 5 thẻ kỹ năng đủ nội dung, không cắt cụt "..."
      expect(g.skillBreakdowns.length).toBe(5);
      for (const sk of g.skillBreakdowns) {
        expect(sk.nameVi.trim().length).toBeGreaterThan(0);
        expect(sk.descriptionVi.trim().length).toBeGreaterThanOrEqual(15);
        expect(sk.descriptionVi.trim().endsWith('...')).toBe(false);
      }

      // Giáo trình 7 mục tối thiểu
      expect(g.editorialGuide.introVi.length).toBeGreaterThanOrEqual(25);
      expect(g.editorialGuide.strengthsVi.length).toBeGreaterThanOrEqual(2);
      expect(g.editorialGuide.weaknessesVi.length).toBeGreaterThanOrEqual(2);
      expect(g.editorialGuide.combos.length).toBeGreaterThanOrEqual(2);
      expect(g.editorialGuide.earlyGameVi.length).toBeGreaterThanOrEqual(1);
      expect(g.editorialGuide.midLateGameVi.length).toBeGreaterThanOrEqual(1);
      expect(g.editorialGuide.proTipsVi.length).toBeGreaterThanOrEqual(2);

      // G6: Đồ khắc chế ngược lại tướng sạch đồ bị xóa & thuộc kho Xếp Hạng
      expect(g.counterItemsAgainstMe.length).toBeGreaterThanOrEqual(2);
      for (const grp of g.counterItemsAgainstMe) {
        expect(grp.itemIds.length).toBeGreaterThanOrEqual(1);
        for (const iid of grp.itemIds) {
          expect(REMOVED_ITEM_IDS.has(iid)).toBe(false);
          expect(rankedEncIds.has(iid), `${champ.id} counter item không thuộc Xếp Hạng: ${iid}`).toBe(
            true,
          );
        }
      }

      const dBuild = g.buildsByRank.diamond_plus;
      if (dBuild && dBuild.coreCombos.length >= 1) withRealCoreCombos += 1;
      if (dBuild && dBuild.runePages.length >= 1) withRealRunePages += 1;
      if (g.rankStats.length >= 1 && g.rankStats[0].laneRank >= 1) withRealRankStats += 1;
      if (g.detailedCounters.length >= 1) withDetailedCounters += 1;
      const totalSyn = Object.values(g.synergiesByLane).reduce((s, a) => s + a.length, 0);
      if (totalSyn >= 2) withLaneSynergies += 1;
    }

    expect(withRealCoreCombos).toBeGreaterThanOrEqual(130);
    expect(withRealRunePages).toBeGreaterThanOrEqual(130);
    expect(withRealRankStats).toBeGreaterThanOrEqual(130);
    expect(withDetailedCounters).toBeGreaterThanOrEqual(100);
    expect(withLaneSynergies).toBeGreaterThanOrEqual(100);
  });

  it('G2 & G5: Đối chiếu Fiora sửa triệt để 4 lỗi sai cũ (Độ khó Khó, hết Warmog, hết Lá Chắn+Hồi Máu, hết combo mở bằng W Phản Đòn, đủ Top bộ đồ/ngọc WR% & kèo/đồng minh sâu)', () => {
    const dict = readJson<DictionaryData>('dictionary.json');
    const builds = readJson<BuildsWrMetaData>('builds-wrmeta.json');
    const quick = readJson<QuickGuidesData>('quick-guides.json');
    const deep = readJson<DeepGuidesFileShape>('deep-guides.json');

    const fioraDict = dict.champions.find((c) => c.id === 'fiora')!;
    const fioraBuild = builds.builds.fiora;
    const fioraQuick = quick.guides.fiora;
    const fioraDeep = deep.guides.fiora;

    // 1. Đúng độ khó Khó (3/3)
    expect(fioraDict.difficulty).toBe('hard');
    expect(fioraQuick.difficulty).toBe('hard');
    expect(fioraDeep.difficulty).toBe(3);

    // 2. Hết lỗi cào nhầm Warmog & phép Barrier+Heal
    expect(fioraBuild.coreItemIds).not.toContain('warmogs-armor');
    expect(fioraBuild.spellIds).toContain('flash');
    expect(fioraQuick.spellIds).toContain('flash');

    // 3. Hết lỗi tự sinh combo mở bằng Chiêu 2 (Phản Đòn)
    expect(fioraQuick.combos[0].stepsVi[0]).not.toMatch(/Chiêu 2|Phản Đòn/i);
    expect(fioraDeep.editorialGuide.combos[0].stepsVi[0]).not.toMatch(/^W\b|Phản Đòn/i);

    // 4. Đủ 7 mục giáo trình sâu, Top đồ/ngọc WR%, Top 30 CN, kèo phân tích sâu & đồng minh 4 đường
    expect(fioraDeep.editorialGuide.strengthsVi.length).toBeGreaterThanOrEqual(3);
    expect(fioraDeep.editorialGuide.weaknessesVi.length).toBeGreaterThanOrEqual(3);
    expect(fioraDeep.editorialGuide.proTipsVi.length).toBeGreaterThanOrEqual(2);
    expect(fioraDeep.buildsByRank.diamond_plus.coreCombos.length).toBeGreaterThanOrEqual(3);
    expect(fioraDeep.buildsByRank.diamond_plus.coreCombos[0].winRate).toBeGreaterThan(40);
    expect(fioraDeep.buildsByRank.diamond_plus.runePages.length).toBeGreaterThanOrEqual(2);
    expect(fioraDeep.rankStats.length).toBeGreaterThanOrEqual(4);
    expect(fioraDeep.detailedCounters.length).toBeGreaterThanOrEqual(3);
    for (const c of fioraDeep.detailedCounters) {
      expect(c.whyCounterVi.length).toBeGreaterThanOrEqual(15);
      expect(c.howToPlayVi.length).toBeGreaterThanOrEqual(15);
    }
    const nonEmptySynergyLanes = Object.values(fioraDeep.synergiesByLane).filter(
      (arr) => arr.length > 0,
    ).length;
    expect(nonEmptySynergyLanes).toBeGreaterThanOrEqual(3);
    expect(fioraDeep.topPlayersSummary?.topItems.length ?? 0).toBeGreaterThanOrEqual(3);
    expect(fioraDeep.topPlayersSummary?.players.length ?? 0).toBeGreaterThanOrEqual(5);
  });

  it('G7 & G8: Giao diện 4 Tab mới (Q1=A), Top 30 mở rộng (Q2=A), DataContext tải deep-guides.json & 0 chuỗi "0% AI"', () => {
    const detailPath = path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx');
    const buildSecPath = path.join(SRC_DIR, 'features/champion-guide/ChampionDeepBuildSection.tsx');
    const guideSecPath = path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx');
    const counterSecPath = path.join(SRC_DIR, 'features/champion-guide/ChampionCounterAndSynergySection.tsx');
    const ctxPath = path.join(SRC_DIR, 'shared/DataContext.tsx');

    for (const p of [detailPath, buildSecPath, guideSecPath, counterSecPath, ctxPath]) {
      expect(fs.existsSync(p), `Thiếu tệp ${path.relative(ROOT_DIR, p)}`).toBe(true);
      const src = fs.readFileSync(p, 'utf-8');
      expect(src).not.toMatch(/0%\s*AI/i);
    }

    const detailSrc = fs.readFileSync(detailPath, 'utf-8');
    expect(detailSrc).toContain('Tổng Quan & Build');
    expect(detailSrc).toContain('Cách Chơi & Combo');
    expect(detailSrc).toContain('Kèo, Đồng Minh & Đồ Khắc Chế');
    expect(detailSrc).toContain('Chỉ Số, Độc Lạ & Bản Vá');
    expect(detailSrc).toContain('deep');

    const ctxSrc = fs.readFileSync(ctxPath, 'utf-8');
    expect(ctxSrc).toContain('deep-guides.json');
  });
});
