import type {
  BuildsWrMetaData,
  Champion,
  ChampionQuickGuide,
  ChampionRole,
  Item,
  LaneId,
  MechanicsWikiData,
  PersonalGuideOverride,
  QuickGuideCombo,
  QuickGuideSkill,
  SkillRoleTagVi,
  SourceId,
} from '../types/index.ts';
import { containsChineseCharacters } from '../search/index.ts';

export interface ResolvedChampionQuickGuide extends ChampionQuickGuide {
  hasPersonalOverride: boolean;
  customNotesVi?: string;
}

export interface ExternalChampionDetailVi {
  skills: Array<{
    slot: 'P' | '1' | '2' | '3' | 'R';
    nameVi: string;
    descriptionVi: string;
  }>;
  allyTipsVi: string[];
  enemyTipsVi: string[];
}

const LANE_LABEL_VI: Record<LaneId, string> = {
  baron: 'Đường Baron',
  jungle: 'Đi Rừng',
  mid: 'Đường Giữa',
  dragon: 'Đường Rồng',
  support: 'Hỗ Trợ',
};

const ROLE_PLAYSTYLE_VI: Record<ChampionRole, string> = {
  fighter: 'đấu sĩ tay đôi mạnh và áp lực tốt trong giao tranh tầm gần',
  mage: 'pháp sư cấu rỉa tầm xa và kiểm soát giao tranh bằng sát thương phép',
  marksman: 'xạ thủ gây sát thương vật lý duy trì cực mạnh về giữa và cuối trận',
  assassin: 'sát thủ cơ động chuyên bắt lẻ và dồn sát thương chủ lực địch',
  tank: 'tướng chống chịu tuyến đầu hứng sát thương và mở giao tranh cho đội',
  support: 'hỗ trợ bảo kê chủ lực, tạo lá chắn/hồi máu hoặc mở khống chế quyết định',
};

export function cleanRiotSkillTextVi(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/@[^@\s]+@/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

function sanitizeVi(text: string | undefined, fallback: string): string {
  const cleaned = cleanRiotSkillTextVi(text);
  if (!cleaned || containsChineseCharacters(cleaned)) {
    return fallback;
  }
  return cleaned;
}

function clampSummaryLength(text: string, maxLen = 260): string {
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSentence = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('; '));
  if (lastSentence > maxLen * 0.55) {
    return cut.slice(0, lastSentence + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : maxLen).trim()}...`;
}

function inferRoleTag(slot: QuickGuideSkill['slot'], summary: string, champ: Champion): SkillRoleTagVi {
  if (slot === 'P') return 'Nội tại';
  const low = summary.toLowerCase();
  if (/làm choáng|hất tung|mê hoặc|trói|khống chế|làm chậm|câm lặng|khiêu khích|hoảng sợ|áp chế|kéo/.test(low)) {
    return 'Khống chế';
  }
  if (/lướt|dịch chuyển|tăng tốc|nhảy|cơ động|tàng hình|tốc độ di chuyển/.test(low)) {
    return 'Cơ động';
  }
  if (/hồi máu|hút máu|hồi phục/.test(low)) return 'Hồi phục';
  if (/lá chắn|giáp|kháng phép|miễn thương|giảm sát thương|chặn/.test(low)) return 'Phòng thủ';
  if (/đồng minh|bảo vệ|tăng sức mạnh cho/.test(low)) return 'Hỗ trợ';
  if (slot === 'R' && champ.tags.hasEngage) return 'Khống chế';
  return 'Sát thương chính';
}

function defaultSpellsForLane(lanes: LaneId[]): [string, string] {
  if (lanes[0] === 'jungle') return ['flash', 'smite'];
  if (lanes[0] === 'dragon') return ['flash', 'barrier'];
  if (lanes[0] === 'support') return ['flash', 'exhaust'];
  return ['flash', 'ignite'];
}

function buildSkillsForChampion(
  champ: Champion,
  wikiAbilities?: MechanicsWikiData['champions'][string]['abilities'],
  riotDetail?: ExternalChampionDetailVi,
): QuickGuideSkill[] {
  const slots: QuickGuideSkill['slot'][] = ['P', '1', '2', '3', 'R'];

  return slots.map((slot) => {
    const fromRiot = riotDetail?.skills.find((s) => s.slot === slot);
    const fromWiki = wikiAbilities?.find((a) => a.slot === slot);

    const fallbackName =
      slot === 'P'
        ? `Nội tại ${champ.nameVi}`
        : slot === 'R'
          ? `Tuyệt kỹ ${champ.nameVi}`
          : `Kỹ năng ${slot} của ${champ.nameVi}`;

    const rawName =
      fromRiot?.nameVi && !/^Chiêu [123]|^Chiêu cuối$/.test(fromRiot.nameVi)
        ? fromRiot.nameVi
        : fromWiki?.nameVi;
    const nameVi = sanitizeVi(rawName, fallbackName);

    const rawDesc =
      fromRiot?.descriptionVi && fromRiot.descriptionVi.length >= 20
        ? fromRiot.descriptionVi
        : fromWiki?.summaryVi && fromWiki.summaryVi.length >= 20
          ? fromWiki.summaryVi
          : `Kỹ năng ${nameVi} của ${champ.nameVi} giúp tối ưu sát thương và tạo đột biến theo bộ chiêu riêng.`;

    const plainSummaryVi = clampSummaryLength(sanitizeVi(rawDesc, rawDesc));
    const roleTagVi = inferRoleTag(slot, plainSummaryVi, champ);

    return {
      slot,
      nameVi,
      ...(fromWiki?.iconUrl ? { iconUrl: fromWiki.iconUrl } : {}),
      roleTagVi,
      plainSummaryVi,
    };
  });
}

function skillStepLabel(sk: QuickGuideSkill): string {
  const slotPrefix = sk.slot === 'R' ? 'Chiêu cuối' : sk.slot === 'P' ? 'Nội tại' : `Chiêu ${sk.slot}`;
  return `${slotPrefix} (${sk.nameVi})`;
}

function buildChampionSpecificCombos(
  champ: Champion,
  skills: QuickGuideSkill[],
  skillOrder: ('1' | '2' | '3')[],
  spellIds: [string, string],
): QuickGuideCombo[] {
  const s1 = skills.find((s) => s.slot === '1') ?? skills[1];
  const s2 = skills.find((s) => s.slot === '2') ?? skills[2];
  const s3 = skills.find((s) => s.slot === '3') ?? skills[3];
  const sR = skills.find((s) => s.slot === 'R') ?? skills[4];
  const basics = [s1, s2, s3].filter(Boolean);

  const ccSkill = basics.find((s) => s.roleTagVi === 'Khống chế');
  const mobilitySkill = basics.find((s) => s.roleTagVi === 'Cơ động' && s !== ccSkill);
  const mainDmg =
    basics.find((s) => s.slot === skillOrder[0]) ??
    basics.find((s) => s.roleTagVi === 'Sát thương chính') ??
    s1;
  const followSkill =
    basics.find((s) => s !== ccSkill && s !== mainDmg && s !== mobilitySkill) ??
    basics.find((s) => s !== mainDmg) ??
    s2;

  const opener = ccSkill ?? mobilitySkill ?? mainDmg;
  const second = opener === mainDmg ? followSkill : mainDmg;
  const third = basics.find((s) => s !== opener && s !== second) ?? followSkill;

  const combatSpellVi = spellIds.includes('ignite')
    ? 'Thiêu Đốt'
    : spellIds.includes('smite')
      ? 'Trừng Phạt'
      : spellIds.includes('exhaust')
        ? 'Kiệt Sức'
        : 'Tốc Biến';

  const tradeSteps = Array.from(
    new Set([skillStepLabel(opener), skillStepLabel(second), 'Đánh thường']),
  );

  const allInSteps = Array.from(
    new Set([
      ...(mobilitySkill && mobilitySkill !== opener ? [skillStepLabel(mobilitySkill)] : []),
      skillStepLabel(opener),
      skillStepLabel(second),
      skillStepLabel(sR),
      skillStepLabel(third),
      combatSpellVi,
    ]),
  );

  return [
    {
      titleVi: `Combo cấu rỉa / trao đổi ngắn của ${champ.nameVi}`,
      stepsVi: tradeSteps,
      noteVi: `Mở nhịp bằng ${opener.nameVi}, bồi ${second.nameVi} rồi rút nhẹ chờ hồi chiêu thay vì đứng đánh tay đôi khi thiếu chiêu.`,
    },
    {
      titleVi: `Combo dồn toàn lực kích hoạt ${sR.nameVi}`,
      stepsVi: allInSteps.slice(0, 5),
      noteVi: `Canh chuẩn góc tung ${sR.nameVi} ngay sau ${opener.nameVi} để đối thủ không kịp Tốc Biến hoặc bấm Đồng Hồ Cát né sát thương.`,
    },
  ];
}

function buildChampionSpecificPhases(params: {
  champ: Champion;
  skills: QuickGuideSkill[];
  skillOrder: ('1' | '2' | '3')[];
  coreItemNames: string[];
  strongNames: string[];
  riotDetail?: ExternalChampionDetailVi;
}): ChampionQuickGuide['phasesVi'] {
  const { champ, skills, skillOrder, coreItemNames, strongNames, riotDetail } = params;
  const lane = champ.primaryLanes[0] ?? 'baron';
  const max1 = skills.find((s) => s.slot === skillOrder[0]) ?? skills[1];
  const max2 = skills.find((s) => s.slot === skillOrder[1]) ?? skills[2];
  const sR = skills.find((s) => s.slot === 'R') ?? skills[4];
  const firstCore = coreItemNames[0];
  const twoCore = coreItemNames.slice(0, 2).join(' + ');

  const earlyTip1 =
    lane === 'jungle'
      ? `Nâng tối đa Chiêu ${max1.slot} (${max1.nameVi}) trước để tăng tốc dọn rừng và tranh chấp Cua Kỳ Cục phút 1:25.`
      : `Ưu tiên nâng tối đa Chiêu ${max1.slot} (${max1.nameVi}) → Chiêu ${max2.slot} (${max2.nameVi}) khi đi ${LANE_LABEL_VI[lane]}.`;

  const earlyTip2 =
    riotDetail?.allyTipsVi[0] ??
    (strongNames.length > 0
      ? `Chủ động ép đường khi đối đầu các kèo thuận như ${strongNames.slice(0, 2).join(', ')}.`
      : `Kiểm soát lính đầu trận và tận dụng Nội tại ${skills[0].nameVi} để thắng các pha trao đổi ngắn.`);

  const midTip1 = firstCore
    ? `Ngưỡng sức mạnh đầu tiên đến ngay khi hoàn thành ${firstCore} — đẩy nhanh thế lính rồi xoay sang tranh chấp Rồng / Sứ Giả.`
    : `Hoàn thành món đồ lớn đầu tiên rồi di chuyển cùng Rừng kiểm soát mục tiêu lớn.`;

  const midTip2 =
    riotDetail?.allyTipsVi[1] ??
    `Dùng ${sR.nameVi} tạo đột biến ở các pha giao tranh nhỏ 2v2, 3v3 khu vực sông.`;

  const lateTip1 = twoCore
    ? `Khi đã đủ bộ khung ${twoCore}, giữ vị trí chuẩn theo chất tướng ${champ.nameVi} và đi cùng đội quanh hang Baron / Rồng Ngàn Tuổi.`
    : `Di chuyển gắn kết với đội hình, hạn chế đi lẻ thiếu tầm nhìn ở giai đoạn cuối trận.`;

  const lateTip2 =
    riotDetail?.allyTipsVi[2] ??
    `Chỉ xả ${sR.nameVi} vào mục tiêu giá trị cao hoặc giữ để phản công khi chủ lực địch bước lên sai vị trí.`;

  return {
    early: [earlyTip1, earlyTip2],
    mid: [midTip1, midTip2],
    late: [lateTip1, lateTip2],
  };
}

function buildChampionSpecificMistakes(
  champ: Champion,
  skills: QuickGuideSkill[],
  weakNames: string[],
  riotDetail?: ExternalChampionDetailVi,
): string[] {
  const out: string[] = [];
  if (riotDetail?.enemyTipsVi.length) {
    for (const tip of riotDetail.enemyTipsVi.slice(0, 2)) {
      out.push(`Điểm yếu địch hay khai thác ở ${champ.nameVi}: ${tip}`);
    }
  }
  if (weakNames.length > 0) {
    out.push(
      `Tránh đánh tay đôi chủ quan khi gặp các kèo khắc chế cứng như ${weakNames.slice(0, 3).join(', ')} — nên lên sớm mảnh đồ khắc chế.`,
    );
  }
  if (out.length < 2) {
    const sR = skills.find((s) => s.slot === 'R') ?? skills[4];
    out.push(
      `Bấm ${sR.nameVi} quá vội khi địch vẫn còn Tốc Biến hoặc Đồng Hồ Cát khiến mất công cụ tạo đột biến quan trọng nhất.`,
    );
  }
  if (out.length < 3) {
    const mainSk = skills[1] ?? skills[0];
    out.push(
      `Xả hết ${mainSk.nameVi} để dọn lính rồi đứng dâng cao khi chưa có tầm nhìn Rừng địch ở sông.`,
    );
  }
  return out.slice(0, 3);
}

export function buildQuickGuidesForAllChampions(params: {
  champions: Champion[];
  builds: BuildsWrMetaData;
  mechanics: MechanicsWikiData;
  curatedGuides?: Record<string, Partial<ChampionQuickGuide>>;
  riotDetails?: Record<string, ExternalChampionDetailVi>;
  items?: Item[];
}): Record<string, ChampionQuickGuide> {
  const {
    champions,
    builds,
    mechanics,
    curatedGuides = {},
    riotDetails = {},
    items = [],
  } = params;
  const result: Record<string, ChampionQuickGuide> = {};
  const champById = new Map(champions.map((c) => [c.id, c]));
  const itemById = new Map(items.map((it) => [it.id, it]));

  for (const champ of champions) {
    const build = builds.builds[champ.id];
    const wiki = mechanics.champions[champ.id];
    const curated = curatedGuides[champ.id];
    const riotDetail = riotDetails[champ.id];

    const missingExternalSources: SourceId[] = [];
    if (!build) missingExternalSources.push('wrmeta');
    if (!wiki) missingExternalSources.push('wiki');

    const skillOrder = curated?.skillOrder ?? build?.skillOrder ?? ['1', '2', '3'];
    const spellIds = curated?.spellIds ?? build?.spellIds ?? defaultSpellsForLane(champ.primaryLanes);
    const skills =
      curated?.skills?.length === 5
        ? curated.skills
        : buildSkillsForChampion(champ, wiki?.abilities, riotDetail);

    const coreItemNames = (build?.coreItemIds ?? [])
      .map((id) => itemById.get(id)?.nameVi)
      .filter((n): n is string => Boolean(n));
    const strongNames = (build?.strongAgainstIds ?? [])
      .map((id) => champById.get(id)?.nameVi)
      .filter((n): n is string => Boolean(n));
    const weakNames = (build?.weakAgainstIds ?? [])
      .map((id) => champById.get(id)?.nameVi)
      .filter((n): n is string => Boolean(n));

    const laneText = champ.primaryLanes.map((l) => LANE_LABEL_VI[l]).join(' / ');
    const roleDesc = ROLE_PLAYSTYLE_VI[champ.roles[0] ?? 'fighter'];
    const sR = skills.find((s) => s.slot === 'R') ?? skills[4];
    const generatedSummary = `${champ.nameVi} là ${roleDesc} ở ${laneText}, nổi bật với chiêu cuối ${sR.nameVi}${
      coreItemNames[0] ? ` và ngưỡng sức mạnh lớn từ ${coreItemNames[0]}` : ''
    }.`;

    const baseGuide: ChampionQuickGuide = {
      championId: champ.id,
      summaryVi: sanitizeVi(curated?.summaryVi, generatedSummary),
      difficulty: curated?.difficulty ?? champ.difficulty,
      bestLanes: curated?.bestLanes?.length ? curated.bestLanes : champ.primaryLanes,
      skills,
      combos: curated?.combos?.length
        ? curated.combos
        : buildChampionSpecificCombos(champ, skills, skillOrder, spellIds),
      skillOrder,
      spellIds,
      phasesVi:
        curated?.phasesVi ??
        buildChampionSpecificPhases({
          champ,
          skills,
          skillOrder,
          coreItemNames,
          strongNames,
          riotDetail,
        }),
      commonMistakesVi: curated?.commonMistakesVi?.length
        ? curated.commonMistakesVi
        : buildChampionSpecificMistakes(champ, skills, weakNames, riotDetail),
      sourceQuality: curated || riotDetail ? 'curated' : 'generated',
      ...(missingExternalSources.length > 0 ? { missingExternalSources } : {}),
    };

    result[champ.id] = baseGuide;
  }

  return result;
}

export function mergeQuickGuideWithOverride(
  baseGuide: ChampionQuickGuide,
  override?: PersonalGuideOverride | null,
): ResolvedChampionQuickGuide {
  if (!override) {
    return {
      ...baseGuide,
      hasPersonalOverride: false,
    };
  }

  return {
    ...baseGuide,
    summaryVi: override.summaryVi?.trim() ? override.summaryVi.trim() : baseGuide.summaryVi,
    combos: override.combos?.length ? override.combos : baseGuide.combos,
    commonMistakesVi: override.commonMistakesVi?.length
      ? override.commonMistakesVi
      : baseGuide.commonMistakesVi,
    hasPersonalOverride: true,
    customNotesVi: override.customNotesVi,
  };
}
