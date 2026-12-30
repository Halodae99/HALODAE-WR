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
  /** Chỉ số bổ sung từ bảng thông số thật Wiki WR Lv 1–15 (Spec 009) */
  attackRange?: number;
  moveSpeed?: number;
  hpRegenPerSec?: number;
  critDamageMult?: number;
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

export type CombatVfxKind =
  | 'auto_projectile'
  | 'slash'
  | 'orb'
  | 'boomerang'
  | 'laser'
  | 'lightning_chain'
  | 'hook'
  | 'aoe_ring'
  | 'slam_knockup'
  | 'windwall'
  | 'undying_flame'
  | 'shield_dome'
  | 'heal_pillar'
  | 'stasis_gold'
  | 'revive_wings'
  | 'execute_mark';

export interface CombatUnitFrame {
  team: 'ally' | 'enemy';
  slotIndex: number;
  championId: string;
  nameVi: string;
  level: number;
  x: number;
  y: number;
  /** Độ cao trục Z trên Sân Đấu 3D (hất tung / nhảy bổ, đơn vị 0..120) */
  z?: number;
  hp: number;
  maxHp: number;
  shield: number;
  alive: boolean;
  stasis: boolean;
  reviving: boolean;
  cc: boolean;
  gw: boolean;
  ignite: boolean;
  exhaust: boolean;
  facingRight: boolean;
  /** Trạng thái mở rộng 3D (Spec 011) */
  undying?: boolean;
  untargetable?: boolean;
  windwall?: boolean;
  armorShredPct?: number;
  empowerVulnerable?: boolean;
  crownShield?: boolean;
}

export interface CombatActionFrame {
  kind: 'auto' | 'skill' | 'ult' | 'shield' | 'heal';
  damageType?: 'physical' | 'magic' | 'true';
  vfxKind?: CombatVfxKind;
  labelVi?: string;
  fromTeam: 'ally' | 'enemy';
  fromSlot: number;
  toTeam: 'ally' | 'enemy';
  toSlot: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

export interface CombatDamagePopup {
  x: number;
  y: number;
  amount: number;
  kind: 'physical' | 'magic' | 'true' | 'heal' | 'shield';
  isUlt?: boolean;
}

export interface CombatTickFrame {
  timeSec: number;
  units: CombatUnitFrame[];
  actions: CombatActionFrame[];
  popups: CombatDamagePopup[];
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
  /** Khung hình 2D từng nhịp 0.25s cho Sân Đấu Giả Lập 2D (Spec 009) */
  frames?: CombatTickFrame[];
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
  counterReasonVi?: string;
  simulation: CombatSimulationResult;
}

export interface AutoTestMatrixResult {
  mode: '1v1' | '5v5';
  baseline: CombatSimulationResult;
  rankings: AutoTestScenarioRanking[];
  bestRecommendationVi: string;
  enemyContextSummaryVi?: string;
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
