import type {
  BuildsWrMetaData,
  Champion,
  LaneId,
  MechanicsWikiData,
  MetaCnData,
  MetaStatRow,
  PersonalPlaybook,
  PlaystyleTrack,
  RankTierId,
} from '../types/index.ts';

export interface StandardMetaQuery {
  lane?: LaneId | 'all';
  rankTier: RankTierId;
  sortBy?: 'winRate' | 'pickRate' | 'banRate' | 'strengthScore';
}

export interface HiddenGemFilterOptions {
  lane?: LaneId | 'all';
  rankTier: RankTierId;
  minWinRate?: number;
  maxPickRate?: number;
}

export interface MetaAnalysisRow {
  champion: Champion;
  stat: MetaStatRow;
  playstyleTrack: PlaystyleTrack;
  trendDeltaWinRate: number;
  isOffRole: boolean;
  badgesVi: string[];
}

export interface MetaFilterResult {
  rows: MetaAnalysisRow[];
  isEmpty: boolean;
  emptyMessageVi?: string;
}

export interface ChampionTwoTrackComparison {
  champion: Champion;
  standardMeta: {
    statsByLane: MetaStatRow[];
    build: BuildsWrMetaData['builds'][string] | null;
    missingSources: ('wrmeta' | 'wiki')[];
  };
  offMetaViable: {
    offRoleStats: MetaStatRow[];
    wikiHintsVi: string[];
    personalOffMetaPlaybooks: PersonalPlaybook[];
    hasOffMetaPlaybook: boolean;
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function computeTrendDeltaWinRate(stat: MetaStatRow, metaCn: MetaCnData): number {
  if (metaCn.history.length >= 2) {
    const sorted = [...metaCn.history].sort((a, b) => a.date.localeCompare(b.date));
    const prev = sorted[sorted.length - 2];
    const latest = sorted[sorted.length - 1];
    const prevRow = prev.rows.find(
      (r) =>
        r.championId === stat.championId &&
        r.lane === stat.lane &&
        r.rankTier === stat.rankTier,
    );
    const latestRow = latest.rows.find(
      (r) =>
        r.championId === stat.championId &&
        r.lane === stat.lane &&
        r.rankTier === stat.rankTier,
    );
    if (prevRow && latestRow) {
      return round2(latestRow.winRate - prevRow.winRate);
    }
  }
  return round2(stat.dailyWinRateDelta);
}

function toChampionMap(champions: Champion[]): Map<string, Champion> {
  return new Map(champions.map((c) => [c.id, c]));
}

export function queryStandardMeta(
  champions: Champion[],
  metaCn: MetaCnData,
  query: StandardMetaQuery,
): MetaFilterResult {
  const champMap = toChampionMap(champions);
  const sortBy = query.sortBy ?? 'strengthScore';

  const rows: MetaAnalysisRow[] = metaCn.rows
    .filter((row) => {
      if (row.rankTier !== query.rankTier) return false;
      if (query.lane && query.lane !== 'all' && row.lane !== query.lane) return false;
      return champMap.has(row.championId);
    })
    .map((stat) => {
      const champion = champMap.get(stat.championId)!;
      const isOffRole = !champion.primaryLanes.includes(stat.lane);
      const trendDeltaWinRate = computeTrendDeltaWinRate(stat, metaCn);
      const badgesVi: string[] = ['Chuẩn Meta'];
      if (stat.tier === 'S+' || stat.tier === 'S') badgesVi.push(`Hạng ${stat.tier}`);
      if (trendDeltaWinRate >= 1.0) badgesVi.push('Đang tăng mạnh');
      return {
        champion,
        stat,
        playstyleTrack: 'standard_meta' as const,
        trendDeltaWinRate,
        isOffRole,
        badgesVi,
      };
    })
    .sort((a, b) => b.stat[sortBy] - a.stat[sortBy]);

  return {
    rows,
    isEmpty: rows.length === 0,
    ...(rows.length === 0
      ? { emptyMessageVi: 'Không tìm thấy tướng nào khớp bộ lọc Chuẩn Meta hiện tại.' }
      : {}),
  };
}

export function findHiddenGems(
  champions: Champion[],
  metaCn: MetaCnData,
  options: HiddenGemFilterOptions,
): MetaFilterResult {
  const champMap = toChampionMap(champions);
  const minWinRate = options.minWinRate ?? 51.5;
  const maxPickRate = options.maxPickRate ?? 4.0;

  const rows: MetaAnalysisRow[] = metaCn.rows
    .filter((row) => {
      if (row.rankTier !== options.rankTier) return false;
      if (options.lane && options.lane !== 'all' && row.lane !== options.lane) return false;
      if (row.winRate < minWinRate || row.pickRate > maxPickRate) return false;
      return champMap.has(row.championId);
    })
    .map((stat) => {
      const champion = champMap.get(stat.championId)!;
      const isOffRole = !champion.primaryLanes.includes(stat.lane);
      const trendDeltaWinRate = computeTrendDeltaWinRate(stat, metaCn);
      const badgesVi: string[] = ['Ngọc thô ẩn giấu'];
      if (isOffRole) badgesVi.push('Đi trái đường hiệu quả');
      return {
        champion,
        stat,
        playstyleTrack: 'off_meta_viable' as const,
        trendDeltaWinRate,
        isOffRole,
        badgesVi,
      };
    })
    .sort((a, b) => b.stat.winRate - a.stat.winRate);

  return {
    rows,
    isEmpty: rows.length === 0,
    ...(rows.length === 0
      ? {
          emptyMessageVi:
            'Không có tướng nào thỏa mãn ngưỡng Ngọc thô ẩn giấu hiện tại — hãy nhấn Đặt lại ngưỡng mặc định.',
        }
      : {}),
  };
}

export function findOffRolePicks(
  champions: Champion[],
  metaCn: MetaCnData,
  rankTier: RankTierId,
  minWinRate = 50.0,
): MetaFilterResult {
  const champMap = toChampionMap(champions);

  const rows: MetaAnalysisRow[] = metaCn.rows
    .filter((row) => {
      if (row.rankTier !== rankTier) return false;
      if (row.winRate < minWinRate) return false;
      const champ = champMap.get(row.championId);
      if (!champ) return false;
      return !champ.primaryLanes.includes(row.lane);
    })
    .map((stat) => {
      const champion = champMap.get(stat.championId)!;
      const trendDeltaWinRate = computeTrendDeltaWinRate(stat, metaCn);
      return {
        champion,
        stat,
        playstyleTrack: 'off_meta_viable' as const,
        trendDeltaWinRate,
        isOffRole: true,
        badgesVi: ['Đi trái đường hiệu quả', 'Hay nhưng Độc lạ'],
      };
    })
    .sort((a, b) => b.stat.winRate - a.stat.winRate);

  return {
    rows,
    isEmpty: rows.length === 0,
    ...(rows.length === 0
      ? { emptyMessageVi: 'Hiện chưa ghi nhận tướng đi trái đường nào đạt ngưỡng tỉ lệ thắng này.' }
      : {}),
  };
}

export function findRisingTrends(
  champions: Champion[],
  metaCn: MetaCnData,
  rankTier: RankTierId,
  lane: LaneId | 'all' = 'all',
): MetaFilterResult {
  const champMap = toChampionMap(champions);

  const rows: MetaAnalysisRow[] = metaCn.rows
    .filter((row) => {
      if (row.rankTier !== rankTier) return false;
      if (lane !== 'all' && row.lane !== lane) return false;
      return champMap.has(row.championId);
    })
    .map((stat) => {
      const champion = champMap.get(stat.championId)!;
      const isOffRole = !champion.primaryLanes.includes(stat.lane);
      const trendDeltaWinRate = computeTrendDeltaWinRate(stat, metaCn);
      return {
        champion,
        stat,
        playstyleTrack: 'off_meta_viable' as const,
        trendDeltaWinRate,
        isOffRole,
        badgesVi: [trendDeltaWinRate > 0 ? `Tăng +${trendDeltaWinRate}% WR` : 'Đang biến động'],
      };
    })
    .sort((a, b) => b.trendDeltaWinRate - a.trendDeltaWinRate);

  return {
    rows,
    isEmpty: rows.length === 0,
    ...(rows.length === 0
      ? { emptyMessageVi: 'Chưa có dữ liệu xu hướng biến động cho bộ lọc này.' }
      : {}),
  };
}

export function buildChampionTwoTrackComparison(params: {
  champion: Champion;
  metaCn: MetaCnData;
  builds: BuildsWrMetaData;
  mechanics: MechanicsWikiData;
  personalPlaybooks: PersonalPlaybook[];
}): ChampionTwoTrackComparison {
  const { champion, metaCn, builds, mechanics, personalPlaybooks } = params;

  const statsByLane = metaCn.rows.filter((r) => r.championId === champion.id);
  const offRoleStats = statsByLane.filter((r) => !champion.primaryLanes.includes(r.lane));

  const build = builds.builds[champion.id] ?? null;
  const wiki = mechanics.champions[champion.id] ?? null;

  const missingSources: ('wrmeta' | 'wiki')[] = [];
  if (!build) missingSources.push('wrmeta');
  if (!wiki) missingSources.push('wiki');

  const wikiHintsVi =
    wiki?.offMetaHintsVi && wiki.offMetaHintsVi.length > 0
      ? wiki.offMetaHintsVi
      : [
          `Gợi mở nghiên cứu: Kiểm tra tỉ lệ sát thương phụ hoặc khả năng đi đường phụ của ${champion.nameVi} để thử nghiệm hướng lên đồ khác với build chuẩn.`,
        ];

  const personalOffMetaPlaybooks = personalPlaybooks.filter(
    (p) => p.championId === champion.id && p.playstyleTrack === 'off_meta_viable',
  );

  return {
    champion,
    standardMeta: {
      statsByLane,
      build,
      missingSources,
    },
    offMetaViable: {
      offRoleStats,
      wikiHintsVi,
      personalOffMetaPlaybooks,
      hasOffMetaPlaybook: personalOffMetaPlaybooks.length > 0,
    },
  };
}
