import type { LaneId, MetaTierGrade, RankTierId } from '../types/index.ts';

export interface WrMetaStatRow {
  championId: string;
  name: string;
  lane: LaneId | 'all';
  tier: MetaTierGrade;
  winRate: number;
  pickRate: number;
  banRate: number;
  trend: number;
  score: number;
  icon: string;
}

export interface WrMetaTierCard {
  championId: string;
  name: string;
  lane: LaneId | 'all';
  winRate: number;
  pickRate: number;
  banRate: number;
  trend: number;
  score: number;
  icon: string;
}

export type WrMetaTierBucket = Record<'S+' | 'S' | 'A' | 'B', WrMetaTierCard[]>;

export interface WrMetaShiftItem {
  championId: string;
  name: string;
  lane: LaneId | 'all';
  tier: MetaTierGrade;
  previousTier: string;
  position: number | null;
  previousPosition: number | null;
  positionDelta: number | null;
  tierDelta: number | null;
  winRate: number;
  pickRate: number;
  banRate: number;
  winDelta: number | null;
  trend: number;
  kind: 'up' | 'down' | 'stable' | 'new' | 'dropped';
  icon: string;
}

export interface WrMetaShiftLaneData {
  counts: {
    up: number;
    down: number;
    stable: number;
    new: number;
    dropped: number;
  };
  lists: {
    up: WrMetaShiftItem[];
    down: WrMetaShiftItem[];
    stable: WrMetaShiftItem[];
    new: WrMetaShiftItem[];
    dropped: WrMetaShiftItem[];
  };
}

export interface WrMetaTopMetaItem {
  championId: string;
  name: string;
  lane: LaneId;
  tier: MetaTierGrade;
  presence: number;
  score: number;
  vol: number;
  trend: number;
  icon: string;
}

export interface WrMetaTrendPoint {
  day: string;
  win: number;
  pick: number;
  ban: number;
}

export interface WrMetaTrendSeries {
  championId: string;
  name: string;
  icon: string;
  isDefault: boolean;
  points: WrMetaTrendPoint[];
}

export interface WrMetaTrendMover {
  championId: string;
  name: string;
  icon: string;
  current: number;
  delta: number;
}

export interface WrMetaTrendPeriodData {
  start: string;
  end: string;
  recordedDays: number;
  markers: Array<{ date: string; code: string }>;
  series: WrMetaTrendSeries[];
  gainers: WrMetaTrendMover[];
  drops: WrMetaTrendMover[];
  pickRisers: WrMetaTrendMover[];
}

export interface WrMetaRankedData {
  source: string;
  patch: string;
  updated: string;
  latestDate: string;
  previousDate: string;
  statistics: Record<RankTierId, WrMetaStatRow[]>;
  metaGrid: Record<RankTierId, Record<string, WrMetaTierBucket>>;
  metaShift: {
    latestDate: string;
    previousDate: string;
    byRank: Record<RankTierId, Record<string, WrMetaShiftLaneData>>;
  };
  topMeta: Record<'7' | '30', Record<RankTierId, Record<LaneId, { top: WrMetaTopMetaItem[]; out: WrMetaTopMetaItem[] }>>>;
  trendsByLane: Record<LaneId, Record<'30' | '60' | '90', WrMetaTrendPeriodData>>;
}

export interface WrMetaHistory30dData {
  patch: string;
  dates: string[];
  markers: Array<{ date: string; code: string }>;
  series: Record<string, Array<[number, number, number] | null>>;
}

export interface Draft5PillarItem {
  id: 'tier_strength' | 'role_coverage' | 'counters' | 'synergies' | 'draft_traits';
  labelVi: string;
  maxPoints: number;
  teamAPoints: number;
  teamBPoints: number;
  noteVi: string;
}

export interface Draft5PillarResult {
  teamATotal: number;
  teamBTotal: number;
  maxTotal: 140;
  favored: 'teamA' | 'teamB' | 'even';
  pillars: Draft5PillarItem[];
  summaryVi: string;
}

export interface DraftProReport {
  teamAScore100: number;
  teamBScore100: number;
  delta100: number;
  favored: 'teamA' | 'teamB' | 'even';
  summaryVi: string;
  pillars100: Array<{
    id: Draft5PillarItem['id'];
    labelVi: string;
    teamA: number;
    teamB: number;
    noteVi: string;
  }>;
  tierProfile: {
    teamA: Record<'S+' | 'S' | 'A' | 'B', number>;
    teamB: Record<'S+' | 'S' | 'A' | 'B', number>;
  };
  roleCoverage: Array<{
    lane: LaneId;
    teamACovered: boolean;
    teamBCovered: boolean;
  }>;
  counterSignals: Array<{
    winnerId: string;
    loserId: string;
    winnerTeam: 'teamA' | 'teamB';
    severity: 'CỰC MẠNH' | 'LỚN';
  }>;
  synergySignals: Array<{
    champ1Id: string;
    champ2Id: string;
    team: 'teamA' | 'teamB';
    strength: 'LÝ TƯỞNG' | 'MẠNH';
  }>;
  draftTraitSignals: Array<{
    labelVi: string;
    teamA: number;
    teamB: number;
  }>;
}
