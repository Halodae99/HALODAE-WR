import type { Champion, Item, LaneId } from './index.ts';

export type MatchupSourceId = 'wrchina' | 'wrmeta';
export type SynergyTierId = 'ideal' | 'strong' | 'ok' | 'low';
export type SynergySourceId = 'wrmeta' | 'wrmeta_reverse' | 'kit_synergy';

export interface MatchupEntry {
  championId: string;
  /** % tỉ lệ thắng thật của tướng hiện tại khi đối đầu championId (từ WRChina CN) */
  winRate?: number;
  /** % tỉ lệ xuất hiện kèo thật (nếu có từ WRChina CN) */
  pickRate?: number;
  lane?: LaneId;
  sources: MatchupSourceId[];
}

export interface SynergyEntry {
  championId: string;
  tier: SynergyTierId;
  source: SynergySourceId;
  noteVi?: string;
}

export interface ChampionMatchupIntel {
  championId: string;
  strongAgainst: MatchupEntry[];
  weakAgainst: MatchupEntry[];
  evenMatchups: MatchupEntry[];
  synergies: SynergyEntry[];
  allyTipsVi: string[];
  enemyTipsVi: string[];
  wrMetaUrl?: string;
}

export interface MatchupsData {
  patch: string;
  updatedAt: string;
  champions: Record<string, ChampionMatchupIntel>;
}

export type MatchupStance = 'favorable' | 'even' | 'unfavorable' | 'custom';

export interface MatchupSkillCallout {
  slot: 'P' | '1' | '2' | '3' | 'R';
  nameVi: string;
  roleTagVi: string;
  reasonVi: string;
}

export interface MatchupCounterItemTip {
  item: Item;
  reasonVi: string;
}

export interface MatchupTacticalBrief {
  championA: Champion;
  championB: Champion;
  stance: MatchupStance;
  stanceLabelVi: string;
  winRate?: number;
  pickRate?: number;
  sources: MatchupSourceId[];
  /** Mục 2: Cách khắc chế đích danh đối thủ B (lấy trực tiếp từ enemyTipsVi thật của B) */
  counterTipsAgainstEnemyVi: string[];
  /** Mẹo vận hành tướng A (từ allyTipsVi thật của A) */
  allyTipsVi: string[];
  /** Mục 3a: Chiêu nguy hiểm cần né / chú ý của B */
  dangerousEnemySkills: MatchupSkillCallout[];
  /** Mục 3b: Chiêu đáp trả tốt nhất của A */
  allyCounterSkills: MatchupSkillCallout[];
  /** Mục 4: 1–2 món đồ counter nên lên sớm nhất cho kèo A vs B */
  recommendedCounterItems: MatchupCounterItemTip[];
}

export interface SynergyTacticalBrief {
  championA: Champion;
  championB: Champion;
  tier: SynergyTierId | 'custom';
  tierLabelVi: string;
  source: SynergySourceId | 'custom';
  sourceLabelVi: string;
  comboStepsVi: string[];
  playstyleTipVi: string;
}
