import type {
  MechanicsWikiData,
  SkillVisualKind,
  WikiSkillCombatFormula,
} from '../types/index.ts';
import type { CombatantStatSheet } from '../types/combat-sim.ts';

export interface ChampionSkillRanks {
  '1': number;
  '2': number;
  '3': number;
  R: number;
}

export interface SignatureChampionTrait {
  championId: string;
  labelVi: string;
  doubleCritFromItems?: boolean;
  furyCritBonus?: number;
  undyingUltSec?: number;
  undyingUltNameVi?: string;
  hasWindwall?: boolean;
  windwallDurSec?: number;
  windwallCdSec?: number;
  hookSlot?: '1' | '3';
  hookNameVi?: string;
  knockupSlot?: '1' | '2' | '3' | 'R';
  knockupAoe?: boolean;
  knockupHeightZ?: number;
  knockupNameVi?: string;
  aatroxWorldEnder?: boolean;
  yiAlphaAndWuju?: boolean;
  vayneSilverBolts?: boolean;
  dariusHemorrhageUlt?: boolean;
  garenTrueExecuteUlt?: boolean;
  olafRagnarok?: boolean;
  zedDeathMark?: boolean;
  syndraSphereUlt?: boolean;
  ahriKit?: boolean;
  evelynnExecuteUlt?: boolean;
  sivirBounceAndSpellshield?: boolean;
  lucianDoubleShot?: boolean;
  shyvanaDragonForm?: boolean;
  aoeCcEngageUlt?: { nameVi: string; ccDurSec: number; isKnockup: boolean; vfxKind: SkillVisualKind };
  enchanterProtect?: { healBase: number; shieldBase: number; skillNameVi: string; polymorph?: boolean };
  passiveShieldBase?: number;
}

/**
 * 29 bộ cơ chế đặc trưng độc quyền của các tướng tiêu biểu trong Tốc Chiến (Spec 011 — P11.4, Q3=A).
 * Kết hợp song song với 720 công thức chiêu thật (144 tướng × 5 chiêu) trích trực tiếp từ LoL Wiki.
 */
export const SIGNATURE_CHAMPION_TRAITS: Record<string, SignatureChampionTrait> = {
  tryndamere: {
    championId: 'tryndamere',
    labelVi: 'Bất tử 5s Từ Chối Tử Thần + Nộ Chí Mạng',
    furyCritBonus: 0.25,
    undyingUltSec: 5.0,
    undyingUltNameVi: 'Từ Chối Tử Thần',
  },
  kayle: {
    championId: 'kayle',
    labelVi: 'Bất tử Thần Linh Định Đoạt + Kiếm Ánh Sáng AoE',
    undyingUltSec: 2.5,
    undyingUltNameVi: 'Thần Linh Định Đoạt',
  },
  kindred: {
    championId: 'kindred',
    labelVi: 'Vùng Bất Tử Cừu Cứu Sinh + Hồi Máu Cuối',
    undyingUltSec: 3.5,
    undyingUltNameVi: 'Cừu Cứu Sinh',
  },
  yasuo: {
    championId: 'yasuo',
    labelVi: 'x2 Chí Mạng + Khiên Nhịp + Tường Gió chắn đạn xa',
    doubleCritFromItems: true,
    hasWindwall: true,
    windwallDurSec: 2.5,
    windwallCdSec: 22,
    passiveShieldBase: 140,
    knockupSlot: '1',
    knockupHeightZ: 72,
    knockupNameVi: 'Bão Kiếm',
  },
  yone: {
    championId: 'yone',
    labelVi: 'x2 Chí Mạng + Khiên Trảm Hồn + Đoạt Mệnh Hất Tung AoE',
    doubleCritFromItems: true,
    passiveShieldBase: 130,
    knockupSlot: 'R',
    knockupAoe: true,
    knockupHeightZ: 78,
    knockupNameVi: 'Đoạt Mệnh',
  },
  aatrox: {
    championId: 'aatrox',
    labelVi: 'Quỷ Kiếm Darkin Hất Tung Z + Chiến Binh Tận Thế (+SMCK & +40% Hồi Máu)',
    knockupSlot: '1',
    knockupAoe: true,
    knockupHeightZ: 76,
    knockupNameVi: 'Quỷ Kiếm Darkin',
    aatroxWorldEnder: true,
  },
  darius: {
    championId: 'darius',
    labelVi: '5 tầng Xuất Huyết + Máy Chém Noxus Sát Thương Chuẩn',
    dariusHemorrhageUlt: true,
    hookSlot: '3',
    hookNameVi: 'Bắt Giữ',
  },
  garen: {
    championId: 'garen',
    labelVi: 'Lòng Dũng Cảm Khiên + Công Lý Demacia Kết Liễu Chuẩn',
    garenTrueExecuteUlt: true,
    passiveShieldBase: 110,
  },
  olaf: {
    championId: 'olaf',
    labelVi: 'Tận Thế Ragnarok Miễn Nhiễm CC + Tăng SMCK',
    olafRagnarok: true,
  },
  blitzcrank: {
    championId: 'blitzcrank',
    labelVi: 'Bàn Tay Hỏa Tiễn Kéo Tọa Độ 3D + Khiên Năng Lượng',
    hookSlot: '1',
    hookNameVi: 'Bàn Tay Hỏa Tiễn',
    knockupSlot: '3',
    knockupHeightZ: 70,
    knockupNameVi: 'Đấm Móc',
    passiveShieldBase: 180,
  },
  thresh: {
    championId: 'thresh',
    labelVi: 'Án Tử Kéo Tọa Độ 3D + Lồng Đèn Tạo Khiên',
    hookSlot: '1',
    hookNameVi: 'Án Tử',
    passiveShieldBase: 140,
  },
  nautilus: {
    championId: 'nautilus',
    labelVi: 'Phóng Mỏ Neo Kéo Tọa Độ 3D + Thủy Lôi Tầm Nhiệt Hất Tung',
    hookSlot: '1',
    hookNameVi: 'Phóng Mỏ Neo',
    knockupSlot: 'R',
    knockupAoe: true,
    knockupHeightZ: 80,
    knockupNameVi: 'Thủy Lôi Tầm Nhiệt',
    passiveShieldBase: 165,
  },
  masteryi: {
    championId: 'masteryi',
    labelVi: 'Tuyệt Kỹ Alpha Miễn Chỉ Định + Võ Thuật Wuju Sát Thương Chuẩn',
    yiAlphaAndWuju: true,
  },
  syndra: {
    championId: 'syndra',
    labelVi: 'Tích Quả Cầu Bóng Tối + Bùng Nổ Sức Mạnh Chùm Cầu Phép',
    syndraSphereUlt: true,
  },
  vayne: {
    championId: 'vayne',
    labelVi: 'Mũi Tên Bạc Mỗi 3 Đòn Nổ % Máu Tối Đa Sát Thương Chuẩn',
    vayneSilverBolts: true,
  },
  zed: {
    championId: 'zed',
    labelVi: 'Dấu Ấn Tử Thần Miễn Chỉ Định + Nổ Trễ Sau 3s',
    zedDeathMark: true,
  },
  malphite: {
    championId: 'malphite',
    labelVi: 'Không Thể Cản Phá Hất Tung AoE Trục Z + Khiên Hoa Cương',
    passiveShieldBase: 160,
    aoeCcEngageUlt: {
      nameVi: 'Không Thể Cản Phá',
      ccDurSec: 1.5,
      isKnockup: true,
      vfxKind: 'slam_knockup',
    },
  },
  amumu: {
    championId: 'amumu',
    labelVi: 'Lời Nguyền Của Xác Ướp U Sầu Choáng AoE',
    aoeCcEngageUlt: {
      nameVi: 'Lời Nguyền Xác Ướp',
      ccDurSec: 1.5,
      isKnockup: false,
      vfxKind: 'aoe_ring',
    },
  },
  orianna: {
    championId: 'orianna',
    labelVi: 'Lệnh: Sóng Âm Kéo & Hất Tung AoE Trục Z',
    passiveShieldBase: 120,
    aoeCcEngageUlt: {
      nameVi: 'Lệnh: Sóng Âm',
      ccDurSec: 1.25,
      isKnockup: true,
      vfxKind: 'aoe_ring',
    },
  },
  leona: {
    championId: 'leona',
    labelVi: 'Thái Dương Hạ San Choáng AoE + Nhật Thực Giáp',
    aoeCcEngageUlt: {
      nameVi: 'Thái Dương Hạ San',
      ccDurSec: 1.5,
      isKnockup: false,
      vfxKind: 'aoe_ring',
    },
  },
  ahri: {
    championId: 'ahri',
    labelVi: 'Quả Cầu Boomerang (Phép + Chuẩn) + Hôn Gió + Phi Hồ 3 Nhịp',
    ahriKit: true,
  },
  evelynn: {
    championId: 'evelynn',
    labelVi: 'Hắc Ám Bùng Nổ Miễn Chỉ Định + Kết Liễu x2 Dưới 35% Máu',
    evelynnExecuteUlt: true,
  },
  sivir: {
    championId: 'sivir',
    labelVi: 'Nảy Bật Lan Đa Mục Tiêu + Khiên Chống Phép',
    sivirBounceAndSpellshield: true,
  },
  lucian: {
    championId: 'lucian',
    labelVi: 'Xạ Thủ Ánh Sáng Bắn 2 Phát Sau Chiêu + Thanh Trừng',
    lucianDoubleShot: true,
  },
  shyvana: {
    championId: 'shyvana',
    labelVi: 'Hóa Rồng (+350 Máu & Đánh AoE Hất Tung)',
    shyvanaDragonForm: true,
  },
  soraka: {
    championId: 'soraka',
    labelVi: 'Tinh Tú Hộ Mệnh & Nguyện Ước Hồi Máu Chủ Lực',
    enchanterProtect: { healBase: 210, shieldBase: 0, skillNameVi: 'Tinh Tú Hộ Mệnh' },
  },
  lulu: {
    championId: 'lulu',
    labelVi: 'Giúp Nào Pix! Tạo Khiên + Biến Hóa Khống Chế Địch',
    enchanterProtect: { healBase: 0, shieldBase: 210, skillNameVi: 'Giúp Nào Pix!', polymorph: true },
  },
  janna: {
    championId: 'janna',
    labelVi: 'Mắt Bão Tạo Khiên + Gió Mùa Hồi Máu AoE',
    enchanterProtect: { healBase: 120, shieldBase: 190, skillNameVi: 'Mắt Bão' },
  },
  nami: {
    championId: 'nami',
    labelVi: 'Thủy Triều Hồi Máu & Sóng Thần Hất Tung',
    enchanterProtect: { healBase: 170, shieldBase: 0, skillNameVi: 'Thủy Triều' },
  },
};

export function getSignatureTrait(championId: string): SignatureChampionTrait | null {
  return SIGNATURE_CHAMPION_TRAITS[championId] ?? null;
}

/**
 * Phân bổ điểm cấp chiêu chuẩn Tốc Chiến (Lv 1 → 15):
 * - Lv 1..4: R = 0 (KHÔNG mở Chiêu Cuối trước cấp 5!)
 * - Lv 5/9/13: R đạt bậc 1 / 2 / 3
 * - Các chiêu cơ bản 1/2/3 tối đa bậc 4.
 */
export function resolveSkillRanksForLevel(
  level: number,
  skillOrder: Array<'1' | '2' | '3'> = ['1', '2', '3'],
): ChampionSkillRanks {
  const lv = Math.max(1, Math.min(15, Math.round(level)));
  const rRank = lv >= 13 ? 3 : lv >= 9 ? 2 : lv >= 5 ? 1 : 0;
  let pointsLeft = Math.max(0, lv - rRank);

  const order: Array<'1' | '2' | '3'> =
    skillOrder.length === 3 ? skillOrder : ['1', '2', '3'];
  const ranks: ChampionSkillRanks = { '1': 0, '2': 0, '3': 0, R: rRank };

  // Mở mỗi chiêu cơ bản 1 điểm đầu tiên (Lv 1->3)
  for (const slot of order) {
    if (pointsLeft <= 0) break;
    ranks[slot] = 1;
    pointsLeft -= 1;
  }

  // Cộng tối đa 4 bậc theo thứ tự ưu tiên
  for (const slot of order) {
    while (pointsLeft > 0 && ranks[slot] < 4) {
      ranks[slot] += 1;
      pointsLeft -= 1;
    }
  }

  return ranks;
}

export interface ResolvedSkillInstance {
  slot: 'P' | '1' | '2' | '3' | 'R';
  rank: number;
  formula: WikiSkillCombatFormula;
  cooldownSec: number;
  rawDamage: number;
  healAmount: number;
  shieldAmount: number;
}

function buildFallbackFormula(
  slot: 'P' | '1' | '2' | '3' | 'R',
  stats: CombatantStatSheet,
): WikiSkillCombatFormula {
  const isMagic = stats.damageType === 'magic';
  if (slot === 'P') {
    return {
      slot: 'P',
      nameVi: `Nội tại ${stats.nameVi}`,
      baseDmgMin: 20,
      baseDmgMax: 85,
      adRatio: 0,
      bonusAdRatio: isMagic ? 0 : 0.25,
      apRatio: isMagic ? 0.2 : 0,
      maxHpRatio: 0,
      damageType: stats.damageType,
      cooldownSec: 6,
      range: stats.attackRange ?? (stats.isRanged ? 525 : 175),
      isAoe: false,
      visualKind: isMagic ? 'orb' : 'slash',
    };
  }
  if (slot === 'R') {
    return {
      slot: 'R',
      nameVi: `Chiêu cuối ${stats.nameVi}`,
      baseDmgMin: isMagic ? 180 : 160,
      baseDmgMax: isMagic ? 380 : 340,
      adRatio: 0,
      bonusAdRatio: isMagic ? 0 : 0.95,
      apRatio: isMagic ? 0.75 : 0,
      maxHpRatio: 0,
      damageType: stats.damageType,
      cooldownSec: 75,
      range: stats.isRanged ? 650 : 350,
      isAoe: true,
      visualKind: isMagic ? 'aoe_ring' : 'slash',
    };
  }
  return {
    slot,
    nameVi: `Kỹ năng ${slot} ${stats.nameVi}`,
    baseDmgMin: isMagic ? 65 : 55,
    baseDmgMax: isMagic ? 180 : 160,
    adRatio: 0,
    bonusAdRatio: isMagic ? 0 : 0.6,
    apRatio: isMagic ? 0.55 : 0,
    maxHpRatio: 0,
    damageType: stats.damageType,
    cooldownSec: stats.baseSkillCooldownSec,
    range: stats.isRanged ? 580 : 300,
    isAoe: slot === '1',
    visualKind: isMagic ? 'orb' : 'slash',
  };
}

export function resolveChampionSkillInstances(params: {
  stats: CombatantStatSheet;
  mechanics?: MechanicsWikiData | null;
  targetMaxHp?: number;
}): Record<'P' | '1' | '2' | '3' | 'R', ResolvedSkillInstance> {
  const { stats, mechanics, targetMaxHp = 1800 } = params;
  const ranks = resolveSkillRanksForLevel(stats.level);
  const wikiKits = mechanics?.champions[stats.championId]?.skillKits;
  const hasteMult = 100 / (100 + Math.max(0, stats.abilityHaste));

  const resolveOne = (slot: 'P' | '1' | '2' | '3' | 'R'): ResolvedSkillInstance => {
    const formula =
      wikiKits?.find((k) => k.slot === slot) ?? buildFallbackFormula(slot, stats);
    const rank = slot === 'P' ? 1 : ranks[slot];
    const maxRank = slot === 'R' ? 3 : 4;
    const progress =
      slot === 'P'
        ? Math.max(0, Math.min(1, (stats.level - 1) / 14))
        : rank <= 0
          ? 0
          : maxRank <= 1
            ? 1
            : Math.max(0, Math.min(1, (rank - 1) / (maxRank - 1)));

    const baseDmg =
      rank <= 0
        ? 0
        : formula.baseDmgMin + (formula.baseDmgMax - formula.baseDmgMin) * progress;

    // Tính sát thương công thức thật, kẹp trần hợp lý cho 1 lần tung chiêu (chống trường hợp wikitext trích tổng sát thương 5s)
    const rawFromStats =
      baseDmg +
      formula.adRatio * stats.ad +
      formula.bonusAdRatio * stats.bonusAd +
      formula.apRatio * stats.ap +
      formula.maxHpRatio * Math.min(4500, targetMaxHp);
    const cap = slot === 'R' ? 950 : slot === 'P' ? 320 : 520;
    const rawDamage = rank <= 0 ? 0 : Math.min(cap, Math.max(0, rawFromStats));

    const healBase = formula.healBase ?? 0;
    const healRatio = formula.healRatio ?? 0;
    const healAmount =
      rank <= 0 || healBase <= 0
        ? 0
        : Math.min(
            520,
            healBase * (0.6 + 0.4 * progress) +
              healRatio * (stats.ap > stats.bonusAd ? stats.ap : stats.bonusAd),
          );

    const shieldBase = formula.shieldBase ?? 0;
    const shieldRatio = formula.shieldRatio ?? 0;
    const shieldAmount =
      rank <= 0 || shieldBase <= 0
        ? 0
        : Math.min(
            620,
            shieldBase * (0.6 + 0.4 * progress) +
              shieldRatio * (stats.ap > stats.bonusAd ? stats.ap : stats.maxHp * 0.25),
          );

    // Hồi chiêu trong giao tranh mô phỏng (tính theo Ability Haste, sàn 2.25s cho chiêu cơ bản)
    const baseCd =
      slot === 'P'
        ? Math.max(4, formula.cooldownSec || 6)
        : slot === 'R'
          ? Math.max(15, formula.cooldownSec || 60)
          : Math.max(2.25, Math.min(18, (formula.cooldownSec || stats.baseSkillCooldownSec) * 0.85));
    const cooldownSec = Number((baseCd * hasteMult).toFixed(2));

    return {
      slot,
      rank,
      formula,
      cooldownSec,
      rawDamage,
      healAmount,
      shieldAmount,
    };
  };

  return {
    P: resolveOne('P'),
    '1': resolveOne('1'),
    '2': resolveOne('2'),
    '3': resolveOne('3'),
    R: resolveOne('R'),
  };
}
