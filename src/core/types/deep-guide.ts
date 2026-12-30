import type { LaneId, MetaTierGrade, QuickGuideCombo, RankTierId } from './index.ts';

export interface DeepRankStatRow {
  rankTier: RankTierId;
  lane: LaneId;
  tier: MetaTierGrade;
  winRate: number;
  pickRate: number;
  banRate: number;
  laneRank: number;
  laneTotal: number;
  dailyWrDelta?: number;
}

export interface DeepCoreItemCombo {
  itemIds: string[];
  winRate: number;
  pickRate: number;
}

export interface DeepRunePage {
  runeIds: string[];
  winRate: number;
  pickRate: number;
}

export interface DeepRankBuildSet {
  coreCombos: DeepCoreItemCombo[];
  runePages: DeepRunePage[];
}

export interface DeepTopPlayerBuild {
  rank: number;
  tagVi: string;
  itemIds: string[];
  runeIds: string[];
  spellIds: string[];
}

export interface DeepTopPlayersSummary {
  updatedDate?: string;
  sampleCount: number;
  topItems: Array<{ itemId: string; usagePct: number }>;
  topRunes: Array<{ runeId: string; usagePct: number }>;
  players: DeepTopPlayerBuild[];
}

export interface DeepExampleBuildSlot {
  itemId: string;
  swapItemId?: string;
  noteVi?: string;
}

export interface DeepWrMetaOfficialBuild {
  starterItemIds: string[];
  coreItemIds: string[];
  bootIds: string[];
  exampleBuildSlots: DeepExampleBuildSlot[];
  spellIds: [string, string];
  skillPriority: Array<'1' | '2' | '3'>;
}

export interface DeepSkillBreakdown {
  slot: 'P' | '1' | '2' | '3' | 'R';
  nameVi: string;
  iconUrl?: string;
  cooldownText: string;
  costText?: string;
  damageLinesVi: string[];
  descriptionVi: string;
}

export interface DeepEditorialGuide {
  introVi: string;
  strengthsVi: string[];
  weaknessesVi: string[];
  combos: QuickGuideCombo[];
  earlyGameVi: string[];
  midLateGameVi: string[];
  powerSpikesVi: string[];
  proTipsVi: string[];
  mistakesVi: string[];
}

export interface DeepDetailedCounter {
  enemyId: string;
  difficultyVi: 'Bất lợi' | 'Đấu kỹ năng' | 'Thuận lợi';
  winRateVs?: number;
  freqPct?: number;
  whyCounterVi: string;
  howToPlayVi: string;
}

export interface DeepLaneSynergyEntry {
  allyId: string;
  isTopPick?: boolean;
  reasonVi: string;
}

export interface DeepCounterItemGroup {
  groupVi: string;
  itemIds: string[];
  tipVi: string;
}

export interface DeepPatchDetail {
  patch: string;
  changeType: 'buff' | 'nerf' | 'adjust';
  changesVi: string[];
}

export interface DeepChampionGuide {
  championId: string;
  difficulty: 1 | 2 | 3;
  ratings: {
    damage: number;
    toughness: number;
    utility: number;
    difficulty: number;
  };
  rankStats: DeepRankStatRow[];
  buildsByRank: Partial<Record<RankTierId, DeepRankBuildSet>> & {
    diamond_plus: DeepRankBuildSet;
  };
  topPlayersSummary?: DeepTopPlayersSummary;
  wrmetaBuild?: DeepWrMetaOfficialBuild;
  levelGrid: Record<'1' | '2' | '3' | 'R', number[]>;
  skillBreakdowns: DeepSkillBreakdown[];
  editorialGuide: DeepEditorialGuide;
  detailedCounters: DeepDetailedCounter[];
  synergiesByLane: Partial<Record<LaneId, DeepLaneSynergyEntry[]>>;
  counterItemsAgainstMe: DeepCounterItemGroup[];
  detailedPatches: DeepPatchDetail[];
}

export interface DeepGuidesData {
  patch: string;
  updatedAt: string;
  guides: Record<string, DeepChampionGuide>;
}
