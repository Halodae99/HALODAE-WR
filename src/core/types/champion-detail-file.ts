export interface ChampionDetailItemRef {
  itemId?: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  tierTag?: 'T3';
}

export interface ChampionDetailRuneRef {
  runeId?: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  slotKind: 'keystone' | 'primary' | 'secondary';
  treeVi?: string;
}

export interface ChampionDetailSpellRef {
  spellId?: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
}

export interface ChampionDetailCommunityBuild {
  titleVi: string;
  fullBuild: ChampionDetailItemRef[];
  runes: ChampionDetailRuneRef[];
  summonerSpells: ChampionDetailSpellRef[];
}

export interface ChampionDetailAbilityWr {
  slot: 'P' | '1' | '2' | '3' | 'R';
  keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R';
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  tagsVi: string[];
  cooldownText: string;
  costText?: string;
  wrStatsLineVi: string;
  descriptionVi: string;
}

export interface ChampionDetailCounterItemGroup {
  groupKeyEn: string;
  groupTitleVi: string;
  items: ChampionDetailItemRef[];
}

export interface ChampionDetailPatchSection {
  headingVi: string;
  linesVi: string[];
}

export interface ChampionDetailPatchEntry {
  patch: string;
  dateText: string;
  changeType: 'buff' | 'nerf' | 'adjust' | 'rework';
  sections: ChampionDetailPatchSection[];
}

export interface ChampionDetailWrMetaBlock {
  laneTitleVi: string;
  summonerSpells: ChampionDetailSpellRef[];
  startItems: ChampionDetailItemRef[];
  coreItems: ChampionDetailItemRef[];
  boots: ChampionDetailItemRef[];
  exampleFullBuild: ChampionDetailItemRef[];
  situationalItems: ChampionDetailItemRef[];
  runes: ChampionDetailRuneRef[];
  communityBuilds: ChampionDetailCommunityBuild[];
  skillOrderMax: Array<'1' | '2' | '3'>;
  levelGrid: Record<'1' | '2' | '3' | 'R', number[]>;
  dnaRatings: {
    damage: number;
    toughness: number;
    utility: number;
    difficulty: number;
  };
  abilities: ChampionDetailAbilityWr[];
  counterItemGroups: ChampionDetailCounterItemGroup[];
  publicMatchups: {
    minorThreats: string[];
    evenMatchups: string[];
    synergiesLow: string[];
    synergiesOk: string[];
  };
  patchChanges: ChampionDetailPatchEntry[];
}

export interface ChampionDetailWrChinaGuideBlock {
  available: boolean;
  introVi: string;
  strengthsVi: string[];
  weaknessesVi: string[];
  combosVi: string[];
  skillOrderNoteVi: string;
  earlyGameVi: string[];
  midLateGameVi: string[];
  proTipsVi: string[];
}

export interface ChampionDetailFile {
  championId: string;
  patch: string;
  fetchedAt: string;
  sources: {
    wrmetaUrl: string;
    wrchinaGuideUrl: string;
  };
  wrmeta: ChampionDetailWrMetaBlock;
  wrchinaGuide: ChampionDetailWrChinaGuideBlock;
}

export interface ChampionDetailIndexEntry {
  championId: string;
  batch: number;
  fetchedAt: string;
  wrmetaUrl: string;
  wrchinaGuideUrl: string;
  hasWrChinaGuide: boolean;
}

export interface ChampionDetailIndex {
  updatedAt: string;
  totalCompleted: number;
  champions: Record<string, ChampionDetailIndexEntry>;
}
