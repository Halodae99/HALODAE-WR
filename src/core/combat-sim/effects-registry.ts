export interface PassiveFlags {
  grievousWounds: boolean; // -40% hồi máu (KHÔNG cộng dồn quá 40% - C3)
  shieldReaver: boolean; // Giảm 45% (cận chiến) / 35% (tay dài) lá chắn mục tiêu
  lifelineType: 'none' | 'ad_shield' | 'ap_shield'; // Nỏ Tử Thủ, Sterak, Chùy Gai
  hasStasis: boolean; // Đồng Hồ Cát 2.5s bất tử
  hasGuardianAngel: boolean; // Hồi sinh 50% máu sau 3s
  hasLiandryBurn: boolean; // Đốt 1.5% máu tối đa ST Phép / giây trong 3s
  hasBotrkOnHit: boolean; // +6% máu hiện tại ST Vật lý mỗi đòn đánh
  hasThornmail: boolean; // Phản ST Phép khi trúng đòn đánh tay + gắn Vết Thương Sâu
  hasRanduin: boolean; // Giảm 15% sát thương chí mạng nhận vào
  hasHullbreaker: boolean; // +25 Giáp & +20 Kháng phép trong Solo 1v1
  hasRabadonAmp: boolean; // +35% tổng SMPT
  hasInfinityEdge: boolean; // Sát thương chí mạng tăng 1.75 -> 2.05
  hasSheenProc: boolean; // Tam Hợp / Kiếm Tai Ương / Búa Rìu Sát Thần
}

export const GRIEVOUS_WOUNDS_ITEMS = new Set([
  'mortal-reminder',
  'morellonomicon',
  'thornmail',
  'chempunk-chainsword',
  'executioners-calling',
  'oblivion-orb',
  'bramble-vest',
]);

export const SHIELD_REAVER_ITEMS = new Set([
  'serpents-fang',
  'oceanids-trident',
]);

export const AD_LIFELINE_ITEMS = new Set([
  'immortal-shieldbow',
  'steraks-gage',
]);

export const AP_LIFELINE_ITEMS = new Set([
  'maw-of-malmortius',
  'maws-of-malmortius',
  'hexdrinker',
]);

export const STASIS_ITEMS = new Set([
  'enchant-stasis',
  'stasis-enchant',
  'zhonyas-hourglass',
]);

export const SHEEN_ITEMS = new Set([
  'trinity-force',
  'lich-bane',
  'divine-sunderer',
  'iceborn-gauntlet',
  'sheen',
  'essence-reaver',
]);

export const KEYSTONE_LABEL_VI: Record<string, string> = {
  conqueror: 'Chinh Phục',
  electrocute: 'Sốc Điện',
  'lethal-tempo': 'Nhịp Độ Chết Người',
  grasp: 'Quyền Năng Bất Diệt',
  'first-strike': 'Đòn Phủ Đầu',
  'glacial-augment': 'Nâng Cấp Băng Giá',
  aery: 'Triệu Hồi Aery',
  'arcane-comet': 'Sao Chổi Bí Ẩn',
  'dark-harvest': 'Thu Thập Hắc Ám',
  'fleet-footwork': 'Bước Chân Thần Tốc',
  guardian: 'Hộ Vệ',
  empowerment: 'Sẵn Sàng Tấn Công',
  'phase-rush': 'Tăng Tốc Pha',
};

export const SPELL_LABEL_VI: Record<string, string> = {
  ignite: 'Thiêu Đốt',
  exhaust: 'Kiệt Sức',
  barrier: 'Lá Chắn',
  heal: 'Hồi Máu',
  ghost: 'Tốc Hành',
  flash: 'Tốc Biến',
  smite: 'Trừng Phạt',
  cleanse: 'Thanh Tẩy',
  teleport: 'Dịch Chuyển',
};

export function extractPassiveFlags(itemIds: string[]): PassiveFlags {
  const set = new Set(itemIds);
  let lifelineType: PassiveFlags['lifelineType'] = 'none';
  for (const id of set) {
    if (AD_LIFELINE_ITEMS.has(id)) {
      lifelineType = 'ad_shield';
      break;
    }
    if (AP_LIFELINE_ITEMS.has(id)) {
      lifelineType = 'ap_shield';
    }
  }

  return {
    grievousWounds: itemIds.some((id) => GRIEVOUS_WOUNDS_ITEMS.has(id)),
    shieldReaver: itemIds.some((id) => SHIELD_REAVER_ITEMS.has(id)),
    lifelineType,
    hasStasis: itemIds.some((id) => STASIS_ITEMS.has(id)),
    hasGuardianAngel: set.has('guardian-angel'),
    hasLiandryBurn: set.has('liandrys-torment'),
    hasBotrkOnHit: set.has('blade-of-the-ruined-king'),
    hasThornmail: set.has('thornmail') || set.has('bramble-vest'),
    hasRanduin: set.has('randuins-omen'),
    hasHullbreaker: set.has('hullbreaker'),
    hasRabadonAmp: set.has('rabadon-deathcap'),
    hasInfinityEdge: set.has('infinity-edge'),
    hasSheenProc: itemIds.some((id) => SHEEN_ITEMS.has(id)),
  };
}

export function describeActiveEffectsVi(
  flags: PassiveFlags,
  keystoneId: string | null,
  spellIds: string[],
): string[] {
  const out: string[] = [];
  if (flags.grievousWounds) out.push('Vết Thương Sâu (-40% hồi máu)');
  if (flags.shieldReaver) out.push('Phá Lá Chắn');
  if (flags.lifelineType !== 'none') out.push('Khiên Bảo Hiểm Ma Pháp');
  if (flags.hasStasis) out.push('Đồng Hồ Cát (2.5s bất tử)');
  if (flags.hasGuardianAngel) out.push('Giáp Thiên Thần (Hồi sinh)');
  if (flags.hasLiandryBurn) out.push('Đốt % Máu Liandry');
  if (flags.hasBotrkOnHit) out.push('Đòn đánh % Máu Gươm Vô Danh');
  if (flags.hasThornmail) out.push('Phản sát thương Giáp Gai');
  if (flags.hasRanduin) out.push('Giảm chí mạng Randuin');
  if (flags.hasHullbreaker) out.push('Búa Tiến Công (1v1)');
  if (keystoneId && KEYSTONE_LABEL_VI[keystoneId]) {
    out.push(`Ngọc: ${KEYSTONE_LABEL_VI[keystoneId]}`);
  }
  for (const sid of spellIds) {
    if (sid === 'ignite' || sid === 'exhaust' || sid === 'barrier' || sid === 'heal' || sid === 'ghost') {
      out.push(`Phép: ${SPELL_LABEL_VI[sid]}`);
    }
  }
  return out;
}
