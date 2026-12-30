import type { Champion, Item, MechanicsWikiData } from '../types/index.ts';
import type { EncyclopediaItemEntry } from '../types/encyclopedia.ts';
import type { LiveMatchState, ScannedPlayerStats } from '../types/tactics.ts';
import type {
  AutoTestMatrixResult,
  AutoTestScenarioRanking,
  CombatSimulationResult,
  TacticalScenarioId,
} from '../types/combat-sim.ts';
import { SCENARIO_TITLE_VI, runCombatSimulation } from './tick-simulator.ts';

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

function selectCandidateTestItems(params: {
  focusPlayer: ScannedPlayerStats;
  champions: Champion[];
  items: Item[];
}): Item[] {
  const { focusPlayer, champions, items } = params;
  const champ = focusPlayer.championId
    ? champions.find((c) => c.id === focusPlayer.championId)
    : undefined;
  const itemMap = new Map(items.map((it) => [it.id, it]));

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
    if (heldIds.has(it.id)) return false;
    // C3: Loại ngay nếu trùng bất kỳ nhóm nội tại duy nhất nào
    if (it.uniquePassiveGroups.some((g) => heldUniqueGroups.has(g))) return false;
    if (it.category === 'enchant') return it.id === 'enchant-stasis';
    return (
      it.forClasses.includes(desiredClass) ||
      (desiredClass !== 'tank' && it.forClasses.includes('tank') && it.counterThreats.length > 0)
    );
  });

  // Ưu tiên các món có khả năng counter mạnh / đột biến giao tranh
  const PRIORITY_IDS = new Set([
    'guardian-angel',
    'enchant-stasis',
    'mortal-reminder',
    'morellonomicon',
    'chempunk-chainsword',
    'serpents-fang',
    'oceanids-trident',
    'force-of-nature',
    'thornmail',
    'randuins-omen',
    'rabadon-deathcap',
    'infinity-edge',
    'bloodthirster',
    'black-cleaver',
    'liandrys-torment',
    'crown-shattered-queen',
  ]);

  candidates.sort((a, b) => {
    const pa = (PRIORITY_IDS.has(a.id) ? 10 : 0) + a.counterThreats.length * 2;
    const pb = (PRIORITY_IDS.has(b.id) ? 10 : 0) + b.counterThreats.length * 2;
    return pb - pa || a.cost - b.cost;
  });

  return candidates.slice(0, 6);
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

  const baseScenario: TacticalScenarioId =
    mode === '1v1' ? 'duel_all_in' : 'standard_front_to_back';

  const baseline = runCombatSimulation({
    mode,
    scenarioId: baseScenario,
    allyPlayers: allyRoster,
    enemyPlayers: enemyRoster,
    champions,
    items,
    encyclopediaItems,
    mechanics,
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

    const summaryVi = `${outcomeText} (${sim.durationSec.toFixed(1)}s · ${hpDiffText} · ST Ta ${deltaDamageDealt >= 0 ? '+' : ''}${deltaDamageDealt.toLocaleString('vi-VN')})`;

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
      simulation: sim,
    };
  };

  // 1. Chạy toàn bộ các kịch bản chiến thuật với đồ hiện tại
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
          });
    rawEntries.push(
      buildEntry(
        `sc-${sc}`,
        sc === baseScenario ? `Hiện trạng: ${SCENARIO_TITLE_VI[sc]}` : SCENARIO_TITLE_VI[sc],
        sc,
        sim,
        null,
      ),
    );
  }

  // 2. Xoay test lắp thêm từng món đồ khắc chế/cốt lõi vào tướng trọng tâm của bạn
  if (focusAlly) {
    const candidateItems = selectCandidateTestItems({
      focusPlayer: focusAlly,
      champions,
      items,
    });
    const bestTacticalSc: TacticalScenarioId =
      mode === '1v1' ? 'duel_all_in' : 'focus_enemy_carry';

    for (const extraItem of candidateItems) {
      const upgradedAllies = allyRoster.map((p) =>
        p.slotIndex === focusAlly.slotIndex
          ? { ...p, itemIds: [...p.itemIds, extraItem.id] }
          : p,
      );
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
      });
      const focusName =
        champions.find((c) => c.id === focusAlly.championId)?.nameVi ?? 'Tướng bạn';
      rawEntries.push(
        buildEntry(
          `item-${extraItem.id}`,
          `Lắp thêm ${extraItem.nameVi} cho ${focusName} + ${SCENARIO_TITLE_VI[bestTacticalSc]}`,
          bestTacticalSc,
          sim,
          extraItem,
        ),
      );
    }
  }

  rawEntries.sort((a, b) => b.rankScore - a.rankScore || a.id.localeCompare(b.id));
  const rankings: AutoTestScenarioRanking[] = rawEntries.map((e, i) => ({
    ...e,
    rank: i + 1,
  }));

  const top = rankings[0];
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
    elapsedMs: Number(Math.max(0.1, t1 - t0).toFixed(1)),
  };
}
