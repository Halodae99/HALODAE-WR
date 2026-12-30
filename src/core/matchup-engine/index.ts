import type {
  BuildsWrMetaData,
  Champion,
  Item,
  QuickGuideSkill,
  QuickGuidesData,
  ThreatTag,
} from '../types/index.ts';
import type {
  MatchupCounterItemTip,
  MatchupEntry,
  MatchupsData,
  MatchupSkillCallout,
  MatchupStance,
  MatchupTacticalBrief,
  SynergySourceId,
  SynergyTacticalBrief,
  SynergyTierId,
} from '../types/matchups.ts';
import { recommendInGameCounters } from '../counter-engine/index.ts';
import { inferThreatsFromEnemyChampions } from '../static-scorer/index.ts';
import { inferEnemyPlaystyleDirections } from '../tactics-engine/live-state-parser.ts';

const SYNERGY_TIER_LABEL_VI: Record<SynergyTierId | 'custom', string> = {
  ideal: 'Hợp rơ Lý tưởng',
  strong: 'Hợp rơ Rất mạnh',
  ok: 'Hợp rơ Ổn định',
  low: 'Hợp rơ Bổ trợ',
  custom: 'Phối hợp tự tra cứu',
};

const SYNERGY_SOURCE_LABEL_VI: Record<SynergySourceId | 'custom', string> = {
  wrmeta: 'Dữ liệu WR-Meta',
  wrmeta_reverse: 'Đối xứng WR-Meta',
  kit_synergy: 'Tương thích bộ chiêu thật',
  custom: 'Phân tích bộ chiêu thật',
};

function findMatchupEntry(
  intel: MatchupsData['champions'][string] | undefined,
  enemyId: string,
): { stance: MatchupStance; entry?: MatchupEntry } {
  if (!intel) return { stance: 'custom' };
  const s = intel.strongAgainst.find((e) => e.championId === enemyId);
  if (s) return { stance: 'favorable', entry: s };
  const w = intel.weakAgainst.find((e) => e.championId === enemyId);
  if (w) return { stance: 'unfavorable', entry: w };
  const ev = intel.evenMatchups.find((e) => e.championId === enemyId);
  if (ev) return { stance: 'even', entry: ev };
  return { stance: 'custom' };
}

function slotLabelVi(slot: QuickGuideSkill['slot']): string {
  if (slot === 'P') return 'Nội tại';
  if (slot === 'R') return 'Chiêu cuối';
  return `Chiêu ${slot}`;
}

function pickDangerousEnemySkills(
  champB: Champion,
  skillsB: QuickGuideSkill[],
): MatchupSkillCallout[] {
  if (skillsB.length === 0) {
    return [
      {
        slot: 'R',
        nameVi: `Chiêu cuối của ${champB.nameVi}`,
        roleTagVi: 'Sát thương chính',
        reasonVi: `Giữ kỹ năng di chuyển / phòng thủ để né pha dồn sát thương chủ lực của ${champB.nameVi}.`,
      },
    ];
  }

  const scored = skillsB.map((sk) => {
    let prio = 0;
    let reasonVi = `Theo dõi nhịp hồi ${slotLabelVi(sk.slot)} (${sk.nameVi}) của ${champB.nameVi} trước khi lao lên trao đổi chiêu.`;
    if (sk.roleTagVi === 'Khống chế') {
      prio = 100;
      reasonVi = `Kỹ năng khống chế then chốt của ${champB.nameVi} — né được chiêu này là bạn mở cửa phản công thắng kèo ngay.`;
    } else if (sk.slot === 'R') {
      prio = 90;
      reasonVi = `Chiêu cuối tạo đột biến mạnh nhất của ${champB.nameVi} — canh thời gian hồi chiêu hoặc giữ Đồng Hồ Cát / Tốc Biến để hóa giải.`;
    } else if (sk.roleTagVi === 'Hồi phục') {
      prio = 75;
      reasonVi = `Nguồn hồi máu / trụ đường chính của ${champB.nameVi} — ưu tiên cắt bằng Vết Thương Sâu trước khi khô máu.`;
    } else if (sk.roleTagVi === 'Sát thương chính') {
      prio = 65;
      reasonVi = `Nguồn sát thương chủ lực của ${champB.nameVi} — tranh thủ lao lên ép góc ngay khi đối thủ vừa dùng chiêu này dọn lính.`;
    } else if (sk.roleTagVi === 'Cơ động') {
      prio = 55;
      reasonVi = `Chiêu lướt/tiếp cận của ${champB.nameVi} — giữ khoảng cách và chỉ tung chiêu định hướng sau khi địch đã lướt.`;
    }
    return { sk, prio, reasonVi };
  });

  scored.sort((a, b) => b.prio - a.prio);
  return scored.slice(0, 2).map(({ sk, reasonVi }) => ({
    slot: sk.slot,
    nameVi: sk.nameVi,
    roleTagVi: sk.roleTagVi,
    reasonVi,
  }));
}

function pickAllyCounterSkills(
  champA: Champion,
  champB: Champion,
  skillsA: QuickGuideSkill[],
): MatchupSkillCallout[] {
  if (skillsA.length === 0) {
    return [
      {
        slot: 'R',
        nameVi: `Chiêu cuối của ${champA.nameVi}`,
        roleTagVi: 'Sát thương chính',
        reasonVi: `Canh đúng thời điểm ${champB.nameVi} hụt chiêu để tung chuỗi kỹ năng phản công.`,
      },
    ];
  }

  const scored = skillsA.map((sk) => {
    let prio = 0;
    let reasonVi = `Dùng ${slotLabelVi(sk.slot)} (${sk.nameVi}) để chủ động kiểm soát nhịp trao đổi máu trước ${champB.nameVi}.`;

    if (sk.roleTagVi === 'Khống chế') {
      prio = champB.tags.isMobile || champB.tags.isBurst ? 100 : 88;
      reasonVi = `Giữ ${sk.nameVi} để cắt pha lao vào hoặc khóa chân ${champB.nameVi} ngay khi đối thủ bước lên cao.`;
    } else if (sk.roleTagVi === 'Phòng thủ' || sk.roleTagVi === 'Hồi phục') {
      prio = champB.tags.isBurst ? 95 : 80;
      reasonVi = `Bật ${sk.nameVi} đúng khoảnh khắc ${champB.nameVi} tung đòn dồn sát thương để triệt tiêu lợi thế của đối thủ.`;
    } else if (sk.roleTagVi === 'Cơ động') {
      prio = 85;
      reasonVi = `Tận dụng ${sk.nameVi} để né chiêu định hướng nguy hiểm của ${champB.nameVi} rồi lật góc trả sát thương.`;
    } else if (sk.slot === 'R') {
      prio = 72;
      reasonVi = `Dùng ${sk.nameVi} để kết liễu hoặc tạo áp lực buộc ${champB.nameVi} phải rút lui/tốn Tốc Biến.`;
    } else if (sk.roleTagVi === 'Sát thương chính') {
      prio = 60;
      reasonVi = `Cấu rỉa liên tục bằng ${sk.nameVi} khi ${champB.nameVi} bước lên ăn lính để ép ngưỡng máu trước giao tranh.`;
    }
    return { sk, prio, reasonVi };
  });

  scored.sort((a, b) => b.prio - a.prio);
  return scored.slice(0, 2).map(({ sk, reasonVi }) => ({
    slot: sk.slot,
    nameVi: sk.nameVi,
    roleTagVi: sk.roleTagVi,
    reasonVi,
  }));
}

function deriveMatchupCounterItems(params: {
  champA: Champion;
  champB: Champion;
  builds: BuildsWrMetaData | null;
  items: Item[];
  champions: Champion[];
}): MatchupCounterItemTip[] {
  const { champA, champB, builds, items, champions } = params;
  const enemyCoreItems = builds?.builds[champB.id]?.coreItemIds ?? [];

  const inferredDirections = inferEnemyPlaystyleDirections({
    enemyChampionIds: [champB.id],
    enemyItemIds: enemyCoreItems,
    enemyPlayers: [],
    champions,
    items,
  });

  const threats = new Set<ThreatTag>([
    ...inferredDirections.map((d) => d.threat),
    ...inferThreatsFromEnemyChampions([champB]),
  ]);

  // Luôn đảm bảo có ít nhất 1 mối đe dọa sát thực chất tướng B để chọn đúng đồ khắc chế sớm
  if (champB.damageType === 'magic' && champB.tags.isBurst) threats.add('heavy_mr');
  if (champB.tags.isFrontline || champB.roles.includes('tank')) threats.add('heavy_armor');
  if (champB.tags.isBurst || champB.roles.includes('assassin')) threats.add('heavy_burst');
  if (champB.tags.hasHardCC) threats.add('heavy_cc');
  if (champB.tags.hasHealOrShield) threats.add('heavy_heal');
  if (threats.size === 0) {
    threats.add(champB.damageType === 'magic' ? 'heavy_mr' : 'heavy_burst');
  }

  const counterRec = recommendInGameCounters(
    {
      userChampion: champA,
      userRole: null,
      selectedThreats: Array.from(threats),
      enemyItemIds: enemyCoreItems,
    },
    items,
  );

  const out: MatchupCounterItemTip[] = [];
  const seen = new Set<string>();
  for (const rec of counterRec.recommendedItems) {
    if (seen.has(rec.item.id)) continue;
    seen.add(rec.item.id);
    out.push({ item: rec.item, reasonVi: rec.reasonVi });
    if (out.length >= 2) break;
  }

  if (out.length === 0) {
    for (const enc of counterRec.recommendedEnchants) {
      if (seen.has(enc.item.id)) continue;
      seen.add(enc.item.id);
      out.push({ item: enc.item, reasonVi: enc.reasonVi });
      if (out.length >= 1) break;
    }
  }

  if (out.length === 0) {
    const desiredClass =
      champA.damageType === 'magic'
        ? 'magic'
        : champA.roles.includes('tank')
          ? 'tank'
          : 'physical';
    const fallbackItem =
      items.find(
        (it) =>
          it.category === 'completed' &&
          it.forClasses.includes(desiredClass) &&
          it.counterThreats.length > 0,
      ) ?? items[0];
    if (fallbackItem) {
      out.push({
        item: fallbackItem,
        reasonVi: `Trang bị khắc chế đa dụng phù hợp với ${champA.nameVi} khi đối đầu ${champB.nameVi}.`,
      });
    }
  }

  return out.slice(0, 2);
}

/**
 * Xây dựng Thẻ Chiến Thuật 4 Mục cho bất kỳ cặp đối đầu A vs B nào (đủ 144 × 143 cặp — A2 & M7).
 */
export function buildMatchupTacticalBrief(params: {
  champA: Champion;
  champB: Champion;
  matchups: MatchupsData | null;
  quickGuides: QuickGuidesData | null;
  builds: BuildsWrMetaData | null;
  items: Item[];
  champions: Champion[];
}): MatchupTacticalBrief {
  const { champA, champB, matchups, quickGuides, builds, items, champions } = params;
  const intelA = matchups?.champions[champA.id];
  const intelB = matchups?.champions[champB.id];

  const isMirror = champA.id === champB.id;
  const lookup = isMirror
    ? { stance: 'even' as MatchupStance, entry: undefined }
    : findMatchupEntry(intelA, champB.id);

  const winRate = lookup.entry?.winRate;
  const pickRate = lookup.entry?.pickRate;
  const sources = lookup.entry?.sources ?? [];

  let stanceLabelVi: string;
  if (isMirror) {
    stanceLabelVi = `Kèo cùng tướng ${champA.nameVi} — thắng thua quyết định ở nhịp chiêu & đồ sớm`;
  } else if (lookup.stance === 'favorable') {
    stanceLabelVi =
      winRate !== undefined
        ? `Khắc chế mạnh · ${winRate.toFixed(1)}% tỉ lệ thắng`
        : 'Khắc chế mạnh (WR-Meta)';
  } else if (lookup.stance === 'unfavorable') {
    stanceLabelVi =
      winRate !== undefined
        ? `Bị khắc chế · ${winRate.toFixed(1)}% tỉ lệ thắng`
        : 'Kèo bất lợi (WR-Meta)';
  } else if (lookup.stance === 'even') {
    stanceLabelVi =
      winRate !== undefined
        ? `Kèo kỹ năng cân bằng · ${winRate.toFixed(1)}% tỉ lệ thắng`
        : 'Kèo kỹ năng cân bằng 50–50';
  } else {
    stanceLabelVi = 'Kèo tự tra cứu (ngoài mẫu thống kê đường chính)';
  }

  // Mục 2: Cách khắc chế đích danh B lấy trực tiếp từ enemyTipsVi thật của B
  const counterTipsAgainstEnemyVi =
    intelB?.enemyTipsVi && intelB.enemyTipsVi.length > 0
      ? [...intelB.enemyTipsVi]
      : [
          `Theo dõi sát thời gian hồi chiêu quan trọng của ${champB.nameVi} và chỉ chủ động lao lên trao đổi khi đối thủ vừa hụt chiêu.`,
        ];

  const allyTipsVi =
    intelA?.allyTipsVi && intelA.allyTipsVi.length > 0
      ? [...intelA.allyTipsVi]
      : [
          `Giữ vị trí chuẩn chất tướng của ${champA.nameVi} và tận dụng ưu thế ngưỡng trang bị sớm.`,
        ];

  // Mục 3: Chiêu nguy hiểm thật của B & chiêu đáp trả thật của A
  const skillsA = quickGuides?.guides[champA.id]?.skills ?? [];
  const skillsB = quickGuides?.guides[champB.id]?.skills ?? [];
  const dangerousEnemySkills = pickDangerousEnemySkills(champB, skillsB);
  const allyCounterSkills = pickAllyCounterSkills(champA, champB, skillsA);

  // Mục 4: 1–2 món đồ counter nên lên sớm nhất cho riêng kèo A vs B
  const recommendedCounterItems = deriveMatchupCounterItems({
    champA,
    champB,
    builds,
    items,
    champions,
  });

  return {
    championA: champA,
    championB: champB,
    stance: lookup.stance,
    stanceLabelVi,
    winRate,
    pickRate,
    sources,
    counterTipsAgainstEnemyVi,
    allyTipsVi,
    dangerousEnemySkills,
    allyCounterSkills,
    recommendedCounterItems,
  };
}

function pickKeyComboSkill(
  skills: QuickGuideSkill[],
  preferredTags: QuickGuideSkill['roleTagVi'][],
): QuickGuideSkill | undefined {
  for (const tag of preferredTags) {
    const found = skills.find((s) => s.roleTagVi === tag && s.slot !== 'P');
    if (found) return found;
  }
  return skills.find((s) => s.slot === 'R') ?? skills.find((s) => s.slot !== 'P') ?? skills[0];
}

/**
 * Xây dựng hướng dẫn phối hợp combo thật theo tên kỹ năng của cặp đồng minh A + B (A2).
 */
export function buildSynergyTacticalBrief(params: {
  champA: Champion;
  champB: Champion;
  matchups: MatchupsData | null;
  quickGuides: QuickGuidesData | null;
}): SynergyTacticalBrief {
  const { champA, champB, matchups, quickGuides } = params;
  const synEntry = matchups?.champions[champA.id]?.synergies.find(
    (s) => s.championId === champB.id,
  );

  const tier: SynergyTierId | 'custom' = synEntry?.tier ?? 'custom';
  const source: SynergySourceId | 'custom' = synEntry?.source ?? 'custom';

  const skillsA = quickGuides?.guides[champA.id]?.skills ?? [];
  const skillsB = quickGuides?.guides[champB.id]?.skills ?? [];

  const aCC = pickKeyComboSkill(skillsA, ['Khống chế', 'Cơ động', 'Hỗ trợ']);
  const aBurst = pickKeyComboSkill(skillsA, ['Sát thương chính', 'Khống chế']);
  const aUlt = skillsA.find((s) => s.slot === 'R') ?? aBurst;

  const bCC = pickKeyComboSkill(skillsB, ['Khống chế', 'Cơ động', 'Hỗ trợ']);
  const bBurst = pickKeyComboSkill(skillsB, ['Sát thương chính', 'Hồi phục', 'Phòng thủ']);
  const bUlt = skillsB.find((s) => s.slot === 'R') ?? bBurst;

  // Xác định ai mở trước (tướng có Khống chế / Mở giao tranh / Tuyến đầu mở trước!)
  const bOpensFirst =
    (champB.tags.hasEngage || champB.tags.hasHardCC || champB.tags.isFrontline) &&
    !(champA.tags.hasEngage && !champB.tags.hasEngage);

  const opener = bOpensFirst ? champB : champA;
  const follower = bOpensFirst ? champA : champB;
  const openerSkill = bOpensFirst ? bCC ?? bUlt : aCC ?? aUlt;
  const followerBurst = bOpensFirst ? aBurst ?? aUlt : bBurst ?? bUlt;
  const followerUlt = bOpensFirst ? aUlt : bUlt;

  const comboStepsVi: string[] = [
    `Bước 1 (Mở nhịp): ${opener.nameVi} chủ động tiếp cận hoặc khóa chân mục tiêu bằng ${openerSkill ? `${slotLabelVi(openerSkill.slot)} — ${openerSkill.nameVi}` : 'kỹ năng mở giao tranh'}.`,
    `Bước 2 (Bồi dồn chiêu): ${follower.nameVi} lập tức nối sát thương chuẩn xác với ${followerBurst ? `${slotLabelVi(followerBurst.slot)} — ${followerBurst.nameVi}` : 'kỹ năng sát thương chủ lực'}${followerUlt && followerUlt.slot !== followerBurst?.slot ? ` + ${slotLabelVi(followerUlt.slot)} (${followerUlt.nameVi})` : ''}.`,
    `Bước 3 (Khép góc / Bảo kê): Luôn giữ tầm nhìn cùng nhau trước mục tiêu Rồng / Baron để tối đa hóa chuỗi nối chiêu của ${champA.nameVi} + ${champB.nameVi}.`,
  ];

  const playstyleTipVi = synEntry?.noteVi
    ? `${champA.nameVi} + ${champB.nameVi}: ${synEntry.noteVi}`
    : `${champA.nameVi} và ${champB.nameVi} bổ trợ rất đẹp khi ${opener.nameVi} giữ nhịp mở/khống chế trước để ${follower.nameVi} xả trọn lượng sát thương không bị né.`;

  return {
    championA: champA,
    championB: champB,
    tier,
    tierLabelVi: SYNERGY_TIER_LABEL_VI[tier],
    source,
    sourceLabelVi: SYNERGY_SOURCE_LABEL_VI[source],
    comboStepsVi,
    playstyleTipVi,
  };
}
