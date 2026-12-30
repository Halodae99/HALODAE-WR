import type { Champion, Item, MechanicsWikiData } from '../types/index.ts';
import type { EncyclopediaItemEntry } from '../types/encyclopedia.ts';
import type { ScannedPlayerStats } from '../types/tactics.ts';
import type {
  CombatActionFrame,
  CombatDamagePopup,
  CombatEventLogEntry,
  CombatSimulationResult,
  CombatTickFrame,
  CombatUnitFrame,
  CombatantSimReport,
  CombatantStatSheet,
  TacticalScenarioId,
} from '../types/combat-sim.ts';
import {
  KEYSTONE_LABEL_VI,
  extractPassiveFlags,
  type PassiveFlags,
} from './effects-registry.ts';
import { buildCombatantStatSheet } from './stat-builder.ts';

const DT = 0.25;
const MAX_TICKS = 100; // Dừng sạch tại 25.0s (C5)

const ARENA_MIN_X = 60;
const ARENA_MAX_X = 940;
const ARENA_MIN_Y = 60;
const ARENA_MAX_Y = 360;

export const SCENARIO_TITLE_VI: Record<TacticalScenarioId, string> = {
  standard_front_to_back: 'Đánh chuẩn tuyến trước → tuyến sau',
  focus_enemy_carry: 'Dồn khóa Chủ lực nguy hiểm nhất địch',
  backline_dive: 'Đột kích bọc hậu tuyến sau địch',
  pick_5v4: 'Phục kích bắt lẻ trước 1 mục tiêu (mở thế 5v4)',
  enemy_engage_first: 'Địch mở giao tranh úp sọt trước',
  duel_all_in: 'Solo 1v1 khô máu trực diện',
  duel_bait_spells: 'Dụ địch hụt chiêu / Kiệt Sức trước rồi phản công',
  duel_kite_and_poke: 'Cấu rỉa thả diều giữ khoảng cách',
};

interface ActiveShield {
  amount: number;
  remainingSec: number;
}

interface SimUnit {
  stats: CombatantStatSheet;
  flags: PassiveFlags;
  hp: number;
  alive: boolean;
  diedAtSec: number | null;
  shields: ActiveShield[];
  // Tọa độ 2D trên sân 1000×420 (Spec 009 — R7)
  x: number;
  y: number;
  facingRight: boolean;
  // Trạng thái & thời gian hiệu lực
  ccRemainingSec: number;
  stasisRemainingSec: number;
  revivingRemainingSec: number;
  delayStartSec: number;
  gwRemainingSec: number; // Vết Thương Sâu (trần 40% - C3)
  exhaustRemainingSec: number; // -40% sát thương gây ra
  glacialDebuffSec: number; // -15% sát thương gây ra
  igniteRemainingSec: number;
  igniteDps: number;
  igniteSource: SimUnit | null;
  liandryRemainingSec: number;
  liandrySource: SimUnit | null;
  // Bộ đếm chiêu & nội tại
  attackTimer: number;
  skillTimer: number;
  ultUsed: boolean;
  electrocuteHits: number;
  electrocuteCd: number;
  conquerorStacks: number;
  lethalTempoStacks: number;
  graspTimer: number;
  lifelineUsed: boolean;
  stasisUsed: boolean;
  gaUsed: boolean;
  igniteUsed: boolean;
  exhaustUsed: boolean;
  barrierUsed: boolean;
  healUsed: boolean;
  // Thống kê hậu trận chuẩn TFT
  physicalDamage: number;
  magicDamage: number;
  trueDamage: number;
  damageTaken: number;
  damageMitigated: number;
  healingDone: number;
  shieldingDone: number;
  ccAppliedSec: number;
  triggeredEffects: Set<string>;
}

interface TickRecorder {
  actions: CombatActionFrame[];
  popups: CombatDamagePopup[];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function getEffectiveResist(
  resist: number,
  flatPen: number,
  pctPen: number,
): number {
  const afterPct = resist * (1 - pctPen);
  return Math.max(0, afterPct - flatPen);
}

function damageMultiplier(resist: number): number {
  return 100 / (100 + Math.max(0, resist));
}

function getTotalShield(u: SimUnit): number {
  return u.shields.reduce((s, sh) => s + sh.amount, 0);
}

function assignInitialPositions(
  allies: SimUnit[],
  enemies: SimUnit[],
  mode: '1v1' | '5v5',
): void {
  if (mode === '1v1') {
    if (allies[0]) {
      allies[0].x = 260;
      allies[0].y = 210;
      allies[0].facingRight = true;
    }
    if (enemies[0]) {
      enemies[0].x = 740;
      enemies[0].y = 210;
      enemies[0].facingRight = false;
    }
    return;
  }

  const placeTeam = (units: SimUnit[], isAlly: boolean) => {
    const front = units.filter((u) => u.stats.isFrontline || !u.stats.isRanged);
    const back = units.filter((u) => !front.includes(u));

    const spreadY = (count: number, idx: number): number => {
      if (count <= 1) return 210;
      const top = 85;
      const bottom = 335;
      return Math.round(top + ((bottom - top) * idx) / (count - 1));
    };

    const frontX = isAlly ? 345 : 655;
    const backX = isAlly ? 165 : 835;

    front.forEach((u, i) => {
      u.x = frontX;
      u.y = spreadY(front.length, i);
      u.facingRight = isAlly;
    });
    back.forEach((u, i) => {
      u.x = backX;
      u.y = spreadY(back.length, i);
      u.facingRight = isAlly;
    });
  };

  placeTeam(allies, true);
  placeTeam(enemies, false);
}

function stepUnitPosition2D(
  u: SimUnit,
  target: SimUnit,
  scenarioId: TacticalScenarioId,
  timeSec: number,
): void {
  const dx = target.x - u.x;
  const dy = target.y - u.y;
  const dist = Math.hypot(dx, dy);
  u.facingRight = dx >= 0;

  const rawRange = u.stats.attackRange ?? (u.stats.isRanged ? 525 : 175);
  const desiredRangePx = clamp(Math.round(rawRange * 0.42), 56, 250);
  const moveSpeed = u.stats.moveSpeed ?? 345;
  const stepPx = (moveSpeed / 345) * 28;

  if (dist > 1) {
    // Kịch bản thả diều: tướng đánh xa lùi nhẹ khi địch cận chiến áp sát
    if (
      scenarioId === 'duel_kite_and_poke' &&
      u.stats.isRanged &&
      !target.stats.isRanged &&
      dist < desiredRangePx * 0.9
    ) {
      u.x -= (dx / dist) * stepPx * 0.72;
      u.y += (u.stats.slotIndex % 2 === 0 ? -1 : 1) * 6;
    } else if (
      scenarioId === 'backline_dive' &&
      u.stats.team === 'ally' &&
      !u.stats.isRanged &&
      dist > desiredRangePx
    ) {
      const diveStep = Math.min(stepPx * 1.45, dist - desiredRangePx * 0.85);
      const flankArc = timeSec <= 2.25 ? (u.stats.slotIndex % 2 === 0 ? -16 : 16) : 0;
      u.x += (dx / dist) * diveStep;
      u.y += (dy / dist) * diveStep + flankArc;
    } else if (dist > desiredRangePx) {
      const move = Math.min(stepPx, dist - desiredRangePx * 0.88);
      u.x += (dx / dist) * move;
      u.y += (dy / dist) * move;
    }
  }

  u.x = clamp(Math.round(u.x), ARENA_MIN_X, ARENA_MAX_X);
  u.y = clamp(Math.round(u.y), ARENA_MIN_Y, ARENA_MAX_Y);
}

function separateOverlappingUnits(units: SimUnit[]): void {
  const aliveUnits = units.filter((u) => u.alive);
  const minSep = 40;
  for (let i = 0; i < aliveUnits.length; i++) {
    for (let j = i + 1; j < aliveUnits.length; j++) {
      const a = aliveUnits[i];
      const b = aliveUnits[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d < minSep) {
        const push = (minSep - d) * 0.5;
        const ux = d > 0.1 ? dx / d : 0;
        const uy = d > 0.1 ? dy / d : i % 2 === 0 ? 1 : -1;
        a.x = clamp(Math.round(a.x - ux * push), ARENA_MIN_X, ARENA_MAX_X);
        a.y = clamp(Math.round(a.y - uy * push), ARENA_MIN_Y, ARENA_MAX_Y);
        b.x = clamp(Math.round(b.x + ux * push), ARENA_MIN_X, ARENA_MAX_X);
        b.y = clamp(Math.round(b.y + uy * push), ARENA_MIN_Y, ARENA_MAX_Y);
      }
    }
  }
}

function snapshotUnitFrame(u: SimUnit): CombatUnitFrame {
  return {
    team: u.stats.team,
    slotIndex: u.stats.slotIndex,
    championId: u.stats.championId,
    nameVi: u.stats.nameVi,
    level: u.stats.level,
    x: u.x,
    y: u.y,
    hp: Math.round(Math.max(0, u.hp)),
    maxHp: u.stats.maxHp,
    shield: Math.round(getTotalShield(u)),
    alive: u.alive,
    stasis: u.stasisRemainingSec > 0,
    reviving: u.revivingRemainingSec > 0,
    cc: u.ccRemainingSec > 0,
    gw: u.gwRemainingSec > 0,
    ignite: u.igniteRemainingSec > 0,
    exhaust: u.exhaustRemainingSec > 0,
    facingRight: u.facingRight,
  };
}

function addShield(
  caster: SimUnit,
  target: SimUnit,
  rawAmount: number,
  durationSec: number,
  label: string,
  timeSec: number,
  events: CombatEventLogEntry[],
  enemyHasShieldReaver: boolean,
  recorder?: TickRecorder,
) {
  let amount = rawAmount;
  if (enemyHasShieldReaver) {
    amount *= 0.6; // Phá Lá Chắn giảm 40% lượng khiên tạo ra
  }
  amount = Math.round(amount);
  if (amount <= 0) return;
  target.shields.push({ amount, remainingSec: durationSec });
  caster.shieldingDone += amount;
  caster.triggeredEffects.add(label);
  events.push({
    timeSec,
    actorChampionId: caster.stats.championId,
    actorNameVi: caster.stats.nameVi,
    actorTeam: caster.stats.team,
    category: 'shield',
    textVi: `${caster.stats.nameVi} kích ${label} (+${amount} lá chắn${enemyHasShieldReaver ? ', bị Phá Lá Chắn' : ''})`,
  });
  if (recorder) {
    recorder.actions.push({
      kind: 'shield',
      fromTeam: caster.stats.team,
      fromSlot: caster.stats.slotIndex,
      toTeam: target.stats.team,
      toSlot: target.stats.slotIndex,
      fromX: caster.x,
      fromY: caster.y,
      toX: target.x,
      toY: target.y,
    });
    recorder.popups.push({
      x: target.x,
      y: clamp(target.y - 26, 20, 390),
      amount,
      kind: 'shield',
    });
  }
}

function applyHeal(
  caster: SimUnit,
  target: SimUnit,
  rawAmount: number,
  label?: string,
  timeSec?: number,
  events?: CombatEventLogEntry[],
  recorder?: TickRecorder,
): number {
  if (!target.alive || target.revivingRemainingSec > 0) return 0;
  // C3: Vết Thương Sâu chỉ giảm tối đa 40% (tuyệt đối không cộng dồn 40% + 40%)
  const gwFactor = target.gwRemainingSec > 0 ? 0.6 : 1.0;
  const actual = Math.min(target.stats.maxHp - target.hp, rawAmount * gwFactor);
  if (actual <= 0.5) return 0;
  target.hp += actual;
  caster.healingDone += actual;
  if (recorder && actual >= 18) {
    recorder.popups.push({
      x: target.x,
      y: clamp(target.y - 24, 20, 390),
      amount: Math.round(actual),
      kind: 'heal',
    });
  }
  if (label && timeSec !== undefined && events) {
    caster.triggeredEffects.add(label);
    events.push({
      timeSec,
      actorChampionId: caster.stats.championId,
      actorNameVi: caster.stats.nameVi,
      actorTeam: caster.stats.team,
      category: 'heal',
      textVi: `${caster.stats.nameVi} kích ${label} (+${Math.round(actual)} máu${target.gwRemainingSec > 0 ? ', giảm 40% do Vết Thương Sâu' : ''})`,
    });
    if (recorder) {
      recorder.actions.push({
        kind: 'heal',
        fromTeam: caster.stats.team,
        fromSlot: caster.stats.slotIndex,
        toTeam: target.stats.team,
        toSlot: target.stats.slotIndex,
        fromX: caster.x,
        fromY: caster.y,
        toX: target.x,
        toY: target.y,
      });
    }
  }
  return actual;
}

function pickTarget(
  attacker: SimUnit,
  enemies: SimUnit[],
  scenarioId: TacticalScenarioId,
): SimUnit | null {
  // C6: Bỏ qua mục tiêu đang Đồng Hồ Cát (Stasis) hoặc đang hồi sinh Giáp Thiên Thần
  const targetable = enemies.filter(
    (e) => e.alive && e.stasisRemainingSec <= 0 && e.revivingRemainingSec <= 0,
  );
  if (targetable.length === 0) return null;

  const isAlly = attacker.stats.team === 'ally';

  // Đánh giá độ nguy hiểm chủ lực (AD/AP + Cấp cao + ít giáp)
  const carryScore = (u: SimUnit) =>
    u.stats.ad * 1.4 + u.stats.ap * 1.2 + u.stats.level * 25 + (u.stats.isFrontline ? -80 : 60);

  const frontlineScore = (u: SimUnit) =>
    (u.stats.isFrontline ? 500 : 0) + u.stats.armor * 3 + u.stats.maxHp * 0.1;

  if (isAlly && (scenarioId === 'focus_enemy_carry' || scenarioId === 'backline_dive')) {
    return [...targetable].sort((a, b) => carryScore(b) - carryScore(a))[0];
  }
  if (isAlly && scenarioId === 'pick_5v4') {
    return [...targetable].sort((a, b) => a.hp + a.stats.armor * 5 - (b.hp + b.stats.armor * 5))[0];
  }

  if (attacker.stats.primaryRole === 'assassin') {
    return [...targetable].sort((a, b) => carryScore(b) - carryScore(a))[0];
  }
  return [...targetable].sort((a, b) => frontlineScore(b) - frontlineScore(a))[0];
}

function dealDamage(params: {
  attacker: SimUnit;
  target: SimUnit;
  rawAmount: number;
  type: 'physical' | 'magic' | 'true';
  timeSec: number;
  events: CombatEventLogEntry[];
  alliesOfTarget: SimUnit[];
  enemiesOfTarget: SimUnit[];
  isAutoAttack?: boolean;
  actionKind?: 'auto' | 'skill' | 'ult';
  recorder?: TickRecorder;
}): number {
  const {
    attacker,
    target,
    type,
    timeSec,
    events,
    enemiesOfTarget,
    isAutoAttack = false,
    actionKind,
    recorder,
  } = params;
  if (!target.alive || target.stasisRemainingSec > 0 || target.revivingRemainingSec > 0) {
    return 0;
  }

  let raw = params.rawAmount;
  if (attacker.exhaustRemainingSec > 0) raw *= 0.6;
  if (attacker.glacialDebuffSec > 0) raw *= 0.85;

  if (target.stats.spellIds.includes('ghost') && !attacker.stats.isRanged && isAutoAttack) {
    raw *= 0.88;
  }

  let firstStrikeBonus = 0;
  if (attacker.stats.keystoneId === 'first-strike' && timeSec <= 3.0 && type !== 'true') {
    firstStrikeBonus = raw * 0.07;
  }

  let postResist = raw;
  let mitigated = 0;
  if (type === 'physical') {
    const effArmor = getEffectiveResist(
      target.stats.armor,
      attacker.stats.armorPenFlat,
      attacker.stats.armorPenPct,
    );
    postResist = raw * damageMultiplier(effArmor);
    mitigated = raw - postResist;
  } else if (type === 'magic') {
    const effMr = getEffectiveResist(
      target.stats.mr,
      attacker.stats.magicPenFlat,
      attacker.stats.magicPenPct,
    );
    postResist = raw * damageMultiplier(effMr);
    mitigated = raw - postResist;
  }

  if (type === 'physical') attacker.physicalDamage += postResist;
  else if (type === 'magic') attacker.magicDamage += postResist;
  else attacker.trueDamage += postResist;

  if (firstStrikeBonus > 0) {
    attacker.trueDamage += firstStrikeBonus;
    postResist += firstStrikeBonus;
  }

  target.damageMitigated += mitigated;
  target.damageTaken += postResist;

  if (recorder && postResist >= 8) {
    const kind = actionKind ?? (isAutoAttack ? 'auto' : 'skill');
    recorder.actions.push({
      kind,
      damageType: type,
      fromTeam: attacker.stats.team,
      fromSlot: attacker.stats.slotIndex,
      toTeam: target.stats.team,
      toSlot: target.stats.slotIndex,
      fromX: attacker.x,
      fromY: attacker.y,
      toX: target.x,
      toY: target.y,
    });
    recorder.popups.push({
      x: target.x,
      y: clamp(target.y - 26, 20, 390),
      amount: Math.round(postResist),
      kind: type,
      isUlt: kind === 'ult',
    });
  }

  // Hấp thụ qua lá chắn trước
  let remainingDmg = postResist;
  for (const sh of target.shields) {
    if (remainingDmg <= 0) break;
    const absorbed = Math.min(sh.amount, remainingDmg);
    sh.amount -= absorbed;
    remainingDmg -= absorbed;
  }
  target.shields = target.shields.filter((s) => s.amount > 0.5);

  target.hp -= remainingDmg;

  if (attacker.flags.grievousWounds && target.gwRemainingSec <= 0.25) {
    target.gwRemainingSec = 4.0;
    attacker.triggeredEffects.add('Vết Thương Sâu');
  } else if (attacker.flags.grievousWounds) {
    target.gwRemainingSec = Math.max(target.gwRemainingSec, 4.0);
  }

  const conqVamp =
    attacker.stats.keystoneId === 'conqueror' && attacker.conquerorStacks >= 6 ? 0.08 : 0;
  const vampRate =
    (isAutoAttack ? attacker.stats.lifestealPct : 0) + attacker.stats.omnivampPct + conqVamp;
  if (vampRate > 0 && postResist > 0) {
    applyHeal(attacker, attacker, postResist * vampRate, undefined, undefined, undefined, recorder);
  }

  if (
    target.alive &&
    target.hp > 0 &&
    !target.lifelineUsed &&
    target.flags.lifelineType !== 'none' &&
    target.hp / target.stats.maxHp < 0.35
  ) {
    target.lifelineUsed = true;
    const shieldVal = 260 + target.stats.level * 18;
    const enemyReaver = enemiesOfTarget.some((e) => e.alive && e.flags.shieldReaver);
    addShield(
      target,
      target,
      shieldVal,
      3.5,
      target.flags.lifelineType === 'ap_shield' ? 'Khiên Chùy Gai' : 'Khiên Bảo Hiểm',
      timeSec,
      events,
      enemyReaver,
      recorder,
    );
  }

  if (
    target.alive &&
    target.hp > 0 &&
    !target.stasisUsed &&
    target.flags.hasStasis &&
    target.hp / target.stats.maxHp < 0.3
  ) {
    target.stasisUsed = true;
    target.stasisRemainingSec = 2.5;
    target.triggeredEffects.add('Đồng Hồ Cát');
    events.push({
      timeSec,
      actorChampionId: target.stats.championId,
      actorNameVi: target.stats.nameVi,
      actorTeam: target.stats.team,
      category: 'shield',
      textVi: `${target.stats.nameVi} bấm Đồng Hồ Cát bất tử 2.5 giây né dồn sát thương`,
    });
  }

  if (target.hp <= 0) {
    if (!target.gaUsed && target.flags.hasGuardianAngel) {
      target.gaUsed = true;
      target.hp = 1;
      target.revivingRemainingSec = 3.0;
      target.triggeredEffects.add('Giáp Thiên Thần');
      events.push({
        timeSec,
        actorChampionId: target.stats.championId,
        actorNameVi: target.stats.nameVi,
        actorTeam: target.stats.team,
        category: 'revive',
        textVi: `${target.stats.nameVi} kích hoạt Giáp Thiên Thần (hồi sinh 50% máu sau 3.0s)`,
      });
    } else {
      target.hp = 0;
      target.alive = false;
      target.diedAtSec = timeSec;
      events.push({
        timeSec,
        actorChampionId: attacker.stats.championId,
        actorNameVi: attacker.stats.nameVi,
        actorTeam: attacker.stats.team,
        category: 'kill',
        textVi: `${attacker.stats.nameVi} hạ gục ${target.stats.nameVi} tại giây ${timeSec.toFixed(2)}s`,
      });
    }
  }

  return postResist;
}

// Helper gọn tránh method trên plain object
function slotIndexOf(u: SimUnit): number {
  return u.stats.slotIndex;
}

declare global {
  // Không cần prototype hack; giữ hàm riêng
}

function createSimUnit(
  player: ScannedPlayerStats,
  champions: Champion[],
  items: Item[],
  encyclopediaItems: EncyclopediaItemEntry[],
  mechanics: MechanicsWikiData | null | undefined,
  mode: '1v1' | '5v5',
  scenarioId: TacticalScenarioId,
): SimUnit {
  const stats = buildCombatantStatSheet({
    player,
    champions,
    items,
    encyclopediaItems,
    mechanics,
    mode,
  });
  const flags = extractPassiveFlags(player.itemIds);

  let delayStartSec = 0;
  if (scenarioId === 'enemy_engage_first' && stats.team === 'ally') {
    delayStartSec = 1.0;
  } else if (scenarioId === 'pick_5v4' && stats.team === 'enemy') {
    delayStartSec = 1.0;
  } else if (
    scenarioId === 'backline_dive' &&
    stats.team === 'ally' &&
    !stats.isRanged
  ) {
    delayStartSec = 0.5;
  } else if (scenarioId === 'duel_bait_spells' && stats.team === 'enemy') {
    delayStartSec = 0.75;
  } else if (scenarioId === 'duel_kite_and_poke' && stats.team === 'enemy' && !stats.isRanged) {
    delayStartSec = 0.75;
  }

  return {
    stats,
    flags,
    hp: stats.maxHp,
    alive: true,
    diedAtSec: null,
    shields: [],
    x: stats.team === 'ally' ? 260 : 740,
    y: 210,
    facingRight: stats.team === 'ally',
    ccRemainingSec: 0,
    stasisRemainingSec: 0,
    revivingRemainingSec: 0,
    delayStartSec,
    gwRemainingSec: 0,
    exhaustRemainingSec: 0,
    glacialDebuffSec: 0,
    igniteRemainingSec: 0,
    igniteDps: 0,
    igniteSource: null,
    liandryRemainingSec: 0,
    liandrySource: null,
    attackTimer: 0,
    skillTimer: 0.5,
    ultUsed: false,
    electrocuteHits: 0,
    electrocuteCd: 0,
    conquerorStacks: 0,
    lethalTempoStacks: 0,
    graspTimer: 0,
    lifelineUsed: false,
    stasisUsed: false,
    gaUsed: false,
    igniteUsed: false,
    exhaustUsed: false,
    barrierUsed: false,
    healUsed: false,
    physicalDamage: 0,
    magicDamage: 0,
    trueDamage: 0,
    damageTaken: 0,
    damageMitigated: 0,
    healingDone: 0,
    shieldingDone: 0,
    ccAppliedSec: 0,
    triggeredEffects: new Set<string>(),
  };
}

export function runCombatSimulation(params: {
  mode: '1v1' | '5v5';
  scenarioId: TacticalScenarioId;
  allyPlayers: ScannedPlayerStats[];
  enemyPlayers: ScannedPlayerStats[];
  champions: Champion[];
  items: Item[];
  encyclopediaItems?: EncyclopediaItemEntry[];
  mechanics?: MechanicsWikiData | null;
  testedExtraItemId?: string | null;
  testedExtraItemNameVi?: string | null;
}): CombatSimulationResult {
  const {
    mode,
    scenarioId,
    champions,
    items,
    encyclopediaItems = [],
    mechanics,
    testedExtraItemId = null,
    testedExtraItemNameVi = null,
  } = params;

  const validAllies = params.allyPlayers.filter((p) => Boolean(p.championId));
  const validEnemies = params.enemyPlayers.filter((p) => Boolean(p.championId));

  const allies = validAllies.map((p) =>
    createSimUnit(p, champions, items, encyclopediaItems, mechanics, mode, scenarioId),
  );
  const enemies = validEnemies.map((p) =>
    createSimUnit(p, champions, items, encyclopediaItems, mechanics, mode, scenarioId),
  );
  assignInitialPositions(allies, enemies, mode);

  const allUnits = [...allies, ...enemies];
  const events: CombatEventLogEntry[] = [];
  const frames: CombatTickFrame[] = [
    {
      timeSec: 0,
      units: allUnits.map(snapshotUnitFrame),
      actions: [],
      popups: [],
    },
  ];

  const partialRosterNoteVi =
    mode === '5v5' && (allies.length < 5 || enemies.length < 5)
      ? `Đang mô phỏng ${allies.length} vs ${enemies.length} tướng hiện có trên sân.`
      : null;

  let durationSec = 0;
  let reachedTimeout = false;

  for (let tick = 1; tick <= MAX_TICKS; tick++) {
    const timeSec = Number((tick * DT).toFixed(2));
    durationSec = timeSec;

    const allyAlive = allies.some((u) => u.alive);
    const enemyAlive = enemies.some((u) => u.alive);
    if (!allyAlive || !enemyAlive) {
      durationSec = Number(((tick - 1) * DT).toFixed(2));
      break;
    }

    const recorder: TickRecorder = { actions: [], popups: [] };

    // 1. Cập nhật đồng hồ hiệu ứng, hồi máu tự nhiên & DoT cho tất cả đơn vị
    for (const u of allUnits) {
      if (!u.alive) continue;

      if (u.revivingRemainingSec > 0) {
        u.revivingRemainingSec = Math.max(0, u.revivingRemainingSec - DT);
        if (u.revivingRemainingSec === 0) {
          u.hp = Math.round(u.stats.maxHp * 0.5);
        }
        continue;
      }

      if (u.stasisRemainingSec > 0) u.stasisRemainingSec = Math.max(0, u.stasisRemainingSec - DT);
      if (u.ccRemainingSec > 0) u.ccRemainingSec = Math.max(0, u.ccRemainingSec - DT);
      if (u.delayStartSec > 0) u.delayStartSec = Math.max(0, u.delayStartSec - DT);
      if (u.gwRemainingSec > 0) u.gwRemainingSec = Math.max(0, u.gwRemainingSec - DT);
      if (u.exhaustRemainingSec > 0) u.exhaustRemainingSec = Math.max(0, u.exhaustRemainingSec - DT);
      if (u.glacialDebuffSec > 0) u.glacialDebuffSec = Math.max(0, u.glacialDebuffSec - DT);
      if (u.electrocuteCd > 0) u.electrocuteCd = Math.max(0, u.electrocuteCd - DT);
      u.graspTimer += DT;

      // Hồi máu tự nhiên theo chỉ số HP Regen thật từ bảng Wiki (Spec 009 — R5)
      if (u.hp < u.stats.maxHp && u.stats.hpRegenPerSec && u.stats.hpRegenPerSec > 0) {
        applyHeal(u, u, u.stats.hpRegenPerSec * DT);
      }

      for (const sh of u.shields) sh.remainingSec -= DT;
      u.shields = u.shields.filter((s) => s.remainingSec > 0 && s.amount > 0.5);

      const uAllies = u.stats.team === 'ally' ? allies : enemies;
      const uEnemies = u.stats.team === 'ally' ? enemies : allies;

      if (u.igniteRemainingSec > 0 && u.igniteSource) {
        u.igniteRemainingSec = Math.max(0, u.igniteRemainingSec - DT);
        u.gwRemainingSec = Math.max(u.gwRemainingSec, DT + 0.25);
        dealDamage({
          attacker: u.igniteSource,
          target: u,
          rawAmount: u.igniteDps * DT,
          type: 'true',
          timeSec,
          events,
          alliesOfTarget: uAllies,
          enemiesOfTarget: uEnemies,
          actionKind: 'skill',
          recorder,
        });
      }
      if (u.alive && u.liandryRemainingSec > 0 && u.liandrySource) {
        u.liandryRemainingSec = Math.max(0, u.liandryRemainingSec - DT);
        dealDamage({
          attacker: u.liandrySource,
          target: u,
          rawAmount: u.stats.maxHp * 0.015 * DT,
          type: 'magic',
          timeSec,
          events,
          alliesOfTarget: uAllies,
          enemiesOfTarget: uEnemies,
          actionKind: 'skill',
          recorder,
        });
      }
    }

    // 2. Hành động chiến đấu & di chuyển 2D của từng tướng còn sống
    for (const u of allUnits) {
      if (
        !u.alive ||
        u.revivingRemainingSec > 0 ||
        u.stasisRemainingSec > 0 ||
        u.delayStartSec > 0
      ) {
        continue;
      }

      const myAllies = u.stats.team === 'ally' ? allies : enemies;
      const myEnemies = u.stats.team === 'ally' ? enemies : allies;
      const enemyHasShieldReaver = myEnemies.some((e) => e.alive && e.flags.shieldReaver);

      if (!u.barrierUsed && u.stats.spellIds.includes('barrier') && u.hp / u.stats.maxHp < 0.65) {
        u.barrierUsed = true;
        addShield(
          u,
          u,
          100 + u.stats.level * 25,
          2.0,
          'Lá Chắn',
          timeSec,
          events,
          enemyHasShieldReaver,
          recorder,
        );
      }
      if (!u.healUsed && u.stats.spellIds.includes('heal')) {
        const injuredAlly = myAllies
          .filter((a) => a.alive && a.revivingRemainingSec <= 0 && a.hp / a.stats.maxHp < 0.55)
          .sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0];
        if (injuredAlly) {
          u.healUsed = true;
          const healVal = 80 + u.stats.level * 20;
          applyHeal(u, u, healVal, 'Hồi Máu', timeSec, events, recorder);
          if (injuredAlly !== u) {
            applyHeal(u, injuredAlly, healVal, undefined, undefined, undefined, recorder);
          }
        }
      }

      if (u.ccRemainingSec > 0) {
        u.skillTimer = Math.max(0, u.skillTimer - DT);
        continue;
      }

      const target = pickTarget(u, myEnemies, scenarioId);
      if (!target) {
        u.skillTimer = Math.max(0, u.skillTimer - DT);
        continue;
      }

      // Di chuyển 2D tiến vào tầm đánh / bọc hậu / thả diều
      stepUnitPosition2D(u, target, scenarioId, timeSec);

      if (!u.igniteUsed && u.stats.spellIds.includes('ignite') && timeSec >= 0.75) {
        u.igniteUsed = true;
        const totalTrue = 60 + u.stats.level * 25;
        target.igniteRemainingSec = 5.0;
        target.igniteDps = totalTrue / 5.0;
        target.igniteSource = u;
        target.gwRemainingSec = Math.max(target.gwRemainingSec, 5.0);
        u.triggeredEffects.add('Thiêu Đốt');
        events.push({
          timeSec,
          actorChampionId: u.stats.championId,
          actorNameVi: u.stats.nameVi,
          actorTeam: u.stats.team,
          category: 'debuff',
          textVi: `${u.stats.nameVi} tung Thiêu Đốt lên ${target.stats.nameVi} (${totalTrue} ST Chuẩn + giảm 40% hồi máu)`,
        });
      }
      if (!u.exhaustUsed && u.stats.spellIds.includes('exhaust') && timeSec >= 0.5) {
        u.exhaustUsed = true;
        const topThreat = [...myEnemies]
          .filter((e) => e.alive && e.stasisRemainingSec <= 0)
          .sort((a, b) => b.stats.ad + b.stats.ap - (a.stats.ad + a.stats.ap))[0];
        if (topThreat) {
          topThreat.exhaustRemainingSec = 2.5;
          u.triggeredEffects.add('Kiệt Sức');
          events.push({
            timeSec,
            actorChampionId: u.stats.championId,
            actorNameVi: u.stats.nameVi,
            actorTeam: u.stats.team,
            category: 'debuff',
            textVi: `${u.stats.nameVi} tung Kiệt Sức lên ${topThreat.stats.nameVi} (-40% sát thương trong 2.5s)`,
          });
        }
      }

      // Đòn đánh tay theo tốc độ đánh thực
      u.attackTimer -= DT;
      if (u.attackTimer <= 0) {
        const ltBonus =
          u.stats.keystoneId === 'lethal-tempo' ? u.lethalTempoStacks * 0.09 : 0;
        const curAs = Math.min(2.5, u.stats.attackSpeed * (1 + ltBonus));
        u.attackTimer += 1 / Math.max(0.4, curAs);

        if (u.stats.keystoneId === 'lethal-tempo' && u.lethalTempoStacks < 6) {
          u.lethalTempoStacks += 1;
        }
        if (u.stats.keystoneId === 'conqueror' && u.conquerorStacks < 6) {
          u.conquerorStacks += 1;
        }

        const conqBonusAd =
          u.stats.keystoneId === 'conqueror' && u.stats.damageType !== 'magic'
            ? u.conquerorStacks * (2 + u.stats.level * 0.35)
            : 0;
        const baseCrit = u.stats.critDamageMult ?? 1.75;
        const critMultBase = u.flags.hasInfinityEdge ? Math.max(2.05, baseCrit + 0.3) : baseCrit;
        const randuinFactor = target.flags.hasRanduin ? 0.85 : 1.0;
        const expectedCritFactor =
          1 + u.stats.critChance * (critMultBase - 1) * randuinFactor;

        let aaRaw = (u.stats.ad + conqBonusAd) * expectedCritFactor;
        if (u.flags.hasBotrkOnHit) {
          aaRaw += Math.max(15, target.hp * 0.06);
        }

        dealDamage({
          attacker: u,
          target,
          rawAmount: aaRaw,
          type: 'physical',
          timeSec,
          events,
          alliesOfTarget: myEnemies,
          enemiesOfTarget: myAllies,
          isAutoAttack: true,
          actionKind: 'auto',
          recorder,
        });

        if (target.alive && target.flags.hasThornmail) {
          const reflectRaw = 20 + target.stats.armor * 0.12;
          u.gwRemainingSec = Math.max(u.gwRemainingSec, 3.0);
          target.triggeredEffects.add('Giáp Gai');
          dealDamage({
            attacker: target,
            target: u,
            rawAmount: reflectRaw,
            type: 'magic',
            timeSec,
            events,
            alliesOfTarget: myAllies,
            enemiesOfTarget: myEnemies,
            actionKind: 'skill',
            recorder,
          });
        }

        if (u.stats.keystoneId === 'grasp' && u.graspTimer >= 4.0 && target.alive) {
          u.graspTimer = 0;
          const graspDmg = u.stats.maxHp * 0.035;
          dealDamage({
            attacker: u,
            target,
            rawAmount: graspDmg,
            type: 'magic',
            timeSec,
            events,
            alliesOfTarget: myEnemies,
            enemiesOfTarget: myAllies,
            actionKind: 'skill',
            recorder,
          });
          applyHeal(u, u, u.stats.maxHp * 0.02, undefined, undefined, undefined, recorder);
          u.triggeredEffects.add('Quyền Năng Bất Diệt');
        }

        if (u.stats.keystoneId === 'electrocute' && u.electrocuteCd <= 0 && target.alive) {
          u.electrocuteHits += 1;
          if (u.electrocuteHits >= 3) {
            u.electrocuteHits = 0;
            u.electrocuteCd = 15;
            const elecRaw = 40 + u.stats.level * 14 + u.stats.bonusAd * 0.4 + u.stats.ap * 0.25;
            const dealt = dealDamage({
              attacker: u,
              target,
              rawAmount: elecRaw,
              type: u.stats.damageType === 'magic' ? 'magic' : 'physical',
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: 'skill',
              recorder,
            });
            u.triggeredEffects.add('Sốc Điện');
            events.push({
              timeSec,
              actorChampionId: u.stats.championId,
              actorNameVi: u.stats.nameVi,
              actorTeam: u.stats.team,
              category: 'burst',
              textVi: `${u.stats.nameVi} nổ Sốc Điện lên ${target.stats.nameVi} (${Math.round(dealt)} ST)`,
            });
          }
        }
      }

      // Tung kỹ năng & Chiêu cuối theo Điểm hồi kỹ năng
      u.skillTimer -= DT;
      if (u.skillTimer <= 0 && target.alive) {
        const cdrFactor = 100 / (100 + u.stats.abilityHaste);
        u.skillTimer = Math.max(1.75, u.stats.baseSkillCooldownSec * cdrFactor);

        const isUltNow = !u.ultUsed && timeSec >= 1.25;
        if (isUltNow) u.ultUsed = true;

        const conqBonusAp =
          u.stats.keystoneId === 'conqueror' && u.stats.damageType === 'magic'
            ? u.conquerorStacks * (3 + u.stats.level * 0.5)
            : 0;
        const skillType: 'physical' | 'magic' =
          u.stats.damageType === 'magic' ? 'magic' : 'physical';

        let skillRaw = 0;
        if (skillType === 'magic') {
          skillRaw =
            (isUltNow ? 185 : 85) +
            u.stats.level * (isUltNow ? 22 : 12) +
            (u.stats.ap + conqBonusAp) * (isUltNow ? 0.95 : 0.65);
        } else {
          skillRaw =
            (isUltNow ? 165 : 75) +
            u.stats.level * (isUltNow ? 18 : 10) +
            u.stats.bonusAd * (isUltNow ? 1.1 : 0.72) +
            u.stats.ad * 0.25;
        }

        if (u.flags.hasSheenProc) {
          skillRaw += u.stats.baseAd * 1.1 + u.stats.ap * 0.25;
        }
        if (u.stats.isBurst && isUltNow) {
          skillRaw *= 1.18;
        }

        const dealtSkill = dealDamage({
          attacker: u,
          target,
          rawAmount: skillRaw,
          type: skillType,
          timeSec,
          events,
          alliesOfTarget: myEnemies,
          enemiesOfTarget: myAllies,
          actionKind: isUltNow ? 'ult' : 'skill',
          recorder,
        });

        if (u.stats.hasHealOrShield) {
          if (u.stats.primaryRole === 'support' || u.stats.championId === 'lux') {
            const lowAlly = myAllies
              .filter((a) => a.alive && a.revivingRemainingSec <= 0)
              .sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0];
            if (lowAlly) {
              addShield(
                u,
                lowAlly,
                95 + u.stats.level * 12 + u.stats.ap * 0.35,
                2.5,
                'Kỹ năng Lá chắn',
                timeSec,
                events,
                enemyHasShieldReaver,
                recorder,
              );
            }
          } else {
            const selfHeal = dealtSkill * 0.22 + u.stats.maxHp * 0.04;
            applyHeal(u, u, selfHeal, undefined, undefined, undefined, recorder);
          }
        }

        if (u.stats.hasHardCC && target.alive && target.ccRemainingSec <= 0) {
          const ccDur = isUltNow ? 1.25 : 0.75;
          target.ccRemainingSec = ccDur;
          u.ccAppliedSec += ccDur;
          if (u.stats.keystoneId === 'glacial-augment') {
            target.glacialDebuffSec = 3.0;
            u.triggeredEffects.add('Nâng Cấp Băng Giá');
          }
          if (isUltNow || events.length < 18) {
            events.push({
              timeSec,
              actorChampionId: u.stats.championId,
              actorNameVi: u.stats.nameVi,
              actorTeam: u.stats.team,
              category: 'cc',
              textVi: `${u.stats.nameVi} khống chế cứng ${target.stats.nameVi} (${ccDur.toFixed(2)}s)`,
            });
          }
        }

        if (u.flags.hasLiandryBurn && target.alive) {
          target.liandryRemainingSec = 3.0;
          target.liandrySource = u;
          u.triggeredEffects.add('Mặt Nạ Liandry');
        }

        if (u.stats.keystoneId === 'conqueror' && u.conquerorStacks < 6) {
          u.conquerorStacks = Math.min(6, u.conquerorStacks + 2);
          if (u.conquerorStacks === 6) u.triggeredEffects.add('Chinh Phục (6 tầng)');
        }
        if (u.stats.keystoneId === 'electrocute' && u.electrocuteCd <= 0 && target.alive) {
          u.electrocuteHits += 2;
          if (u.electrocuteHits >= 3) {
            u.electrocuteHits = 0;
            u.electrocuteCd = 15;
            const elecRaw = 40 + u.stats.level * 14 + u.stats.bonusAd * 0.4 + u.stats.ap * 0.25;
            const dealt = dealDamage({
              attacker: u,
              target,
              rawAmount: elecRaw,
              type: skillType,
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: 'skill',
              recorder,
            });
            u.triggeredEffects.add('Sốc Điện');
            events.push({
              timeSec,
              actorChampionId: u.stats.championId,
              actorNameVi: u.stats.nameVi,
              actorTeam: u.stats.team,
              category: 'burst',
              textVi: `${u.stats.nameVi} nổ Sốc Điện lên ${target.stats.nameVi} (${Math.round(dealt)} ST)`,
            });
          }
        }
        if (
          u.stats.keystoneId &&
          (u.stats.keystoneId === 'arcane-comet' || u.stats.keystoneId === 'aery') &&
          target.alive
        ) {
          const pokeRaw = 35 + u.stats.level * 7 + u.stats.ap * 0.2;
          dealDamage({
            attacker: u,
            target,
            rawAmount: pokeRaw,
            type: skillType,
            timeSec,
            events,
            alliesOfTarget: myEnemies,
            enemiesOfTarget: myAllies,
            actionKind: 'skill',
            recorder,
          });
          u.triggeredEffects.add(KEYSTONE_LABEL_VI[u.stats.keystoneId] ?? u.stats.keystoneId);
        }
      }
    }

    separateOverlappingUnits(allUnits);
    frames.push({
      timeSec,
      units: allUnits.map(snapshotUnitFrame),
      actions: recorder.actions.slice(0, 14),
      popups: recorder.popups.slice(0, 14),
    });

    if (tick === MAX_TICKS && allies.some((u) => u.alive) && enemies.some((u) => u.alive)) {
      reachedTimeout = true;
    }
  }

  // Tổng hợp báo cáo từng tướng chuẩn bảng hậu trận Bot TFT
  const combatants: CombatantSimReport[] = allUnits.map((u) => {
    const phys = Math.round(u.physicalDamage);
    const mag = Math.round(u.magicDamage);
    const tru = Math.round(u.trueDamage);
    const remHp = Math.round(Math.max(0, u.hp));
    return {
      team: u.stats.team,
      slotIndex: slotIndexOf(u),
      championId: u.stats.championId,
      nameVi: u.stats.nameVi,
      level: u.stats.level,
      maxHp: u.stats.maxHp,
      remainingHp: remHp,
      remainingHpPct: Math.round((remHp / Math.max(1, u.stats.maxHp)) * 100),
      remainingShield: Math.round(getTotalShield(u)),
      alive: u.alive,
      diedAtSec: u.diedAtSec,
      physicalDamage: phys,
      magicDamage: mag,
      trueDamage: tru,
      totalDamage: phys + mag + tru,
      damageTaken: Math.round(u.damageTaken),
      damageMitigated: Math.round(u.damageMitigated),
      healingDone: Math.round(u.healingDone),
      shieldingDone: Math.round(u.shieldingDone),
      ccAppliedSec: Number(u.ccAppliedSec.toFixed(2)),
      triggeredEffectsVi: Array.from(u.triggeredEffects),
    };
  });

  const allyReports = combatants.filter((c) => c.team === 'ally');
  const enemyReports = combatants.filter((c) => c.team === 'enemy');

  const allySurvivors = allyReports.filter((c) => c.alive).length;
  const enemySurvivors = enemyReports.filter((c) => c.alive).length;
  const allyRemainingHpPct =
    allyReports.length > 0
      ? Math.round(
          allyReports.reduce((s, c) => s + c.remainingHpPct, 0) / allyReports.length,
        )
      : 0;
  const enemyRemainingHpPct =
    enemyReports.length > 0
      ? Math.round(
          enemyReports.reduce((s, c) => s + c.remainingHpPct, 0) / enemyReports.length,
        )
      : 0;

  let winner: CombatSimulationResult['winner'];
  if (allySurvivors > 0 && enemySurvivors === 0) {
    winner = 'ally';
  } else if (enemySurvivors > 0 && allySurvivors === 0) {
    winner = 'enemy';
  } else if (Math.abs(allyRemainingHpPct - enemyRemainingHpPct) < 3) {
    winner = 'draw';
  } else {
    winner = allyRemainingHpPct > enemyRemainingHpPct ? 'ally' : 'enemy';
  }

  const allyTotalDamage = allyReports.reduce((s, c) => s + c.totalDamage, 0);
  const enemyTotalDamage = enemyReports.reduce((s, c) => s + c.totalDamage, 0);

  let verdictVi: string;
  if (winner === 'ally') {
    verdictVi =
      mode === '1v1'
        ? `${allyReports[0]?.nameVi ?? 'Tướng Ta'} THẮNG tay đôi sau ${durationSec.toFixed(2)}s (còn ${allyRemainingHpPct}% máu).`
        : `Đội Ta THẮNG giao tranh sau ${durationSec.toFixed(2)}s (còn ${allySurvivors}/${allyReports.length} tướng sống, TB ${allyRemainingHpPct}% máu).`;
  } else if (winner === 'enemy') {
    verdictVi =
      mode === '1v1'
        ? `${enemyReports[0]?.nameVi ?? 'Tướng Địch'} THẮNG tay đôi sau ${durationSec.toFixed(2)}s (địch còn ${enemyRemainingHpPct}% máu) — nên thử Chạy Quét Tự Động để tìm đồ/cách đánh lật kèo!`
        : `Đội Địch THẮNG giao tranh sau ${durationSec.toFixed(2)}s (địch còn ${enemySurvivors}/${enemyReports.length} tướng sống) — hãy bấm Chạy Quét Tự Động để tìm chiến thuật & món đồ đảo chiều!`;
  } else {
    verdictVi = `Giao tranh HÒA SÁT NÚT sau ${durationSec.toFixed(2)}s (Đội Ta ${allyRemainingHpPct}% vs Đội Địch ${enemyRemainingHpPct}% máu) — thắng bại ở người xử lý kỹ năng chuẩn hơn.`;
  }

  return {
    mode,
    scenarioId,
    scenarioTitleVi: SCENARIO_TITLE_VI[scenarioId],
    testedExtraItemId,
    testedExtraItemNameVi,
    winner,
    verdictVi,
    durationSec,
    reachedTimeout,
    allySurvivors,
    enemySurvivors,
    allyRemainingHpPct,
    enemyRemainingHpPct,
    allyTotalDamage,
    enemyTotalDamage,
    combatants,
    events: events.slice(0, 24),
    partialRosterNoteVi,
    frames,
  };
}
