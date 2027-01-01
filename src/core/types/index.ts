export type LaneId = 'baron' | 'jungle' | 'mid' | 'dragon' | 'support';

export type RankTierId =
  | 'diamond_plus'
  | 'master_plus'
  | 'challenger_plus'
  | 'sovereign'
  | 'legendary';

export type DamageType = 'physical' | 'magic' | 'mixed';

export type ChampionRole =
  | 'fighter'
  | 'mage'
  | 'marksman'
  | 'assassin'
  | 'tank'
  | 'support';

export type PlaystyleTrack = 'standard_meta' | 'off_meta_viable';

export type ThreatTag =
  | 'heavy_heal'
  | 'heavy_armor'
  | 'heavy_mr'
  | 'heavy_burst'
  | 'heavy_shield'
  | 'heavy_cc'
  | 'heavy_crit_as'
  | 'heavy_hp';

export type SourceId = 'cn' | 'wrmeta' | 'wiki';

export type ItemUserClass = 'physical' | 'magic' | 'tank' | 'support';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type MetaTierGrade = 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';

export interface ChampionTacticalTags {
  hasHardCC: boolean;
  hasEngage: boolean;
  isFrontline: boolean;
  hasHealOrShield: boolean;
  isMobile: boolean;
  isBurst: boolean;
  isScaling: boolean;
  blindPickSafe: boolean;
}

export interface Champion {
  id: string;
  cnId: string;
  enSlug: string;
  nameVi: string;
  titleVi: string;
  avatarUrl: string;
  posterUrl?: string;
  primaryLanes: LaneId[];
  roles: ChampionRole[];
  damageType: DamageType;
  difficulty: DifficultyLevel;
  usesMana: boolean;
  tags: ChampionTacticalTags;
}

export interface UpcomingChampionSkill {
  slot: 'P' | '1' | '2' | '3' | 'R';
  keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R';
  nameVi: string;
  descriptionVi: string;
  iconUrl: string;
}

export interface UpcomingChampion {
  id: string;
  enSlug: string;
  nameVi: string;
  titleVi: string;
  avatarUrl: string;
  posterUrl?: string;
  roles: ChampionRole[];
  primaryLanes: LaneId[];
  wrmetaUrl: string;
  isComingSoon: true;
  skills: UpcomingChampionSkill[];
}

export interface UpcomingChampionsData {
  updatedAt: string;
  champions: UpcomingChampion[];
}

export interface Item {
  id: string;
  cnId?: string;
  enSlug?: string;
  nameVi: string;
  iconUrl?: string;
  cost: number;
  category: 'completed' | 'boots' | 'enchant';
  forClasses: ItemUserClass[];
  uniquePassiveGroups: string[];
  statsSummaryVi: string;
  counterThreats: ThreatTag[];
  enemyThreatSignals?: ThreatTag[];
  grantsManaOnly?: boolean;
  counterTipVi?: string;
}

export interface Rune {
  id: string;
  cnId?: string;
  nameVi: string;
  iconUrl?: string;
  slot: 'keystone' | 'primary_1' | 'primary_2' | 'primary_3';
  tree: 'domination' | 'precision' | 'resolve' | 'inspiration' | 'keystone';
  summaryVi: string;
}

export interface SummonerSpell {
  id: string;
  cnId?: string;
  nameVi: string;
  iconUrl?: string;
  cooldownSec: number;
  isSmite?: boolean;
  summaryVi: string;
}

export interface DictionaryData {
  patch: string;
  updatedAt: string;
  champions: Champion[];
  items: Item[];
  runes: Rune[];
  spells: SummonerSpell[];
}

export interface MetaStatRow {
  championId: string;
  lane: LaneId;
  rankTier: RankTierId;
  tier: MetaTierGrade;
  winRate: number;
  pickRate: number;
  banRate: number;
  strengthScore: number;
  dailyWinRateDelta: number;
  dailyPickRateDelta: number;
}

export interface MetaSnapshot {
  date: string;
  patch: string;
  rows: MetaStatRow[];
}

export interface MetaCnData {
  patch: string;
  updatedAt: string;
  latestDate: string;
  rows: MetaStatRow[];
  history: MetaSnapshot[];
}

export interface WrMetaBuild {
  championId: string;
  lane: LaneId;
  coreItemIds: string[];
  situationalItemIds: string[];
  bootId: string;
  enchantId: string;
  keystoneId: string;
  primaryRuneIds: string[];
  secondaryRuneId: string;
  spellIds: [string, string];
  skillOrder: ('1' | '2' | '3')[];
  strongAgainstIds: string[];
  weakAgainstIds: string[];
  evenAgainstIds?: string[];
  synergyIds?: string[];
  synergyTiers?: Record<string, 'ideal' | 'strong' | 'ok' | 'low'>;
  sourceUrl: string;
}

export interface BuildsWrMetaData {
  patch: string;
  updatedAt: string;
  builds: Record<string, WrMetaBuild>;
}

export interface WikiAbilityScaling {
  slot: 'P' | '1' | '2' | '3' | 'R';
  nameVi: string;
  iconUrl?: string;
  scalings: string[];
  cooldownText: string;
  summaryVi: string;
}

export interface WikiPatchEntry {
  patch: string;
  changeType: 'buff' | 'nerf' | 'adjust';
  summaryVi: string;
}

export interface WikiChampionFullStats {
  releaseDate?: string;
  classesVi: string[];
  positionsVi: string[];
  resourceVi: string;
  rangeType: 'Melee' | 'Ranged';
  adaptiveType: 'Physical' | 'Magic';
  ratings: {
    damage: number;
    toughness: number;
    utility: number;
    difficulty: number;
  };
  hpBase: number;
  hpPerLvl: number;
  hpRegenBase: number;
  hpRegenPerLvl: number;
  mpBase: number;
  mpPerLvl: number;
  mpRegenBase: number;
  mpRegenPerLvl: number;
  armorBase: number;
  armorPerLvl: number;
  mrBase: number;
  mrPerLvl: number;
  adBase: number;
  adPerLvl: number;
  critDamagePct: number;
  moveSpeed: number;
  attackRange: number;
  asRatio: number;
  asBase: number;
  baseBonusAsPct: number;
  asPerLvlPct: number;
  missileSpeed?: number | null;
}

export interface WikiChampionLoadoutEntry {
  id?: string;
  nameVi: string;
}

export interface WikiChampionLoadout {
  titleVi: string;
  date?: string;
  items: WikiChampionLoadoutEntry[];
  runes: WikiChampionLoadoutEntry[];
  spells: WikiChampionLoadoutEntry[];
}

export type WikiSkillCcType =
  | 'stun'
  | 'knockup'
  | 'root'
  | 'charm'
  | 'fear'
  | 'hook'
  | 'suppress'
  | 'slow'
  | 'silence'
  | 'polymorph';

export type SkillVisualKind =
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

export interface WikiSkillCombatFormula {
  slot: 'P' | '1' | '2' | '3' | 'R';
  nameVi: string;
  baseDmgMin: number;
  baseDmgMax: number;
  adRatio: number;
  bonusAdRatio: number;
  apRatio: number;
  maxHpRatio: number;
  damageType: 'physical' | 'magic' | 'true' | 'mixed';
  cooldownSec: number;
  range: number;
  isAoe: boolean;
  ccType?: WikiSkillCcType | null;
  ccDurSec?: number;
  healBase?: number;
  healRatio?: number;
  shieldBase?: number;
  shieldRatio?: number;
  hasDash?: boolean;
  grantsUndying?: boolean;
  grantsUntargetable?: boolean;
  pullsTarget?: boolean;
  visualKind: SkillVisualKind;
}

export interface WikiChampionMechanics {
  championId: string;
  baseStats: {
    hp: number;
    ad: number;
    armor: number;
    mr: number;
    moveSpeed: number;
  };
  fullStats?: WikiChampionFullStats;
  loadouts?: WikiChampionLoadout[];
  skillKits?: WikiSkillCombatFormula[];
  abilities: WikiAbilityScaling[];
  patchHistory: WikiPatchEntry[];
  offMetaHintsVi: string[];
  sourceUrl: string;
}

export interface MechanicsWikiData {
  patch: string;
  updatedAt: string;
  champions: Record<string, WikiChampionMechanics>;
}

export type SkillRoleTagVi =
  | 'Nội tại'
  | 'Sát thương chính'
  | 'Khống chế'
  | 'Cơ động'
  | 'Hồi phục'
  | 'Phòng thủ'
  | 'Hỗ trợ';

export interface QuickGuideSkill {
  slot: 'P' | '1' | '2' | '3' | 'R';
  nameVi: string;
  iconUrl?: string;
  roleTagVi: SkillRoleTagVi;
  plainSummaryVi: string;
}

export interface QuickGuideCombo {
  titleVi: string;
  stepsVi: string[];
  noteVi: string;
}

export interface ChampionQuickGuide {
  championId: string;
  summaryVi: string;
  difficulty: DifficultyLevel;
  bestLanes: LaneId[];
  skills: QuickGuideSkill[];
  combos: QuickGuideCombo[];
  skillOrder: ('1' | '2' | '3')[];
  spellIds: [string, string];
  phasesVi: {
    early: string[];
    mid: string[];
    late: string[];
  };
  commonMistakesVi: string[];
  sourceQuality: 'curated' | 'generated';
  missingExternalSources?: SourceId[];
}

export interface QuickGuidesData {
  patch: string;
  updatedAt: string;
  guides: Record<string, ChampionQuickGuide>;
}

export interface PersonalPlaybook {
  id: string;
  championId: string;
  titleVi: string;
  playstyleTrack: PlaystyleTrack;
  lane: LaneId;
  itemIds: string[];
  bootId?: string;
  enchantId?: string;
  keystoneId?: string;
  primaryRuneIds?: string[];
  secondaryRuneId?: string;
  spellIds?: [string, string];
  tagsVi: string[];
  notesVi: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersonalGuideOverride {
  championId: string;
  summaryVi?: string;
  customNotesVi?: string;
  combos?: QuickGuideCombo[];
  commonMistakesVi?: string[];
  updatedAt: string;
}

export interface PersonalLabState {
  playbooks: PersonalPlaybook[];
  guideOverrides: Record<string, PersonalGuideOverride>;
}

export interface PersonalBackupPayload {
  version: 1;
  exportedAt: string;
  playbooks: PersonalPlaybook[];
  guideOverrides: Record<string, PersonalGuideOverride>;
}

export interface SourceSyncRecord {
  source: SourceId;
  labelVi: string;
  status: 'success' | 'error' | 'idle';
  updatedAt: string | null;
  itemCount: number;
  messageVi: string;
}

export interface SyncStatusData {
  patch: string;
  lastRunAt: string;
  sources: Record<SourceId, SourceSyncRecord>;
}

export type { MatchupsData } from './matchups.ts';
