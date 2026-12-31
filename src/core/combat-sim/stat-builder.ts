import type { Champion, Item, MechanicsWikiData } from '../types/index.ts';
import type { EncyclopediaItemEntry } from '../types/encyclopedia.ts';
import type { ScannedPlayerStats } from '../types/tactics.ts';
import type { CombatantStatSheet } from '../types/combat-sim.ts';
import { describeActiveEffectsVi, extractPassiveFlags } from './effects-registry.ts';
import { getSignatureTrait } from './champion-kits.ts';

interface RoleGrowthProfile {
  hpBase: number;
  hpPerLv: number;
  adBase: number;
  adPerLv: number;
  armorBase: number;
  armorPerLv: number;
  mrBase: number;
  mrPerLv: number;
  asBase: number;
  asPerLvPct: number;
  isRanged: boolean;
  skillCd: number;
  ultCd: number;
}

const ROLE_PROFILES: Record<string, RoleGrowthProfile> = {
  tank: {
    hpBase: 650,
    hpPerLv: 112,
    adBase: 60,
    adPerLv: 3.4,
    armorBase: 40,
    armorPerLv: 4.8,
    mrBase: 36,
    mrPerLv: 1.9,
    asBase: 0.68,
    asPerLvPct: 2.0,
    isRanged: false,
    skillCd: 4.8,
    ultCd: 14,
  },
  fighter: {
    hpBase: 620,
    hpPerLv: 105,
    adBase: 64,
    adPerLv: 4.2,
    armorBase: 36,
    armorPerLv: 4.3,
    mrBase: 34,
    mrPerLv: 1.8,
    asBase: 0.72,
    asPerLvPct: 2.8,
    isRanged: false,
    skillCd: 4.2,
    ultCd: 13,
  },
  assassin: {
    hpBase: 580,
    hpPerLv: 94,
    adBase: 62,
    adPerLv: 3.9,
    armorBase: 33,
    armorPerLv: 4.0,
    mrBase: 34,
    mrPerLv: 1.7,
    asBase: 0.74,
    asPerLvPct: 2.6,
    isRanged: false,
    skillCd: 4.0,
    ultCd: 12,
  },
  marksman: {
    hpBase: 560,
    hpPerLv: 86,
    adBase: 58,
    adPerLv: 3.8,
    armorBase: 31,
    armorPerLv: 3.8,
    mrBase: 30,
    mrPerLv: 1.2,
    asBase: 0.78,
    asPerLvPct: 3.4,
    isRanged: true,
    skillCd: 4.5,
    ultCd: 15,
  },
  mage: {
    hpBase: 565,
    hpPerLv: 88,
    adBase: 54,
    adPerLv: 3.0,
    armorBase: 30,
    armorPerLv: 3.8,
    mrBase: 32,
    mrPerLv: 1.3,
    asBase: 0.66,
    asPerLvPct: 1.8,
    isRanged: true,
    skillCd: 3.8,
    ultCd: 12,
  },
  support: {
    hpBase: 575,
    hpPerLv: 90,
    adBase: 54,
    adPerLv: 3.0,
    armorBase: 34,
    armorPerLv: 4.1,
    mrBase: 32,
    mrPerLv: 1.4,
    asBase: 0.66,
    asPerLvPct: 1.8,
    isRanged: true,
    skillCd: 4.8,
    ultCd: 14,
  },
};

export interface ParsedItemStatBonus {
  hp: number;
  ad: number;
  ap: number;
  armor: number;
  mr: number;
  attackSpeedPct: number;
  critChancePct: number;
  abilityHaste: number;
  lifestealPct: number;
  omnivampPct: number;
  armorPenFlat: number;
  armorPenPct: number;
  magicPenFlat: number;
  magicPenPct: number;
}

const championMapCache = new WeakMap<Champion[], Map<string, Champion>>();
const itemMapCache = new WeakMap<Item[], Map<string, Item>>();
const encMapCache = new WeakMap<EncyclopediaItemEntry[], Map<string, EncyclopediaItemEntry>>();
const parsedItemStatsCache = new Map<string, ParsedItemStatBonus>();

export function getChampionMap(champions: Champion[]): Map<string, Champion> {
  let map = championMapCache.get(champions);
  if (!map) {
    map = new Map<string, Champion>();
    for (const c of champions) {
      if (!map.has(c.id)) map.set(c.id, c);
    }
    championMapCache.set(champions, map);
  }
  return map;
}

export function getItemMap(items: Item[]): Map<string, Item> {
  let map = itemMapCache.get(items);
  if (!map) {
    map = new Map<string, Item>();
    for (const it of items) {
      map.set(it.id, it);
    }
    itemMapCache.set(items, map);
  }
  return map;
}

export function getEncyclopediaMap(
  encyclopediaItems: EncyclopediaItemEntry[],
): Map<string, EncyclopediaItemEntry> {
  let map = encMapCache.get(encyclopediaItems);
  if (!map) {
    map = new Map<string, EncyclopediaItemEntry>();
    for (const e of encyclopediaItems) {
      map.set(e.itemId ?? e.id ?? '', e);
    }
    encMapCache.set(encyclopediaItems, map);
  }
  return map;
}

const EMPTY_ITEM_STATS: ParsedItemStatBonus = Object.freeze({
  hp: 0,
  ad: 0,
  ap: 0,
  armor: 0,
  mr: 0,
  attackSpeedPct: 0,
  critChancePct: 0,
  abilityHaste: 0,
  lifestealPct: 0,
  omnivampPct: 0,
  armorPenFlat: 0,
  armorPenPct: 0,
  magicPenFlat: 0,
  magicPenPct: 0,
});

export function parseVietnameseItemStats(summary: string | undefined | null): ParsedItemStatBonus {
  if (!summary) return EMPTY_ITEM_STATS;
  const cached = parsedItemStatsCache.get(summary);
  if (cached) return cached;

  const b: ParsedItemStatBonus = {
    hp: 0,
    ad: 0,
    ap: 0,
    armor: 0,
    mr: 0,
    attackSpeedPct: 0,
    critChancePct: 0,
    abilityHaste: 0,
    lifestealPct: 0,
    omnivampPct: 0,
    armorPenFlat: 0,
    armorPenPct: 0,
    magicPenFlat: 0,
    magicPenPct: 0,
  };

  const lower = summary.toLowerCase();

  const matchNum = (re: RegExp): number => {
    const m = lower.match(re);
    if (!m) return 0;
    const v = Number(m[1]);
    return Number.isFinite(v) ? v : 0;
  };

  b.hp = matchNum(/\+(\d+)\s*máu/);
  b.ad = matchNum(/\+(\d+)\s*(?:smck|sức mạnh công kích)/);
  b.ap = matchNum(/\+(\d+)\s*(?:smpt|sức mạnh phép thuật)/);
  b.armor = matchNum(/\+(\d+)\s*giáp(?!\s*ảo)/);
  b.mr = matchNum(/\+(\d+)\s*kháng phép/);
  b.attackSpeedPct = matchNum(/\+(\d+)%?\s*tốc(?: độ)? đánh/);
  b.critChancePct = matchNum(/\+(\d+)%?\s*(?:tỉ lệ )?chí mạng/);
  b.abilityHaste = matchNum(/\+(\d+)\s*(?:điểm )?hồi kỹ năng/);

  const omnivamp = matchNum(/\+(\d+)%?\s*hút máu toàn phần/);
  const lifesteal = matchNum(/\+(\d+)%?\s*hút máu(?!\s*toàn phần)/);
  b.omnivampPct = omnivamp || (lower.includes('hút máu toàn phần') ? 8 : 0);
  b.lifestealPct = lifesteal || (lower.includes('hút máu') && !b.omnivampPct ? 10 : 0);

  const arPenPct = matchNum(/\+(\d+)%\s*xuyên giáp/);
  const arPenFlat = matchNum(/\+(\d+)\s*(?:xuyên giáp(?!\s*%)|sát lực)/);
  b.armorPenPct = arPenPct || (lower.includes('xuyên giáp %') ? 30 : 0);
  b.armorPenFlat = arPenFlat || (lower.includes('sát lực') && !arPenFlat ? 15 : 0);

  const mrPenPct = matchNum(/\+(\d+)%\s*xuyên kháng phép/);
  const mrPenFlat = matchNum(/\+(\d+)\s*xuyên kháng phép(?!\s*%)/);
  b.magicPenPct = mrPenPct || (lower.includes('xuyên kháng phép %') ? 35 : 0);
  b.magicPenFlat = mrPenFlat || (lower.includes('xuyên kháng phép') && !mrPenPct && !mrPenFlat ? 12 : 0);

  if (parsedItemStatsCache.size < 2000) {
    parsedItemStatsCache.set(summary, b);
  }
  return b;
}

function parseFirstCooldownSeconds(cooldownText: string | undefined): number | null {
  if (!cooldownText) return null;
  const m = cooldownText.match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0.5 && n < 200 ? n : null;
}

export function buildCombatantStatSheet(params: {
  player: ScannedPlayerStats;
  champions: Champion[];
  items: Item[];
  encyclopediaItems?: EncyclopediaItemEntry[];
  mechanics?: MechanicsWikiData | null;
  mode?: '1v1' | '5v5';
}): CombatantStatSheet {
  const {
    player,
    champions,
    items,
    encyclopediaItems = [],
    mechanics,
    mode = '5v5',
  } = params;

  const champMap = getChampionMap(champions);
  const champ = player.championId ? champMap.get(player.championId) : undefined;
  const primaryRole = champ?.roles[0] ?? 'fighter';
  const profile = ROLE_PROFILES[primaryRole] ?? ROLE_PROFILES.fighter;
  const level = Math.max(1, Math.min(15, player.level ?? 8));
  const lvGrowth = level - 1;

  // C1 & R5: Ưu tiên fullStats Lv 1–15 thật từ LoL Wiki Wild Rift (Module:ChampionDataWR/data), dự phòng sạch theo baseStats / vai trò
  const wikiChamp = player.championId ? mechanics?.champions[player.championId] : undefined;
  const full = wikiChamp?.fullStats;

  const baseHp = full?.hpBase ?? wikiChamp?.baseStats.hp ?? profile.hpBase;
  const hpPerLv = full?.hpPerLvl ?? profile.hpPerLv;
  const baseAd0 = full?.adBase ?? wikiChamp?.baseStats.ad ?? profile.adBase;
  const adPerLv = full?.adPerLvl ?? profile.adPerLv;
  const baseArmor = full?.armorBase ?? wikiChamp?.baseStats.armor ?? profile.armorBase;
  const armorPerLv = full?.armorPerLvl ?? profile.armorPerLv;
  const baseMr = full?.mrBase ?? wikiChamp?.baseStats.mr ?? profile.mrBase;
  const mrPerLv = full?.mrPerLvl ?? profile.mrPerLv;
  const asPerLvPct = full?.asPerLvlPct ?? profile.asPerLvPct;

  let maxHp = baseHp + lvGrowth * hpPerLv;
  const baseAd = baseAd0 + lvGrowth * adPerLv;
  let bonusAd = 0;
  let ap = 0;
  let armor = baseArmor + lvGrowth * armorPerLv;
  let mr = baseMr + lvGrowth * mrPerLv;
  let bonusAsPct = lvGrowth * asPerLvPct;
  const hpRegenPerSec = full
    ? (full.hpRegenBase + lvGrowth * full.hpRegenPerLvl) / 5
    : 1.5;
  const critDamageMult = full ? full.critDamagePct / 100 : 1.75;
  const attackRange = full?.attackRange ?? (profile.isRanged ? 525 : 175);
  const moveSpeed = full?.moveSpeed ?? wikiChamp?.baseStats.moveSpeed ?? 345;
  let critChancePct = 0;
  let abilityHaste = 0;
  let lifestealPct = 0;
  let omnivampPct = 0;
  let armorPenFlat = 0;
  let armorPenPct = 0;
  let magicPenFlat = 0;
  let magicPenPct = 0;

  // C2: Tra chỉ số trang bị ưu tiên từ Bách Khoa (đủ 193 món lớn + mảnh + giày), fallback dictionary
  const encMap = getEncyclopediaMap(encyclopediaItems);
  const dictMap = getItemMap(items);

  for (const iid of player.itemIds) {
    const enc = encMap.get(iid);
    const dict = dictMap.get(iid);
    const summary = enc?.statsSummaryVi || dict?.statsSummaryVi;
    const bonus = parseVietnameseItemStats(summary);

    maxHp += bonus.hp;
    bonusAd += bonus.ad;
    ap += bonus.ap;
    armor += bonus.armor;
    mr += bonus.mr;
    bonusAsPct += bonus.attackSpeedPct;
    critChancePct += bonus.critChancePct;
    abilityHaste += bonus.abilityHaste;
    lifestealPct += bonus.lifestealPct;
    omnivampPct += bonus.omnivampPct;
    armorPenFlat += bonus.armorPenFlat;
    armorPenPct = Math.max(armorPenPct, bonus.armorPenPct); // Xuyên % là nội tại duy nhất
    magicPenFlat += bonus.magicPenFlat;
    magicPenPct = Math.max(magicPenPct, bonus.magicPenPct);
  }

  const flags = extractPassiveFlags(player.itemIds);

  // Khuếch đại SMPT từ Mũ Phù Thủy Rabadon (+35% tổng SMPT)
  if (flags.hasRabadonAmp && ap > 0) {
    ap = Math.round(ap * 1.35);
  }

  // Búa Tiến Công tăng Giáp & Kháng phép trong tay đôi 1v1
  if (flags.hasHullbreaker && mode === '1v1') {
    armor += 25;
    mr += 20;
  }

  // Nội tại tướng đặc thù ảnh hưởng chỉ số khởi điểm (Spec 011 — P11.4, S4)
  const signatureTrait = player.championId ? getSignatureTrait(player.championId) : null;
  if (signatureTrait?.doubleCritFromItems && critChancePct > 0) {
    // Yasuo & Yone nhân đôi tỉ lệ chí mạng từ trang bị, chặn trần 100%
    critChancePct = Math.min(100, critChancePct * 2);
  }
  if (signatureTrait?.furyCritBonus) {
    // Tryndamere tích Nộ nội tại cộng tỉ lệ chí mạng
    critChancePct = Math.min(100, critChancePct + Math.round(signatureTrait.furyCritBonus * 100));
  }

  const activeEffects = describeActiveEffectsVi(flags, player.keystoneId, player.spellIds);
  if (signatureTrait) {
    activeEffects.unshift(`Nội tại tướng: ${signatureTrait.labelVi}`);
  }

  // Trích hồi chiêu kỹ năng cơ bản từ Wiki nếu có
  let baseSkillCooldownSec = profile.skillCd;
  if (wikiChamp && wikiChamp.abilities.length > 0) {
    const basicCds = wikiChamp.abilities
      .filter((a) => a.slot === '1' || a.slot === '2' || a.slot === '3')
      .map((a) => parseFirstCooldownSeconds(a.cooldownText))
      .filter((n): n is number => n !== null);
    if (basicCds.length > 0) {
      const avgCd = basicCds.reduce((a, b) => a + b, 0) / basicCds.length;
      baseSkillCooldownSec = Math.max(2.5, Math.min(7.5, avgCd * 0.65));
    }
  }

  const attackSpeed = full
    ? Math.min(2.5, Number((full.asBase + full.asRatio * (bonusAsPct / 100)).toFixed(3)))
    : Math.min(2.5, Number((profile.asBase * (1 + bonusAsPct / 100)).toFixed(3)));
  const isRanged = full
    ? full.rangeType === 'Ranged'
    : champ?.roles.includes('marksman') ||
      champ?.roles.includes('mage') ||
      (champ?.roles.includes('support') && !champ.roles.includes('tank')) ||
      profile.isRanged;

  return {
    team: player.team,
    slotIndex: player.slotIndex,
    championId: player.championId ?? `slot-${player.team}-${player.slotIndex}`,
    nameVi: champ?.nameVi ?? player.championId ?? 'Tướng',
    level,
    maxHp: Math.round(Math.max(400, maxHp)),
    baseAd: Math.round(baseAd),
    ad: Math.round(baseAd + bonusAd),
    bonusAd: Math.round(bonusAd),
    ap: Math.round(ap),
    armor: Math.round(armor),
    mr: Math.round(mr),
    attackSpeed,
    critChance: Math.min(1, critChancePct / 100),
    armorPenFlat,
    armorPenPct: Math.min(0.45, armorPenPct / 100),
    magicPenFlat,
    magicPenPct: Math.min(0.45, magicPenPct / 100),
    lifestealPct: Math.min(0.45, lifestealPct / 100),
    omnivampPct: Math.min(0.45, omnivampPct / 100),
    abilityHaste,
    isRanged,
    damageType: champ?.damageType ?? (ap > bonusAd ? 'magic' : 'physical'),
    primaryRole,
    hasHardCC: Boolean(champ?.tags.hasHardCC),
    hasHealOrShield: Boolean(champ?.tags.hasHealOrShield),
    isBurst: Boolean(champ?.tags.isBurst),
    isFrontline: Boolean(champ?.tags.isFrontline),
    itemIds: [...player.itemIds],
    keystoneId: player.keystoneId,
    spellIds: [...player.spellIds],
    activeEffects,
    baseSkillCooldownSec,
    ultCooldownSec: profile.ultCd,
    attackRange,
    moveSpeed,
    hpRegenPerSec: Number(hpRegenPerSec.toFixed(2)),
    critDamageMult,
  };
}
