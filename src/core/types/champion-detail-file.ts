export interface ChampionDetailItemRef {
  itemId?: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  tierTag?: 'T3';
  cost?: number;
  shortEffectVi?: string;
  statsVi?: string[];
  passiveVi?: string;
  tipsVi?: string;
  alternatives?: ChampionDetailItemRef[];
}

export interface ChampionDetailRuneRef {
  runeId?: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  slotKind: 'keystone' | 'primary' | 'secondary';
  treeVi?: string;
  shortTagVi?: string;
  shortDescVi?: string;
  detailDescVi?: string;
  tipsVi?: string;
  alternatives?: ChampionDetailRuneRef[];
}

export interface ChampionDetailSpellRef {
  spellId?: string;
  nameVi: string;
  nameEn: string;
  iconUrl: string;
  cooldownText?: string;
  descriptionVi?: string;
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
  tipsVi?: string[];
  posterUrl?: string;
  videoUrl?: string;
}

export interface ChampionDetailCounterItemGroup {
  groupKeyEn: string;
  groupTitleVi: string;
  groupDescVi?: string;
  items: ChampionDetailItemRef[];
}

export interface ChampionDetailMatchupCounts {
  minor: number;
  even: number;
  major: number;
  extreme: number;
  low: number;
  ok: number;
  strong: number;
  ideal: number;
}

export interface ChampionDetailComboEntry {
  tierVi: string;
  titleVi: string;
  steps: string[];
  stepIcons?: string[];
  introVi: string;
  detailVi: string;
  videoUrl?: string;
  posterUrl?: string;
}

export interface ChampionDetailTipsSection {
  indexLabel: string;
  titleVi: string;
  bulletsVi: string[];
}

export interface ChampionDetailDnaStat {
  keyEn: string;
  labelVi: string;
  baseVal: number;
  perLvl: number;
  suffix?: string;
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

export interface ChampionDetailHeroMetaStats {
  tier: string;
  winRateText: string;
  pickRateText: string;
  banRateText: string;
  trendText: string;
  championScoreText: string;
  rankLabelVi?: string;
}

export interface ChampionDetailRoleBuildVariant {
  laneId: 'baron' | 'jungle' | 'mid' | 'dragon' | 'support';
  laneTitleVi: string;
  itemStartTipVi?: string;
  itemCoreTipVi?: string;
  runeIntroVi?: string;
  summonerSpells: ChampionDetailSpellRef[];
  startItems: ChampionDetailItemRef[];
  coreItems: ChampionDetailItemRef[];
  boots: ChampionDetailItemRef[];
  exampleFullBuild: ChampionDetailItemRef[];
  situationalItems: ChampionDetailItemRef[];
  runes: ChampionDetailRuneRef[];
  skillOrderMax?: Array<'1' | '2' | '3'>;
  levelGrid?: Record<'1' | '2' | '3' | 'R', number[]>;
}

export interface ChampionDetailProPhaseBlock {
  phase: 'early' | 'mid' | 'late';
  ratingVi: 'MẠNH' | 'TRUNG BÌNH' | 'YẾU';
  paragraphsVi: string[];
}

export interface ChampionDetailProJungleRoute {
  titleVi: string;
  summaryVi: string;
  stepsVi: string[];
}

export interface ChampionDetailProJunglePath {
  routes: ChampionDetailProJungleRoute[];
  tipsVi: string[];
}

export interface ChampionDetailWrMetaBlock {
  laneTitleVi: string;
  roleBuilds?: Partial<
    Record<'baron' | 'jungle' | 'mid' | 'dragon' | 'support', ChampionDetailRoleBuildVariant>
  >;
  gamePlanVi?: ChampionDetailProPhaseBlock[];
  powerSpikesVi?: ChampionDetailProPhaseBlock[];
  junglePathVi?: ChampionDetailProJunglePath;
  heroSplashUrl?: string;
  heroRolesVi?: string[];
  heroMetaStats?: ChampionDetailHeroMetaStats;
  wrmetaPatchLabel?: string;
  updatedDateVi?: string;
  matchupAvatarMap?: Record<string, string>;
  itemStartTipVi?: string;
  itemCoreTipVi?: string;
  runeIntroVi?: string;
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
  dnaStats?: ChampionDetailDnaStat[];
  abilities: ChampionDetailAbilityWr[];
  counterItemGroups: ChampionDetailCounterItemGroup[];
  publicMatchups: {
    minorThreats: string[];
    evenMatchups: string[];
    synergiesLow: string[];
    synergiesOk: string[];
    counts?: ChampionDetailMatchupCounts;
  };
  combos?: ChampionDetailComboEntry[];
  tipsSections?: ChampionDetailTipsSection[];
  strengthsVi?: string[];
  weaknessesVi?: string[];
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
