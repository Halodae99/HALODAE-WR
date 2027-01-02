import type { ThreatTag } from './index.ts';
import type { ItemFingerprintTier } from './scanner.ts';

export type EncyclopediaItemGroup =
  | 'physical'
  | 'magic'
  | 'defense'
  | 'support'
  | 'boots_enchant';

export type WrMetaItemCategory =
  | 'fighter'
  | 'assassin'
  | 'marksman'
  | 'magic'
  | 'defense'
  | 'support'
  | 'boots_t2'
  | 'boots_t3'
  | 'mid_tier'
  | 'basic';

export type ItemGameMode = 'ranked' | 'aram';

export interface EncyclopediaItem {
  itemId: string;
  nameVi: string;
  nameEn?: string;
  iconUrl: string;
  cost: number;
  tier: ItemFingerprintTier;
  group: EncyclopediaItemGroup;
  wrmetaCategory?: WrMetaItemCategory;
  wrmetaCategories?: WrMetaItemCategory[];
  tone?: string;
  gameModes: ItemGameMode[];
  aramExclusive?: boolean;
  statsSummaryVi: string;
  counterTipVi?: string;
  enemyThreatSignals: ThreatTag[];
  buildFromIds: string[];
  buildsIntoIds: string[];
  combineCost?: number;
  passivesVi: string[];
  wrmetaFormulaVi?: string;
  wrmetaTipsVi?: string;
}

export interface EncyclopediaItemEntry {
  id?: string;
  itemId?: string;
  nameVi: string;
  nameEn?: string;
  iconUrl: string;
  cost: number;
  tier?: ItemFingerprintTier | string;
  group?: EncyclopediaItemGroup | string;
  wrmetaCategory?: WrMetaItemCategory;
  wrmetaCategories?: WrMetaItemCategory[];
  tone?: string;
  gameModes?: ItemGameMode[];
  aramExclusive?: boolean;
  statsSummaryVi: string;
  counterTipVi?: string;
  enemyThreatSignals?: ThreatTag[];
  buildFromIds: string[];
  buildsIntoIds: string[];
  combineCost?: number;
  passivesVi: string[];
  wrmetaFormulaVi?: string;
  wrmetaTipsVi?: string;
}

export type EncyclopediaRuneTree =
  | 'keystone'
  | 'domination'
  | 'precision'
  | 'resolve'
  | 'inspiration';

export interface EncyclopediaRune {
  id: string;
  cnId?: string;
  nameVi: string;
  iconUrl: string;
  tree: EncyclopediaRuneTree;
  slotLabelVi: string;
  summaryVi: string;
  detailVi: string;
  wrmetaFormulaVi?: string;
}

export interface EncyclopediaSpell {
  id: string;
  cnId?: string;
  nameVi: string;
  iconUrl: string;
  cooldownSec: number;
  modesVi: string;
  summaryVi: string;
  whenToPickVi: string;
}

export interface GameBasicsCard {
  titleVi: string;
  badgeVi?: string;
  summaryVi: string;
  bulletsVi: string[];
}

export interface GameBasicsSection {
  id: string;
  titleVi: string;
  subtitleVi: string;
  cards: GameBasicsCard[];
}

export interface EncyclopediaTrinketEntry {
  id: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  cooldownVi: string;
  descriptionVi: string;
}

export interface GameEncyclopediaData {
  version: 1;
  patch: string;
  updatedAt: string;
  items: EncyclopediaItem[];
  runes: EncyclopediaRune[];
  spells: EncyclopediaSpell[];
  trinkets?: EncyclopediaTrinketEntry[];
  basics: GameBasicsSection[];
}
