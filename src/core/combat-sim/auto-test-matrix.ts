import type { Champion, Item, MechanicsWikiData, ThreatTag } from '../types/index.ts';
import type { EncyclopediaItemEntry } from '../types/encyclopedia.ts';
import type { LiveMatchState, ScannedPlayerStats } from '../types/tactics.ts';
import type {
  AutoTestMatrixResult,
  AutoTestScenarioRanking,
  CombatSimulationResult,
  TacticalScenarioId,
} from '../types/combat-sim.ts';
import { inferThreatsFromEnemyChampions } from '../static-scorer/index.ts';
import { inferEnemyPlaystyleDirections } from '../tactics-engine/live-state-parser.ts';
import {
  SCENARIO_TITLE_VI,
  runCombatSimulation,
  type SimUnitTemplateCacheEntry,
} from './tick-simulator.ts';
import { getChampionMap, getItemMap } from './stat-builder.ts';

const THREAT_LABEL_SHORT_VI: Record<ThreatTag, string> = {
  heavy_heal: 'Hồi phục / Hút máu mạnh',
  heavy_shield: 'Nhiều Lá chắn / Bảo kê',
  heavy_mr: 'Dồn Sát thương Phép cao',
  heavy_armor: 'Chống chịu Giáp dày',
  heavy_hp: 'Nhiều Máu tối đa',
  heavy_burst: 'Sốc sát thương / Sát thủ',
  heavy_cc: 'Nhiều Khống chế cứng',
  heavy_crit_as: 'Chí mạng & Tốc đánh cao',
};

const THREAT_COUNTER_ITEM_IDS: Record<ThreatTag, string[]> = {
  heavy_heal: ['mortal-reminder', 'chempunk-chainsword', 'morellonomicon', 'thornmail'],
  heavy_shield: ['serpents-fang', 'oceanids-trident'],
  heavy_mr: [
    'kaenic-rookern',
    'force-of-nature',
    'maw-of-malmortius',
    'banshee-s-veil',
    'hollow-radiance',
    'wits-end',
    'amaranths-twinguard',
    'enchant-stasis',
  ],
  heavy_armor: ['black-cleaver', 'mortal-reminder', 'serylda-grudge', 'void-staff'],
  heavy_hp: ['blade-of-the-ruined-king', 'liandrys-torment', 'divine-sunderer', 'searing-crown', 'sundered-sky'],
  heavy_burst: [
    'guardian-angel',
    'enchant-stasis',
    'banshee-s-veil',
    'steraks-gage',
    'immortal-shieldbow',
    'deaths-dance',
    'kaenic-rookern',
  ],
  heavy_cc: ['enchant-quicksilver', 'banshee-s-veil', 'edge-of-night', 'steraks-gage'],
  heavy_crit_as: ['randuins-omen', 'frozen-heart', 'thornmail', 'guardian-angel'],
};

function formatIntViFast(n: number): string {
  const rounded = Math.round(n);
  const absStr = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return rounded < 0 ? `-${absStr}` : absStr;
}

function computeRankScore(
  sim: CombatSimulationResult,
  baseline: CombatSimulationResult,
): number {
  let score = 0;
  if (sim.winner === 'ally') score += 1000;
  else if (sim.winner === 'draw') score += 450;

  if (baseline.winner !== 'ally' && sim.winner === 'ally') {
    score += 500; // Ưu tiên cao nhất cho phương án LẬT KÈO từ Thua -> Thắng!
  }

  score += (sim.allySurvivors - sim.enemySurvivors) * 180;
  score += (sim.allyRemainingHpPct - sim.enemyRemainingHpPct) * 4;
  score += (sim.allyTotalDamage - sim.enemyTotalDamage) * 0.02;
  return Math.round(score);
}

interface EnemyAdaptationProfile {
  activeThreats: ThreatTag[];
  highThreats: Set<ThreatTag>;
  summaryVi: string;
  recommendedTacticalScenario: TacticalScenarioId;
}

function analyzeEnemyAdaptation(params: {
  mode: '1v1' | '5v5';
  enemyRoster: ScannedPlayerStats[];
  champions: Champion[];
  items: Item[];
}): EnemyAdaptationProfile {
  const { mode, enemyRoster, champions, items } = params;
  const champMap = getChampionMap(champions);
  const enemyChampionIds = enemyRoster
    .map((p) => p.championId)
    .filter((id): id is string => Boolean(id));
  const enemyItemIds = enemyRoster.flatMap((p) => p.itemIds);
  const enemyChamps = enemyChampionIds
    .map((id) => champMap.get(id))
    .filter((c): c is Champion => Boolean(c));

  const directions = inferEnemyPlaystyleDirections({
    enemyChampionIds,
    enemyItemIds,
    enemyPlayers: enemyRoster,
    champions,
    items,
  });

  const staticThreats = inferThreatsFromEnemyChampions(enemyChamps);
  const threatOrder: ThreatTag[] = [];
  const highThreats = new Set<ThreatTag>();

  for (const d of directions) {
    if (!threatOrder.includes(d.threat)) threatOrder.push(d.threat);
    if (d.severity === 'high') highThreats.add(d.threat);
  }
  for (const t of staticThreats) {
    if (!threatOrder.includes(t)) threatOrder.push(t);
  }

  // Phát hiện thêm trường hợp đội địch nhiều sát thương phép / AP mạnh dù chưa đủ 3 tướng phép
  const magicCount = enemyChamps.filter((c) => c.damageType === 'magic').length;
  const apItemCount = enemyItemIds.filter((id) =>
    ['rabadon-deathcap', 'ludens-echo', 'lich-bane', 'infinity-orb', 'liandrys-torment'].includes(
      id,
    ),
  ).length;
  if ((magicCount >= 2 || apItemCount >= 2) && !threatOrder.includes('heavy_mr')) {
    threatOrder.push('heavy_mr');
    if (magicCount >= 3 || apItemCount >= 3) highThreats.add('heavy_mr');
  }

  // Chọn kịch bản chiến thuật thích ứng theo hướng đánh của địch
  let recommendedTacticalScenario: TacticalScenarioId;
  if (mode === '1v1') {
    if (threatOrder.includes('heavy_burst') || threatOrder.includes('heavy_cc')) {
      recommendedTacticalScenario = 'duel_bait_spells';
    } else if (threatOrder.includes('heavy_heal') || threatOrder.includes('heavy_hp')) {
      recommendedTacticalScenario = 'duel_kite_and_poke';
    } else {
      recommendedTacticalScenario = 'duel_all_in';
    }
  } else {
    if (threatOrder.includes('heavy_burst') || threatOrder.includes('heavy_mr')) {
      recommendedTacticalScenario = 'focus_enemy_carry';
    } else if (threatOrder.includes('heavy_shield') || threatOrder.includes('heavy_crit_as')) {
      recommendedTacticalScenario = 'backline_dive';
    } else {
      recommendedTacticalScenario = 'focus_enemy_carry';
    }
  }

  const topLabels = threatOrder.slice(0, 3).map((t) => THREAT_LABEL_SHORT_VI[t]);
  const summaryVi =
    topLabels.length > 0
      ? `Hướng đánh & đồ địch nổi bật: ${topLabels.join(' · ')} → tự ưu tiên thử các món đồ khắc chế sát trận nhất.`
      : 'Đội địch đang lên đồ cân bằng — quét đồng đều các món sát thương & sinh tồn tối ưu theo chất tướng của bạn.';

  return {
    activeThreats: threatOrder,
    highThreats,
    summaryVi,
    recommendedTacticalScenario,
  };
}

function selectCandidateTestItems(params: {
  focusPlayer: ScannedPlayerStats;
  champions: Champion[];
  items: Item[];
  encyclopediaItems?: EncyclopediaItemEntry[];
  enemyProfile: EnemyAdaptationProfile;
}): Array<{ item: Item; counterReasonVi: string }> {
  const { focusPlayer, champions, items, encyclopediaItems = [], enemyProfile } = params;
  const champMap = getChampionMap(champions);
  const champ = focusPlayer.championId ? champMap.get(focusPlayer.championId) : undefined;
  const itemMap = getItemMap(items);

  // Spec 012 (H3): Khi chạy trên dữ liệu thật (có iconUrl), tự chặn mọi món thiếu iconUrl hoặc không thuộc Xếp Hạng
  const hasRealIcons = items.some((it) => /^https?:\/\//.test(it.iconUrl ?? ''));
  const rankedEncIds =
    encyclopediaItems.length > 0 && encyclopediaItems.some((e) => Array.isArray(e.gameModes))
      ? new Set(
          encyclopediaItems
            .filter((e) => Array.isArray(e.gameModes) && e.gameModes.includes('ranked'))
            .map((e) => e.itemId ?? e.id ?? ''),
        )
      : null;

  // C3: Thu thập toàn bộ nhóm nội tại duy nhất mà tướng đang cầm để TUYỆT ĐỐI không đề xuất trùng!
  const heldIds = new Set(focusPlayer.itemIds);
  const heldUniqueGroups = new Set<string>();
  for (const iid of focusPlayer.itemIds) {
    const it = itemMap.get(iid);
    if (!it) continue;
    for (const g of it.uniquePassiveGroups) {
      heldUniqueGroups.add(g);
    }
  }

  const desiredClass: 'physical' | 'magic' | 'tank' =
    champ?.damageType === 'magic'
      ? 'magic'
      : champ?.roles.includes('tank')
        ? 'tank'
        : 'physical';

  const candidates = items.filter((it) => {
    if (it.category !== 'completed' && it.category !== 'enchant') return false;
    if (hasRealIcons && !/^https?:\/\//.test(it.iconUrl ?? '')) return false;
    if (rankedEncIds && !rankedEncIds.has(it.id)) return false;
    if (heldIds.has(it.id)) return false;
    // C3: Loại ngay nếu trùng bất kỳ nhóm nội tại duy nhất nào
    if (it.uniquePassiveGroups.some((g) => heldUniqueGroups.has(g))) return false;
    if (it.category === 'enchant') {
      return it.id === 'enchant-stasis' || it.id === 'enchant-quicksilver';
    }
    return (
      it.forClasses.includes(desiredClass) ||
      (desiredClass !== 'tank' && it.forClasses.includes('tank') && it.counterThreats.length > 0)
    );
  });

  const BASE_PRIORITY_IDS = new Set([
    'guardian-angel',
    'enchant-stasis',
    'mortal-reminder',
    'morellonomicon',
    'chempunk-chainsword',
    'serpents-fang',
    'oceanids-trident',
    'kaenic-rookern',
    'force-of-nature',
    'maw-of-malmortius',
    'banshee-s-veil',
    'hollow-radiance',
    'searing-crown',
    'sundered-sky',
    'thornmail',
    'randuins-omen',
    'rabadon-deathcap',
    'infinity-edge',
    'bloodthirster',
    'black-cleaver',
    'liandrys-torment',
  ]);

  const scored = candidates.map((it) => {
    let score = (BASE_PRIORITY_IDS.has(it.id) ? 10 : 0) + it.counterThreats.length * 2;
    if (it.forClasses.includes(desiredClass)) score += 6;

    const matchedThreats: ThreatTag[] = [];
    for (const t of enemyProfile.activeThreats) {
      const explicitList = THREAT_COUNTER_ITEM_IDS[t] ?? [];
      const matchesThreat =
        it.counterThreats.includes(t) || explicitList.includes(it.id);
      if (matchesThreat) {
        const idxBoost = explicitList.includes(it.id)
          ? Math.max(4, 14 - explicitList.indexOf(it.id) * 2)
          : 8;
        const severityBoost = enemyProfile.highThreats.has(t) ? 18 : 10;
        score += idxBoost + severityBoost;
        matchedThreats.push(t);
      }
    }

    const counterReasonVi =
      matchedThreats.length > 0
        ? `Khắc chế trực tiếp hướng địch (${matchedThreats.slice(0, 2).map((t) => THREAT_LABEL_SHORT_VI[t]).join(' + ')})`
        : it.counterTipVi || `Gia tăng sức mạnh cốt lõi & sinh tồn cho ${champ?.nameVi ?? 'tướng của bạn'}`;

    return { item: it, score, counterReasonVi };
  });

  scored.sort((a, b) => b.score - a.score || a.item.cost - b.item.cost);
  return scored.slice(0, 6).map(({ item, counterReasonVi }) => ({ item, counterReasonVi }));
}

export function runAutoTestMatrix(params: {
  mode: '1v1' | '5v5';
  liveState: LiveMatchState;
  focusAllySlot: number;
  focusEnemySlot?: number;
  champions: Champion[];
  items: Item[];
  encyclopediaItems?: EncyclopediaItemEntry[];
  mechanics?: MechanicsWikiData | null;
}): AutoTestMatrixResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const {
    mode,
    liveState,
    focusAllySlot,
    focusEnemySlot = 0,
    champions,
    items,
    encyclopediaItems = [],
    mechanics,
  } = params;

  const allAllies = liveState.players.filter((p) => p.team === 'ally' && p.championId);
  const allEnemies = liveState.players.filter((p) => p.team === 'enemy' && p.championId);

  const focusAlly =
    allAllies.find((p) => p.slotIndex === focusAllySlot) ?? allAllies[0];
  const focusEnemy =
    allEnemies.find((p) => p.slotIndex === focusEnemySlot) ?? allEnemies[0];

  const allyRoster = mode === '1v1' ? (focusAlly ? [focusAlly] : []) : allAllies;
  const enemyRoster = mode === '1v1' ? (focusEnemy ? [focusEnemy] : []) : allEnemies;

  const enemyProfile = analyzeEnemyAdaptation({
    mode,
    enemyRoster,
    champions,
    items,
  });

  const baseScenario: TacticalScenarioId =
    mode === '1v1' ? 'duel_all_in' : 'standard_front_to_back';
  const unitCache = new Map<ScannedPlayerStats, SimUnitTemplateCacheEntry>();

  const baseline = runCombatSimulation({
    mode,
    scenarioId: baseScenario,
    allyPlayers: allyRoster,
    enemyPlayers: enemyRoster,
    champions,
    items,
    encyclopediaItems,
    mechanics,
    unitCache,
  });

  const tacticalScenarios: TacticalScenarioId[] =
    mode === '1v1'
      ? ['duel_all_in', 'duel_bait_spells', 'duel_kite_and_poke']
      : [
          'standard_front_to_back',
          'focus_enemy_carry',
          'backline_dive',
          'pick_5v4',
          'enemy_engage_first',
        ];

  const rawEntries: Omit<AutoTestScenarioRanking, 'rank'>[] = [];
  const baseTaken = baseline.combatants
    .filter((c) => c.team === 'ally')
    .reduce((s, c) => s + c.damageTaken, 0);

  const buildEntry = (
    id: string,
    labelVi: string,
    scenarioId: TacticalScenarioId,
    sim: CombatSimulationResult,
    extraItem: Item | null,
    counterReasonVi?: string,
  ): Omit<AutoTestScenarioRanking, 'rank'> => {
    const simTaken = sim.combatants
      .filter((c) => c.team === 'ally')
      .reduce((s, c) => s + c.damageTaken, 0);
    const deltaSurvivors = sim.allySurvivors - baseline.allySurvivors;
    const deltaHpPct = sim.allyRemainingHpPct - baseline.allyRemainingHpPct;
    const deltaDamageDealt = sim.allyTotalDamage - baseline.allyTotalDamage;
    const deltaDamageTaken = simTaken - baseTaken;
    const flippedToWin = baseline.winner !== 'ally' && sim.winner === 'ally';

    const outcomeText =
      sim.winner === 'ally'
        ? flippedToWin
          ? 'LẬT KÈO THẮNG'
          : 'THẮNG'
        : sim.winner === 'draw'
          ? 'HÒA SÁT NÚT'
          : 'VẪN THUA';

    const hpDiffText =
      deltaHpPct > 0
        ? `+${deltaHpPct}% máu dư`
        : deltaHpPct < 0
          ? `${deltaHpPct}% máu dư`
          : 'ngang máu';

    const summaryVi = `${outcomeText} (${sim.durationSec.toFixed(1)}s · ${hpDiffText} · ST Ta ${deltaDamageDealt >= 0 ? '+' : ''}${formatIntViFast(deltaDamageDealt)})`;

    return {
      id,
      labelVi,
      scenarioId,
      extraItemId: extraItem?.id ?? null,
      extraItemNameVi: extraItem?.nameVi ?? null,
      rankScore: computeRankScore(sim, baseline),
      flippedToWin,
      deltaSurvivors,
      deltaHpPct,
      deltaDamageDealt,
      deltaDamageTaken,
      summaryVi,
      ...(counterReasonVi ? { counterReasonVi } : {}),
      simulation: sim,
    };
  };

  // 1. Chạy toàn bộ các kịch bản chiến thuật với đồ hiện tại (tắt recordFrames khi chấm điểm nhanh, chỉ ghi khung 3D cho baseline & #1 thắng!)
  for (const sc of tacticalScenarios) {
    const sim =
      sc === baseScenario
        ? baseline
        : runCombatSimulation({
            mode,
            scenarioId: sc,
            allyPlayers: allyRoster,
            enemyPlayers: enemyRoster,
            champions,
            items,
            encyclopediaItems,
            mechanics,
            recordFrames: false,
            unitCache,
          });
    rawEntries.push(
      buildEntry(
        `sc-${sc}`,
        sc === baseScenario ? `Hiện trạng: ${SCENARIO_TITLE_VI[sc]}` : SCENARIO_TITLE_VI[sc],
        sc,
        sim,
        null,
        `Thử đổi thế giao tranh: ${SCENARIO_TITLE_VI[sc]}`,
      ),
    );
  }

  // 2. Xoay test lắp thêm từng món đồ khắc chế THÍCH ỨNG theo đồ & lối đánh địch (R8)
  if (focusAlly) {
    const candidateItems = selectCandidateTestItems({
      focusPlayer: focusAlly,
      champions,
      items,
      encyclopediaItems,
      enemyProfile,
    });
    const bestTacticalSc: TacticalScenarioId = enemyProfile.recommendedTacticalScenario;
    const upgradedPlayersByItemId = new Map<string, ScannedPlayerStats[]>();
    const focusName =
      (focusAlly.championId ? getChampionMap(champions).get(focusAlly.championId)?.nameVi : undefined) ??
      'Tướng bạn';

    for (const { item: extraItem, counterReasonVi } of candidateItems) {
      const upgradedAllies = allyRoster.map((p) =>
        p.slotIndex === focusAlly.slotIndex
          ? { ...p, itemIds: [...p.itemIds, extraItem.id] }
          : p,
      );
      upgradedPlayersByItemId.set(extraItem.id, upgradedAllies);
      const sim = runCombatSimulation({
        mode,
        scenarioId: bestTacticalSc,
        allyPlayers: upgradedAllies,
        enemyPlayers: enemyRoster,
        champions,
        items,
        encyclopediaItems,
        mechanics,
        testedExtraItemId: extraItem.id,
        testedExtraItemNameVi: extraItem.nameVi,
        recordFrames: false,
        unitCache,
      });
      rawEntries.push(
        buildEntry(
          `item-${extraItem.id}`,
          `Lắp thêm ${extraItem.nameVi} cho ${focusName} + ${SCENARIO_TITLE_VI[bestTacticalSc]}`,
          bestTacticalSc,
          sim,
          extraItem,
          counterReasonVi,
        ),
      );
    }

    rawEntries.sort((a, b) => b.rankScore - a.rankScore || a.id.localeCompare(b.id));
    const rankings: AutoTestScenarioRanking[] = rawEntries.map((e, i) => ({
      ...e,
      rank: i + 1,
    }));

    // Ghi đầy đủ khung hình 3D/2D cho phương án tối ưu #1 (nếu khác baseline) để phát ngay lập tức
    const top = rankings[0];
    if (top && (!top.simulation.frames || top.simulation.frames.length === 0)) {
      const topAllies = top.extraItemId
        ? upgradedPlayersByItemId.get(top.extraItemId) ?? allyRoster
        : allyRoster;
      top.simulation = runCombatSimulation({
        mode,
        scenarioId: top.scenarioId,
        allyPlayers: topAllies,
        enemyPlayers: enemyRoster,
        champions,
        items,
        encyclopediaItems,
        mechanics,
        testedExtraItemId: top.extraItemId,
        testedExtraItemNameVi: top.extraItemNameVi,
        recordFrames: true,
        unitCache,
      });
    }

    let bestRecommendationVi = 'Chưa đủ dữ liệu tướng hai bên để xếp hạng phương án.';
    if (top) {
      if (top.flippedToWin) {
        bestRecommendationVi = `Phương án tối ưu #1 giúp LẬT KÈO THẮNG: ${top.labelVi} (${top.summaryVi}).`;
      } else if (top.simulation.winner === 'ally') {
        bestRecommendationVi = `Phương án thắng chắc nhất (#1): ${top.labelVi} — ${top.summaryVi}.`;
      } else {
        bestRecommendationVi = `Hiện tại mọi kịch bản đều đang bất lợi — ít thiệt hại nhất là: ${top.labelVi} (${top.summaryVi}). Nên farm thêm 1 mốc đồ trước khi đánh tổng!`;
      }
    }

    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      mode,
      baseline,
      rankings,
      bestRecommendationVi,
      enemyContextSummaryVi: enemyProfile.summaryVi,
      elapsedMs: Number(Math.max(0.1, t1 - t0).toFixed(1)),
    };
  }

  rawEntries.sort((a, b) => b.rankScore - a.rankScore || a.id.localeCompare(b.id));
  const rankings: AutoTestScenarioRanking[] = rawEntries.map((e, i) => ({
    ...e,
    rank: i + 1,
  }));

  // Ghi đầy đủ khung hình 3D/2D cho phương án tối ưu #1 (nếu khác baseline) để phát ngay lập tức
  const top = rankings[0];
  if (top && (!top.simulation.frames || top.simulation.frames.length === 0)) {
    top.simulation = runCombatSimulation({
      mode,
      scenarioId: top.scenarioId,
      allyPlayers: allyRoster,
      enemyPlayers: enemyRoster,
      champions,
      items,
      encyclopediaItems,
      mechanics,
      testedExtraItemId: top.extraItemId,
      testedExtraItemNameVi: top.extraItemNameVi,
      recordFrames: true,
      unitCache,
    });
  }
  let bestRecommendationVi = 'Chưa đủ dữ liệu tướng hai bên để xếp hạng phương án.';
  if (top) {
    if (top.flippedToWin) {
      bestRecommendationVi = `Phương án tối ưu #1 giúp LẬT KÈO THẮNG: ${top.labelVi} (${top.summaryVi}).`;
    } else if (top.simulation.winner === 'ally') {
      bestRecommendationVi = `Phương án thắng chắc nhất (#1): ${top.labelVi} — ${top.summaryVi}.`;
    } else {
      bestRecommendationVi = `Hiện tại mọi kịch bản đều đang bất lợi — ít thiệt hại nhất là: ${top.labelVi} (${top.summaryVi}). Nên farm thêm 1 mốc đồ trước khi đánh tổng!`;
    }
  }

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    mode,
    baseline,
    rankings,
    bestRecommendationVi,
    enemyContextSummaryVi: enemyProfile.summaryVi,
    elapsedMs: Number(Math.max(0.1, t1 - t0).toFixed(1)),
  };
}
