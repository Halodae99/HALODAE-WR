import type { ThreatTag } from './index.ts';
import type { ItemFingerprintTier } from './scanner.ts';

export type EncyclopediaItemGroup =
  | 'physical'
  | 'magic'
  | 'defense'
  | 'support'
  | 'boots_enchant';

export type ItemGameMode = 'ranked' | 'aram';

export interface EncyclopediaItem {
  itemId: string;
  nameVi: string;
  iconUrl: string;
  cost: number;
  tier: ItemFingerprintTier;
  group: EncyclopediaItemGroup;
  gameModes: ItemGameMode[];
  aramExclusive?: boolean;
  statsSummaryVi: string;
  counterTipVi?: string;
  enemyThreatSignals: ThreatTag[];
  buildFromIds: string[];
  buildsIntoIds: string[];
  combineCost?: number;
  passivesVi: string[];
}

export interface EncyclopediaItemEntry {
  id?: string;
  itemId?: string;
  nameVi: string;
  iconUrl: string;
  cost: number;
  tier?: ItemFingerprintTier | string;
  group?: EncyclopediaItemGroup | string;
  gameModes?: ItemGameMode[];
  aramExclusive?: boolean;
  statsSummaryVi: string;
  counterTipVi?: string;
  enemyThreatSignals?: ThreatTag[];
  buildFromIds: string[];
  buildsIntoIds: string[];
  combineCost?: number;
  passivesVi: string[];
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

export interface GameEncyclopediaData {
  version: 1;
  patch: string;
  updatedAt: string;
  items: EncyclopediaItem[];
  runes: EncyclopediaRune[];
  spells: EncyclopediaSpell[];
  basics: GameBasicsSection[];
}
