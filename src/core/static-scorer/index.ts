import type {
  BuildsWrMetaData,
  Champion,
  MetaCnData,
  RankTierId,
  ThreatTag,
} from '../types/index.ts';
import type { MatchupsData } from '../types/matchups.ts';
import type {
  PowerCurveScore,
  StaticAxisBreakdown,
  StaticMatchScorecard,
} from '../types/scanner.ts';

const HEAVY_HEAL_IDS = new Set([
  'aatrox', 'soraka', 'drmundo', 'vladimir', 'warwick', 'swain', 'yuumi',
  'volibear', 'fiora', 'olaf', 'kayn', 'nami', 'sona', 'milio', 'garen',
]);

const HEAVY_SHIELD_IDS = new Set([
  'lulu', 'karma', 'janna', 'seraphine', 'sett', 'shen', 'lux', 'morgana', 'orianna', 'nautilus',
]);

const CRIT_AS_IDS = new Set([
  'jinx', 'yasuo', 'yone', 'tryndamere', 'masteryi', 'caitlyn', 'tristana',
  'vayne', 'xayah', 'ashe', 'sivir', 'twitch', 'nilah', 'kalista',
]);

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function inferThreatsFromEnemyChampions(
  enemyChampions: Champion[],
): ThreatTag[] {
  if (enemyChampions.length === 0) return [];
  const threats = new Set<ThreatTag>();

  const healCount = enemyChampions.filter(
    (c) => HEAVY_HEAL_IDS.has(c.id) || c.tags.hasHealOrShield,
  ).length;
  const heavyHealerPresent = enemyChampions.some((c) => HEAVY_HEAL_IDS.has(c.id));
  if (heavyHealerPresent || healCount >= 2) {
    threats.add('heavy_heal');
  }

  const frontlineCount = enemyChampions.filter(
    (c) => c.tags.isFrontline || c.roles.includes('tank'),
  ).length;
  if (frontlineCount >= 2) {
    threats.add('heavy_armor');
    threats.add('heavy_hp');
  }

  const magicCount = enemyChampions.filter((c) => c.damageType === 'magic').length;
  if (magicCount >= 3) {
    threats.add('heavy_mr');
  }

  const burstCount = enemyChampions.filter(
    (c) => c.tags.isBurst || c.roles.includes('assassin'),
  ).length;
  if (burstCount >= 2) {
    threats.add('heavy_burst');
  }

  const ccCount = enemyChampions.filter((c) => c.tags.hasHardCC).length;
  if (ccCount >= 3) {
    threats.add('heavy_cc');
  }

  const shieldPresent = enemyChampions.some((c) => HEAVY_SHIELD_IDS.has(c.id));
  if (shieldPresent) {
    threats.add('heavy_shield');
  }

  const critAsCount = enemyChampions.filter(
    (c) => CRIT_AS_IDS.has(c.id) || c.roles.includes('marksman'),
  ).length;
  if (critAsCount >= 2) {
    threats.add('heavy_crit_as');
  }

  return Array.from(threats);
}

function scoreDamageBalance(team: Champion[]): number {
  if (team.length === 0) return 0;
  let phys = 0;
  let mag = 0;
  for (const c of team) {
    if (c.damageType === 'physical') phys += 1;
    else if (c.damageType === 'magic') mag += 1;
    else {
      phys += 0.5;
      mag += 0.5;
    }
  }
  const total = phys + mag;
  const ratio = Math.min(phys, mag) / total; // 0 (100% 1 loại) .. 0.5 (cân bằng 50-50)
  if (ratio >= 0.35) return 96;
  if (ratio >= 0.25) return 84;
  if (ratio >= 0.15) return 68;
  return 38;
}

function scoreTeamfightControl(team: Champion[]): number {
  if (team.length === 0) return 0;
  let score = 12;
  const hasTank = team.some((c) => c.roles.includes('tank'));
  const hasSupport = team.some((c) => c.roles.includes('support'));
  const frontline = team.filter((c) => c.tags.isFrontline).length;
  const hardCC = team.filter((c) => c.tags.hasHardCC).length;
  const engage = team.filter((c) => c.tags.hasEngage).length;
  const sustain = team.filter((c) => c.tags.hasHealOrShield).length;

  if (hasTank) score += 16;
  score += Math.min(10, frontline * 5);
  score += Math.min(28, hardCC * 7);
  score += Math.min(18, engage * 6);
  if (hasSupport) score += 10;
  score += Math.min(6, sustain * 2);
  return clamp(Math.round(score), 0, 100);
}

function scoreMatchupAdvantage(
  team: Champion[],
  opponents: Champion[],
  builds: BuildsWrMetaData,
  matchups?: MatchupsData | null,
): number {
  if (team.length === 0 || opponents.length === 0) return 50;
  let score = 50;

  for (const member of team) {
    const intel = matchups?.champions[member.id];
    const b = builds.builds[member.id];
    for (const opp of opponents) {
      if (intel) {
        const s = intel.strongAgainst.find((e) => e.championId === opp.id);
        if (s) {
          score +=
            typeof s.winRate === 'number'
              ? clamp(Math.round((s.winRate - 50) * 2.2), 5, 16)
              : 9;
          continue;
        }
        const w = intel.weakAgainst.find((e) => e.championId === opp.id);
        if (w) {
          score -=
            typeof w.winRate === 'number'
              ? clamp(Math.round((50 - w.winRate) * 2.2), 5, 16)
              : 8;
          continue;
        }
        if (intel.evenMatchups.some((e) => e.championId === opp.id)) {
          continue;
        }
      }
      if (b?.strongAgainstIds.includes(opp.id)) score += 9;
      if (b?.weakAgainstIds.includes(opp.id)) score -= 8;
    }
  }

  // Tương khắc chất đội hình tĩnh
  const oppPhysicalRatio =
    opponents.filter((o) => o.damageType === 'physical').length / opponents.length;
  const teamTanks = team.filter((c) => c.roles.includes('tank')).length;
  if (oppPhysicalRatio >= 0.8 && teamTanks >= 1) score += 10;

  const oppMobile = opponents.filter((o) => o.tags.isMobile).length;
  const teamCC = team.filter((c) => c.tags.hasHardCC).length;
  if (oppMobile >= 2 && teamCC >= 3) score += 8;

  return clamp(Math.round(score), 0, 100);
}

function scoreMetaStrength(
  team: Champion[],
  metaCn: MetaCnData,
  rankTier: RankTierId,
): number {
  if (team.length === 0) return 0;
  let sum = 0;
  for (const c of team) {
    const matching = metaCn.rows.filter(
      (r) => r.championId === c.id && r.rankTier === rankTier,
    );
    if (matching.length > 0) {
      const best = Math.max(...matching.map((m) => m.strengthScore));
      sum += best;
    } else {
      sum += 68;
    }
  }
  return clamp(Math.round(sum / team.length), 0, 100);
}

function computePowerCurve(team: Champion[]): PowerCurveScore {
  if (team.length === 0) return { early: 50, mid: 50, late: 50 };
  let early = 0;
  let mid = 0;
  let late = 0;

  for (const c of team) {
    const isEarlyChamp = c.tags.isBurst || c.roles.includes('assassin') || c.roles.includes('fighter');
    const isMidChamp = c.tags.hasEngage || c.roles.includes('fighter') || c.roles.includes('mage');
    const isLateChamp = c.tags.isScaling || c.roles.includes('marksman') || c.roles.includes('tank');

    early += isEarlyChamp ? 78 : c.tags.isScaling ? 48 : 62;
    mid += isMidChamp ? 80 : 66;
    late += isLateChamp ? 85 : c.roles.includes('assassin') ? 52 : 64;
  }

  return {
    early: clamp(Math.round(early / team.length), 0, 100),
    mid: clamp(Math.round(mid / team.length), 0, 100),
    late: clamp(Math.round(late / team.length), 0, 100),
  };
}

function buildBreakdown(
  team: Champion[],
  opponents: Champion[],
  metaCn: MetaCnData,
  builds: BuildsWrMetaData,
  rankTier: RankTierId,
  matchups?: MatchupsData | null,
): StaticAxisBreakdown {
  const damageBalance = scoreDamageBalance(team);
  const teamfightControl = scoreTeamfightControl(team);
  const matchupAdvantage = scoreMatchupAdvantage(team, opponents, builds, matchups);
  const metaStrength = scoreMetaStrength(team, metaCn, rankTier);
  const totalScore = round1(
    0.25 * damageBalance +
      0.25 * teamfightControl +
      0.3 * matchupAdvantage +
      0.2 * metaStrength,
  );
  return {
    damageBalance,
    teamfightControl,
    matchupAdvantage,
    metaStrength,
    totalScore,
  };
}

export function evaluateStaticMatchScorecard(params: {
  allyChampionIds: string[];
  enemyChampionIds: string[];
  champions: Champion[];
  metaCn: MetaCnData;
  builds: BuildsWrMetaData;
  matchups?: MatchupsData | null;
  rankTier?: RankTierId;
}): StaticMatchScorecard {
  const {
    allyChampionIds,
    enemyChampionIds,
    champions,
    metaCn,
    builds,
    matchups,
    rankTier = 'diamond_plus',
  } = params;

  const champMap = new Map(champions.map((c) => [c.id, c]));
  const allyTeam = allyChampionIds
    .map((id) => champMap.get(id))
    .filter((c): c is Champion => Boolean(c));
  const enemyTeam = enemyChampionIds
    .map((id) => champMap.get(id))
    .filter((c): c is Champion => Boolean(c));

  const emptyAxis: StaticAxisBreakdown = {
    damageBalance: 0,
    teamfightControl: 0,
    matchupAdvantage: 0,
    metaStrength: 0,
    totalScore: 0,
  };

  if (allyTeam.length === 0 || enemyTeam.length === 0) {
    return {
      isReady: false,
      isPartial: true,
      partialNoticeVi: 'Cần quét hoặc chọn ít nhất 1 tướng mỗi bên để chạy bảng chấm điểm tĩnh so sánh 2 đội.',
      allyCount: allyTeam.length,
      enemyCount: enemyTeam.length,
      ally: emptyAxis,
      enemy: emptyAxis,
      advantageDelta: 0,
      verdictVi: 'Chưa đủ dữ liệu 2 đội để chấm điểm tĩnh.',
      allyCurve: { early: 50, mid: 50, late: 50 },
      enemyCurve: { early: 50, mid: 50, late: 50 },
      gamePlanPhaseVi: 'Hãy quét ảnh trận đấu hoặc thêm tướng 2 bên để nhận kế hoạch đánh tối ưu.',
      inferredEnemyThreats: inferThreatsFromEnemyChampions(enemyTeam),
      keyInsightsVi: [],
    };
  }

  const ally = buildBreakdown(allyTeam, enemyTeam, metaCn, builds, rankTier, matchups);
  const enemy = buildBreakdown(enemyTeam, allyTeam, metaCn, builds, rankTier, matchups);
  const advantageDelta = round1(ally.totalScore - enemy.totalScore);
  const allyCurve = computePowerCurve(allyTeam);
  const enemyCurve = computePowerCurve(enemyTeam);
  const inferredEnemyThreats = inferThreatsFromEnemyChampions(enemyTeam);

  const isPartial = allyTeam.length < 5 || enemyTeam.length < 5;
  const partialNoticeVi = isPartial
    ? `Đang chấm tạm (${allyTeam.length} vs ${enemyTeam.length} tướng) — bảng điểm tĩnh sẽ chuẩn xác nhất khi đủ 5v5.`
    : undefined;

  let verdictVi: string;
  if (advantageDelta >= 6) {
    verdictVi = `Đội ta vượt trội rõ rệt (+${advantageDelta} điểm tĩnh) — chỉ cần đánh đúng nhịp mục tiêu là dễ áp đảo.`;
  } else if (advantageDelta <= -6) {
    verdictVi = `Đội hình địch đang nhỉnh hơn (${advantageDelta} điểm tĩnh) — cần xoay đồ khắc chế sớm và tránh giao tranh lỗi.`;
  } else {
    verdictVi = `Thế trận cân bằng (${advantageDelta >= 0 ? '+' : ''}${advantageDelta} điểm tĩnh) — thắng bại quyết định ở kiểm soát mục tiêu và lên đồ counter chuẩn.`;
  }

  const earlyDiff = allyCurve.early - enemyCurve.early;
  const lateDiff = allyCurve.late - enemyCurve.late;
  let gamePlanPhaseVi: string;
  if (earlyDiff >= 7 && lateDiff < 0) {
    gamePlanPhaseVi =
      'Đội ta mạnh ĐẦU TRẬN hơn địch: hãy chủ động ép đường, tranh chấp Rồng/Sứ Giả sớm và kết thúc nhanh trước phút 15.';
  } else if (lateDiff >= 7 && earlyDiff <= 0) {
    gamePlanPhaseVi =
      'Đội ta mạnh CUỐI TRẬN hơn địch: ưu tiên đánh chắc giữ farm, hạn chế giao tranh 50-50 đầu trận để lật kèo mạnh sau mốc 2–3 trang bị.';
  } else {
    gamePlanPhaseVi =
      'Sức mạnh 2 đội khá đều qua các giai đoạn: tập trung kiểm soát tầm nhìn trước mục tiêu lớn 30 giây và dồn khống chế vào chủ lực địch.';
  }

  const keyInsightsVi: string[] = [];
  if (ally.damageBalance < 55) {
    keyInsightsVi.push('Cảnh báo: Đội ta đang nghiêng về 1 loại sát thương — nên lên sớm món Xuyên Giáp / Xuyên Kháng Phép.');
  }
  if (enemy.damageBalance < 55) {
    const mostlyPhys = enemyTeam.filter((c) => c.damageType === 'physical').length > enemyTeam.length / 2;
    keyInsightsVi.push(
      mostlyPhys
        ? 'Điểm yếu địch: Đội địch nghiêng toàn Sát thương Vật lý — lên Giày Thép Gai + 1 món Giáp là cực kỳ lời!'
        : 'Điểm yếu địch: Đội địch nghiêng nhiều Sát thương Phép — lên Giày Thủy Ngân / Kháng Phép sẽ bẻ gãy sát thương địch.',
    );
  }
  if (ally.teamfightControl >= enemy.teamfightControl + 10) {
    keyInsightsVi.push('Lợi thế giao tranh tổng 5v5 thuộc về đội ta nhờ chống chịu và khống chế tốt hơn.');
  } else if (enemy.teamfightControl >= ally.teamfightControl + 10) {
    keyInsightsVi.push('Địch giao tranh 5v5 mạnh hơn — nên tách đẩy cánh, bắt lẻ hoặc câu chiêu cuối địch trước khi đánh tổng.');
  }
  if (inferredEnemyThreats.includes('heavy_heal')) {
    keyInsightsVi.push('Đội địch có khả năng hồi phục mạnh — ưu tiên mảnh Vết Thương Sâu sớm.');
  }

  return {
    isReady: true,
    isPartial,
    ...(partialNoticeVi ? { partialNoticeVi } : {}),
    allyCount: allyTeam.length,
    enemyCount: enemyTeam.length,
    ally,
    enemy,
    advantageDelta,
    verdictVi,
    allyCurve,
    enemyCurve,
    gamePlanPhaseVi,
    inferredEnemyThreats,
    keyInsightsVi,
  };
}
