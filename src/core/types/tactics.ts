import type { ThreatTag } from './index.ts';

export type GamePhaseId = 'early' | 'mid' | 'late';

export interface ScannedPlayerStats {
  team: 'ally' | 'enemy';
  slotIndex: number; // 0..4
  championId: string | null;
  level: number | null; // 1..15
  kills: number | null;
  deaths: number | null;
  assists: number | null;
  gold: number | null;
  keystoneId: string | null;
  spellIds: string[]; // tối đa 2 phép bổ trợ
  itemIds: string[];
}

export interface LiveMatchState {
  matchTimeSec: number | null;
  matchTimeText: string | null;
  phase: GamePhaseId;
  phaseLabelVi: string;
  allyTotalKills: number;
  enemyTotalKills: number;
  allyTotalGold: number;
  enemyTotalGold: number;
  goldDiff: number; // allyTotalGold - enemyTotalGold
  players: ScannedPlayerStats[];
}

export interface AutoThreatInference {
  threat: ThreatTag;
  reasonsVi: string[];
  severity: 'high' | 'medium';
}

export interface CombatFactorComparison {
  labelVi: string;
  allyScore: number; // 0..100
  enemyScore: number; // 0..100
  noteVi: string;
}

export interface Duel1v1SimulationResult {
  allyChampionId: string;
  enemyChampionId: string;
  allyWinProb: number; // 10..90
  enemyWinProb: number; // 10..90
  verdictTone: 'favorable' | 'even' | 'unfavorable';
  verdictVi: string;
  factors: CombatFactorComparison[];
  tacticsVi: string[];
}

export type MacroStrategyId =
  | 'fight_5v5'
  | 'split_push'
  | 'pick_off'
  | 'stall_and_scale';

export interface Teamfight5v5SimulationResult {
  allyWinProb: number; // 10..90
  enemyWinProb: number; // 10..90
  phase: GamePhaseId;
  phaseLabelVi: string;
  goldDiff: number;
  verdictVi: string;
  recommendedStrategy: MacroStrategyId;
  strategyTitleVi: string;
  enemyPriorityTarget: {
    championId: string;
    nameVi: string;
    reasonVi: string;
  } | null;
  allyProtectTarget: {
    championId: string;
    nameVi: string;
    reasonVi: string;
  } | null;
  factors: CombatFactorComparison[];
  actionPlanVi: string[];
}

export interface RuneSpellVisualFingerprint {
  id: string;
  nameVi: string;
  iconUrl: string;
  rgb8x8: number[];
}

export interface RuneSpellFingerprintsData {
  version: 1;
  patch: string;
  updatedAt: string;
  gridSize: 8;
  keystones: RuneSpellVisualFingerprint[];
  spells: RuneSpellVisualFingerprint[];
}
