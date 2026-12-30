export type TacticalScenarioId =
  | 'standard_front_to_back'
  | 'focus_enemy_carry'
  | 'backline_dive'
  | 'pick_5v4'
  | 'enemy_engage_first'
  | 'duel_all_in'
  | 'duel_bait_spells'
  | 'duel_kite_and_poke';

export interface CombatantStatSheet {
  team: 'ally' | 'enemy';
  slotIndex: number;
  championId: string;
  nameVi: string;
  level: number;
  maxHp: number;
  baseAd: number;
  ad: number;
  bonusAd: number;
  ap: number;
  armor: number;
  mr: number;
  attackSpeed: number;
  critChance: number; // 0..1
  armorPenFlat: number;
  armorPenPct: number; // 0..0.45
  magicPenFlat: number;
  magicPenPct: number; // 0..0.45
  lifestealPct: number; // 0..0.5
  omnivampPct: number; // 0..0.5
  abilityHaste: number;
  isRanged: boolean;
  damageType: 'physical' | 'magic' | 'mixed';
  primaryRole: string;
  hasHardCC: boolean;
  hasHealOrShield: boolean;
  isBurst: boolean;
  isFrontline: boolean;
  itemIds: string[];
  keystoneId: string | null;
  spellIds: string[];
  activeEffects: string[];
  baseSkillCooldownSec: number;
  ultCooldownSec: number;
}

export interface CombatEventLogEntry {
  timeSec: number;
  actorChampionId: string;
  actorNameVi: string;
  actorTeam: 'ally' | 'enemy';
  category: 'burst' | 'cc' | 'shield' | 'heal' | 'debuff' | 'revive' | 'kill';
  textVi: string;
}

export interface CombatantSimReport {
  team: 'ally' | 'enemy';
  slotIndex: number;
  championId: string;
  nameVi: string;
  level: number;
  maxHp: number;
  remainingHp: number;
  remainingHpPct: number; // 0..100
  remainingShield: number;
  alive: boolean;
  diedAtSec: number | null;
  physicalDamage: number;
  magicDamage: number;
  trueDamage: number;
  totalDamage: number;
  damageTaken: number;
  damageMitigated: number;
  healingDone: number;
  shieldingDone: number;
  ccAppliedSec: number;
  triggeredEffectsVi: string[];
}

export interface CombatSimulationResult {
  mode: '1v1' | '5v5';
  scenarioId: TacticalScenarioId;
  scenarioTitleVi: string;
  testedExtraItemId: string | null;
  testedExtraItemNameVi: string | null;
  winner: 'ally' | 'enemy' | 'draw';
  verdictVi: string;
  durationSec: number;
  reachedTimeout: boolean;
  allySurvivors: number;
  enemySurvivors: number;
  allyRemainingHpPct: number;
  enemyRemainingHpPct: number;
  allyTotalDamage: number;
  enemyTotalDamage: number;
  combatants: CombatantSimReport[];
  events: CombatEventLogEntry[];
  partialRosterNoteVi: string | null;
}

export interface AutoTestScenarioRanking {
  id: string;
  rank: number;
  labelVi: string;
  scenarioId: TacticalScenarioId;
  extraItemId: string | null;
  extraItemNameVi: string | null;
  rankScore: number;
  flippedToWin: boolean;
  deltaSurvivors: number;
  deltaHpPct: number;
  deltaDamageDealt: number;
  deltaDamageTaken: number;
  summaryVi: string;
  simulation: CombatSimulationResult;
}

export interface AutoTestMatrixResult {
  mode: '1v1' | '5v5';
  baseline: CombatSimulationResult;
  rankings: AutoTestScenarioRanking[];
  bestRecommendationVi: string;
  elapsedMs: number;
}

export interface EquippedItemTooltipChip {
  id: string;
  nameVi: string;
  iconUrl: string;
  cost: number;
}

export interface EquippedItemTooltipData {
  id: string;
  nameVi: string;
  iconUrl: string;
  cost: number;
  statsSummaryVi: string;
  passivesVi: string[];
  mode: 'recipe' | 'builds_into' | 'standalone';
  components: EquippedItemTooltipChip[];
  combineCost: number;
  buildsInto: EquippedItemTooltipChip[];
}
