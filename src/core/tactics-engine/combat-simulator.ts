import type {
  BuildsWrMetaData,
  Champion,
  MetaCnData,
} from '../types/index.ts';
import type {
  CombatFactorComparison,
  Duel1v1SimulationResult,
  GamePhaseId,
  LiveMatchState,
  MacroStrategyId,
  ScannedPlayerStats,
  Teamfight5v5SimulationResult,
} from '../types/tactics.ts';
import { evaluateStaticMatchScorecard } from '../static-scorer/index.ts';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function getPhaseChampionPower(champ: Champion, phase: GamePhaseId): number {
  const isEarly =
    champ.roles.includes('assassin') ||
    (champ.roles.includes('fighter') && !champ.tags.isScaling) ||
    champ.tags.hasEngage;
  const isLate =
    champ.tags.isScaling ||
    champ.roles.includes('marksman') ||
    champ.roles.includes('mage');

  if (phase === 'early') return isEarly ? 66 : isLate ? 44 : 55;
  if (phase === 'mid') return 60;
  return isLate ? 70 : isEarly ? 46 : 56;
}

function scoreDuelKeystoneAndSpells(
  player: ScannedPlayerStats,
  opponentChamp?: Champion,
): { score: number; notes: string[] } {
  let score = 50;
  const notes: string[] = [];

  // Ngọc Siêu Cấp trong tay đôi 1v1
  switch (player.keystoneId) {
    case 'conqueror':
    case 'lethal-tempo':
    case 'empowerment':
      score += 12;
      notes.push('ngọc tay đôi kéo dài mạnh');
      break;
    case 'electrocute':
    case 'first-strike':
    case 'dark-harvest':
      score += 9;
      notes.push('ngọc dồn combo 1 nhịp mạnh');
      break;
    case 'grasp':
    case 'fleet-footwork':
      score += 7;
      notes.push('ngọc trụ đường & trao đổi ngắn tốt');
      break;
    case 'aery':
    case 'arcane-comet':
      score += 5;
      notes.push('ngọc cấu rỉa từ xa');
      break;
    case 'glacial-augment':
    case 'guardian':
      score += 2;
      break;
  }

  // Phép bổ trợ chiến đấu trực diện 1v1
  if (player.spellIds.includes('ignite')) {
    score += opponentChamp?.tags.hasHealOrShield ? 13 : 9;
    notes.push('có Thiêu Đốt (đốt chuẩn + cắt hồi máu)');
  }
  if (player.spellIds.includes('exhaust')) {
    score += 11;
    notes.push('có Kiệt Sức (giảm mạnh sát thương địch)');
  }
  if (player.spellIds.includes('barrier')) {
    score += 9;
    notes.push('có Lá Chắn chặn sốc sát thương');
  }
  if (player.spellIds.includes('ghost')) {
    score += 7;
    notes.push('có Tốc Hành thả diều/truy đuổi');
  }
  if (player.spellIds.includes('heal')) {
    score += 6;
    notes.push('có Hồi Máu');
  }
  if (player.spellIds.includes('smite') || player.spellIds.includes('teleport')) {
    score += 2;
  }

  return { score: clamp(score, 25, 95), notes };
}

function getChampionWinRateScore(champId: string, metaCn: MetaCnData): number {
  const rows = metaCn.rows.filter((r) => r.championId === champId);
  if (rows.length === 0) return 55;
  const best = Math.max(...rows.map((r) => r.strengthScore));
  return clamp(best, 35, 95);
}

export function simulate1v1Duel(params: {
  allyPlayer: ScannedPlayerStats;
  enemyPlayer: ScannedPlayerStats;
  liveState: LiveMatchState;
  champions: Champion[];
  metaCn: MetaCnData;
  builds: BuildsWrMetaData;
}): Duel1v1SimulationResult {
  const { allyPlayer, enemyPlayer, liveState, champions, metaCn, builds } = params;
  const champMap = new Map(champions.map((c) => [c.id, c]));

  const allyChamp = allyPlayer.championId ? champMap.get(allyPlayer.championId) : undefined;
  const enemyChamp = enemyPlayer.championId ? champMap.get(enemyPlayer.championId) : undefined;

  const allyName = allyChamp?.nameVi ?? 'Tướng Ta';
  const enemyName = enemyChamp?.nameVi ?? 'Tướng Địch';

  // 1. Sức mạnh Vàng & Đồ thực tế (trọng số lớn nhất trong Tốc Chiến: 38%)
  const allyGold = allyPlayer.gold ?? 5000;
  const enemyGold = enemyPlayer.gold ?? 5000;
  const goldDiff = allyGold - enemyGold;
  const allyGoldScore = clamp(Math.round(50 + goldDiff / 120), 10, 95);
  const enemyGoldScore = clamp(Math.round(50 - goldDiff / 120), 10, 95);

  // 2. Chênh lệch Cấp độ & Giai đoạn trận (24%)
  const allyLv = allyPlayer.level ?? 8;
  const enemyLv = enemyPlayer.level ?? 8;
  const lvDiff = allyLv - enemyLv;
  const allyPhaseBase = allyChamp ? getPhaseChampionPower(allyChamp, liveState.phase) : 55;
  const enemyPhaseBase = enemyChamp ? getPhaseChampionPower(enemyChamp, liveState.phase) : 55;
  const allyLvPhaseScore = clamp(Math.round(allyPhaseBase + lvDiff * 9), 15, 95);
  const enemyLvPhaseScore = clamp(Math.round(enemyPhaseBase - lvDiff * 9), 15, 95);

  // 3. Kèo chất tướng & Khắc chế (20%)
  let allyMatchup = allyChamp ? getChampionWinRateScore(allyChamp.id, metaCn) * 0.65 + 15 : 50;
  let enemyMatchup = enemyChamp ? getChampionWinRateScore(enemyChamp.id, metaCn) * 0.65 + 15 : 50;

  if (allyChamp && enemyChamp) {
    const allyBuild = builds.builds[allyChamp.id];
    const enemyBuild = builds.builds[enemyChamp.id];
    if (allyBuild?.strongAgainstIds.includes(enemyChamp.id)) allyMatchup += 12;
    if (allyBuild?.weakAgainstIds.includes(enemyChamp.id)) enemyMatchup += 12;
    if (enemyBuild?.strongAgainstIds.includes(allyChamp.id)) enemyMatchup += 10;
    if (enemyBuild?.weakAgainstIds.includes(allyChamp.id)) allyMatchup += 10;

    // Đấu sĩ/Sát thủ thường có ưu thế tay đôi hơn Hỗ trợ thuần
    if (allyChamp.roles.includes('fighter') && enemyChamp.roles.includes('support')) allyMatchup += 14;
    if (enemyChamp.roles.includes('fighter') && allyChamp.roles.includes('support')) enemyMatchup += 14;
  }
  allyMatchup = clamp(Math.round(allyMatchup), 20, 95);
  enemyMatchup = clamp(Math.round(enemyMatchup), 20, 95);

  // 4. Ngọc Siêu Cấp & Phép Bổ Trợ 1v1 (18%)
  const allyKit = scoreDuelKeystoneAndSpells(allyPlayer, enemyChamp);
  const enemyKit = scoreDuelKeystoneAndSpells(enemyPlayer, allyChamp);

  // Cộng điểm nhịp trận (KDA momentum nhẹ)
  const allyKdaBonus = clamp(((allyPlayer.kills ?? 0) - (allyPlayer.deaths ?? 0)) * 1.2, -5, 6);
  const enemyKdaBonus = clamp(((enemyPlayer.kills ?? 0) - (enemyPlayer.deaths ?? 0)) * 1.2, -5, 6);

  const allyTotal =
    allyGoldScore * 0.38 +
    allyLvPhaseScore * 0.24 +
    allyMatchup * 0.2 +
    allyKit.score * 0.18 +
    allyKdaBonus;
  const enemyTotal =
    enemyGoldScore * 0.38 +
    enemyLvPhaseScore * 0.24 +
    enemyMatchup * 0.2 +
    enemyKit.score * 0.18 +
    enemyKdaBonus;

  const diff = allyTotal - enemyTotal;
  const allyWinProb = clamp(Math.round(50 + diff * 1.15), 10, 90);
  const enemyWinProb = 100 - allyWinProb;

  let verdictTone: Duel1v1SimulationResult['verdictTone'];
  let verdictVi: string;
  if (allyWinProb >= 58) {
    verdictTone = 'favorable';
    verdictVi = `${allyName} đang CHIẾM ƯU THẾ SOLO (${allyWinProb}% vs ${enemyWinProb}%) — có thể chủ động ép đánh tay đôi hoặc đẩy lẻ bắt ${enemyName}.`;
  } else if (allyWinProb <= 42) {
    verdictTone = 'unfavorable';
    verdictVi = `${allyName} đang THUA KÈO SOLO (${allyWinProb}% vs ${enemyWinProb}%) — TUYỆT ĐỐI tránh lao vào 1v1 trực diện với ${enemyName} lúc này!`;
  } else {
    verdictTone = 'even';
    verdictVi = `Kèo 1v1 CÂN BẰNG (${allyWinProb}% vs ${enemyWinProb}%) — thắng bại quyết định ở ai tung chiêu khống chế/phép bổ trợ chuẩn trước.`;
  }

  const factors: CombatFactorComparison[] = [
    {
      labelVi: 'Vàng & Trang bị hiện tại',
      allyScore: allyGoldScore,
      enemyScore: enemyGoldScore,
      noteVi:
        goldDiff >= 400
          ? `${allyName} hơn ${goldDiff.toLocaleString('vi-VN')} vàng.`
          : goldDiff <= -400
            ? `${enemyName} đang hơn ${Math.abs(goldDiff).toLocaleString('vi-VN')} vàng.`
            : 'Lượng vàng hai bên khá ngang nhau.',
    },
    {
      labelVi: `Cấp độ & Giai đoạn (${liveState.phaseLabelVi.split(' (')[0]})`,
      allyScore: allyLvPhaseScore,
      enemyScore: enemyLvPhaseScore,
      noteVi: `Cấp ${allyLv} vs Cấp ${enemyLv} (${lvDiff === 0 ? 'ngang cấp' : lvDiff > 0 ? `hơn ${lvDiff} cấp` : `thua ${Math.abs(lvDiff)} cấp`}).`,
    },
    {
      labelVi: 'Kèo chất tướng & Sức mạnh Meta',
      allyScore: allyMatchup,
      enemyScore: enemyMatchup,
      noteVi:
        allyMatchup > enemyMatchup + 5
          ? `Chất tướng ${allyName} có lợi thế kèo trước ${enemyName}.`
          : enemyMatchup > allyMatchup + 5
            ? `${enemyName} có bộ chiêu gây khó chịu cho ${allyName}.`
            : 'Kèo chất tướng khá cân bằng.',
    },
    {
      labelVi: 'Ngọc Siêu Cấp & Phép Bổ Trợ',
      allyScore: allyKit.score,
      enemyScore: enemyKit.score,
      noteVi:
        enemyPlayer.spellIds.includes('ignite') || enemyPlayer.spellIds.includes('exhaust')
          ? `${enemyName} có phép tay đôi mạnh (${enemyKit.notes.slice(0, 2).join(', ')}).`
          : allyKit.notes.length > 0
            ? `${allyName}: ${allyKit.notes.slice(0, 2).join(', ')}.`
            : 'Hai bên tương đương về ngọc/phép.',
    },
  ];

  // Đề xuất chiến thuật solo cụ thể
  const tacticsVi: string[] = [];
  if (verdictTone === 'unfavorable') {
    tacticsVi.push(
      `Không đánh kéo dài 1v1: chỉ ăn lính an toàn dưới trụ hoặc đẩy nhanh lính rồi đảo đường tạo thế 2v1.`,
    );
    if (goldDiff <= -800) {
      tacticsVi.push(
        `Chênh lệch ${Math.abs(goldDiff).toLocaleString('vi-VN')} vàng tương đương gần 1 mảnh/món đồ — hãy farm bù mốc trang bị tiếp theo trước khi đụng ${enemyName}.`,
      );
    }
    if (enemyPlayer.spellIds.includes('ignite')) {
      tacticsVi.push(
        `${enemyName} đang cầm Thiêu Đốt — đừng tin vào hồi máu khi thấp máu, lùi sớm trước ngưỡng 35% máu.`,
      );
    }
    if (enemyPlayer.spellIds.includes('exhaust')) {
      tacticsVi.push(
        `${enemyName} cầm Kiệt Sức — dụ địch xả Kiệt Sức trước rồi rút nhẹ 2.5 giây sau mới quay lại xả chiêu cuối.`,
      );
    }
  } else if (verdictTone === 'favorable') {
    tacticsVi.push(
      `Chủ động chiếm bụi kiểm soát thế lính, ép ${enemyName} mất lính hoặc buộc Rừng địch phải ra cứu đường.`,
    );
    if (allyPlayer.itemIds.includes('hullbreaker') || allyChamp?.roles.includes('fighter')) {
      tacticsVi.push(
        `Tận dụng lợi thế tay đôi để đẩy lẻ cánh ngược hang Rồng/Baron, ép địch cử 2 người ra chặn rồi rút an toàn.`,
      );
    } else {
      tacticsVi.push(
        `Dùng lợi thế vàng/cấp để ép đối thủ biến về trước khi mục tiêu lớn xuất hiện 30 giây.`,
      );
    }
  } else {
    tacticsVi.push(
      `Đánh nhịp ngắn cấu máu trước — chỉ all-in khi ${enemyName} vừa tung hụt kỹ năng khống chế hoặc kỹ năng gây sát thương chính.`,
    );
    tacticsVi.push(
      `Kiểm tra bản đồ nhỏ trước khi đánh tay đôi 50–50 để tránh bị Rừng địch phản gank.`,
    );
  }

  return {
    allyChampionId: allyPlayer.championId ?? '',
    enemyChampionId: enemyPlayer.championId ?? '',
    allyWinProb,
    enemyWinProb,
    verdictTone,
    verdictVi,
    factors,
    tacticsVi: tacticsVi.slice(0, 4),
  };
}

function pickPriorityCarry(
  players: ScannedPlayerStats[],
  champMap: Map<string, Champion>,
): { championId: string; nameVi: string; reasonVi: string } | null {
  let best: { p: ScannedPlayerStats; threat: number } | null = null;
  for (const p of players) {
    if (!p.championId) continue;
    const c = champMap.get(p.championId);
    const goldScore = (p.gold ?? 4000) / 100;
    const kdaScore = (p.kills ?? 0) * 6 + (p.assists ?? 0) * 1.5 - (p.deaths ?? 0) * 2.5;
    const lvScore = (p.level ?? 8) * 3;
    const roleBonus =
      c?.roles.includes('marksman') || c?.roles.includes('mage') || c?.roles.includes('assassin')
        ? 10
        : 0;
    const threat = goldScore + kdaScore + lvScore + roleBonus;
    if (!best || threat > best.threat) {
      best = { p, threat };
    }
  }

  if (!best || !best.p.championId) return null;
  const c = champMap.get(best.p.championId);
  const kdaText =
    best.p.kills !== null && best.p.deaths !== null && best.p.assists !== null
      ? `KDA ${best.p.kills}/${best.p.deaths}/${best.p.assists}`
      : '';
  const goldText = best.p.gold ? `${best.p.gold.toLocaleString('vi-VN')} vàng` : '';
  const parts = [kdaText, goldText, best.p.level ? `Cấp ${best.p.level}` : ''].filter(Boolean);
  return {
    championId: best.p.championId,
    nameVi: c?.nameVi ?? best.p.championId,
    reasonVi: parts.length > 0 ? parts.join(' · ') : 'Chủ lực sát thương chính của đội',
  };
}

export function simulate5v5Teamfight(params: {
  allyPlayers: ScannedPlayerStats[];
  enemyPlayers: ScannedPlayerStats[];
  liveState: LiveMatchState;
  champions: Champion[];
  metaCn: MetaCnData;
  builds: BuildsWrMetaData;
}): Teamfight5v5SimulationResult {
  const { allyPlayers, enemyPlayers, liveState, champions, metaCn, builds } = params;
  const champMap = new Map(champions.map((c) => [c.id, c]));

  const allyIds = allyPlayers.map((p) => p.championId).filter((x): x is string => Boolean(x));
  const enemyIds = enemyPlayers.map((p) => p.championId).filter((x): x is string => Boolean(x));

  const baseCard = evaluateStaticMatchScorecard({
    allyChampionIds: allyIds,
    enemyChampionIds: enemyIds,
    champions,
    metaCn,
    builds,
  });

  // 1. Sức mạnh chất đội hình 5v5 gốc (từ Bảng Chấm Điểm Tĩnh: 32%)
  const allyCompScore = clamp(
    Math.round(baseCard.ally.teamfightControl * 0.55 + baseCard.ally.damageBalance * 0.45),
    20,
    95,
  );
  const enemyCompScore = clamp(
    Math.round(baseCard.enemy.teamfightControl * 0.55 + baseCard.enemy.damageBalance * 0.45),
    20,
    95,
  );

  // 2. Chênh lệch Vàng & Đồ thực tế toàn đội (40% — yếu tố quyết định lớn nhất trong trận!)
  const allyGold =
    liveState.allyTotalGold > 0
      ? liveState.allyTotalGold
      : allyPlayers.reduce((s, p) => s + (p.gold ?? 4500), 0);
  const enemyGold =
    liveState.enemyTotalGold > 0
      ? liveState.enemyTotalGold
      : enemyPlayers.reduce((s, p) => s + (p.gold ?? 4500), 0);
  const goldDiff = allyGold - enemyGold;
  const allyEconomyScore = clamp(Math.round(50 + goldDiff / 240), 10, 95);
  const enemyEconomyScore = clamp(Math.round(50 - goldDiff / 240), 10, 95);

  // 3. Chênh lệch Cấp độ & Sức mạnh đúng Giai đoạn trận hiện tại (18%)
  const allyAvgLv =
    allyPlayers.filter((p) => p.level !== null).length > 0
      ? allyPlayers.reduce((s, p) => s + (p.level ?? 8), 0) / allyPlayers.length
      : 8;
  const enemyAvgLv =
    enemyPlayers.filter((p) => p.level !== null).length > 0
      ? enemyPlayers.reduce((s, p) => s + (p.level ?? 8), 0) / enemyPlayers.length
      : 8;
  const lvDiff = allyAvgLv - enemyAvgLv;

  const phaseKey = liveState.phase;
  const allyPhaseCurve = baseCard.allyCurve[phaseKey];
  const enemyPhaseCurve = baseCard.enemyCurve[phaseKey];
  const allyPhaseScore = clamp(Math.round(allyPhaseCurve + lvDiff * 8), 15, 95);
  const enemyPhaseScore = clamp(Math.round(enemyPhaseCurve - lvDiff * 8), 15, 95);

  // 4. Lợi thế Phép Bổ Trợ & Ngọc Giao Tranh Tổng (10%)
  const scoreTeamUtility = (ps: ScannedPlayerStats[]): number => {
    let sc = 50;
    for (const p of ps) {
      if (p.spellIds.includes('exhaust')) sc += 5;
      if (p.spellIds.includes('heal')) sc += 3;
      if (p.spellIds.includes('ignite')) sc += 2;
      if (p.keystoneId === 'glacial-augment' || p.keystoneId === 'guardian' || p.keystoneId === 'aery') {
        sc += 4;
      }
      if (p.keystoneId === 'conqueror' || p.keystoneId === 'lethal-tempo') sc += 3;
    }
    return clamp(sc, 30, 95);
  };
  const allyUtilScore = scoreTeamUtility(allyPlayers);
  const enemyUtilScore = scoreTeamUtility(enemyPlayers);

  const allyTotal =
    allyEconomyScore * 0.4 +
    allyCompScore * 0.32 +
    allyPhaseScore * 0.18 +
    allyUtilScore * 0.1;
  const enemyTotal =
    enemyEconomyScore * 0.4 +
    enemyCompScore * 0.32 +
    enemyPhaseScore * 0.18 +
    enemyUtilScore * 0.1;

  const allyWinProb = clamp(Math.round(50 + (allyTotal - enemyTotal) * 1.15), 10, 90);
  const enemyWinProb = 100 - allyWinProb;

  const enemyPriorityTarget = pickPriorityCarry(enemyPlayers, champMap);
  const allyProtectTarget = pickPriorityCarry(allyPlayers, champMap);

  const hasSplitPusher = allyPlayers.some(
    (p) =>
      p.itemIds.includes('hullbreaker') ||
      p.championId === 'tryndamere' ||
      p.championId === 'fiora' ||
      p.championId === 'jax' ||
      p.championId === 'camille' ||
      p.championId === 'yone' ||
      p.championId === 'sion',
  );
  const hasAssassinPick = allyIds.some((id) => champMap.get(id)?.roles.includes('assassin'));

  // Quyết định chiến thuật vĩ mô tối ưu
  let recommendedStrategy: MacroStrategyId;
  let strategyTitleVi: string;
  let verdictVi: string;
  const actionPlanVi: string[] = [];

  if (allyWinProb >= 56) {
    recommendedStrategy = 'fight_5v5';
    strategyTitleVi = 'Chủ Động Ép Giao Tranh 5v5 & Ăn Mục Tiêu Lớn';
    verdictVi = `Đội Ta đang NHỈNH HƠN TRONG 5v5 (${allyWinProb}% vs ${enemyWinProb}%) — tập trung đủ 5 người ép Rồng / Baron để kết thúc nhanh ván đấu.`;
    actionPlanVi.push(
      'Kiểm soát tầm nhìn quanh hang Rồng/Baron trước 30 giây, buộc địch phải bước vào thế giao tranh bất lợi.',
    );
    if (enemyPriorityTarget) {
      actionPlanVi.push(
        `Giữ khống chế cứng khóa chết ${enemyPriorityTarget.nameVi} (${enemyPriorityTarget.reasonVi}) ngay khi giao tranh nổ ra.`,
      );
    }
    if (allyProtectTarget) {
      actionPlanVi.push(
        `Bảo kê ${allyProtectTarget.nameVi} xả sát thương tự do, không tự tách lẻ để địch bắt góc.`,
      );
    }
  } else if (goldDiff <= -2500 && hasSplitPusher) {
    recommendedStrategy = 'split_push';
    strategyTitleVi = 'Tránh 5v5 Trực Diện — Đẩy Lẻ 1-4 Câu Người & Bù Vàng';
    verdictVi = `Đội Ta đang THUA THẾ 5v5 (${allyWinProb}% vs ${enemyWinProb}%, chênh ${goldDiff.toLocaleString('vi-VN')} vàng) — đánh 5v5 thẳng mặt rất dễ quét sạch!`;
    actionPlanVi.push(
      'Cho tướng đẩy lẻ (có Búa Tiến Công / tay đôi khỏe) đẩy cánh đối diện hang mục tiêu để kéo 2 người địch ra giải vây.',
    );
    actionPlanVi.push(
      '4 đồng minh còn lại giữ trụ đường giữa, dọn lính từ xa — tuyệt đối không lao lên mở giao tranh thiếu người.',
    );
    if (enemyPriorityTarget) {
      actionPlanVi.push(
        `Chỉ phản công khi ${enemyPriorityTarget.nameVi} (${enemyPriorityTarget.reasonVi}) lộ diện sai vị trí hoặc đã xả hết chiêu quan trọng.`,
      );
    }
    actionPlanVi.push(
      'Bỏ các Rồng nhỏ không bắt buộc để đổi trụ cánh và farm bù đủ mốc 2–3 trang bị cốt lõi.',
    );
  } else if (allyWinProb <= 45 && hasAssassinPick) {
    recommendedStrategy = 'pick_off';
    strategyTitleVi = 'Phục Kích Sương Mù & Bắt Lẻ Tạo Thế 5v4';
    verdictVi = `Đội Địch đánh 5v5 mạnh hơn (${enemyWinProb}% vs ${allyWinProb}%) — không dàn hàng đánh thẳng, hãy phá mắt bắt lẻ trước khi vào hang mục tiêu!`;
    actionPlanVi.push(
      'Đổi Máy Quét và phục kích bụi sông / rừng địch để hạ gục 1 người đi lẻ trước khi tranh chấp Rồng/Baron.',
    );
    if (enemyPriorityTarget) {
      actionPlanVi.push(
        `Mục tiêu bắt lẻ số 1: ${enemyPriorityTarget.nameVi} (${enemyPriorityTarget.reasonVi}) — dồn sát thương kết liễu trước khi Hỗ trợ địch kịp bảo kê.`,
      );
    }
    actionPlanVi.push(
      'Lên sớm đồ khắc chế (Vết Thương Sâu / Kháng Phép / Giáp) theo đồ địch vừa đọc để rút ngắn khoảng cách sức mạnh.',
    );
  } else {
    recommendedStrategy = 'stall_and_scale';
    strategyTitleVi = 'Thủ Chắc Dọn Lính, Chờ Mốc Đồ & Đợi Địch Đánh Lỗi';
    verdictVi =
      allyWinProb < 48
        ? `Đội Ta đang bất lợi nhẹ trong 5v5 (${allyWinProb}% vs ${enemyWinProb}%) — ưu tiên thủ trụ, dọn lính sạch và chờ địch băng trụ lỗi.`
        : `Giao tranh 5v5 khá CÂN BẰNG (${allyWinProb}% vs ${enemyWinProb}%) — đội nào chiếm tầm nhìn trước và chọn mục tiêu chuẩn sẽ thắng.`;
    actionPlanVi.push(
      'Không tranh chấp mù quáng khi chưa có đủ tầm nhìn và chưa có đủ chiêu cuối của cả 5 người.',
    );
    if (enemyPriorityTarget) {
      actionPlanVi.push(
        `Cảnh giác tầm sát thương của ${enemyPriorityTarget.nameVi} (${enemyPriorityTarget.reasonVi}) — giữ Kiệt Sức / Đồng Hồ Cát cho pha lao vào của địch.`,
      );
    }
    actionPlanVi.push(
      liveState.phase === 'early'
        ? 'Tập trung farm chuẩn lính, giữ trụ ngoài và tránh thua thêm mạng lẻ.'
        : 'Chờ hoàn thành trang bị khắc chế tiếp theo rồi mới tổ chức giao tranh mục tiêu lớn.',
    );
  }

  const factors: CombatFactorComparison[] = [
    {
      labelVi: 'Kinh tế (Vàng & Trang bị toàn đội)',
      allyScore: allyEconomyScore,
      enemyScore: enemyEconomyScore,
      noteVi:
        goldDiff >= 1000
          ? `Đội Ta đang dẫn +${goldDiff.toLocaleString('vi-VN')} vàng.`
          : goldDiff <= -1000
            ? `Đội Địch đang dẫn +${Math.abs(goldDiff).toLocaleString('vi-VN')} vàng.`
            : 'Tổng vàng hai đội đang cân bằng.',
    },
    {
      labelVi: 'Chất đội hình 5v5 (Giao tranh & Cân bằng)',
      allyScore: allyCompScore,
      enemyScore: enemyCompScore,
      noteVi:
        allyCompScore > enemyCompScore + 5
          ? 'Đội hình ta mở giao tranh & phối hợp 5v5 đẹp hơn.'
          : enemyCompScore > allyCompScore + 5
            ? 'Đội hình địch có nhiều khống chế/tuyến đầu 5v5 mạnh hơn.'
            : 'Chất đội hình 5v5 hai bên tương đương.',
    },
    {
      labelVi: `Sức mạnh đúng giai đoạn (${liveState.phaseLabelVi.split(' (')[0]})`,
      allyScore: allyPhaseScore,
      enemyScore: enemyPhaseScore,
      noteVi: `Cấp TB ${allyAvgLv.toFixed(1)} vs ${enemyAvgLv.toFixed(1)}.`,
    },
    {
      labelVi: 'Ngọc & Phép Bổ Trợ Giao Tranh',
      allyScore: allyUtilScore,
      enemyScore: enemyUtilScore,
      noteVi: 'Tính tổng hiệu quả Kiệt Sức, Hồi Máu, Thiêu Đốt và Ngọc giao tranh tổng.',
    },
  ];

  return {
    allyWinProb,
    enemyWinProb,
    phase: liveState.phase,
    phaseLabelVi: liveState.phaseLabelVi,
    goldDiff,
    verdictVi,
    recommendedStrategy,
    strategyTitleVi,
    enemyPriorityTarget,
    allyProtectTarget,
    factors,
    actionPlanVi: actionPlanVi.slice(0, 4),
  };
}
