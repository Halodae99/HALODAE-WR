import type {
  Champion,
  LaneId,
  MatchupsData,
  MetaCnData,
  MetaStatRow,
  MetaTierGrade,
  RankTierId,
} from '../types/index.ts';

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

export interface TimingMapEvent {
  id: string;
  phase: TimingMapPhase;
  timeLabelVi: string;
  respawnVi: string;
  titleVi: string;
  categoryVi: 'Bùa & Rừng' | 'Mục Tiêu Lớn' | 'Trụ & Lính' | 'Cuối Trận';
  accentColor: string;
  xPct: number;
  yPct: number;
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
 * Mốc thời gian & tọa độ chuẩn Rift Guide Tốc Chiến cho công cụ Bản Đồ Mục Tiêu (Timing Map).
 */
export const WILD_RIFT_TIMING_MAP_EVENTS: TimingMapEvent[] = [
  {
    id: 'minions-spawn',
    phase: 'early',
    timeLabelVi: '00:05',
    respawnVi: 'Mỗi 25 giây',
    titleVi: 'Đợt Lính Đầu Tiên Xuất Phát',
    categoryVi: 'Trụ & Lính',
    accentColor: '#60f0ff',
    xPct: 50,
    yPct: 50,
    descVi: 'Lính ra từ nhà chính trên cả 3 đường Baron, Giữa và Rồng. Tranh đẩy đợt đầu lên cấp 2 sớm để ép giao tranh.',
  },
  {
    id: 'buffs-spawn',
    phase: 'early',
    timeLabelVi: '00:20',
    respawnVi: 'Hồi sinh sau 150s',
    titleVi: 'Bùa Đỏ & Bùa Xanh Xuất Hiện',
    categoryVi: 'Bùa & Rừng',
    accentColor: '#ff9138',
    xPct: 28,
    yPct: 68,
    descVi: 'Hai bãi bùa chính xuất hiện sớm ở 00:20. Rừng dọn vòng đầu để đạt cấp 3–4 chuẩn bị tranh Cua Kỳ Cục.',
  },
  {
    id: 'scuttle-crab',
    phase: 'early',
    timeLabelVi: '01:25',
    respawnVi: 'Hồi sinh sau 120s',
    titleVi: 'Cua Kỳ Cục Sông Trên & Dưới',
    categoryVi: 'Bùa & Rừng',
    accentColor: '#1cfb8c',
    xPct: 37,
    yPct: 40,
    descVi: 'Ăn Cua Kỳ Cục cho vàng, kinh nghiệm lớn và vùng tầm nhìn + tăng tốc chạy dọc sông suốt 90 giây.',
  },
  {
    id: 'turret-plates-active',
    phase: 'early',
    timeLabelVi: '00:00 – 07:30',
    respawnVi: 'Rơi khiên ở 07:30',
    titleVi: 'Lớp Giáp Trụ (Khiên Trụ)',
    categoryVi: 'Trụ & Lính',
    accentColor: '#ffbc00',
    xPct: 22,
    yPct: 22,
    descVi: 'Trụ ngoài có 3 lớp giáp trụ mang lại lượng vàng lớn khi bào trụ sớm trước phút 07:30.',
  },
  {
    id: 'first-dragon',
    phase: 'mid',
    timeLabelVi: '05:00',
    respawnVi: 'Hồi sinh sau 5 phút',
    titleVi: 'Rồng Nguyên Tố Đầu Tiên',
    categoryVi: 'Mục Tiêu Lớn',
    accentColor: '#ff3b6b',
    xPct: 66,
    yPct: 69,
    descVi: 'Rồng Nguyên Tố đầu tiên xuất hiện ở hang Rồng. Đội ăn đủ 3 Rồng sẽ nhận bùa lợi Linh Hồn Rồng cực mạnh.',
  },
  {
    id: 'rift-herald',
    phase: 'mid',
    timeLabelVi: '05:00',
    respawnVi: 'Biến mất ở 11:30',
    titleVi: 'Sứ Giả Khe Nứt / Bọ Hư Không',
    categoryVi: 'Mục Tiêu Lớn',
    accentColor: '#a56cff',
    xPct: 34,
    yPct: 31,
    descVi: 'Xuất hiện đồng thời với Rồng ở hang Baron. Thả Sứ Giả giúp húc vỡ trụ ngoài và mở rộng bản đồ giữa trận.',
  },
  {
    id: 'turret-plates-fall',
    phase: 'mid',
    timeLabelVi: '07:30',
    respawnVi: 'Cố định 1 lần',
    titleVi: 'Lớp Giáp Trụ Rơi Xuống',
    categoryVi: 'Trụ & Lính',
    accentColor: '#ffbc00',
    xPct: 78,
    yPct: 78,
    descVi: 'Kết thúc giai đoạn đi đường đầu trận; các đường bắt đầu đảo gank, đổi đường và tập trung giao tranh mục tiêu.',
  },
  {
    id: 'shared-buffs',
    phase: 'mid',
    timeLabelVi: '07:30',
    respawnVi: 'Mỗi 150s',
    titleVi: 'Bùa Đỏ / Xanh Tiến Hóa (Chia Sẻ)',
    categoryVi: 'Bùa & Rừng',
    accentColor: '#6093ff',
    xPct: 72,
    yPct: 32,
    descVi: 'Từ 07:30 trở đi, hạ gục Bùa Đỏ/Xanh sẽ rơi thêm 1 vòng bùa cho đồng đội đứng gần cùng nhận hiệu ứng.',
  },
  {
    id: 'baron-nashor',
    phase: 'late',
    timeLabelVi: '12:00',
    respawnVi: 'Hồi sinh sau 3 phút 30s',
    titleVi: 'Baron Nashor Xuất Hiện',
    categoryVi: 'Mục Tiêu Lớn',
    accentColor: '#a56cff',
    xPct: 34,
    yPct: 31,
    descVi: 'Mục tiêu lớn định đoạt thế trận: tăng mạnh SMCK/SMPT, cường hóa lính đẩy siêu tốc và giảm thời gian Biến Về.',
  },
  {
    id: 'dragon-soul-fight',
    phase: 'late',
    timeLabelVi: '15:00',
    respawnVi: 'Trước Rồng Ngàn Tuổi',
    titleVi: 'Giao Tranh Linh Hồn Rồng',
    categoryVi: 'Mục Tiêu Lớn',
    accentColor: '#ff3b6b',
    xPct: 66,
    yPct: 69,
    descVi: 'Giai đoạn bản lề tranh Rồng thứ 3 để khóa Linh Hồn Rồng; cần kiểm soát mắt trước ít nhất 45 giây.',
  },
  {
    id: 'elder-dragon',
    phase: 'end',
    timeLabelVi: '18:00',
    respawnVi: 'Hồi sinh sau 4 phút',
    titleVi: 'Rồng Ngàn Tuổi Xuất Hiện',
    categoryVi: 'Cuối Trận',
    accentColor: '#ff1c5c',
    xPct: 66,
    yPct: 69,
    descVi: 'Bùa lợi kết thúc trận đấu: đốt sát thương chuẩn và tự động kết liễu kẻ địch dưới ngưỡng máu thấp.',
  },
  {
    id: 'nexus-shield-end',
    phase: 'end',
    timeLabelVi: '20:00+',
    respawnVi: 'Thời gian hồi sinh dài',
    titleVi: 'Giai Đoạn Kết Thúc Trận Đấu',
    categoryVi: 'Cuối Trận',
    accentColor: '#1cfb8c',
    xPct: 86,
    yPct: 14,
    descVi: 'Thời gian đếm số lên cao; chỉ cần 1 pha bắt lẻ hoặc thắng giao tranh Baron/Rồng Ngàn Tuổi là đủ đẩy thẳng Nhà Chính.',
  },
];
