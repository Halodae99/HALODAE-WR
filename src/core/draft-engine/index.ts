import type {
  BuildsWrMetaData,
  Champion,
  LaneId,
  MetaCnData,
  RankTierId,
} from '../types/index.ts';
import type { MatchupsData, SynergyTierId } from '../types/matchups.ts';

export interface DraftInput {
  userLane: LaneId;
  allyChampionIds: string[];
  enemyChampionIds: string[];
  enemyLaneChampionId?: string;
  rankTier?: RankTierId;
}

export interface TeamCompGap {
  code:
    | 'missing_magic'
    | 'missing_physical'
    | 'missing_frontline'
    | 'missing_hard_cc'
    | 'missing_engage';
  labelVi: string;
}

export interface DraftSuggestion {
  champion: Champion;
  totalScore: number;
  counterScore: number;
  synergyScore: number;
  metaScore: number;
  reasonsVi: string[];
}

export interface DraftRecommendationResult {
  mode: 'blind_pick' | 'reactive_draft';
  lane: LaneId;
  noticeVi: string;
  teamGaps: TeamCompGap[];
  takenChampionIds: string[];
  suggestions: DraftSuggestion[];
}

const LANE_LABEL_VI: Record<LaneId, string> = {
  baron: 'Đường Baron',
  jungle: 'Đi Rừng',
  mid: 'Đường Giữa',
  dragon: 'Đường Rồng',
  support: 'Hỗ Trợ',
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function isChampionTaken(
  championId: string,
  allyChampionIds: string[],
  enemyChampionIds: string[],
): boolean {
  return allyChampionIds.includes(championId) || enemyChampionIds.includes(championId);
}

export function detectTeamCompGaps(
  allyChampionIds: string[],
  champions: Champion[],
): TeamCompGap[] {
  if (allyChampionIds.length === 0) return [];

  const champMap = new Map(champions.map((c) => [c.id, c]));
  const allies = allyChampionIds
    .map((id) => champMap.get(id))
    .filter((c): c is Champion => Boolean(c));

  if (allies.length === 0) return [];

  const gaps: TeamCompGap[] = [];
  const hasMagic = allies.some((c) => c.damageType === 'magic' || c.damageType === 'mixed');
  const hasPhysical = allies.some((c) => c.damageType === 'physical' || c.damageType === 'mixed');
  const hasFrontline = allies.some((c) => c.tags.isFrontline);
  const hasHardCC = allies.some((c) => c.tags.hasHardCC);
  const hasEngage = allies.some((c) => c.tags.hasEngage);

  if (!hasMagic) {
    gaps.push({
      code: 'missing_magic',
      labelVi: 'Thiếu sát thương phép (địch dễ lên giáp khắc chế cả đội)',
    });
  }
  if (!hasPhysical) {
    gaps.push({
      code: 'missing_physical',
      labelVi: 'Thiếu sát thương vật lý duy trì đánh mục tiêu lớn',
    });
  }
  if (!hasFrontline) {
    gaps.push({
      code: 'missing_frontline',
      labelVi: 'Thiếu chống chịu tuyến đầu mở góc giao tranh',
    });
  }
  if (!hasHardCC) {
    gaps.push({
      code: 'missing_hard_cc',
      labelVi: 'Thiếu khống chế cứng bắt chủ lực địch',
    });
  }
  if (!hasEngage) {
    gaps.push({
      code: 'missing_engage',
      labelVi: 'Thiếu công cụ mở giao tranh chủ động',
    });
  }

  return gaps;
}

const SYNERGY_BONUS_BY_TIER: Record<SynergyTierId, number> = {
  ideal: 10,
  strong: 8,
  ok: 5,
  low: 3,
};

export function recommendDraftPicks(params: {
  input: DraftInput;
  champions: Champion[];
  metaCn: MetaCnData;
  builds: BuildsWrMetaData;
  matchups?: MatchupsData | null;
  limit?: number;
}): DraftRecommendationResult {
  const { input, champions, metaCn, builds, matchups, limit = 8 } = params;
  const rankTier = input.rankTier ?? 'diamond_plus';
  const champMap = new Map(champions.map((c) => [c.id, c]));

  const takenChampionIds = Array.from(
    new Set([...input.allyChampionIds, ...input.enemyChampionIds]),
  );

  const isBlindPick = input.allyChampionIds.length === 0 && input.enemyChampionIds.length === 0;
  const teamGaps = detectTeamCompGaps(input.allyChampionIds, champions);

  const metaForLane = new Map(
    metaCn.rows
      .filter((r) => r.lane === input.userLane && r.rankTier === rankTier)
      .map((r) => [r.championId, r]),
  );

  // Lọc ứng viên thuộc đường userLane và chưa bị chọn (C1)
  const candidates = champions.filter((champ) => {
    if (isChampionTaken(champ.id, input.allyChampionIds, input.enemyChampionIds)) {
      return false;
    }
    if (isBlindPick) {
      return champ.primaryLanes.includes(input.userLane);
    }
    return champ.primaryLanes.includes(input.userLane) || metaForLane.has(champ.id);
  });

  const enemies = input.enemyChampionIds
    .map((id) => champMap.get(id))
    .filter((c): c is Champion => Boolean(c));

  const suggestions: DraftSuggestion[] = candidates.map((champ) => {
    const stat = metaForLane.get(champ.id);
    const build = builds.builds[champ.id];
    const metaScore = stat ? clamp(stat.strengthScore, 30, 100) : 62;
    const reasonsVi: string[] = [];

    if (isBlindPick) {
      const safeScore = champ.tags.blindPickSafe ? 95 : 42;
      const versatilityBits = [
        champ.tags.hasHardCC,
        champ.tags.isFrontline || champ.tags.isMobile,
        champ.tags.hasEngage || champ.tags.hasHealOrShield,
      ].filter(Boolean).length;
      const versatilityScore = 50 + versatilityBits * 16;
      const totalScore = round1(0.55 * metaScore + 0.3 * safeScore + 0.15 * versatilityScore);

      if (champ.tags.blindPickSafe) {
        reasonsVi.push(`Chọn đầu rất an toàn ở ${LANE_LABEL_VI[input.userLane]}, ít bị khắc chế cứng.`);
      } else {
        reasonsVi.push(`Có tiềm năng gánh đội ở ${LANE_LABEL_VI[input.userLane]} nhưng cần cẩn thận kèo khắc chế.`);
      }
      if (stat) {
        reasonsVi.push(`Meta server Trung Quốc đạt ${stat.winRate.toFixed(1)}% tỉ lệ thắng (Hạng ${stat.tier}).`);
      }
      if (champ.tags.hasHardCC || champ.tags.hasEngage) {
        reasonsVi.push('Dễ phối hợp với hầu hết đội hình đồng minh chọn sau.');
      }

      return {
        champion: champ,
        totalScore,
        counterScore: safeScore,
        synergyScore: versatilityScore,
        metaScore,
        reasonsVi,
      };
    }

    // Reactive draft: 45% Counter + 35% Synergy + 20% Meta
    let counterScore = 50;
    const strongAgainst = build?.strongAgainstIds ?? [];
    const weakAgainst = build?.weakAgainstIds ?? [];
    const champMatchupIntel = matchups?.champions[champ.id];

    const findRealEntry = (oppId: string) => {
      if (!champMatchupIntel) return null;
      const s = champMatchupIntel.strongAgainst.find((e) => e.championId === oppId);
      if (s) return { kind: 'strong' as const, entry: s };
      const w = champMatchupIntel.weakAgainst.find((e) => e.championId === oppId);
      if (w) return { kind: 'weak' as const, entry: w };
      const ev = champMatchupIntel.evenMatchups.find((e) => e.championId === oppId);
      if (ev) return { kind: 'even' as const, entry: ev };
      return null;
    };

    if (input.enemyLaneChampionId) {
      const laneEnemyName =
        champMap.get(input.enemyLaneChampionId)?.nameVi ?? input.enemyLaneChampionId;
      const realLane = findRealEntry(input.enemyLaneChampionId);
      if (realLane) {
        if (typeof realLane.entry.winRate === 'number') {
          const wr = realLane.entry.winRate;
          const delta = clamp(Math.round((wr - 50) * 3.2), -16, 28);
          counterScore += delta;
          if (wr > 50.5) {
            reasonsVi.push(
              `Khắc chế trực diện ${laneEnemyName} (${wr.toFixed(1)}% tỉ lệ thắng trên máy chủ CN).`,
            );
          }
        } else if (realLane.kind === 'strong') {
          counterScore += 28;
          reasonsVi.push(`Khắc chế trực diện ${laneEnemyName} ngay từ giai đoạn đi đường.`);
        } else if (realLane.kind === 'weak') {
          counterScore -= 22;
        }
      } else if (strongAgainst.includes(input.enemyLaneChampionId)) {
        counterScore += 28;
        reasonsVi.push(`Khắc chế trực diện ${laneEnemyName} ngay từ giai đoạn đi đường.`);
      } else if (weakAgainst.includes(input.enemyLaneChampionId)) {
        counterScore -= 22;
      }
    }

    const counteredEnemies: string[] = [];
    for (const enemy of enemies) {
      if (enemy.id === input.enemyLaneChampionId) continue;
      const realOpp = findRealEntry(enemy.id);
      if (realOpp) {
        if (typeof realOpp.entry.winRate === 'number') {
          const wr = realOpp.entry.winRate;
          if (wr > 50.5) {
            counterScore += clamp(Math.round((wr - 50) * 2.2), 6, 16);
            counteredEnemies.push(`${enemy.nameVi} (${wr.toFixed(1)}%)`);
          } else if (wr < 49.5) {
            counterScore -= clamp(Math.round((50 - wr) * 1.8), 5, 12);
          }
        } else if (realOpp.kind === 'strong') {
          counterScore += 12;
          counteredEnemies.push(enemy.nameVi);
        } else if (realOpp.kind === 'weak') {
          counterScore -= 8;
        }
      } else {
        if (strongAgainst.includes(enemy.id)) {
          counterScore += 12;
          counteredEnemies.push(enemy.nameVi);
        }
        if (weakAgainst.includes(enemy.id)) {
          counterScore -= 8;
        }
      }
    }
    if (counteredEnemies.length > 0) {
      reasonsVi.push(`Khắc chế tốt ${counteredEnemies.join(', ')} bên đội hình địch.`);
    }

    // Đọc chất tướng địch tổng thể
    const enemyPhysicalCount = enemies.filter((e) => e.damageType === 'physical').length;
    if (enemyPhysicalCount >= 2 && champ.tags.isFrontline) {
      counterScore += 10;
      reasonsVi.push('Chống chịu tuyến đầu rất lợi trước đội hình nhiều sát thương vật lý của địch.');
    }
    if (enemies.some((e) => e.tags.isMobile) && champ.tags.hasHardCC) {
      counterScore += 8;
    }
    counterScore = clamp(counterScore, 0, 100);

    // Synergy score — bù đúng điểm khuyết đồng minh
    let synergyScore = 45;
    const filledGapsVi: string[] = [];
    for (const gap of teamGaps) {
      if (gap.code === 'missing_magic' && (champ.damageType === 'magic' || champ.damageType === 'mixed')) {
        synergyScore += 22;
        filledGapsVi.push('sát thương phép');
      }
      if (gap.code === 'missing_physical' && (champ.damageType === 'physical' || champ.damageType === 'mixed')) {
        synergyScore += 20;
        filledGapsVi.push('sát thương vật lý');
      }
      if (gap.code === 'missing_frontline' && champ.tags.isFrontline) {
        synergyScore += 22;
        filledGapsVi.push('chống chịu tuyến đầu');
      }
      if (gap.code === 'missing_hard_cc' && champ.tags.hasHardCC) {
        synergyScore += 14;
        filledGapsVi.push('khống chế cứng');
      }
      if (gap.code === 'missing_engage' && champ.tags.hasEngage) {
        synergyScore += 14;
        filledGapsVi.push('mở giao tranh');
      }
    }

    // A3: Cộng điểm đồng minh hợp rơ thật từ matchups.json (WR-Meta)
    const matchedSynergyNames: string[] = [];
    if (champMatchupIntel && input.allyChampionIds.length > 0) {
      for (const allyId of input.allyChampionIds) {
        const syn = champMatchupIntel.synergies.find((s) => s.championId === allyId);
        if (syn) {
          synergyScore += SYNERGY_BONUS_BY_TIER[syn.tier];
          const allyName = champMap.get(allyId)?.nameVi ?? allyId;
          matchedSynergyNames.push(allyName);
        }
      }
    }
    synergyScore = clamp(synergyScore, 0, 100);

    if (matchedSynergyNames.length > 0) {
      reasonsVi.push(
        `Hợp rơ mạnh cùng đồng minh ${matchedSynergyNames.join(', ')} theo dữ liệu thực tế.`,
      );
    }

    if (filledGapsVi.length > 0) {
      reasonsVi.push(`Bổ sung đúng mảnh ghép đội hình đang thiếu: ${filledGapsVi.join(', ')}.`);
    }
    if (stat) {
      reasonsVi.push(`Hiệu suất CN ổn định: ${stat.winRate.toFixed(1)}% tỉ lệ thắng (${stat.tier}).`);
    }
    if (reasonsVi.length === 0) {
      reasonsVi.push(`Lựa chọn cân bằng tốt tại ${LANE_LABEL_VI[input.userLane]}.`);
    }

    const totalScore = round1(0.45 * counterScore + 0.35 * synergyScore + 0.2 * metaScore);

    return {
      champion: champ,
      totalScore,
      counterScore,
      synergyScore,
      metaScore,
      reasonsVi,
    };
  });

  suggestions.sort((a, b) => b.totalScore - a.totalScore);

  return {
    mode: isBlindPick ? 'blind_pick' : 'reactive_draft',
    lane: input.userLane,
    noticeVi: isBlindPick
      ? `Chưa có tướng địch/đồng minh — đang gợi ý Tướng Chọn Đầu An Toàn (Blind Pick) cho ${LANE_LABEL_VI[input.userLane]}.`
      : `Đã phân tích khắc chế địch và cân bằng đội hình cho vị trí ${LANE_LABEL_VI[input.userLane]}.`,
    teamGaps,
    takenChampionIds,
    suggestions: suggestions.slice(0, limit),
  };
}
