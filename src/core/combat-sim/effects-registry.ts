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
  // +15 nội tại trang bị, giày & phù phép mới (Spec 011 — P11.3)
  hasLudenEcho: boolean; // Vọng Âm Luden: tích điện nổ sát thương phép lan 3 mục tiêu
  hasBlackCleaver: boolean; // Rìu Đen: mỗi đòn vật lý trừ 4% giáp (tối đa 6 tầng = -24%)
  hasEclipse: boolean; // Nguyệt Đao: 2 đòn/chiêu -> +6% maxHP ST vật lý + lá chắn (hồi 6s)
  hasDeathsDance: boolean; // Vũ Điệu Tử Thần: trì hoãn 30% ST vật lý thành chảy máu 3s + hồi 12% maxHP khi hạ gục
  hasSpiritVisage: boolean; // Giáp Tâm Linh: tăng +30% toàn bộ hồi máu & lá chắn nhận vào
  hasForceOfNature: boolean; // Giáp Thiên Nhiên: 6 tầng khi trúng phép -> giảm 25% ST phép nhận vào
  hasCrownShield: boolean; // Vương Miện Suy Vong: giảm 50% ST đòn đầu trong 1.5s
  hasCollector: boolean; // Súng Hải Tặc: kết liễu mục tiêu < 5% maxHP (trừ Bất tử / Stasis)
  hasSunderedSky: boolean; // Giáo Thiên Ly: đòn đầu mỗi 6s tự chí mạng + hồi máu theo máu đã mất
  hasHeartsteel: boolean; // Trái Tim Khổng Thần: sau 3s giao tranh nổ 120 + 6% maxHP ST vật lý
  hasSunfireBurn: boolean; // Khiên Thái Dương / Áo Choàng Lửa: đốt ST phép mỗi giây lên địch cận chiến
  hasDivineSunderer: boolean; // Búa Rìu Sát Thần: Kiếm Phép +6% maxHP + hồi máu
  hasGargoyleEnchant: boolean; // Phù Phép Thú Tượng: khi máu < 50% tạo lá chắn lớn theo máu tối đa
  hasPlatedSteelcaps: boolean; // Giày Thép Gai: giảm 12% sát thương đòn đánh tay nhận vào
  hasMercuryTreads: boolean; // Giày Thủy Ngân: giảm 12% ST phép nhận vào & giảm 35% thời gian CC cứng
  // Trang bị Xếp Hạng bản 7.0–7.2 (Spec 012 — H5)
  hasBansheeVeil: boolean; // Dây Chuyền Chữ Thập: Khiên Phép Vô Hình chặn kỹ năng đầu + hồi máu
  hasKaenicRookern: boolean; // Vòng Sắt Cổ Tự: Khiên Phép 15% máu tối đa khởi giao tranh
  hasSearingCrown: boolean; // Áo Choàng Nhật Thực: Đốt % máu tối đa ST phép quanh thân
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

export const BOTRK_ITEMS = new Set([
  'blade-of-the-ruined-king',
  'blade-ruined-king',
]);

export const MERCURY_TREADS_ITEMS = new Set([
  'boots-mercury-treads',
  'boots-mercurys-treads',
]);

export const GARGOYLE_ENCHANT_ITEMS = new Set([
  'enchant-gargoyle',
  'gargoyle-enchant',
  'stoneplate-enchant',
]);

export const KEYSTONE_LABEL_VI: Record<string, string> = {
  conqueror: 'Chinh Phục',
  electrocute: 'Sốc Điện',
  'lethal-tempo': 'Nhịp Độ Chết Người',
  grasp: 'Quyền Năng Bất Diệt',
  'first-strike': 'Đòn Phủ Đầu',
  'glacial-augment': 'Nâng Cấp Băng Giá',
  aery: 'Triệu Hồi Aery',
  'arcane-comet': 'Thiên Thạch Bí Ẩn',
  'dark-harvest': 'Thu Thập Hắc Ám',
  'fleet-footwork': 'Bước Chân Thần Tốc',
  guardian: 'Hộ Vệ',
  empowerment: 'Sẵn Sàng Tấn Công',
  'phase-rush': 'Tăng Tốc Pha',
  aftershock: 'Dư Chấn',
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
    hasBotrkOnHit: itemIds.some((id) => BOTRK_ITEMS.has(id)),
    hasThornmail: set.has('thornmail') || set.has('bramble-vest'),
    hasRanduin: set.has('randuins-omen'),
    hasHullbreaker: set.has('hullbreaker'),
    hasRabadonAmp: set.has('rabadon-deathcap'),
    hasInfinityEdge: set.has('infinity-edge'),
    hasSheenProc: itemIds.some((id) => SHEEN_ITEMS.has(id)),
    hasLudenEcho: set.has('ludens-echo'),
    hasBlackCleaver: set.has('black-cleaver'),
    hasEclipse: set.has('eclipse'),
    hasDeathsDance: set.has('deaths-dance'),
    hasSpiritVisage: set.has('spirit-visage'),
    hasForceOfNature: set.has('force-of-nature'),
    hasCrownShield: set.has('crown-shattered-queen'),
    hasCollector: set.has('the-collector'),
    hasSunderedSky: set.has('sundered-sky'),
    hasHeartsteel: set.has('heartsteel'),
    hasSunfireBurn:
      set.has('sunfire-aegis') || set.has('hollow-radiance') || set.has('searing-crown'),
    hasDivineSunderer: set.has('divine-sunderer'),
    hasGargoyleEnchant: itemIds.some((id) => GARGOYLE_ENCHANT_ITEMS.has(id)),
    hasPlatedSteelcaps: set.has('boots-plated-steelcaps'),
    hasMercuryTreads: itemIds.some((id) => MERCURY_TREADS_ITEMS.has(id)),
    hasBansheeVeil: set.has('banshee-s-veil'),
    hasKaenicRookern: set.has('kaenic-rookern'),
    hasSearingCrown: set.has('searing-crown'),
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
  if (flags.hasLudenEcho) out.push('Vọng Âm Luden (Nổ sét lan)');
  if (flags.hasBlackCleaver) out.push('Rìu Đen (Phá giáp tới -24%)');
  if (flags.hasEclipse) out.push('Nguyệt Đao (% Máu + Lá chắn)');
  if (flags.hasDeathsDance) out.push('Vũ Điệu Tử Thần (Trì hoãn 30% ST vật lý)');
  if (flags.hasSpiritVisage) out.push('Giáp Tâm Linh (+30% Hồi máu & Khiên)');
  if (flags.hasForceOfNature) out.push('Giáp Thiên Nhiên (-25% ST phép ở 6 tầng)');
  if (flags.hasCrownShield) out.push('Vương Miện Suy Vong (-50% ST đòn đầu)');
  if (flags.hasCollector) out.push('Súng Hải Tặc (Kết liễu <5% máu)');
  if (flags.hasSunderedSky) out.push('Giáo Thiên Ly (Chí mạng + Hồi máu)');
  if (flags.hasHeartsteel) out.push('Trái Tim Khổng Thần (Nổ % Máu)');
  if (flags.hasSunfireBurn) out.push('Khiên Thái Dương (Đốt quanh thân)');
  if (flags.hasDivineSunderer) out.push('Búa Rìu Sát Thần (Kiếm Phép % Máu)');
  if (flags.hasGargoyleEnchant) out.push('Thú Tượng Thạch Giáp (Khiên lớn)');
  if (flags.hasPlatedSteelcaps) out.push('Giày Thép Gai (-12% ST đánh tay)');
  if (flags.hasMercuryTreads) out.push('Giày Thủy Ngân (-12% ST phép & -35% CC)');
  if (flags.hasBansheeVeil) out.push('Dây Chuyền Chữ Thập (Khiên Phép Vô Hình)');
  if (flags.hasKaenicRookern) out.push('Vòng Sắt Cổ Tự (Khiên Phép 15% Máu)');
  if (flags.hasSearingCrown) out.push('Áo Choàng Nhật Thực (Đốt % Máu)');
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
