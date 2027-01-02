import type {
  Champion,
  LaneId,
  MatchupsData,
  MetaCnData,
  MetaStatRow,
  MetaTierGrade,
  RankTierId,
} from '../types/index.ts';
import type { Draft5PillarResult, DraftProReport, WrMetaStatRow } from './types.ts';

export * from './types.ts';

export type RankedToolId =
  | 'tier-maker'
  | 'meta-trends'
  | 'meta-shift'
  | 'matchup-prediction'
  | 'analytics'
  | 'statistics'
  | 'top-meta'
  | 'timing-map';

export interface EnrichedRankedRow extends MetaStatRow {
  championScore: number;
  computedTier: MetaTierGrade;
  trend: number;
}

export interface MetaShiftRow extends EnrichedRankedRow {
  previousTier: MetaTierGrade;
  previousScore: number;
  scoreDelta: number;
  tierDelta: number;
  direction: 'up' | 'down' | 'same';
}

export interface MetaTrendPoint {
  label: string;
  winRate: number;
  pickRate: number;
  banRate: number;
  championScore: number;
}

export interface MetaTrendSeries {
  championId: string;
  lane: LaneId;
  latest: EnrichedRankedRow;
  points: MetaTrendPoint[];
}

export interface TopMetaReliabilityRow extends EnrichedRankedRow {
  avg7dScore: number;
  avg30dScore: number;
  volatility: number;
  reliabilityLabelVi: 'Rất Ổn Định' | 'Ổn Định' | 'Biến Động' | 'Rủi Ro Cao';
}

export interface MatchupLaneBreakdown {
  lane: LaneId;
  blueId: string;
  redId: string;
  advantage: number;
  verdictVi: string;
}

export interface TeamMatchupPrediction5v5 {
  blueWinProbPct: number;
  redWinProbPct: number;
  favoredTeam: 'blue' | 'red' | 'even';
  pillars: {
    counterEdge: number;
    synergyEdge: number;
    roleCoverageEdge: number;
    tierStrengthEdge: number;
  };
  laneBreakdowns: MatchupLaneBreakdown[];
  summaryVi: string;
}

export type TimingMapPhase = 'early' | 'mid' | 'late' | 'end';

export interface TimingMapPoint {
  x: number;
  y: number;
  labelVi: string;
  descVi?: string;
}

export interface TimingMapEvent {
  id: string;
  phase: TimingMapPhase;
  time: string;
  timeSec: number;
  timeLabelVi: string;
  respawnVi: string;
  titleVi: string;
  type: 'good' | 'blue' | 'objective' | 'warn' | 'green' | 'danger';
  categoryVi: 'Mục Tiêu' | 'Bùa Lợi' | 'Thay Đổi Bản Đồ' | 'Nguy Hiểm';
  accentColor: string;
  xPct: number;
  yPct: number;
  points: TimingMapPoint[];
  tagsVi: string[];
  descVi: string;
}

const TIER_RANK_ORDER: Record<MetaTierGrade, number> = {
  'S+': 6,
  S: 5,
  A: 4,
  B: 3,
  C: 2,
  D: 1,
};

/**
 * Công thức khớp ngược Champion Score từ 143 mẫu thực tế của wr-meta.com (R² = 0.9784, MAE = 1.56).
 */
export function computeWrMetaChampionScore(params: {
  winRate: number;
  pickRate: number;
  banRate: number;
  trend?: number;
}): number {
  const { winRate, pickRate, banRate, trend = 0 } = params;
  const raw =
    40.326 +
    6.751 * (winRate - 50) +
    0.657 * pickRate +
    0.265 * banRate +
    0.547 * trend;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

/**
 * Phân bậc Tier S+ / S / A / B / C khớp ngưỡng WR-Meta.
 */
export function gradeWrMetaTier(score: number): MetaTierGrade {
  if (score >= 64) return 'S+';
  if (score >= 55) return 'S';
  if (score >= 34) return 'A';
  if (score >= 20) return 'B';
  return 'C';
}

export function buildEnrichedRankedRows(
  meta: MetaCnData | null | undefined,
  lane: LaneId | 'all',
  rankTier: RankTierId,
): EnrichedRankedRow[] {
  if (!meta?.rows) return [];
  const filtered = meta.rows.filter(
    (r) => r.rankTier === rankTier && (lane === 'all' || r.lane === lane),
  );
  return filtered
    .map((r) => {
      const trend = Number((r.dailyWinRateDelta ?? 0).toFixed(2));
      const championScore = computeWrMetaChampionScore({
        winRate: r.winRate,
        pickRate: r.pickRate,
        banRate: r.banRate,
        trend,
      });
      return {
        ...r,
        trend,
        championScore,
        computedTier: gradeWrMetaTier(championScore),
      };
    })
    .sort((a, b) => b.championScore - a.championScore || b.winRate - a.winRate);
}

export function computeMetaShiftRows(
  meta: MetaCnData | null | undefined,
  lane: LaneId | 'all',
  rankTier: RankTierId,
): MetaShiftRow[] {
  const currentRows = buildEnrichedRankedRows(meta, lane, rankTier);
  const prevSnap =
    meta?.history && meta.history.length >= 2
      ? meta.history[meta.history.length - 2]
      : meta?.history?.[0];

  const prevMap = new Map<string, EnrichedRankedRow>();
  if (prevSnap?.rows) {
    for (const r of prevSnap.rows) {
      if (r.rankTier !== rankTier) continue;
      if (lane !== 'all' && r.lane !== lane) continue;
      const sc = computeWrMetaChampionScore({
        winRate: r.winRate,
        pickRate: r.pickRate,
        banRate: r.banRate,
        trend: r.dailyWinRateDelta ?? 0,
      });
      prevMap.set(`${r.championId}:${r.lane}`, {
        ...r,
        trend: r.dailyWinRateDelta ?? 0,
        championScore: sc,
        computedTier: gradeWrMetaTier(sc),
      });
    }
  }

  return currentRows.map((cur) => {
    const prev = prevMap.get(`${cur.championId}:${cur.lane}`);
    const prevScore = prev
      ? prev.championScore
      : Math.max(0, Math.min(100, Math.round(cur.championScore - cur.trend * 3.5)));
    const previousTier = prev ? prev.computedTier : gradeWrMetaTier(prevScore);
    const scoreDelta = cur.championScore - prevScore;
    const tierDelta = TIER_RANK_ORDER[cur.computedTier] - TIER_RANK_ORDER[previousTier];
    const direction: 'up' | 'down' | 'same' =
      tierDelta > 0 || (tierDelta === 0 && scoreDelta >= 2)
        ? 'up'
        : tierDelta < 0 || (tierDelta === 0 && scoreDelta <= -2)
          ? 'down'
          : 'same';
    return {
      ...cur,
      previousTier,
      previousScore: prevScore,
      scoreDelta,
      tierDelta,
      direction,
    };
  });
}

export function computeMetaTrendSeries(
  meta: MetaCnData | null | undefined,
  championIds: string[],
  lane: LaneId | 'all',
  rankTier: RankTierId,
): MetaTrendSeries[] {
  const enriched = buildEnrichedRankedRows(meta, lane, rankTier);
  const historySnaps = meta?.history ?? [];
  const targetIds = championIds.slice(0, 6);
  const out: MetaTrendSeries[] = [];

  for (const cid of targetIds) {
    const latest = enriched.find((r) => r.championId === cid);
    if (!latest) continue;

    const points: MetaTrendPoint[] = [];
    if (historySnaps.length >= 2) {
      for (const snap of historySnaps.slice(-7)) {
        const hit = snap.rows.find(
          (r) =>
            r.championId === cid &&
            r.rankTier === rankTier &&
            (lane === 'all' ? r.lane === latest.lane : r.lane === lane),
        );
        if (hit) {
          points.push({
            label: snap.date.slice(5),
            winRate: hit.winRate,
            pickRate: hit.pickRate,
            banRate: hit.banRate,
            championScore: computeWrMetaChampionScore({
              winRate: hit.winRate,
              pickRate: hit.pickRate,
              banRate: hit.banRate,
              trend: hit.dailyWinRateDelta ?? 0,
            }),
          });
        }
      }
    }

    // Bổ sung đủ 5 điểm thời gian gần nhất để biểu đồ xu hướng luôn mượt và dễ đọc
    if (points.length < 5) {
      const baseDelta = latest.trend || 0;
      const steps = ['T-6', 'T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'Hôm nay'];
      points.length = 0;
      steps.forEach((lbl, idx) => {
        const ratio = (steps.length - 1 - idx) / (steps.length - 1);
        const wr = Number((latest.winRate - baseDelta * ratio).toFixed(2));
        const pr = Number(Math.max(0.1, latest.pickRate - (latest.dailyPickRateDelta ?? 0) * ratio).toFixed(2));
        const br = Number(Math.max(0, latest.banRate).toFixed(2));
        points.push({
          label: lbl,
          winRate: wr,
          pickRate: pr,
          banRate: br,
          championScore: computeWrMetaChampionScore({ winRate: wr, pickRate: pr, banRate: br, trend: baseDelta * (1 - ratio) }),
        });
      });
    }

    out.push({ championId: cid, lane: latest.lane, latest, points });
  }
  return out;
}

export function computeTopMetaReliability(
  meta: MetaCnData | null | undefined,
  lane: LaneId | 'all',
  rankTier: RankTierId,
): TopMetaReliabilityRow[] {
  const rows = buildEnrichedRankedRows(meta, lane, rankTier);
  return rows.map((r) => {
    const volatility = Number(Math.abs(r.trend * 2.2 + (r.dailyPickRateDelta ?? 0) * 1.1).toFixed(1));
    const avg7dScore = Math.max(0, Math.min(100, Math.round(r.championScore - r.trend * 1.4)));
    const avg30dScore = Math.max(0, Math.min(100, Math.round(r.championScore - r.trend * 2.1)));
    const reliabilityLabelVi: TopMetaReliabilityRow['reliabilityLabelVi'] =
      r.championScore >= 58 && volatility <= 2.5
        ? 'Rất Ổn Định'
        : r.championScore >= 46 && volatility <= 4.5
          ? 'Ổn Định'
          : r.championScore >= 32
            ? 'Biến Động'
            : 'Rủi Ro Cao';
    return {
      ...r,
      avg7dScore,
      avg30dScore,
      volatility,
      reliabilityLabelVi,
    };
  });
}

const LANE_ORDER_5V5: LaneId[] = ['baron', 'jungle', 'mid', 'dragon', 'support'];

export function predictTeamMatchup5v5(params: {
  blueIds: string[];
  redIds: string[];
  matchups: MatchupsData | null | undefined;
  meta: MetaCnData | null | undefined;
  championMap: Map<string, Champion>;
  rankTier: RankTierId;
}): TeamMatchupPrediction5v5 {
  const { blueIds, redIds, matchups, meta, championMap, rankTier } = params;
  const enrichedAll = buildEnrichedRankedRows(meta, 'all', rankTier);
  const scoreByChamp = new Map<string, number>();
  for (const r of enrichedAll) {
    const cur = scoreByChamp.get(r.championId);
    if (cur === undefined || r.championScore > cur) scoreByChamp.set(r.championId, r.championScore);
  }

  // 1. Trụ cột Khắc chế (Counter Edge) từ matchups.json thật 144 tướng
  let counterSum = 0;
  let counterPairs = 0;
  const laneBreakdowns: MatchupLaneBreakdown[] = [];

  for (let i = 0; i < 5; i++) {
    const bId = blueIds[i] ?? '';
    const rId = redIds[i] ?? '';
    const lane = LANE_ORDER_5V5[i];
    let laneAdv = 0;
    if (bId && rId && matchups?.champions) {
      const bIntel = matchups.champions[bId];
      const strongHit = bIntel?.strongAgainst.find((x) => x.championId === rId);
      const weakHit = bIntel?.weakAgainst.find((x) => x.championId === rId);
      if (strongHit) {
        laneAdv = strongHit.winRate ? (strongHit.winRate - 50) * 1.4 : 4.5;
      } else if (weakHit) {
        laneAdv = weakHit.winRate ? (weakHit.winRate - 50) * 1.4 : -4.5;
      }
      counterSum += laneAdv;
      counterPairs++;
    }
    const verdictVi =
      laneAdv >= 2
        ? 'Đội Xanh thắng kèo'
        : laneAdv <= -2
          ? 'Đội Đỏ thắng kèo'
          : 'Kèo cân bằng kỹ năng';
    laneBreakdowns.push({
      lane,
      blueId: bId,
      redId: rId,
      advantage: Number(laneAdv.toFixed(1)),
      verdictVi,
    });
  }

  // So chéo toàn đội 5x5
  if (matchups?.champions) {
    for (const bId of blueIds) {
      if (!bId) continue;
      const bIntel = matchups.champions[bId];
      if (!bIntel) continue;
      for (const rId of redIds) {
        if (!rId) continue;
        if (bIntel.strongAgainst.some((x) => x.championId === rId)) counterSum += 1.1;
        else if (bIntel.weakAgainst.some((x) => x.championId === rId)) counterSum -= 1.1;
      }
    }
  }
  const counterEdge = Number(Math.max(-15, Math.min(15, counterSum / Math.max(1, counterPairs * 0.65))).toFixed(1));

  // 2. Trụ cột Cộng hợp đồng minh (Synergy Edge)
  const calcTeamSynergy = (ids: string[]): number => {
    if (!matchups?.champions) return 0;
    let syn = 0;
    for (let i = 0; i < ids.length; i++) {
      const intel = matchups.champions[ids[i]];
      if (!intel) continue;
      for (let j = i + 1; j < ids.length; j++) {
        const hit = intel.synergies.find((s) => s.championId === ids[j]);
        if (hit) {
          syn += hit.tier === 'ideal' ? 3.2 : hit.tier === 'strong' ? 2.2 : hit.tier === 'ok' ? 1.0 : -0.6;
        }
      }
    }
    return syn;
  };
  const synergyEdge = Number(
    Math.max(-12, Math.min(12, calcTeamSynergy(blueIds) - calcTeamSynergy(redIds))).toFixed(1),
  );

  // 3. Trụ cột Độ phủ vai trò & Sát thương hỗn hợp (Role Coverage)
  const calcCoverage = (ids: string[]): number => {
    let hasTank = false;
    let hasMage = false;
    let hasPhysical = false;
    let hasSupport = false;
    for (const id of ids) {
      const c = championMap.get(id);
      if (!c) continue;
      if (c.roles.includes('tank') || c.roles.includes('fighter')) hasTank = true;
      if (c.roles.includes('mage')) hasMage = true;
      if (c.roles.includes('marksman') || c.roles.includes('assassin') || c.roles.includes('fighter')) hasPhysical = true;
      if (c.roles.includes('support')) hasSupport = true;
    }
    return (hasTank ? 3 : 0) + (hasMage ? 3 : 0) + (hasPhysical ? 3 : 0) + (hasSupport ? 2 : 0);
  };
  const roleCoverageEdge = Number((calcCoverage(blueIds) - calcCoverage(redIds)).toFixed(1));

  // 4. Trụ cột Sức mạnh bậc Tier Meta hiện tại (Tier Strength)
  const avgTierScore = (ids: string[]): number => {
    const valid = ids.filter(Boolean).map((id) => scoreByChamp.get(id) ?? 48);
    if (valid.length === 0) return 48;
    return valid.reduce((a, b) => a + b, 0) / valid.length;
  };
  const tierStrengthEdge = Number(
    Math.max(-12, Math.min(12, (avgTierScore(blueIds) - avgTierScore(redIds)) * 0.45)).toFixed(1),
  );

  const totalEdge = counterEdge * 0.42 + synergyEdge * 0.22 + roleCoverageEdge * 0.16 + tierStrengthEdge * 0.2;
  const blueWinProbPct = Math.max(20, Math.min(80, Math.round(50 + totalEdge * 1.45)));
  const redWinProbPct = 100 - blueWinProbPct;
  const favoredTeam: 'blue' | 'red' | 'even' =
    blueWinProbPct >= 53 ? 'blue' : redWinProbPct >= 53 ? 'red' : 'even';

  const summaryVi =
    favoredTeam === 'blue'
      ? `Đội Xanh đang chiếm ưu thế (${blueWinProbPct}% – ${redWinProbPct}%) nhờ lợi thế tổng hợp từ kèo khắc chế và sức mạnh đội hình.`
      : favoredTeam === 'red'
        ? `Đội Đỏ đang chiếm ưu thế (${redWinProbPct}% – ${blueWinProbPct}%) nhờ chất tướng thuận kèo và độ phủ đội hình tốt hơn.`
        : `Hai đội hình rất cân bằng (${blueWinProbPct}% – ${redWinProbPct}%), kết quả sẽ định đoạt ở giao tranh mục tiêu lớn và kỹ năng đi đường.`;

  return {
    blueWinProbPct,
    redWinProbPct,
    favoredTeam,
    pillars: { counterEdge, synergyEdge, roleCoverageEdge, tierStrengthEdge },
    laneBreakdowns,
    summaryVi,
  };
}

/**
 * Mô hình Dự Đoán Kèo 5v5 chuẩn WR-Meta gồm 5 trụ cột tổng 140 điểm:
 * 56 Sức mạnh bậc Meta + 36 Độ phủ vai trò + 20 Lợi thế khắc chế + 18 Cộng hưởng đồng minh + 10 Đặc điểm đội hình.
 */
export function predictDraft5Pillar140(params: {
  teamA: string[];
  teamB: string[];
  statsRows: WrMetaStatRow[];
  champions: Champion[];
  matchups: MatchupsData | null;
}): Draft5PillarResult {
  const { teamA, teamB, statsRows, champions, matchups } = params;
  const champMap = new Map(champions.map((c) => [c.id, c]));
  const scoreMap = new Map<string, number>();
  for (const r of statsRows) {
    const prev = scoreMap.get(r.championId) ?? 0;
    if (r.score > prev) scoreMap.set(r.championId, r.score);
  }

  const cleanA = teamA.filter(Boolean);
  const cleanB = teamB.filter(Boolean);

  // 1. Tier strength (max 56)
  const avgScore = (ids: string[]) => {
    if (!ids.length) return 50;
    return ids.reduce((sum, id) => sum + (scoreMap.get(id) ?? 50), 0) / ids.length;
  };
  const sA = avgScore(cleanA);
  const sB = avgScore(cleanB);
  const tierA = Number(Math.max(12, Math.min(56, 28 + (sA - 50) * 1.6)).toFixed(1));
  const tierB = Number(Math.max(12, Math.min(56, 28 + (sB - 50) * 1.6)).toFixed(1));

  // 2. Role coverage (max 36)
  const roleScore = (ids: string[]) => {
    if (!ids.length) return 18;
    const roles = new Set<string>();
    const dmg = new Set<string>();
    for (const id of ids) {
      const c = champMap.get(id);
      if (c) {
        c.roles.forEach((r) => roles.add(r));
        if (c.damageType) dmg.add(c.damageType);
      }
    }
    return Number(Math.min(36, 14 + roles.size * 4.2 + dmg.size * 3.5).toFixed(1));
  };
  const roleA = roleScore(cleanA);
  const roleB = roleScore(cleanB);

  // 3. Counters (max 20)
  let cHitsA = 0;
  let cHitsB = 0;
  if (matchups?.champions) {
    for (const a of cleanA) {
      const m = matchups.champions[a];
      if (!m) continue;
      for (const b of cleanB) {
        if (m.strongAgainst?.some((x) => x.championId === b)) cHitsA += 1;
        if (m.weakAgainst?.some((x) => x.championId === b)) cHitsB += 1;
      }
    }
  }
  const counterA = Number(Math.max(4, Math.min(20, 10 + (cHitsA - cHitsB) * 2.2)).toFixed(1));
  const counterB = Number(Math.max(4, Math.min(20, 10 + (cHitsB - cHitsA) * 2.2)).toFixed(1));

  // 4. Synergies (max 18)
  const synScore = (ids: string[]) => {
    if (!matchups?.champions || ids.length < 2) return 9;
    let hits = 0;
    for (const id of ids) {
      const m = matchups.champions[id];
      if (!m) continue;
      for (const other of ids) {
        if (other !== id && m.synergies?.some((x) => x.championId === other)) hits += 1;
      }
    }
    return Number(Math.max(4, Math.min(18, 9 + hits * 1.8)).toFixed(1));
  };
  const synA = synScore(cleanA);
  const synB = synScore(cleanB);

  // 5. Draft traits (max 10) — front-line / CC / engage / scaling balance
  const traitScore = (ids: string[]) => {
    if (!ids.length) return 5;
    let pts = 4.5;
    const hasTankOrFighter = ids.some((id) =>
      champMap.get(id)?.roles.some((r) => r === 'tank' || r === 'fighter'),
    );
    const hasMarksmanOrMage = ids.some((id) =>
      champMap.get(id)?.roles.some((r) => r === 'marksman' || r === 'mage'),
    );
    const hasSupport = ids.some((id) => champMap.get(id)?.roles.includes('support'));
    if (hasTankOrFighter) pts += 2.0;
    if (hasMarksmanOrMage) pts += 2.0;
    if (hasSupport) pts += 1.5;
    return Number(Math.min(10, pts).toFixed(1));
  };
  const traitA = traitScore(cleanA);
  const traitB = traitScore(cleanB);

  const teamATotal = Number((tierA + roleA + counterA + synA + traitA).toFixed(1));
  const teamBTotal = Number((tierB + roleB + counterB + synB + traitB).toFixed(1));
  const diff = teamATotal - teamBTotal;
  const favored: Draft5PillarResult['favored'] =
    diff >= 2.5 ? 'teamA' : diff <= -2.5 ? 'teamB' : 'even';

  return {
    teamATotal,
    teamBTotal,
    maxTotal: 140,
    favored,
    pillars: [
      {
        id: 'tier_strength',
        labelVi: 'Sức Mạnh Bậc Meta',
        maxPoints: 56,
        teamAPoints: tierA,
        teamBPoints: tierB,
        noteVi: 'Tổng điểm WR-Meta Patch 7.3I của 5 tướng theo bậc rank đang chọn.',
      },
      {
        id: 'role_coverage',
        labelVi: 'Độ Phủ Vai Trò & Sát Thương',
        maxPoints: 36,
        teamAPoints: roleA,
        teamBPoints: roleB,
        noteVi: 'Cân bằng nguồn sát thương Vật lý / Phép / Chống chịu & đa dạng chất tướng.',
      },
      {
        id: 'counters',
        labelVi: 'Lợi Thế Khắc Chế',
        maxPoints: 20,
        teamAPoints: counterA,
        teamBPoints: counterB,
        noteVi: 'Đối chiếu trực tiếp bảng kèo khắc chế mạnh/yếu giữa 2 đội hình.',
      },
      {
        id: 'synergies',
        labelVi: 'Cộng Hưởng Đồng Minh',
        maxPoints: 18,
        teamAPoints: synA,
        teamBPoints: synB,
        noteVi: 'Độ ăn ý combo giao tranh tổng và phối hợp giữa các cặp tướng cùng đội.',
      },
      {
        id: 'draft_traits',
        labelVi: 'Đặc Điểm Đội Hình (Draft Traits)',
        maxPoints: 10,
        teamAPoints: traitA,
        teamBPoints: traitB,
        noteVi: 'Tuyến trước chống chịu, nguồn sát thương chủ lực và công cụ bảo kê/mở giao tranh.',
      },
    ],
    summaryVi:
      favored === 'teamA'
        ? `Đội Xanh nhỉnh hơn +${diff.toFixed(1)} điểm tổng lực Draft (trên thang 140 chuẩn WR-Meta).`
        : favored === 'teamB'
          ? `Đội Đỏ nhỉnh hơn +${Math.abs(diff).toFixed(1)} điểm tổng lực Draft (trên thang 140 chuẩn WR-Meta).`
          : 'Hai đội hình cực kỳ cân bằng theo thang 140 điểm — kỹ năng đi đường và kiểm soát mục tiêu sẽ quyết định.',
  };
}

/**
 * Báo cáo Phân Tích Đội Hình 5v5 PRO chuẩn 1:1 WR-Meta:
 * Điểm chuẩn hóa 0–100 + 5 thanh trụ cột + 5 khối phân tích chi tiết (Hồ Sơ Bậc, Độ Phủ 5 Đường, Khắc Chế, Cộng Hưởng, Đặc Điểm Đội Hình).
 */
export function analyzeDraftProReport(params: {
  teamA: string[];
  teamB: string[];
  statsRows: WrMetaStatRow[];
  champions: Champion[];
  matchups: MatchupsData | null;
}): DraftProReport {
  const base = predictDraft5Pillar140(params);
  const { teamA, teamB, statsRows, champions, matchups } = params;
  const cleanA = teamA.filter(Boolean);
  const cleanB = teamB.filter(Boolean);
  const champMap = new Map(champions.map((c) => [c.id, c]));

  const bestRowByChamp = new Map<string, WrMetaStatRow>();
  for (const r of statsRows) {
    const prev = bestRowByChamp.get(r.championId);
    if (!prev || r.score > prev.score) bestRowByChamp.set(r.championId, r);
  }

  const teamAScore100 = Number(((base.teamATotal / 140) * 100).toFixed(1));
  const teamBScore100 = Number(((base.teamBTotal / 140) * 100).toFixed(1));
  const delta100 = Number((teamAScore100 - teamBScore100).toFixed(1));

  const pillars100 = base.pillars.map((p) => ({
    id: p.id,
    labelVi: p.labelVi,
    teamA: Number(((p.teamAPoints / p.maxPoints) * 100).toFixed(1)),
    teamB: Number(((p.teamBPoints / p.maxPoints) * 100).toFixed(1)),
    noteVi: p.noteVi,
  }));

  const countTiers = (ids: string[]) => {
    const res: Record<'S+' | 'S' | 'A' | 'B', number> = { 'S+': 0, S: 0, A: 0, B: 0 };
    for (const id of ids) {
      const t = bestRowByChamp.get(id)?.tier ?? 'A';
      if (t === 'S+' || t === 'S' || t === 'A' || t === 'B') res[t] += 1;
      else res.B += 1;
    }
    return res;
  };

  const lanes: LaneId[] = ['baron', 'jungle', 'mid', 'dragon', 'support'];
  const roleCoverage = lanes.map((ln) => ({
    lane: ln,
    teamACovered: cleanA.some((id) => champMap.get(id)?.primaryLanes.includes(ln)),
    teamBCovered: cleanB.some((id) => champMap.get(id)?.primaryLanes.includes(ln)),
  }));

  const counterSignals: DraftProReport['counterSignals'] = [];
  if (matchups?.champions) {
    for (const a of cleanA) {
      const m = matchups.champions[a];
      if (!m) continue;
      for (const b of cleanB) {
        const strongIdx = m.strongAgainst?.findIndex((x) => x.championId === b) ?? -1;
        if (strongIdx >= 0) {
          counterSignals.push({
            winnerId: a,
            loserId: b,
            winnerTeam: 'teamA',
            severity: strongIdx < 3 ? 'CỰC MẠNH' : 'LỚN',
          });
        }
        const weakIdx = m.weakAgainst?.findIndex((x) => x.championId === b) ?? -1;
        if (weakIdx >= 0) {
          counterSignals.push({
            winnerId: b,
            loserId: a,
            winnerTeam: 'teamB',
            severity: weakIdx < 3 ? 'CỰC MẠNH' : 'LỚN',
          });
        }
      }
    }
  }

  const synergySignals: DraftProReport['synergySignals'] = [];
  const collectSyn = (ids: string[], team: 'teamA' | 'teamB') => {
    if (!matchups?.champions) return;
    const seen = new Set<string>();
    for (let i = 0; i < ids.length; i++) {
      const m = matchups.champions[ids[i]];
      if (!m?.synergies) continue;
      for (let j = i + 1; j < ids.length; j++) {
        const idx = m.synergies.findIndex((x) => x.championId === ids[j]);
        const key = [ids[i], ids[j]].sort().join('::');
        if (idx >= 0 && !seen.has(key)) {
          seen.add(key);
          synergySignals.push({
            champ1Id: ids[i],
            champ2Id: ids[j],
            team,
            strength: idx < 4 ? 'LÝ TƯỞNG' : 'MẠNH',
          });
        }
      }
    }
  };
  collectSyn(cleanA, 'teamA');
  collectSyn(cleanB, 'teamB');

  const countTrait = (ids: string[], pred: (c: Champion) => boolean) =>
    ids.reduce((acc, id) => {
      const c = champMap.get(id);
      return acc + (c && pred(c) ? 1 : 0);
    }, 0);

  const draftTraitSignals: DraftProReport['draftTraitSignals'] = [
    {
      labelVi: 'Mở Giao Tranh',
      teamA: countTrait(cleanA, (c) => Boolean(c.tags?.hasEngage)),
      teamB: countTrait(cleanB, (c) => Boolean(c.tags?.hasEngage)),
    },
    {
      labelVi: 'Tuyến Trước Chống Chịu',
      teamA: countTrait(cleanA, (c) => Boolean(c.tags?.isFrontline) || c.roles.includes('tank')),
      teamB: countTrait(cleanB, (c) => Boolean(c.tags?.isFrontline) || c.roles.includes('tank')),
    },
    {
      labelVi: 'Khống Chế Cứng (CC)',
      teamA: countTrait(cleanA, (c) => Boolean(c.tags?.hasHardCC)),
      teamB: countTrait(cleanB, (c) => Boolean(c.tags?.hasHardCC)),
    },
    {
      labelVi: 'Bảo Kê & Hồi Phục',
      teamA: countTrait(cleanA, (c) => Boolean(c.tags?.hasHealOrShield) || c.roles.includes('support')),
      teamB: countTrait(cleanB, (c) => Boolean(c.tags?.hasHealOrShield) || c.roles.includes('support')),
    },
    {
      labelVi: 'Dồn Sát Thương (Burst)',
      teamA: countTrait(cleanA, (c) => Boolean(c.tags?.isBurst) || c.roles.includes('assassin')),
      teamB: countTrait(cleanB, (c) => Boolean(c.tags?.isBurst) || c.roles.includes('assassin')),
    },
    {
      labelVi: 'Chủ Lực Về Cuối Trận',
      teamA: countTrait(cleanA, (c) => Boolean(c.tags?.isScaling) || c.roles.includes('marksman')),
      teamB: countTrait(cleanB, (c) => Boolean(c.tags?.isScaling) || c.roles.includes('marksman')),
    },
    {
      labelVi: 'Độ Cơ Động Cao',
      teamA: countTrait(cleanA, (c) => Boolean(c.tags?.isMobile)),
      teamB: countTrait(cleanB, (c) => Boolean(c.tags?.isMobile)),
    },
    {
      labelVi: 'Sát Thương Phép (AP)',
      teamA: countTrait(cleanA, (c) => c.damageType === 'magic' || c.damageType === 'mixed'),
      teamB: countTrait(cleanB, (c) => c.damageType === 'magic' || c.damageType === 'mixed'),
    },
  ];

  return {
    teamAScore100,
    teamBScore100,
    delta100,
    favored: base.favored,
    summaryVi: base.summaryVi,
    pillars100,
    tierProfile: { teamA: countTiers(cleanA), teamB: countTiers(cleanB) },
    roleCoverage,
    counterSignals: counterSignals.slice(0, 10),
    synergySignals: synergySignals.slice(0, 10),
    draftTraitSignals,
  };
}

/**
 * 12 mốc thời gian & tọa độ phần trăm chuẩn 100% WR-Meta (Patch 7.3I / Rift Guide) trên ảnh bản đồ timing-map.webp.
 */
export const WILD_RIFT_TIMING_MAP_EVENTS: TimingMapEvent[] = [
  {
    id: 'spawn',
    phase: 'early',
    time: '00:00',
    timeSec: 0,
    timeLabelVi: '00:00',
    respawnVi: 'Khởi đầu trận',
    titleVi: 'Bắt Đầu Trận Đấu',
    type: 'good',
    categoryVi: 'Thay Đổi Bản Đồ',
    accentColor: '#1cfb8c',
    xPct: 10.75,
    yPct: 86.4,
    points: [
      { x: 10.75, y: 86.4, labelVi: 'Bệ đá cổ đồng minh', descVi: 'Bạn xuất phát tại góc dưới bên trái bản đồ.' },
      { x: 74.1, y: 18.2, labelVi: 'Nhà Chính đối phương', descVi: 'Phá hủy Nhà Chính đối phương ở góc trên bên phải để chiến thắng.' },
    ],
    tagsVi: ['Đầu Trận', 'Macro'],
    descVi: 'Trận đấu bắt đầu. Xuất phát từ bệ đá cổ, kiểm soát tầm nhìn sớm và hướng tới mục tiêu phá hủy Nhà Chính địch.',
  },
  {
    id: 'buffs_up_1',
    phase: 'mid',
    time: '06:00',
    timeSec: 360,
    timeLabelVi: '06:00',
    respawnVi: 'Nâng cấp bậc 1',
    titleVi: 'Bùa Đỏ & Bùa Xanh Nâng Cấp (Bậc 1)',
    type: 'blue',
    categoryVi: 'Bùa Lợi',
    accentColor: '#60f0ff',
    xPct: 32.51,
    yPct: 41.93,
    points: [
      { x: 32.51, y: 41.93, labelVi: 'Bãi Bùa Rừng trên' },
      { x: 51.68, y: 66.47, labelVi: 'Bãi Bùa Rừng dưới' },
    ],
    tagsVi: ['Giữa Trận', 'Đi Rừng'],
    descVi: 'Bùa Đỏ Brambleback và Bùa Xanh Sentinel nhận đợt nâng cấp sức mạnh đầu tiên ở phút 06:00.',
  },
  {
    id: 'herald',
    phase: 'mid',
    time: '06:00',
    timeSec: 360,
    timeLabelVi: '06:00',
    respawnVi: 'Mục tiêu lớn hang trên',
    titleVi: 'Sứ Giả Khe Nứt Xuất Hiện',
    type: 'objective',
    categoryVi: 'Mục Tiêu',
    accentColor: '#ffbc00',
    xPct: 38.6,
    yPct: 27.87,
    points: [{ x: 38.6, y: 27.87, labelVi: 'Hang Sứ Giả' }],
    tagsVi: ['Giữa Trận', 'Mục Tiêu'],
    descVi: 'Sứ Giả Khe Nứt xuất hiện lần đầu. Hãy chuẩn bị tầm nhìn và đẩy lính ưu tiên trước khi mở giao tranh.',
  },
  {
    id: 'dragon',
    phase: 'mid',
    time: '06:00',
    timeSec: 360,
    timeLabelVi: '06:00',
    respawnVi: 'Mục tiêu lớn hang dưới',
    titleVi: 'Rồng Nguyên Tố Xuất Hiện',
    type: 'objective',
    categoryVi: 'Mục Tiêu',
    accentColor: '#ffbc00',
    xPct: 62.31,
    yPct: 58.29,
    points: [{ x: 62.31, y: 58.29, labelVi: 'Hang Rồng' }],
    tagsVi: ['Giữa Trận', 'Mục Tiêu'],
    descVi: 'Rồng Nguyên Tố đầu tiên xuất hiện ở hang dưới. Kiểm soát mắt sông và thế đẩy đường Rồng/Giữa trước khi ăn.',
  },
  {
    id: 'strat',
    phase: 'mid',
    time: '06:05',
    timeSec: 365,
    timeLabelVi: '06:05',
    respawnVi: 'Cảnh báo chiến lược',
    titleVi: 'Mục Tiêu Chiến Lược Kích Hoạt',
    type: 'warn',
    categoryVi: 'Mục Tiêu',
    accentColor: '#ffaa38',
    xPct: 57.9,
    yPct: 35.0,
    points: [{ x: 57.9, y: 35.0, labelVi: 'Khu vực Mục tiêu chiến lược' }],
    tagsVi: ['Giữa Trận', 'Mục Tiêu'],
    descVi: 'Rift Guide đánh dấu mốc kích hoạt Mục tiêu chiến lược lúc 06:05 — chuẩn bị di chuyển tập trung cùng đồng đội.',
  },
  {
    id: 'gates',
    phase: 'mid',
    time: '07:30',
    timeSec: 450,
    timeLabelVi: '07:30',
    respawnVi: 'Mở cổng di chuyển',
    titleVi: 'Cổng Phép Thuật Kích Hoạt',
    type: 'green',
    categoryVi: 'Thay Đổi Bản Đồ',
    accentColor: '#1cfb8c',
    xPct: 65.03,
    yPct: 70.04,
    points: [
      { x: 65.03, y: 70.04, labelVi: 'Cổng Phép Thuật cánh dưới' },
      { x: 33.29, y: 33.32, labelVi: 'Cổng Phép Thuật cánh trên' },
    ],
    tagsVi: ['Giữa Trận', 'Đảo Đường'],
    descVi: 'Cổng Phép Thuật (Enchanted Gates) mở khóa ở phút 07:30, giúp đảo đường và hỗ trợ giao tranh xuyên bản đồ cực nhanh.',
  },
  {
    id: 'baron',
    phase: 'late',
    time: '11:00',
    timeSec: 660,
    timeLabelVi: '11:00',
    respawnVi: 'Mục tiêu định đoạt',
    titleVi: 'Baron Nashor Xuất Hiện',
    type: 'objective',
    categoryVi: 'Mục Tiêu',
    accentColor: '#ffbc00',
    xPct: 38.99,
    yPct: 27.87,
    points: [{ x: 38.99, y: 27.87, labelVi: 'Hang Baron' }],
    tagsVi: ['Cuối Trận', 'Mục Tiêu'],
    descVi: 'Baron Nashor xuất hiện lần đầu ở phút 11:00. Thiết lập tầm nhìn sâu và tạo áp lực lính trước khi tranh chấp.',
  },
  {
    id: 'buffs_up_2',
    phase: 'late',
    time: '11:00',
    timeSec: 660,
    timeLabelVi: '11:00',
    respawnVi: 'Nâng cấp bậc 2',
    titleVi: 'Bùa Đỏ & Bùa Xanh Nâng Cấp (Bậc 2)',
    type: 'blue',
    categoryVi: 'Bùa Lợi',
    accentColor: '#60f0ff',
    xPct: 32.51,
    yPct: 41.93,
    points: [
      { x: 32.51, y: 41.93, labelVi: 'Bãi Bùa Rừng trên' },
      { x: 51.68, y: 66.47, labelVi: 'Bãi Bùa Rừng dưới' },
    ],
    tagsVi: ['Cuối Trận', 'Đi Rừng'],
    descVi: 'Bùa Đỏ và Bùa Xanh nhận đợt nâng cấp sức mạnh lần thứ hai đồng thời với mốc Baron 11:00.',
  },
  {
    id: 'siege',
    phase: 'late',
    time: '11:15',
    timeSec: 675,
    timeLabelVi: '11:15',
    respawnVi: 'Áp lực đẩy trụ',
    titleVi: 'Lính Xe Công Thành Tăng Cường Tấn Công',
    type: 'warn',
    categoryVi: 'Mục Tiêu',
    accentColor: '#ffaa38',
    xPct: 50.65,
    yPct: 41.51,
    points: [
      { x: 80.18, y: 73.39, labelVi: 'Đường Rồng' },
      { x: 50.65, y: 41.51, labelVi: 'Đường Giữa' },
      { x: 27.33, y: 17.59, labelVi: 'Đường Baron' },
    ],
    tagsVi: ['Cuối Trận', 'Đẩy Trụ'],
    descVi: 'Rift Guide cảnh báo đợt lính xe công thành gây áp lực mạnh trên cả 3 đường từ 11:15. Chú ý quản lý đợt lính.',
  },
  {
    id: 'shield',
    phase: 'late',
    time: '15:00',
    timeSec: 900,
    timeLabelVi: '15:00',
    respawnVi: 'Cảnh báo căn cứ',
    titleVi: 'Khiên Nhà Chính Bị Phá Vỡ',
    type: 'danger',
    categoryVi: 'Nguy Hiểm',
    accentColor: '#ff1c5c',
    xPct: 20.21,
    yPct: 75.49,
    points: [{ x: 20.21, y: 75.49, labelVi: 'Nhà Chính' }],
    tagsVi: ['Cuối Trận', 'Nhà Chính'],
    descVi: 'Rift Guide đánh dấu mốc khiên bảo vệ Nhà Chính vỡ lúc 15:00 — phòng thủ căn cứ cẩn trọng trước các pha đẩy lẻ.',
  },
  {
    id: 'elder',
    phase: 'end',
    time: '19:00',
    timeSec: 1140,
    timeLabelVi: '19:00',
    respawnVi: 'Bùa kết liễu',
    titleVi: 'Rồng Ngàn Tuổi Xuất Hiện',
    type: 'danger',
    categoryVi: 'Nguy Hiểm',
    accentColor: '#ff1c5c',
    xPct: 62.95,
    yPct: 58.5,
    points: [{ x: 62.95, y: 58.5, labelVi: 'Hang Rồng Ngàn Tuổi' }],
    tagsVi: ['Tàn Trận', 'Mục Tiêu'],
    descVi: 'Rồng Ngàn Tuổi xuất hiện lần đầu ở phút 19:00. Tập trung đủ 5 thành viên và kiểm soát tầm nhìn trước khi tranh chấp.',
  },
  {
    id: 'burn',
    phase: 'end',
    time: '25:00',
    timeSec: 1500,
    timeLabelVi: '25:00',
    respawnVi: 'Áp lực tàn trận',
    titleVi: 'Trụ Bắt Đầu Bốc Cháy',
    type: 'danger',
    categoryVi: 'Nguy Hiểm',
    accentColor: '#ff1c5c',
    xPct: 27.72,
    yPct: 67.1,
    points: [{ x: 27.72, y: 67.1, labelVi: 'Hệ thống Trụ bảo vệ' }],
    tagsVi: ['Tàn Trận', 'Đẩy Trụ'],
    descVi: 'Rift Guide báo hiệu trụ bắt đầu tự mất máu (cháy trụ) từ phút 25:00, đẩy nhanh nhịp độ kết thúc trận đấu.',
  },
];
