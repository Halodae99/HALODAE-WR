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
  CombatVfxKind,
  CombatantSimReport,
  CombatantStatSheet,
  TacticalScenarioId,
} from '../types/combat-sim.ts';
import {
  KEYSTONE_LABEL_VI,
  extractPassiveFlags,
  type PassiveFlags,
} from './effects-registry.ts';
import {
  getSignatureTrait,
  resolveChampionSkillInstances,
  type ResolvedSkillInstance,
  type SignatureChampionTrait,
} from './champion-kits.ts';
import { buildCombatantStatSheet } from './stat-builder.ts';

const DT = 0.25;
const MAX_TICKS = 100; // Dừng sạch tại 25.0s (bảo toàn C5 & tests/20)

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
  trait: SignatureChampionTrait | null;
  skills: Record<'P' | '1' | '2' | '3' | 'R', ResolvedSkillInstance>;
  hp: number;
  alive: boolean;
  diedAtSec: number | null;
  shields: ActiveShield[];
  // Tọa độ 3D trên sân 1000×420 + độ cao trục Z (Spec 011)
  x: number;
  y: number;
  z: number;
  airborneRemainingSec: number;
  facingRight: boolean;
  // Trạng thái & thời gian hiệu lực
  ccRemainingSec: number;
  ccImmuneRemainingSec: number;
  stasisRemainingSec: number;
  revivingRemainingSec: number;
  undyingRemainingSec: number;
  undyingUsed: boolean;
  untargetableRemainingSec: number;
  windwallRemainingSec: number;
  windwallCd: number;
  delayStartSec: number;
  gwRemainingSec: number; // Vết Thương Sâu (trần 40% - C3)
  exhaustRemainingSec: number; // -40% sát thương gây ra
  glacialDebuffSec: number; // -15% sát thương gây ra
  igniteRemainingSec: number;
  igniteDps: number;
  igniteSource: SimUnit | null;
  liandryRemainingSec: number;
  liandrySource: SimUnit | null;
  // Nội tại trang bị mới (Spec 011 — P11.3)
  armorShredStacks: number; // Rìu Đen: tối đa 6 tầng (-24% giáp)
  armorShredSec: number;
  ludenCd: number;
  eclipseHits: number;
  eclipseCd: number;
  ddBleedPool: number; // Vũ Điệu Tử Thần: ST vật lý trì hoãn 3s
  ddBleedSource: SimUnit | null;
  fonStacks: number; // Giáp Thiên Nhiên: tối đa 6 tầng (-25% ST phép)
  crownReady: boolean; // Vương Miện Suy Vong (tương thích ngược)
  crownActiveSec: number;
  bansheeShieldReady: boolean; // Dây Chuyền Chữ Thập: Khiên Phép chặn chiêu đầu
  kaenicShieldApplied: boolean; // Vòng Sắt Cổ Tự: Khiên Phép 15% máu tối đa
  sunderedSkyCd: number;
  heartsteelTimer: number;
  heartsteelUsed: boolean;
  sunfireTimer: number;
  divineSundererCd: number;
  gargoyleUsed: boolean;
  // Ngọc Siêu Cấp & cơ chế tướng đặc thù (Spec 011)
  empowerTargetKey: string | null;
  empowerStacks: number;
  empowerVulnerableSec: number;
  fleetTimer: number;
  darkHarvestCd: number;
  guardianCd: number;
  phaseRushHits: number;
  phaseRushCd: number;
  aftershockCd: number;
  aatroxWorldEnderSec: number;
  dariusBleedStacks: number;
  vayneSilverStacks: number;
  syndraSpheres: number;
  sivirSpellshieldReady: boolean;
  zedMarkRemainingSec: number;
  zedMarkStoredDmg: number;
  zedMarkSource: SimUnit | null;
  shyvanaDragonActive: boolean;
  passiveShieldUsed: boolean;
  // Bộ đếm chiêu & nội tại
  attackTimer: number;
  cd1: number;
  cd2: number;
  cd3: number;
  cdR: number;
  cdP: number;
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

function unitKey(u: SimUnit): string {
  return `${u.stats.team}-${u.stats.slotIndex}`;
}

function getEffectiveResist(
  resist: number,
  flatPen: number,
  pctPen: number,
  shredPct = 0,
): number {
  const afterShred = resist * Math.max(0, 1 - shredPct / 100);
  const afterPct = afterShred * (1 - pctPen);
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
  const minSep = 40;
  const len = units.length;
  for (let i = 0; i < len; i++) {
    const a = units[i];
    if (!a.alive) continue;
    for (let j = i + 1; j < len; j++) {
      const b = units[j];
      if (!b.alive) continue;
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
  const shredPct = u.armorShredSec > 0 ? Math.min(24, u.armorShredStacks * 4) : 0;
  return {
    team: u.stats.team,
    slotIndex: u.stats.slotIndex,
    championId: u.stats.championId,
    nameVi: u.stats.nameVi,
    level: u.stats.level,
    x: u.x,
    y: u.y,
    z: u.alive ? Math.round(clamp(u.z, 0, 120)) : 0,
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
    undying: u.undyingRemainingSec > 0,
    untargetable: u.untargetableRemainingSec > 0,
    windwall: u.windwallRemainingSec > 0,
    armorShredPct: shredPct,
    empowerVulnerable: u.empowerVulnerableSec > 0,
    crownShield: u.crownReady || u.crownActiveSec > 0 || u.bansheeShieldReady,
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
  if (target.flags.hasSpiritVisage) {
    amount *= 1.3;
    target.triggeredEffects.add('Giáp Tâm Linh');
  }
  if (enemyHasShieldReaver) {
    amount *= 0.6;
  }
  amount = Math.round(amount);
  if (amount <= 0) return;
  target.shields.push({ amount, remainingSec: durationSec });
  caster.shieldingDone += amount;
  caster.triggeredEffects.add(label);
  if (events.length < 28) {
    events.push({
      timeSec,
      actorChampionId: caster.stats.championId,
      actorNameVi: caster.stats.nameVi,
      actorTeam: caster.stats.team,
      category: 'shield',
      textVi: `${caster.stats.nameVi} kích ${label} (+${amount} lá chắn${enemyHasShieldReaver ? ', bị Phá Lá Chắn' : ''})`,
    });
  }
  if (recorder) {
    recorder.actions.push({
      kind: 'shield',
      vfxKind: 'shield_dome',
      labelVi: label,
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
  if (!target.alive || target.revivingRemainingSec > 0 || rawAmount <= 0) return 0;
  // Giáp Tâm Linh (+30% hồi máu) & Aatrox R (+40% hồi máu)
  let boosted = rawAmount;
  if (target.flags.hasSpiritVisage) {
    boosted *= 1.3;
    target.triggeredEffects.add('Giáp Tâm Linh');
  }
  if (target.aatroxWorldEnderSec > 0) {
    boosted *= 1.4;
  }
  // C3: Vết Thương Sâu chỉ giảm tối đa 40% (tuyệt đối không cộng dồn 40% + 40%)
  const gwFactor = target.gwRemainingSec > 0 ? 0.6 : 1.0;
  const actual = Math.min(target.stats.maxHp - target.hp, boosted * gwFactor);
  if (!Number.isFinite(actual) || actual <= 0.5) return 0;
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
    if (events.length < 28) {
      events.push({
        timeSec,
        actorChampionId: caster.stats.championId,
        actorNameVi: caster.stats.nameVi,
        actorTeam: caster.stats.team,
        category: 'heal',
        textVi: `${caster.stats.nameVi} kích ${label} (+${Math.round(actual)} máu${target.gwRemainingSec > 0 ? ', giảm 40% do Vết Thương Sâu' : ''})`,
      });
    }
    if (recorder) {
      recorder.actions.push({
        kind: 'heal',
        vfxKind: 'heal_pillar',
        labelVi: label,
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

function applyHardCc(
  caster: SimUnit,
  target: SimUnit,
  rawDurSec: number,
  isKnockup: boolean,
  knockupHeightZ: number,
  labelVi: string,
  timeSec: number,
  events: CombatEventLogEntry[],
): number {
  if (!target.alive || target.stasisRemainingSec > 0 || target.untargetableRemainingSec > 0) {
    return 0;
  }
  if (target.ccImmuneRemainingSec > 0) return 0;

  // Giày Thủy Ngân giảm 35% thời lượng khống chế cứng (S3)
  let dur = rawDurSec;
  if (target.flags.hasMercuryTreads) {
    dur = Math.max(0.2, Number((dur * 0.65).toFixed(2)));
    target.triggeredEffects.add('Giày Thủy Ngân');
  }

  target.ccRemainingSec = Math.max(target.ccRemainingSec, dur);
  caster.ccAppliedSec += dur;

  if (isKnockup) {
    target.airborneRemainingSec = Math.max(target.airborneRemainingSec, Math.min(1.0, dur));
    target.z = clamp(knockupHeightZ, 45, 110);
  }

  if (caster.stats.keystoneId === 'glacial-augment') {
    target.glacialDebuffSec = 3.0;
    caster.triggeredEffects.add('Nâng Cấp Băng Giá');
  }
  if (caster.stats.keystoneId === 'aftershock' && caster.aftershockCd <= 0) {
    caster.aftershockCd = 15;
    caster.triggeredEffects.add('Dư Chấn');
  }

  if (events.length < 22) {
    events.push({
      timeSec,
      actorChampionId: caster.stats.championId,
      actorNameVi: caster.stats.nameVi,
      actorTeam: caster.stats.team,
      category: 'cc',
      textVi: `${caster.stats.nameVi} tung ${labelVi} ${isKnockup ? 'hất tung' : 'khống chế'} ${target.stats.nameVi} (${dur.toFixed(2)}s)`,
    });
  }
  return dur;
}

function tryTriggerUndyingUlt(
  target: SimUnit,
  timeSec: number,
  events: CombatEventLogEntry[],
  recorder?: TickRecorder,
): boolean {
  if (
    !target.alive ||
    target.undyingUsed ||
    target.stats.level < 5 ||
    !target.trait?.undyingUltSec
  ) {
    return false;
  }
  target.undyingUsed = true;
  target.ultUsed = true;
  target.undyingRemainingSec = target.trait.undyingUltSec;
  target.hp = Math.max(target.hp, Math.max(30, Math.round(target.stats.maxHp * 0.04)));
  const nameVi = target.trait.undyingUltNameVi ?? 'Từ Chối Tử Thần';
  target.triggeredEffects.add(nameVi);
  if (events.length < 28) {
    events.push({
      timeSec,
      actorChampionId: target.stats.championId,
      actorNameVi: target.stats.nameVi,
      actorTeam: target.stats.team,
      category: 'shield',
      textVi: `${target.stats.nameVi} kích hoạt ${nameVi} (Bất tử ${target.trait.undyingUltSec.toFixed(1)}s!)`,
    });
  }
  if (recorder) {
    recorder.actions.push({
      kind: 'ult',
      vfxKind: 'undying_flame',
      labelVi: nameVi,
      fromTeam: target.stats.team,
      fromSlot: target.stats.slotIndex,
      toTeam: target.stats.team,
      toSlot: target.stats.slotIndex,
      fromX: target.x,
      fromY: target.y,
      toX: target.x,
      toY: target.y,
    });
  }
  return true;
}

function pickTarget(
  attacker: SimUnit,
  enemies: SimUnit[],
  scenarioId: TacticalScenarioId,
): SimUnit | null {
  // C6 & S4: Bỏ qua mục tiêu đang Stasis, Hồi sinh GA hoặc Không thể bị chỉ định (Master Yi Q / Zed R)
  const isAlly = attacker.stats.team === 'ally';
  const mode =
    (isAlly && (scenarioId === 'focus_enemy_carry' || scenarioId === 'backline_dive')) ||
    attacker.stats.primaryRole === 'assassin'
      ? 0 // carryScore max
      : isAlly && scenarioId === 'pick_5v4'
        ? 1 // squishy min
        : 2; // frontlineScore max

  let best: SimUnit | null = null;
  let bestScore = mode === 1 ? Infinity : -Infinity;

  for (let i = 0; i < enemies.length; i++) {
    const u = enemies[i];
    if (
      !u.alive ||
      u.stasisRemainingSec > 0 ||
      u.revivingRemainingSec > 0 ||
      u.untargetableRemainingSec > 0
    ) {
      continue;
    }
    if (mode === 0) {
      const s =
        u.stats.ad * 1.4 + u.stats.ap * 1.2 + u.stats.level * 25 + (u.stats.isFrontline ? -80 : 60);
      if (s > bestScore) {
        bestScore = s;
        best = u;
      }
    } else if (mode === 1) {
      const s = u.hp + u.stats.armor * 5;
      if (s < bestScore) {
        bestScore = s;
        best = u;
      }
    } else {
      const s = (u.stats.isFrontline ? 500 : 0) + u.stats.armor * 3 + u.stats.maxHp * 0.1;
      if (s > bestScore) {
        bestScore = s;
        best = u;
      }
    }
  }
  return best;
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
  isBleedTick?: boolean;
  actionKind?: 'auto' | 'skill' | 'ult';
  vfxKind?: CombatVfxKind;
  labelVi?: string;
  recorder?: TickRecorder;
}): number {
  const {
    attacker,
    target,
    type,
    timeSec,
    events,
    alliesOfTarget,
    enemiesOfTarget,
    isAutoAttack = false,
    isBleedTick = false,
    actionKind,
    vfxKind,
    labelVi,
    recorder,
  } = params;
  if (
    !target.alive ||
    target.stasisRemainingSec > 0 ||
    target.revivingRemainingSec > 0 ||
    (!isBleedTick && target.untargetableRemainingSec > 0)
  ) {
    return 0;
  }

  let raw = params.rawAmount;
  if (!Number.isFinite(raw) || raw <= 0) return 0;

  // Khiên Phép Dây Chuyền Chữ Thập (chặn kỹ năng đầu tiên đánh trúng + hồi máu)
  if (
    !isAutoAttack &&
    !isBleedTick &&
    target.bansheeShieldReady &&
    (actionKind === 'skill' || actionKind === 'ult')
  ) {
    target.bansheeShieldReady = false;
    target.triggeredEffects.add('Dây Chuyền Chữ Thập');
    if (recorder) {
      recorder.actions.push({
        kind: 'shield',
        vfxKind: 'shield_dome',
        labelVi: 'Dây Chuyền Chữ Thập',
        fromTeam: target.stats.team,
        fromSlot: target.stats.slotIndex,
        toTeam: target.stats.team,
        toSlot: target.stats.slotIndex,
        fromX: target.x,
        fromY: target.y,
        toX: target.x,
        toY: target.y,
      });
    }
    applyHeal(target, target, 60 + target.stats.level * 5, 'Dây Chuyền Chữ Thập', timeSec, events, recorder);
    return 0;
  }

  // Khiên Chống Phép Sivir (chặn kỹ năng đầu tiên)
  if (
    !isAutoAttack &&
    !isBleedTick &&
    target.sivirSpellshieldReady &&
    (actionKind === 'skill' || actionKind === 'ult')
  ) {
    target.sivirSpellshieldReady = false;
    applyHeal(target, target, 85 + target.stats.level * 10, 'Khiên Chống Phép', timeSec, events, recorder);
    return 0;
  }

  // Tường Gió Yasuo chặn đạn đánh xa / quả cầu / boomerang (S4 — không chặn cận chiến hay AoE đất)
  const isBlockedProjectile =
    target.windwallRemainingSec > 0 &&
    !isBleedTick &&
    ((isAutoAttack && attacker.stats.isRanged) ||
      vfxKind === 'auto_projectile' ||
      vfxKind === 'orb' ||
      vfxKind === 'boomerang' ||
      vfxKind === 'hook');
  if (isBlockedProjectile) {
    raw *= 0.2;
    target.triggeredEffects.add('Tường Gió');
  }

  if (!isBleedTick) {
    if (attacker.exhaustRemainingSec > 0) raw *= 0.6;
    if (attacker.glacialDebuffSec > 0) raw *= 0.85;
    if (target.stats.spellIds.includes('ghost') && !attacker.stats.isRanged && isAutoAttack) {
      raw *= 0.88;
    }
    // Sẵn Sàng Tấn Công (+8% sát thương từ mọi nguồn)
    if (target.empowerVulnerableSec > 0) {
      raw *= 1.08;
    }
    // Giày Thép Gai giảm 12% sát thương đòn đánh tay (S3 — không giảm ST chuẩn)
    if (isAutoAttack && type === 'physical' && target.flags.hasPlatedSteelcaps) {
      raw *= 0.88;
      target.triggeredEffects.add('Giày Thép Gai');
    }
    // Giày Thủy Ngân giảm 12% sát thương phép (S3)
    if (type === 'magic' && target.flags.hasMercuryTreads) {
      raw *= 0.88;
      target.triggeredEffects.add('Giày Thủy Ngân');
    }
    // Giáp Thiên Nhiên tích 6 tầng -> giảm 25% ST phép
    if (type === 'magic' && target.flags.hasForceOfNature) {
      if (target.fonStacks < 6) target.fonStacks += 1;
      if (target.fonStacks >= 6) {
        raw *= 0.75;
        target.triggeredEffects.add('Giáp Thiên Nhiên');
      }
    }
    // Vương Miện Suy Vong giảm 50% sát thương đòn đầu trong 1.5s
    if (target.crownReady) {
      target.crownReady = false;
      target.crownActiveSec = 1.5;
      raw *= 0.5;
      target.triggeredEffects.add('Vương Miện Suy Vong');
    } else if (target.crownActiveSec > 0) {
      raw *= 0.5;
    }
  }

  let firstStrikeBonus = 0;
  if (
    !isBleedTick &&
    attacker.stats.keystoneId === 'first-strike' &&
    timeSec <= 3.0 &&
    type !== 'true'
  ) {
    firstStrikeBonus = raw * 0.07;
  }

  let postResist = raw;
  let mitigated = 0;
  if (!isBleedTick) {
    if (type === 'physical') {
      const shredPct = target.armorShredSec > 0 ? Math.min(24, target.armorShredStacks * 4) : 0;
      const effArmor = getEffectiveResist(
        target.stats.armor,
        attacker.stats.armorPenFlat,
        attacker.stats.armorPenPct,
        shredPct,
      );
      postResist = raw * damageMultiplier(effArmor);
      mitigated = raw - postResist;

      // Rìu Đen: mỗi đòn vật lý trừ 4% giáp (tối đa 6 tầng = -24%)
      if (attacker.flags.hasBlackCleaver) {
        target.armorShredStacks = Math.min(6, target.armorShredStacks + 1);
        target.armorShredSec = 6.0;
        attacker.triggeredEffects.add('Rìu Đen');
      }
    } else if (type === 'magic') {
      const effMr = getEffectiveResist(
        target.stats.mr,
        attacker.stats.magicPenFlat,
        attacker.stats.magicPenPct,
      );
      postResist = raw * damageMultiplier(effMr);
      mitigated = raw - postResist;
    }
  }

  // Vũ Điệu Tử Thần: trì hoãn 30% ST vật lý thành chảy máu 3s (CHẶN vòng lặp vô hạn bằng !isBleedTick!)
  if (!isBleedTick && type === 'physical' && target.flags.hasDeathsDance && postResist > 5) {
    const deferred = postResist * 0.3;
    postResist -= deferred;
    target.ddBleedPool += deferred;
    target.ddBleedSource = attacker;
    target.triggeredEffects.add('Vũ Điệu Tử Thần');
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

  // Cộng dồn sát thương cho Dấu Ấn Tử Thần Zed
  if (target.zedMarkRemainingSec > 0 && target.zedMarkSource === attacker && !isBleedTick) {
    target.zedMarkStoredDmg += postResist;
  }

  if (recorder && postResist >= 8 && !isBleedTick) {
    const kind = actionKind ?? (isAutoAttack ? 'auto' : 'skill');
    const resolvedVfx: CombatVfxKind =
      vfxKind ??
      (kind === 'auto'
        ? attacker.stats.isRanged
          ? 'auto_projectile'
          : 'slash'
        : type === 'magic'
          ? 'orb'
          : 'slash');
    recorder.actions.push({
      kind,
      damageType: type,
      vfxKind: resolvedVfx,
      ...(labelVi ? { labelVi } : {}),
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
  if (target.shields.length > 0) {
    let anyExpired = false;
    for (let i = 0; i < target.shields.length; i++) {
      const sh = target.shields[i];
      if (remainingDmg <= 0) break;
      const absorbed = Math.min(sh.amount, remainingDmg);
      sh.amount -= absorbed;
      remainingDmg -= absorbed;
      if (sh.amount <= 0.5) anyExpired = true;
    }
    if (anyExpired) {
      target.shields = target.shields.filter((s) => s.amount > 0.5);
    }
  }

  target.hp -= remainingDmg;

  // Tryndamere / Kayle / Kindred R: kích hoạt bất tử ngay cả khi sắp chịu đòn kết liễu!
  if (
    target.alive &&
    !target.undyingUsed &&
    target.stats.level >= 5 &&
    target.trait?.undyingUltSec &&
    target.hp / target.stats.maxHp <= 0.18
  ) {
    tryTriggerUndyingUlt(target, timeSec, events, recorder);
  }

  // Trong thời gian bất tử, HP không bao giờ tụt dưới 30 (chặn cả Súng Hải Tặc!)
  if (target.undyingRemainingSec > 0) {
    target.hp = Math.max(30, target.hp);
  }

  // Súng Hải Tặc: kết liễu mục tiêu < 5% máu tối đa (KHÔNG kết liễu khi đang Bất tử hoặc Stasis!)
  if (
    !isBleedTick &&
    attacker.flags.hasCollector &&
    target.alive &&
    target.hp > 0 &&
    target.hp / target.stats.maxHp < 0.05 &&
    target.undyingRemainingSec <= 0 &&
    target.stasisRemainingSec <= 0 &&
    target.revivingRemainingSec <= 0
  ) {
    target.hp = 0;
    attacker.triggeredEffects.add('Súng Hải Tặc');
    if (recorder) {
      recorder.actions.push({
        kind: 'skill',
        damageType: 'true',
        vfxKind: 'execute_mark',
        labelVi: 'Súng Hải Tặc',
        fromTeam: attacker.stats.team,
        fromSlot: attacker.stats.slotIndex,
        toTeam: target.stats.team,
        toSlot: target.stats.slotIndex,
        fromX: attacker.x,
        fromY: attacker.y,
        toX: target.x,
        toY: target.y,
      });
    }
  }

  if (!isBleedTick && attacker.flags.grievousWounds && target.gwRemainingSec <= 0.25) {
    target.gwRemainingSec = 4.0;
    attacker.triggeredEffects.add('Vết Thương Sâu');
  } else if (!isBleedTick && attacker.flags.grievousWounds) {
    target.gwRemainingSec = Math.max(target.gwRemainingSec, 4.0);
  }

  if (!isBleedTick) {
    const conqVamp =
      attacker.stats.keystoneId === 'conqueror' && attacker.conquerorStacks >= 6 ? 0.08 : 0;
    const vampRate =
      (isAutoAttack ? attacker.stats.lifestealPct : 0) + attacker.stats.omnivampPct + conqVamp;
    if (vampRate > 0 && postResist > 0) {
      applyHeal(attacker, attacker, postResist * vampRate, undefined, undefined, undefined, recorder);
    }

    // Ngọc Hộ Vệ: kích hoạt lá chắn khi mục tiêu bị đánh tụt dưới 95% máu
    if (
      target.alive &&
      target.hp > 0 &&
      target.stats.keystoneId === 'guardian' &&
      target.guardianCd <= 0 &&
      target.hp / target.stats.maxHp < 0.95
    ) {
      target.guardianCd = 15;
      const enemyReaver = enemiesOfTarget.some((e) => e.alive && e.flags.shieldReaver);
      const guardVal = 110 + target.stats.level * 10 + target.stats.ap * 0.2;
      addShield(target, target, guardVal, 2.5, 'Hộ Vệ', timeSec, events, enemyReaver, recorder);
      const buddy = alliesOfTarget
        .filter((a) => a !== target && a.alive && a.revivingRemainingSec <= 0)
        .sort((a, b) => Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y))[0];
      if (buddy) {
        addShield(target, buddy, guardVal, 2.5, 'Hộ Vệ', timeSec, events, enemyReaver, recorder);
      }
    }

    // Phù Phép Thú Tượng Thạch Giáp (<50% máu)
    if (
      target.alive &&
      target.hp > 0 &&
      !target.gargoyleUsed &&
      target.flags.hasGargoyleEnchant &&
      target.hp / target.stats.maxHp < 0.5
    ) {
      target.gargoyleUsed = true;
      const nearbyEnemies = enemiesOfTarget.filter((e) => e.alive).length;
      const shieldVal = target.stats.maxHp * (0.25 + 0.05 * Math.min(5, nearbyEnemies));
      const enemyReaver = enemiesOfTarget.some((e) => e.alive && e.flags.shieldReaver);
      addShield(
        target,
        target,
        shieldVal,
        3.0,
        'Thú Tượng Thạch Giáp',
        timeSec,
        events,
        enemyReaver,
        recorder,
      );
    }

    // Ngọc Thu Thập Hắc Ám (địch tụt dưới 50% máu)
    if (
      attacker.stats.keystoneId === 'dark-harvest' &&
      attacker.darkHarvestCd <= 0 &&
      target.alive &&
      target.hp > 0 &&
      target.hp / target.stats.maxHp < 0.5
    ) {
      attacker.darkHarvestCd = 12;
      const dhRaw = 45 + attacker.stats.level * 5 + attacker.stats.bonusAd * 0.25 + attacker.stats.ap * 0.15;
      attacker.triggeredEffects.add('Thu Thập Hắc Ám');
      dealDamage({
        attacker,
        target,
        rawAmount: dhRaw,
        type: attacker.stats.damageType === 'magic' ? 'magic' : 'physical',
        timeSec,
        events,
        alliesOfTarget,
        enemiesOfTarget,
        isBleedTick: true,
        actionKind: 'skill',
        vfxKind: 'execute_mark',
        labelVi: 'Thu Thập Hắc Ám',
        recorder,
      });
    }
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
    if (events.length < 28) {
      events.push({
        timeSec,
        actorChampionId: target.stats.championId,
        actorNameVi: target.stats.nameVi,
        actorTeam: target.stats.team,
        category: 'shield',
        textVi: `${target.stats.nameVi} bấm Đồng Hồ Cát bất tử 2.5 giây né dồn sát thương`,
      });
    }
    if (recorder) {
      recorder.actions.push({
        kind: 'shield',
        vfxKind: 'stasis_gold',
        labelVi: 'Đồng Hồ Cát',
        fromTeam: target.stats.team,
        fromSlot: target.stats.slotIndex,
        toTeam: target.stats.team,
        toSlot: target.stats.slotIndex,
        fromX: target.x,
        fromY: target.y,
        toX: target.x,
        toY: target.y,
      });
    }
  }

  if (target.hp <= 0 && target.undyingRemainingSec <= 0) {
    if (!target.gaUsed && target.flags.hasGuardianAngel) {
      target.gaUsed = true;
      target.hp = 1;
      target.z = 0;
      target.revivingRemainingSec = 3.0;
      target.triggeredEffects.add('Giáp Thiên Thần');
      if (events.length < 28) {
        events.push({
          timeSec,
          actorChampionId: target.stats.championId,
          actorNameVi: target.stats.nameVi,
          actorTeam: target.stats.team,
          category: 'revive',
          textVi: `${target.stats.nameVi} kích hoạt Giáp Thiên Thần (hồi sinh 50% máu sau 3.0s)`,
        });
      }
      if (recorder) {
        recorder.actions.push({
          kind: 'heal',
          vfxKind: 'revive_wings',
          labelVi: 'Giáp Thiên Thần',
          fromTeam: target.stats.team,
          fromSlot: target.stats.slotIndex,
          toTeam: target.stats.team,
          toSlot: target.stats.slotIndex,
          fromX: target.x,
          fromY: target.y,
          toX: target.x,
          toY: target.y,
        });
      }
    } else {
      target.hp = 0;
      target.z = 0;
      target.alive = false;
      target.diedAtSec = timeSec;
      // Hồi 12% máu khi tham gia hạ gục với Vũ Điệu Tử Thần & hồi Thu Thập Hắc Ám
      if (attacker.alive && attacker.flags.hasDeathsDance) {
        applyHeal(attacker, attacker, attacker.stats.maxHp * 0.12, 'Vũ Điệu Tử Thần', timeSec, events, recorder);
      }
      if (attacker.stats.keystoneId === 'dark-harvest') {
        attacker.darkHarvestCd = 0;
      }
      if (events.length < 28) {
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
  }

  return postResist;
}

function registerEclipseAndPhaseRushHit(
  attacker: SimUnit,
  target: SimUnit,
  timeSec: number,
  events: CombatEventLogEntry[],
  alliesOfTarget: SimUnit[],
  enemiesOfTarget: SimUnit[],
  recorder?: TickRecorder,
): void {
  if (!attacker.alive || !target.alive) return;

  // Nguyệt Đao: 2 đòn/chiêu -> +6% maxHP ST vật lý + Lá chắn (hồi 6s)
  if (attacker.flags.hasEclipse && attacker.eclipseCd <= 0) {
    attacker.eclipseHits += 1;
    if (attacker.eclipseHits >= 2) {
      attacker.eclipseHits = 0;
      attacker.eclipseCd = 6.0;
      attacker.triggeredEffects.add('Nguyệt Đao');
      const bonusDmg = Math.max(40, target.stats.maxHp * 0.06);
      dealDamage({
        attacker,
        target,
        rawAmount: bonusDmg,
        type: 'physical',
        timeSec,
        events,
        alliesOfTarget,
        enemiesOfTarget,
        actionKind: 'skill',
        vfxKind: 'slash',
        labelVi: 'Nguyệt Đao',
        recorder,
      });
      const shieldVal = 160 + attacker.stats.bonusAd * 0.35;
      const enemyReaver = alliesOfTarget.some((e) => e.alive && e.flags.shieldReaver);
      addShield(attacker, attacker, shieldVal, 2.0, 'Nguyệt Đao', timeSec, events, enemyReaver, recorder);
    }
  }

  // Tăng Tốc Pha: 3 đòn/chiêu -> giảm 20% hồi chiêu cơ bản & tăng tốc thả diều
  if (attacker.stats.keystoneId === 'phase-rush' && attacker.phaseRushCd <= 0) {
    attacker.phaseRushHits += 1;
    if (attacker.phaseRushHits >= 3) {
      attacker.phaseRushHits = 0;
      attacker.phaseRushCd = 10.0;
      attacker.cd1 *= 0.8;
      attacker.cd2 *= 0.8;
      attacker.cd3 *= 0.8;
      attacker.triggeredEffects.add('Tăng Tốc Pha');
      if (events.length < 28) {
        events.push({
          timeSec,
          actorChampionId: attacker.stats.championId,
          actorNameVi: attacker.stats.nameVi,
          actorTeam: attacker.stats.team,
          category: 'burst',
          textVi: `${attacker.stats.nameVi} kích hoạt Tăng Tốc Pha (-20% hồi chiêu cơ bản)`,
        });
      }
    }
  }
}

export interface SimUnitTemplateCacheEntry {
  stats: CombatantStatSheet;
  flags: PassiveFlags;
  trait: SignatureChampionTrait | null;
  skills: Record<'P' | '1' | '2' | '3' | 'R', ResolvedSkillInstance>;
}

function createSimUnit(
  player: ScannedPlayerStats,
  champions: Champion[],
  items: Item[],
  encyclopediaItems: EncyclopediaItemEntry[],
  mechanics: MechanicsWikiData | null | undefined,
  mode: '1v1' | '5v5',
  scenarioId: TacticalScenarioId,
  unitCache?: Map<ScannedPlayerStats, SimUnitTemplateCacheEntry>,
): SimUnit {
  let cached = unitCache?.get(player);
  if (!cached) {
    const builtStats = buildCombatantStatSheet({
      player,
      champions,
      items,
      encyclopediaItems,
      mechanics,
      mode,
    });
    const builtFlags = extractPassiveFlags(player.itemIds);
    const builtTrait = getSignatureTrait(builtStats.championId);
    const builtSkills = resolveChampionSkillInstances({ stats: builtStats, mechanics });
    cached = { stats: builtStats, flags: builtFlags, trait: builtTrait, skills: builtSkills };
    unitCache?.set(player, cached);
  }
  const stats = unitCache ? { ...cached.stats } : cached.stats;
  const { flags, trait, skills } = cached;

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
    trait,
    skills,
    hp: stats.maxHp,
    alive: true,
    diedAtSec: null,
    shields: [],
    x: stats.team === 'ally' ? 260 : 740,
    y: 210,
    z: 0,
    airborneRemainingSec: 0,
    facingRight: stats.team === 'ally',
    ccRemainingSec: 0,
    ccImmuneRemainingSec: 0,
    stasisRemainingSec: 0,
    revivingRemainingSec: 0,
    undyingRemainingSec: 0,
    undyingUsed: false,
    untargetableRemainingSec: 0,
    windwallRemainingSec: 0,
    windwallCd: 0,
    delayStartSec,
    gwRemainingSec: 0,
    exhaustRemainingSec: 0,
    glacialDebuffSec: 0,
    igniteRemainingSec: 0,
    igniteDps: 0,
    igniteSource: null,
    liandryRemainingSec: 0,
    liandrySource: null,
    armorShredStacks: 0,
    armorShredSec: 0,
    ludenCd: 0.5,
    eclipseHits: 0,
    eclipseCd: 0,
    ddBleedPool: 0,
    ddBleedSource: null,
    fonStacks: 0,
    crownReady: flags.hasCrownShield,
    crownActiveSec: 0,
    bansheeShieldReady: flags.hasBansheeVeil,
    kaenicShieldApplied: false,
    sunderedSkyCd: 0,
    heartsteelTimer: 0,
    heartsteelUsed: false,
    sunfireTimer: 1.0,
    divineSundererCd: 0,
    gargoyleUsed: false,
    empowerTargetKey: null,
    empowerStacks: 0,
    empowerVulnerableSec: 0,
    fleetTimer: 4.0,
    darkHarvestCd: 0,
    guardianCd: 0,
    phaseRushHits: 0,
    phaseRushCd: 0,
    aftershockCd: 0,
    aatroxWorldEnderSec: 0,
    dariusBleedStacks: 0,
    vayneSilverStacks: 0,
    syndraSpheres: 3,
    sivirSpellshieldReady: Boolean(trait?.sivirBounceAndSpellshield),
    zedMarkRemainingSec: 0,
    zedMarkStoredDmg: 0,
    zedMarkSource: null,
    shyvanaDragonActive: false,
    passiveShieldUsed: false,
    attackTimer: 0,
    cd1: 0.5,
    cd2: 1.0,
    cd3: 1.5,
    cdR: 1.25,
    cdP: 2.0,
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
  recordFrames?: boolean;
  unitCache?: Map<ScannedPlayerStats, SimUnitTemplateCacheEntry>;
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
    recordFrames = true,
    unitCache,
  } = params;

  const validAllies = params.allyPlayers.filter((p) => Boolean(p.championId));
  const validEnemies = params.enemyPlayers.filter((p) => Boolean(p.championId));

  const allies = validAllies.map((p) =>
    createSimUnit(p, champions, items, encyclopediaItems, mechanics, mode, scenarioId, unitCache),
  );
  const enemies = validEnemies.map((p) =>
    createSimUnit(p, champions, items, encyclopediaItems, mechanics, mode, scenarioId, unitCache),
  );
  assignInitialPositions(allies, enemies, mode);

  const allUnits = [...allies, ...enemies];
  const events: CombatEventLogEntry[] = [];
  const frames: CombatTickFrame[] = recordFrames
    ? [
        {
          timeSec: 0,
          units: allUnits.map(snapshotUnitFrame),
          actions: [],
          popups: [],
        },
      ]
    : [];

  const partialRosterNoteVi =
    mode === '5v5' && (allies.length < 5 || enemies.length < 5)
      ? `Đang mô phỏng ${allies.length} vs ${enemies.length} tướng hiện có trên sân.`
      : null;

  let durationSec = 0;
  let reachedTimeout = false;

  for (let tick = 1; tick <= MAX_TICKS; tick++) {
    const timeSec = tick * DT;
    durationSec = timeSec;

    const allyAlive = allies.some((u) => u.alive);
    const enemyAlive = enemies.some((u) => u.alive);
    if (!allyAlive || !enemyAlive) {
      durationSec = (tick - 1) * DT;
      break;
    }

    const recorder: TickRecorder | undefined = recordFrames
      ? { actions: [], popups: [] }
      : undefined;

    // 1. Cập nhật đồng hồ trạng thái, độ cao trục Z, hồi máu tự nhiên & DoT
    for (const u of allUnits) {
      if (!u.alive) {
        u.z = 0;
        continue;
      }

      if (u.revivingRemainingSec > 0) {
        u.revivingRemainingSec = Math.max(0, u.revivingRemainingSec - DT);
        u.z = 0;
        if (u.revivingRemainingSec === 0) {
          u.hp = Math.round(u.stats.maxHp * 0.5);
        }
        continue;
      }

      if (u.stasisRemainingSec > 0) u.stasisRemainingSec = Math.max(0, u.stasisRemainingSec - DT);
      if (u.ccRemainingSec > 0) u.ccRemainingSec = Math.max(0, u.ccRemainingSec - DT);
      if (u.ccImmuneRemainingSec > 0) u.ccImmuneRemainingSec = Math.max(0, u.ccImmuneRemainingSec - DT);
      if (u.untargetableRemainingSec > 0) {
        u.untargetableRemainingSec = Math.max(0, u.untargetableRemainingSec - DT);
      }
      if (u.windwallRemainingSec > 0) u.windwallRemainingSec = Math.max(0, u.windwallRemainingSec - DT);
      if (u.windwallCd > 0) u.windwallCd = Math.max(0, u.windwallCd - DT);
      if (u.undyingRemainingSec > 0) {
        u.undyingRemainingSec = Math.max(0, u.undyingRemainingSec - DT);
        // Kindred R hồi máu cuối vùng bất tử
        if (u.undyingRemainingSec === 0 && u.stats.championId === 'kindred') {
          applyHeal(u, u, 250 + u.stats.level * 18, 'Cừu Cứu Sinh', timeSec, events, recorder);
        }
      }

      // Trục Z hất tung rơi mượt về 0
      if (u.airborneRemainingSec > 0) {
        u.airborneRemainingSec = Math.max(0, u.airborneRemainingSec - DT);
        if (u.airborneRemainingSec === 0) {
          u.z = 0;
        } else {
          u.z = Math.max(0, u.z * 0.72);
        }
      } else {
        u.z = 0;
      }

      if (u.delayStartSec > 0) u.delayStartSec = Math.max(0, u.delayStartSec - DT);
      if (u.gwRemainingSec > 0) u.gwRemainingSec = Math.max(0, u.gwRemainingSec - DT);
      if (u.exhaustRemainingSec > 0) u.exhaustRemainingSec = Math.max(0, u.exhaustRemainingSec - DT);
      if (u.glacialDebuffSec > 0) u.glacialDebuffSec = Math.max(0, u.glacialDebuffSec - DT);
      if (u.electrocuteCd > 0) u.electrocuteCd = Math.max(0, u.electrocuteCd - DT);
      if (u.armorShredSec > 0) {
        u.armorShredSec = Math.max(0, u.armorShredSec - DT);
        if (u.armorShredSec === 0) u.armorShredStacks = 0;
      }
      if (u.ludenCd > 0) u.ludenCd = Math.max(0, u.ludenCd - DT);
      if (u.eclipseCd > 0) u.eclipseCd = Math.max(0, u.eclipseCd - DT);
      if (u.crownActiveSec > 0) u.crownActiveSec = Math.max(0, u.crownActiveSec - DT);
      if (u.sunderedSkyCd > 0) u.sunderedSkyCd = Math.max(0, u.sunderedSkyCd - DT);
      if (u.divineSundererCd > 0) u.divineSundererCd = Math.max(0, u.divineSundererCd - DT);
      if (u.empowerVulnerableSec > 0) u.empowerVulnerableSec = Math.max(0, u.empowerVulnerableSec - DT);
      if (u.darkHarvestCd > 0) u.darkHarvestCd = Math.max(0, u.darkHarvestCd - DT);
      if (u.guardianCd > 0) u.guardianCd = Math.max(0, u.guardianCd - DT);
      if (u.phaseRushCd > 0) u.phaseRushCd = Math.max(0, u.phaseRushCd - DT);
      if (u.aftershockCd > 0) u.aftershockCd = Math.max(0, u.aftershockCd - DT);
      if (u.aatroxWorldEnderSec > 0) u.aatroxWorldEnderSec = Math.max(0, u.aatroxWorldEnderSec - DT);
      if (u.cd1 > 0) u.cd1 = Math.max(0, u.cd1 - DT);
      if (u.cd2 > 0) u.cd2 = Math.max(0, u.cd2 - DT);
      if (u.cd3 > 0) u.cd3 = Math.max(0, u.cd3 - DT);
      if (u.cdR > 0) u.cdR = Math.max(0, u.cdR - DT);
      if (u.cdP > 0) u.cdP = Math.max(0, u.cdP - DT);

      u.graspTimer += DT;
      u.fleetTimer += DT;
      u.heartsteelTimer += DT;
      u.sunfireTimer -= DT;

      if (u.hp < u.stats.maxHp && u.stats.hpRegenPerSec && u.stats.hpRegenPerSec > 0) {
        applyHeal(u, u, u.stats.hpRegenPerSec * DT);
      }

      if (u.shields.length > 0) {
        let anyExpired = false;
        for (let i = 0; i < u.shields.length; i++) {
          const sh = u.shields[i];
          sh.remainingSec -= DT;
          if (sh.remainingSec <= 0 || sh.amount <= 0.5) anyExpired = true;
        }
        if (anyExpired) {
          u.shields = u.shields.filter((s) => s.remainingSec > 0 && s.amount > 0.5);
        }
      }

      const uAllies = u.stats.team === 'ally' ? allies : enemies;
      const uEnemies = u.stats.team === 'ally' ? enemies : allies;

      // Vũ Điệu Tử Thần chảy máu an toàn (isBleedTick = true -> KHÔNG tạo vòng lặp!)
      if (u.ddBleedPool > 1 && u.ddBleedSource) {
        const bleedChunk = Math.min(u.ddBleedPool, Math.max(6, u.ddBleedPool * (DT / 2.5)));
        u.ddBleedPool = Math.max(0, u.ddBleedPool - bleedChunk);
        dealDamage({
          attacker: u.ddBleedSource,
          target: u,
          rawAmount: bleedChunk,
          type: 'true',
          timeSec,
          events,
          alliesOfTarget: uAllies,
          enemiesOfTarget: uEnemies,
          isBleedTick: true,
        });
      }

      // Nổ trễ Dấu Ấn Tử Thần Zed sau 3.0s
      if (u.alive && u.zedMarkRemainingSec > 0 && u.zedMarkSource) {
        u.zedMarkRemainingSec = Math.max(0, u.zedMarkRemainingSec - DT);
        if (u.zedMarkRemainingSec === 0) {
          const popDmg = u.zedMarkSource.stats.ad + u.zedMarkStoredDmg * 0.35;
          u.zedMarkStoredDmg = 0;
          dealDamage({
            attacker: u.zedMarkSource,
            target: u,
            rawAmount: popDmg,
            type: 'physical',
            timeSec,
            events,
            alliesOfTarget: uAllies,
            enemiesOfTarget: uEnemies,
            actionKind: 'ult',
            vfxKind: 'execute_mark',
            labelVi: 'Dấu Ấn Tử Thần',
            recorder,
          });
        }
      }

      if (u.alive && u.igniteRemainingSec > 0 && u.igniteSource) {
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
          vfxKind: 'execute_mark',
          labelVi: 'Thiêu Đốt',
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
          vfxKind: 'aoe_ring',
          labelVi: 'Mặt Nạ Liandry',
          recorder,
        });
      }

      // Khiên Thái Dương / Áo Choàng Hắc Quang / Áo Choàng Nhật Thực đốt phép quanh thân mỗi 1s
      if (u.alive && (u.flags.hasSunfireBurn || u.flags.hasSearingCrown) && u.sunfireTimer <= 0) {
        u.sunfireTimer = 1.0;
        const closeEnemies = uEnemies.filter(
          (e) => e.alive && e.stasisRemainingSec <= 0 && Math.hypot(e.x - u.x, e.y - u.y) <= 280,
        );
        if (closeEnemies.length > 0) {
          const burnLabel = u.flags.hasSearingCrown ? 'Áo Choàng Nhật Thực' : 'Khiên Thái Dương';
          u.triggeredEffects.add(burnLabel);
          for (const ce of closeEnemies) {
            const burnDmg = u.flags.hasSearingCrown
              ? 24 + ce.stats.maxHp * 0.015
              : 20 + u.stats.maxHp * 0.015;
            dealDamage({
              attacker: u,
              target: ce,
              rawAmount: burnDmg,
              type: 'magic',
              timeSec,
              events,
              alliesOfTarget: uEnemies,
              enemiesOfTarget: uAllies,
              actionKind: 'skill',
              vfxKind: 'aoe_ring',
              labelVi: burnLabel,
              recorder,
            });
          }
        }
      }
    }

    // 2. Hành động chiến đấu, kỹ năng 4 chiêu thật & di chuyển 3D của từng tướng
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

      // Tryndamere / Kayle / Kindred R: dùng được NGAY CẢ KHI ĐANG BỊ CHOÁNG (S4)!
      if (
        !u.undyingUsed &&
        u.stats.level >= 5 &&
        u.trait?.undyingUltSec &&
        u.hp / u.stats.maxHp <= 0.22
      ) {
        tryTriggerUndyingUlt(u, timeSec, events, recorder);
      }

      // Vòng Sắt Cổ Tự: Khiên Phép khởi giao tranh 15% máu tối đa (Spec 012 — H5)
      if (!u.kaenicShieldApplied && u.flags.hasKaenicRookern) {
        u.kaenicShieldApplied = true;
        addShield(
          u,
          u,
          u.stats.maxHp * 0.15,
          6.0,
          'Vòng Sắt Cổ Tự',
          timeSec,
          events,
          enemyHasShieldReaver,
          recorder,
        );
      }

      // Khiên nội tại khởi giao tranh (Yasuo, Yone, Malphite, Blitzcrank, Nautilus, Garen...)
      if (!u.passiveShieldUsed && u.trait?.passiveShieldBase && u.hp / u.stats.maxHp < 0.92) {
        u.passiveShieldUsed = true;
        addShield(
          u,
          u,
          u.trait.passiveShieldBase + u.stats.level * 12,
          2.5,
          u.skills.P.formula.nameVi,
          timeSec,
          events,
          enemyHasShieldReaver,
          recorder,
        );
      }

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

      // Olaf R giải CC & miễn nhiễm CC
      if (u.ccRemainingSec > 0 && u.trait?.olafRagnarok && !u.ultUsed && u.stats.level >= 5) {
        u.ultUsed = true;
        u.ccRemainingSec = 0;
        u.ccImmuneRemainingSec = 6.0;
        u.triggeredEffects.add('Tận Thế Ragnarok');
      }

      if (u.ccRemainingSec > 0) {
        continue;
      }

      const target = pickTarget(u, myEnemies, scenarioId);
      if (!target) {
        continue;
      }

      stepUnitPosition2D(u, target, scenarioId, timeSec);

      // Yasuo bật Tường Gió khi đối đầu tướng đánh xa (S4)
      if (
        u.trait?.hasWindwall &&
        u.windwallCd <= 0 &&
        timeSec >= 0.5 &&
        myEnemies.some((e) => e.alive && e.stats.isRanged)
      ) {
        u.windwallRemainingSec = u.trait.windwallDurSec ?? 2.5;
        u.windwallCd = u.trait.windwallCdSec ?? 22;
        u.triggeredEffects.add('Tường Gió');
        if (events.length < 28) {
          events.push({
            timeSec,
            actorChampionId: u.stats.championId,
            actorNameVi: u.stats.nameVi,
            actorTeam: u.stats.team,
            category: 'shield',
            textVi: `${u.stats.nameVi} dựng Tường Gió 3D chắn đạn đánh xa trong ${u.windwallRemainingSec.toFixed(1)}s`,
          });
        }
        if (recorder) {
          recorder.actions.push({
            kind: 'shield',
            vfxKind: 'windwall',
            labelVi: 'Tường Gió',
            fromTeam: u.stats.team,
            fromSlot: u.stats.slotIndex,
            toTeam: target.stats.team,
            toSlot: target.stats.slotIndex,
            fromX: u.x,
            fromY: u.y,
            toX: target.x,
            toY: target.y,
          });
        }
      }

      if (!u.igniteUsed && u.stats.spellIds.includes('ignite') && timeSec >= 0.75) {
        u.igniteUsed = true;
        const totalTrue = 60 + u.stats.level * 25;
        target.igniteRemainingSec = 5.0;
        target.igniteDps = totalTrue / 5.0;
        target.igniteSource = u;
        target.gwRemainingSec = Math.max(target.gwRemainingSec, 5.0);
        u.triggeredEffects.add('Thiêu Đốt');
        if (events.length < 28) {
          events.push({
            timeSec,
            actorChampionId: u.stats.championId,
            actorNameVi: u.stats.nameVi,
            actorTeam: u.stats.team,
            category: 'debuff',
            textVi: `${u.stats.nameVi} tung Thiêu Đốt lên ${target.stats.nameVi} (${totalTrue} ST Chuẩn + giảm 40% hồi máu)`,
          });
        }
      }
      if (!u.exhaustUsed && u.stats.spellIds.includes('exhaust') && timeSec >= 0.5) {
        u.exhaustUsed = true;
        const topThreat = [...myEnemies]
          .filter((e) => e.alive && e.stasisRemainingSec <= 0 && e.untargetableRemainingSec <= 0)
          .sort((a, b) => b.stats.ad + b.stats.ap - (a.stats.ad + a.stats.ap))[0];
        if (topThreat) {
          topThreat.exhaustRemainingSec = 2.5;
          u.triggeredEffects.add('Kiệt Sức');
          if (events.length < 28) {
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
      }

      // === ĐÒN ĐÁNH TAY ===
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
        const worldEnderBonusAd = u.aatroxWorldEnderSec > 0 ? u.stats.ad * 0.25 : 0;
        const baseCrit = u.stats.critDamageMult ?? 1.75;
        const critMultBase = u.flags.hasInfinityEdge ? Math.max(2.05, baseCrit + 0.3) : baseCrit;
        const randuinFactor = target.flags.hasRanduin ? 0.85 : 1.0;

        // Giáo Thiên Ly: đòn đầu mỗi 6s tự chí mạng + hồi 6% máu đã mất
        const sunderedProc = u.flags.hasSunderedSky && u.sunderedSkyCd <= 0;
        let expectedCritFactor =
          1 + u.stats.critChance * (critMultBase - 1) * randuinFactor;
        if (sunderedProc) {
          u.sunderedSkyCd = 6.0;
          expectedCritFactor = Math.max(expectedCritFactor, critMultBase * randuinFactor);
          u.triggeredEffects.add('Giáo Thiên Ly');
          applyHeal(
            u,
            u,
            Math.max(40, (u.stats.maxHp - u.hp) * 0.06 + u.stats.baseAd * 0.6),
            'Giáo Thiên Ly',
            timeSec,
            events,
            recorder,
          );
        }

        let aaRaw = (u.stats.ad + conqBonusAd + worldEnderBonusAd) * expectedCritFactor;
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
          vfxKind: u.stats.isRanged ? 'auto_projectile' : 'slash',
          recorder,
        });

        registerEclipseAndPhaseRushHit(u, target, timeSec, events, myEnemies, myAllies, recorder);

        // Master Yi E (Võ Thuật Wuju): cộng ST Chuẩn trên mỗi đòn đánh tay!
        if (u.trait?.yiAlphaAndWuju && target.alive) {
          const wujuTrue = 24 + u.stats.level * 4 + u.stats.bonusAd * 0.25;
          u.triggeredEffects.add('Võ Thuật Wuju');
          dealDamage({
            attacker: u,
            target,
            rawAmount: wujuTrue,
            type: 'true',
            timeSec,
            events,
            alliesOfTarget: myEnemies,
            enemiesOfTarget: myAllies,
            isAutoAttack: true,
            actionKind: 'auto',
            vfxKind: 'slash',
            labelVi: 'Võ Thuật Wuju',
            recorder,
          });
        }

        // Vayne W (Mũi Tên Bạc): mỗi đòn thứ 3 nổ % Máu Tối Đa ST Chuẩn!
        if (u.trait?.vayneSilverBolts && target.alive) {
          u.vayneSilverStacks += 1;
          if (u.vayneSilverStacks >= 3) {
            u.vayneSilverStacks = 0;
            u.triggeredEffects.add('Mũi Tên Bạc');
            dealDamage({
              attacker: u,
              target,
              rawAmount: Math.max(60, target.stats.maxHp * 0.1),
              type: 'true',
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: 'skill',
              vfxKind: 'auto_projectile',
              labelVi: 'Mũi Tên Bạc',
              recorder,
            });
          }
        }

        // Darius Xuất Huyết tích tầng
        if (u.trait?.dariusHemorrhageUlt && target.alive) {
          u.dariusBleedStacks = Math.min(5, u.dariusBleedStacks + 1);
        }

        // Sivir W đánh nảy lan sang 2 địch khác
        if (u.trait?.sivirBounceAndSpellshield && myEnemies.length > 1) {
          const bounceTargets = myEnemies
            .filter((e) => e !== target && e.alive && e.stasisRemainingSec <= 0)
            .slice(0, 2);
          for (const bt of bounceTargets) {
            dealDamage({
              attacker: u,
              target: bt,
              rawAmount: u.stats.ad * 0.45,
              type: 'physical',
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: 'skill',
              vfxKind: 'lightning_chain',
              labelVi: 'Nảy Bật',
              recorder,
            });
          }
        }

        // Trái Tim Khổng Thần: sau 3.0s giao tranh nổ 120 + 6% maxHP ST vật lý
        if (u.flags.hasHeartsteel && !u.heartsteelUsed && u.heartsteelTimer >= 3.0 && target.alive) {
          u.heartsteelUsed = true;
          u.triggeredEffects.add('Trái Tim Khổng Thần');
          dealDamage({
            attacker: u,
            target,
            rawAmount: 120 + u.stats.maxHp * 0.06,
            type: 'physical',
            timeSec,
            events,
            alliesOfTarget: myEnemies,
            enemiesOfTarget: myAllies,
            actionKind: 'skill',
            vfxKind: 'aoe_ring',
            labelVi: 'Trái Tim Khổng Thần',
            recorder,
          });
        }

        // Giáp Gai phản ST phép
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
            vfxKind: 'aoe_ring',
            labelVi: 'Giáp Gai',
            recorder,
          });
        }

        // Ngọc Sẵn Sàng Tấn Công (empowerment): 3 đòn lên 1 địch -> nổ ST thích ứng + dễ tổn thương +8%
        if (u.stats.keystoneId === 'empowerment' && target.alive) {
          const tk = unitKey(target);
          if (u.empowerTargetKey === tk) {
            u.empowerStacks += 1;
          } else {
            u.empowerTargetKey = tk;
            u.empowerStacks = 1;
          }
          if (u.empowerStacks >= 3) {
            u.empowerStacks = 0;
            target.empowerVulnerableSec = 6.0;
            u.triggeredEffects.add('Sẵn Sàng Tấn Công');
            const empRaw = 40 + u.stats.level * 9;
            dealDamage({
              attacker: u,
              target,
              rawAmount: empRaw,
              type: u.stats.damageType === 'magic' ? 'magic' : 'physical',
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: 'skill',
              vfxKind: 'laser',
              labelVi: 'Sẵn Sàng Tấn Công',
              recorder,
            });
          }
        }

        // Ngọc Bước Chân Thần Tốc (fleet-footwork): hồi máu khi đã mất máu
        if (
          u.stats.keystoneId === 'fleet-footwork' &&
          u.fleetTimer >= 3.5 &&
          u.hp < u.stats.maxHp - 5
        ) {
          u.fleetTimer = 0;
          const fleetHeal = 25 + u.stats.level * 6 + u.stats.bonusAd * 0.25 + u.stats.ap * 0.2;
          applyHeal(u, u, fleetHeal, 'Bước Chân Thần Tốc', timeSec, events, recorder);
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
            vfxKind: 'heal_pillar',
            labelVi: 'Quyền Năng Bất Diệt',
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
              vfxKind: 'lightning_chain',
              labelVi: 'Sốc Điện',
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

      // === TUNG BỘ KỸ NĂNG THẬT (1, 2, 3, R + NỘI TẠI) ===
      if (!target.alive) continue;

      let chosenSlot: '1' | '2' | '3' | 'R' | null = null;
      // Ưu tiên Chiêu Cuối nếu đã mở (Lv 5+) và sẵn sàng (trừ R bất tử kích hoạt theo ngưỡng máu!)
      if (
        !u.ultUsed &&
        u.skills.R.rank > 0 &&
        u.cdR <= 0 &&
        !u.trait?.undyingUltSec
      ) {
        chosenSlot = 'R';
      } else if (u.cd1 <= 0 && u.skills['1'].rank > 0) {
        chosenSlot = '1';
      } else if (u.cd2 <= 0 && u.skills['2'].rank > 0 && !(u.trait?.hasWindwall)) {
        chosenSlot = '2';
      } else if (u.cd3 <= 0 && u.skills['3'].rank > 0) {
        chosenSlot = '3';
      }

      if (!chosenSlot) continue;

      const sk = u.skills[chosenSlot];
      const formula = sk.formula;
      const isUltNow = chosenSlot === 'R';
      if (chosenSlot === 'R') {
        u.ultUsed = true;
        u.cdR = Math.max(20, sk.cooldownSec);
      } else if (chosenSlot === '1') {
        u.cd1 = sk.cooldownSec;
      } else if (chosenSlot === '2') {
        u.cd2 = sk.cooldownSec;
      } else {
        u.cd3 = sk.cooldownSec;
      }

      const skillNameVi = formula.nameVi;
      const conqBonusAp =
        u.stats.keystoneId === 'conqueror' && u.stats.damageType === 'magic'
          ? u.conquerorStacks * (3 + u.stats.level * 0.5)
          : 0;
      const baseSkillType: 'physical' | 'magic' | 'true' =
        formula.damageType === 'true'
          ? 'true'
          : formula.damageType === 'magic'
            ? 'magic'
            : formula.damageType === 'physical'
              ? 'physical'
              : u.stats.damageType === 'magic'
                ? 'magic'
                : 'physical';

      let skillRaw = sk.rawDamage + conqBonusAp * 0.5;
      let skillType: 'physical' | 'magic' | 'true' = baseSkillType;
      let skillVfx: CombatVfxKind = formula.visualKind;

      // Cơ chế đặc thù riêng từng tướng trên chiêu đang tung (Spec 011 — P11.4)
      if (u.trait?.yiAlphaAndWuju && chosenSlot === '1') {
        u.untargetableRemainingSec = 0.75;
        u.triggeredEffects.add('Tuyệt Kỹ Alpha');
        skillRaw = Math.max(skillRaw, 95 + u.stats.ad * 0.9);
        skillVfx = 'slash';
      }

      if (u.trait?.aatroxWorldEnder && isUltNow) {
        u.aatroxWorldEnderSec = 10.0;
        u.triggeredEffects.add('Chiến Binh Tận Thế');
        applyHeal(u, u, u.stats.maxHp * 0.08, 'Chiến Binh Tận Thế', timeSec, events, recorder);
      }

      if (u.trait?.shyvanaDragonForm && isUltNow && !u.shyvanaDragonActive) {
        u.shyvanaDragonActive = true;
        u.stats.maxHp += 350;
        u.hp += 350;
        u.triggeredEffects.add('Hóa Rồng');
        skillVfx = 'slam_knockup';
      }

      if (u.trait?.syndraSphereUlt) {
        if (!isUltNow) {
          u.syndraSpheres = Math.min(7, u.syndraSpheres + 1);
        } else {
          skillRaw = Math.max(skillRaw, u.syndraSpheres * (75 + u.stats.ap * 0.18));
          skillType = 'magic';
          skillVfx = 'laser';
          u.triggeredEffects.add('Bùng Nổ Sức Mạnh');
        }
      }

      if (u.trait?.dariusHemorrhageUlt && isUltNow) {
        skillType = 'true';
        skillRaw = Math.max(220, (160 + u.stats.bonusAd * 0.75) * (1 + u.dariusBleedStacks * 0.2));
        skillVfx = 'execute_mark';
        u.triggeredEffects.add('Máy Chém Noxus');
      }

      if (u.trait?.garenTrueExecuteUlt && isUltNow) {
        skillType = 'true';
        const missingHp = Math.max(0, target.stats.maxHp - target.hp);
        skillRaw = Math.max(180, 150 + missingHp * 0.25);
        skillVfx = 'execute_mark';
        u.triggeredEffects.add('Công Lý Demacia');
      }

      if (u.trait?.zedDeathMark && isUltNow) {
        u.untargetableRemainingSec = 0.5;
        target.zedMarkRemainingSec = 3.0;
        target.zedMarkStoredDmg = 0;
        target.zedMarkSource = u;
        u.triggeredEffects.add('Dấu Ấn Tử Thần');
        skillVfx = 'execute_mark';
      }

      if (u.trait?.evelynnExecuteUlt && isUltNow) {
        u.untargetableRemainingSec = 0.5;
        const mult = target.hp / target.stats.maxHp < 0.35 ? 2.0 : 1.0;
        skillRaw = Math.max(skillRaw, (180 + u.stats.ap * 0.75) * mult);
        skillVfx = 'execute_mark';
        u.triggeredEffects.add('Hắc Ám Bùng Nổ');
      }

      // Kéo xích 3D thật (Blitzcrank / Thresh / Nautilus / Darius) — S4 kẹp trong biên sân [60..940]×[60..360]!
      const isHookNow =
        (u.trait?.hookSlot === chosenSlot || formula.pullsTarget) &&
        target.stasisRemainingSec <= 0 &&
        target.untargetableRemainingSec <= 0 &&
        target.windwallRemainingSec <= 0;
      if (isHookNow) {
        const dx = target.x - u.x;
        const dy = target.y - u.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 65) {
          const pullToDist = 56;
          target.x = clamp(Math.round(u.x + (dx / dist) * pullToDist), ARENA_MIN_X, ARENA_MAX_X);
          target.y = clamp(Math.round(u.y + (dy / dist) * pullToDist), ARENA_MIN_Y, ARENA_MAX_Y);
        }
        skillVfx = 'hook';
        u.triggeredEffects.add(u.trait?.hookNameVi ?? skillNameVi);
        applyHardCc(u, target, 1.0, false, 0, u.trait?.hookNameVi ?? skillNameVi, timeSec, events);
      }

      // Phép Kiếm (Tam Hợp / Kiếm Tai Ương / Búa Rìu Sát Thần)
      if (u.flags.hasDivineSunderer && u.divineSundererCd <= 0) {
        u.divineSundererCd = 2.0;
        const sunderBonus = Math.max(60, target.stats.maxHp * 0.06);
        skillRaw += sunderBonus;
        u.triggeredEffects.add('Búa Rìu Sát Thần');
        applyHeal(u, u, sunderBonus * 0.55, undefined, undefined, undefined, recorder);
      } else if (u.flags.hasSheenProc) {
        skillRaw += u.stats.baseAd * 0.95 + u.stats.ap * 0.2;
      }

      // Xác định danh sách mục tiêu (đơn hoặc AoE)
      const isAoeCast =
        formula.isAoe ||
        Boolean(u.trait?.aoeCcEngageUlt && isUltNow) ||
        Boolean(u.trait?.knockupAoe && u.trait.knockupSlot === chosenSlot);
      const hitTargets = isAoeCast
        ? [
            target,
            ...myEnemies
              .filter((e) => e !== target && e.alive && e.stasisRemainingSec <= 0 && e.untargetableRemainingSec <= 0)
              .sort((a, b) => Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y))
              .slice(0, isUltNow ? 3 : 2),
          ]
        : [target];

      // Áp dụng sát thương kỹ năng + hiệu ứng CC / Hất tung trục Z
      let totalSkillDealt = 0;
      const shouldKnockup =
        formula.ccType === 'knockup' ||
        (u.trait?.knockupSlot === chosenSlot) ||
        Boolean(u.trait?.aoeCcEngageUlt?.isKnockup && isUltNow);
      const knockupZ = u.trait?.knockupHeightZ ?? 76;

      for (let hi = 0; hi < hitTargets.length; hi++) {
        const ht = hitTargets[hi];
        if (!ht.alive) continue;
        const aoeScale = hi === 0 ? 1.0 : 0.72;
        if (skillRaw > 5) {
          // Ahri Q boomerang: chiều về gây thêm ST chuẩn!
          if (u.trait?.ahriKit && chosenSlot === '1') {
            totalSkillDealt += dealDamage({
              attacker: u,
              target: ht,
              rawAmount: skillRaw * 0.55 * aoeScale,
              type: 'magic',
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: 'skill',
              vfxKind: 'boomerang',
              labelVi: skillNameVi,
              recorder,
            });
            totalSkillDealt += dealDamage({
              attacker: u,
              target: ht,
              rawAmount: skillRaw * 0.5 * aoeScale,
              type: 'true',
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: 'skill',
              vfxKind: 'boomerang',
              labelVi: skillNameVi,
              recorder,
            });
          } else {
            totalSkillDealt += dealDamage({
              attacker: u,
              target: ht,
              rawAmount: skillRaw * aoeScale,
              type: skillType,
              timeSec,
              events,
              alliesOfTarget: myEnemies,
              enemiesOfTarget: myAllies,
              actionKind: isUltNow ? 'ult' : 'skill',
              vfxKind: shouldKnockup ? 'slam_knockup' : skillVfx,
              labelVi: skillNameVi,
              recorder,
            });
          }
        }

        if (shouldKnockup && ht.alive) {
          applyHardCc(
            u,
            ht,
            formula.ccDurSec ?? 0.75,
            true,
            knockupZ,
            u.trait?.knockupNameVi ?? skillNameVi,
            timeSec,
            events,
          );
        } else if (
          ht.alive &&
          !isHookNow &&
          ((formula.ccType && formula.ccType !== 'slow') ||
            (u.trait?.aoeCcEngageUlt && isUltNow) ||
            (u.stats.hasHardCC && isUltNow))
        ) {
          const ccDur =
            (u.trait?.aoeCcEngageUlt && isUltNow
              ? u.trait.aoeCcEngageUlt.ccDurSec
              : formula.ccDurSec) ?? (isUltNow ? 1.25 : 0.9);
          applyHardCc(u, ht, ccDur, false, 0, skillNameVi, timeSec, events);
        }
      }

      // Lucian nội tại Xạ Thủ Ánh Sáng: sau mỗi chiêu bắn thêm 1 phát phụ 50% AD
      if (u.trait?.lucianDoubleShot && target.alive) {
        u.triggeredEffects.add('Xạ Thủ Ánh Sáng');
        dealDamage({
          attacker: u,
          target,
          rawAmount: u.stats.ad * 0.55,
          type: 'physical',
          timeSec,
          events,
          alliesOfTarget: myEnemies,
          enemiesOfTarget: myAllies,
          isAutoAttack: true,
          actionKind: 'auto',
          vfxKind: 'auto_projectile',
          labelVi: 'Xạ Thủ Ánh Sáng',
          recorder,
        });
      }

      // Vọng Âm Luden: nổ sát thương phép lan sang mục tiêu + 2 địch gần nhất (S3)
      if (u.flags.hasLudenEcho && u.ludenCd <= 0 && target.alive) {
        u.ludenCd = 4.0;
        u.triggeredEffects.add('Vọng Âm Luden');
        const ludenDmg = 110 + u.stats.ap * 0.1;
        const ludenTargets = [
          target,
          ...myEnemies
            .filter(
              (e) =>
                e !== target &&
                e.alive &&
                e.stasisRemainingSec <= 0 &&
                e.untargetableRemainingSec <= 0,
            )
            .sort((a, b) => Math.hypot(a.x - target.x, a.y - target.y) - Math.hypot(b.x - target.x, b.y - target.y))
            .slice(0, 2),
        ];
        for (const lt of ludenTargets) {
          dealDamage({
            attacker: u,
            target: lt,
            rawAmount: ludenDmg,
            type: 'magic',
            timeSec,
            events,
            alliesOfTarget: myEnemies,
            enemiesOfTarget: myAllies,
            actionKind: 'skill',
            vfxKind: 'lightning_chain',
            labelVi: 'Vọng Âm Luden',
            recorder,
          });
        }
      }

      registerEclipseAndPhaseRushHit(u, target, timeSec, events, myEnemies, myAllies, recorder);

      // Bảo kê đồng đội (Soraka, Lulu, Janna, Nami) hoặc hồi máu/lá chắn từ công thức kỹ năng
      if (u.trait?.enchanterProtect) {
        const lowAlly = myAllies
          .filter((a) => a.alive && a.revivingRemainingSec <= 0 && a.hp < a.stats.maxHp)
          .sort((a, b) => a.hp / a.stats.maxHp - b.hp / b.stats.maxHp)[0] ?? u;
        if (u.trait.enchanterProtect.healBase > 0) {
          applyHeal(
            u,
            lowAlly,
            u.trait.enchanterProtect.healBase + u.stats.ap * 0.4,
            u.trait.enchanterProtect.skillNameVi,
            timeSec,
            events,
            recorder,
          );
        }
        if (u.trait.enchanterProtect.shieldBase > 0) {
          addShield(
            u,
            lowAlly,
            u.trait.enchanterProtect.shieldBase + u.stats.ap * 0.4,
            2.5,
            u.trait.enchanterProtect.skillNameVi,
            timeSec,
            events,
            enemyHasShieldReaver,
            recorder,
          );
        }
      } else if (sk.shieldAmount > 20) {
        addShield(u, u, sk.shieldAmount, 2.5, skillNameVi, timeSec, events, enemyHasShieldReaver, recorder);
      } else if (sk.healAmount > 20) {
        applyHeal(u, u, sk.healAmount, skillNameVi, timeSec, events, recorder);
      } else if (u.stats.hasHealOrShield) {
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
              skillNameVi,
              timeSec,
              events,
              enemyHasShieldReaver,
              recorder,
            );
          }
        } else {
          const selfHeal = totalSkillDealt * 0.22 + u.stats.maxHp * 0.04;
          applyHeal(u, u, selfHeal, undefined, undefined, undefined, recorder);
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
            type: skillType === 'magic' ? 'magic' : 'physical',
            timeSec,
            events,
            alliesOfTarget: myEnemies,
            enemiesOfTarget: myAllies,
            actionKind: 'skill',
            vfxKind: 'lightning_chain',
            labelVi: 'Sốc Điện',
            recorder,
          });
          u.triggeredEffects.add('Sốc Điện');
          if (events.length < 28) {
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

      if (
        u.stats.keystoneId &&
        (u.stats.keystoneId === 'arcane-comet' || u.stats.keystoneId === 'aery') &&
        target.alive
      ) {
        const pokeRaw = 35 + u.stats.level * 7 + u.stats.ap * 0.2;
        const ksLabel = KEYSTONE_LABEL_VI[u.stats.keystoneId] ?? u.stats.keystoneId;
        dealDamage({
          attacker: u,
          target,
          rawAmount: pokeRaw,
          type: skillType === 'magic' ? 'magic' : 'physical',
          timeSec,
          events,
          alliesOfTarget: myEnemies,
          enemiesOfTarget: myAllies,
          actionKind: 'skill',
          vfxKind: 'orb',
          labelVi: ksLabel,
          recorder,
        });
        u.triggeredEffects.add(ksLabel);
      }
    }

    separateOverlappingUnits(allUnits);
    if (recordFrames && recorder) {
      frames.push({
        timeSec,
        units: allUnits.map(snapshotUnitFrame),
        actions: recorder.actions.slice(0, 16),
        popups: recorder.popups.slice(0, 16),
      });
    }

    if (tick === MAX_TICKS && allies.some((u) => u.alive) && enemies.some((u) => u.alive)) {
      reachedTimeout = true;
    }
  }

  // Đảm bảo khung hình cuối cùng hạ trục Z mượt về 0 khi kết thúc giao tranh
  if (recordFrames && frames.length > 0) {
    const last = frames[frames.length - 1];
    for (const uf of last.units) {
      if (!uf.alive || reachedTimeout) uf.z = 0;
    }
  }

  const combatants: CombatantSimReport[] = allUnits.map((u) => {
    const phys = Math.round(u.physicalDamage);
    const mag = Math.round(u.magicDamage);
    const tru = Math.round(u.trueDamage);
    const remHp = Math.round(Math.max(0, u.hp));
    return {
      team: u.stats.team,
      slotIndex: u.stats.slotIndex,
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
    events: events.slice(0, 28),
    partialRosterNoteVi,
    frames,
  };
}
