import type {
  BuildsWrMetaData,
  Champion,
  ChampionQuickGuide,
  ChampionRole,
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

const LANE_LABEL_VI: Record<LaneId, string> = {
  baron: 'Đường Baron',
  jungle: 'Đi Rừng',
  mid: 'Đường Giữa',
  dragon: 'Đường Rồng',
  support: 'Hỗ Trợ',
};

const ROLE_PLAYSTYLE_VI: Record<ChampionRole, string> = {
  fighter: 'đấu sĩ mạnh trong trao đổi tay đôi và mở nhịp giao tranh tầm gần',
  mage: 'pháp sư cấu rỉa tầm xa và kiểm soát giao tranh bằng sát thương phép',
  marksman: 'xạ thủ gây sát thương vật lý duy trì cực mạnh về giữa và cuối trận',
  assassin: 'sát thủ cơ động chuyên bắt lẻ và dồn sát thương chủ lực địch',
  tank: 'tướng chống chịu tuyến đầu hứng sát thương và mở giao tranh cho đội',
  support: 'hỗ trợ bảo kê chủ lực, tạo lá chắn/hồi máu hoặc mở khống chế quyết định',
};

function sanitizeVi(text: string | undefined, fallback: string): string {
  if (!text || !text.trim() || containsChineseCharacters(text)) {
    return fallback;
  }
  return text.trim();
}

function inferRoleTag(slot: QuickGuideSkill['slot'], summary: string, champ: Champion): SkillRoleTagVi {
  if (slot === 'P') return 'Nội tại';
  const low = summary.toLowerCase();
  if (/làm choáng|hất tung|mê hoặc|trói|khống chế|làm chậm|câm lặng/.test(low)) return 'Khống chế';
  if (/lướt|dịch chuyển|tăng tốc|nhảy|cơ động/.test(low)) return 'Cơ động';
  if (/hồi máu|hút máu|hồi phục/.test(low)) return 'Hồi phục';
  if (/lá chắn|giáp|kháng phép|miễn thương|giảm sát thương/.test(low)) return 'Phòng thủ';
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

function buildDefaultSkills(
  champ: Champion,
  wikiAbilities?: MechanicsWikiData['champions'][string]['abilities'],
): QuickGuideSkill[] {
  const slots: QuickGuideSkill['slot'][] = ['P', '1', '2', '3', 'R'];
  const roleFallback: Record<QuickGuideSkill['slot'], { name: string; tag: SkillRoleTagVi; summary: string }> = {
    P: {
      name: `Nội tại của ${champ.nameVi}`,
      tag: 'Nội tại',
      summary: `Kích hoạt hiệu ứng đặc trưng giúp ${champ.nameVi} tối ưu sát thương hoặc khả năng sống sót khi trao đổi chiêu thức.`,
    },
    '1': {
      name: 'Chiêu 1',
      tag: 'Sát thương chính',
      summary: 'Kỹ năng gây sát thương và dọn lính chủ lực, ưu tiên sử dụng chuẩn xác khi cấu rỉa hoặc trao đổi.',
    },
    '2': {
      name: 'Chiêu 2',
      tag: champ.tags.isFrontline || champ.tags.hasHealOrShield ? 'Phòng thủ' : 'Cơ động',
      summary: champ.tags.isFrontline
        ? 'Giúp giảm sát thương nhận vào, tạo lợi thế trụ đường và băng xả trong giao tranh.'
        : 'Hỗ trợ tăng cường nhịp đánh, phòng thủ hoặc tạo khoảng trống khi trao đổi chiêu thức.',
    },
    '3': {
      name: 'Chiêu 3',
      tag: champ.tags.hasHardCC ? 'Khống chế' : champ.tags.isMobile ? 'Cơ động' : 'Sát thương chính',
      summary: champ.tags.hasHardCC
        ? 'Kỹ năng khống chế quan trọng để giữ chân mục tiêu hoặc ngắt chiêu đối phương.'
        : 'Giúp áp sát, thoát thân hoặc bồi thêm sát thương kết liễu mục tiêu.',
    },
    R: {
      name: 'Chiêu cuối',
      tag: champ.tags.hasEngage ? 'Khống chế' : 'Sát thương chính',
      summary: 'Chiêu thức tạo đột biến lớn nhất của tướng — hãy giữ cho pha dồn sát thương chủ lực hoặc giao tranh mục tiêu lớn.',
    },
  };

  return slots.map((slot) => {
    const fromWiki = wikiAbilities?.find((a) => a.slot === slot);
    const fb = roleFallback[slot];
    const nameVi = sanitizeVi(fromWiki?.nameVi, fb.name);
    const plainSummaryVi = sanitizeVi(fromWiki?.summaryVi, fb.summary);
    const roleTagVi = fromWiki ? inferRoleTag(slot, plainSummaryVi, champ) : fb.tag;
    return {
      slot,
      nameVi,
      ...(fromWiki?.iconUrl ? { iconUrl: fromWiki.iconUrl } : {}),
      roleTagVi,
      plainSummaryVi,
    };
  });
}

function buildDefaultCombos(champ: Champion): QuickGuideCombo[] {
  const primaryRole = champ.roles[0] ?? 'fighter';
  if (primaryRole === 'mage') {
    return [
      {
        titleVi: 'Combo cấu rỉa đi đường',
        stepsVi: ['Chiêu 1', 'Chiêu 2', 'Đánh thường'],
        noteVi: 'Cấu máu khi địch lên ăn lính rồi lùi nhẹ về giữ vị trí an toàn.',
      },
      {
        titleVi: 'Combo dồn sát thương giao tranh',
        stepsVi: ['Chiêu 3 (Khống chế)', 'Chiêu 1', 'Chiêu cuối', 'Chiêu 2'],
        noteVi: 'Chỉ tung toàn bộ bộ chiêu khi khống chế trúng chủ lực hoặc địch đã mất tốc biến.',
      },
    ];
  }
  if (primaryRole === 'marksman') {
    return [
      {
        titleVi: 'Combo trao đổi ngắn đi đường',
        stepsVi: ['Đánh thường', 'Chiêu 1', 'Đánh thường', 'Lùi giữ tầm'],
        noteVi: 'Tận dụng sải tay đánh kèm kỹ năng rồi giữ khoảng cách an toàn.',
      },
      {
        titleVi: 'Combo giao tranh tổng',
        stepsVi: ['Giữ tuyến sau', 'Chiêu 2 (Cường hóa/Khống chế)', 'Đánh thường liên tục', 'Chiêu cuối kết liễu'],
        noteVi: 'Bắn mục tiêu gần nhất trong tầm an toàn, không tự ý bước lên trước tuyến đầu.',
      },
    ];
  }
  if (primaryRole === 'tank' || primaryRole === 'support') {
    return [
      {
        titleVi: 'Combo tạo áp lực đi đường',
        stepsVi: ['Chiêu 1', 'Chiêu 3', 'Đánh thường'],
        noteVi: 'Khống chế hoặc làm chậm địch để chủ lực đồng minh bồi sát thương.',
      },
      {
        titleVi: 'Combo mở giao tranh / bảo kê',
        stepsVi: ['Chiêu cuối', 'Chiêu 3', 'Chiêu 2 (Hứng sát thương / Tạo khiên)', 'Chiêu 1'],
        noteVi: 'Luôn kiểm tra đồng minh có theo kịp phía sau trước khi lao vào mở.',
      },
    ];
  }
  return [
    {
      titleVi: 'Combo trao đổi ngắn đi đường',
      stepsVi: ['Chiêu 3 / Tiếp cận', 'Đánh thường', 'Chiêu 1', 'Chiêu 2 rút lui'],
      noteVi: 'Đánh đủ 1 nhịp có lợi rồi lùi về chờ hồi chiêu, tránh đứng đánh kéo dài khi thua lính.',
    },
    {
      titleVi: 'Combo dồn sát thương kết liễu',
      stepsVi: ['Chiêu 3', 'Chiêu 1', 'Đánh thường', 'Chiêu cuối', 'Thiêu Đốt / Trừng Phạt'],
      noteVi: 'Chờ địch dùng mất chiêu chạy hoặc khống chế cứng trước khi lao vào dứt điểm.',
    },
  ];
}

function buildDefaultPhases(champ: Champion): ChampionQuickGuide['phasesVi'] {
  const lane = champ.primaryLanes[0] ?? 'baron';
  if (lane === 'jungle') {
    return {
      early: [
        'Dọn vòng rừng đầu mượt mà và kiểm soát Cua Kỳ Cục phút 1:25.',
        'Ưu tiên gank đường có đồng minh sở hữu khống chế cứng hoặc địch đẩy quá cao.',
      ],
      mid: [
        'Kiểm soát tầm nhìn quanh Rồng Nguyên Tố và Sứ Giả Khe Nứt trước 30 giây.',
        'Đi cùng đường mạnh nhất của đội để ép trụ và cướp tài nguyên rừng địch.',
      ],
      late: [
        'Luôn giữ Trừng Phạt cho pha tranh chấp Baron hoặc Rồng Ngàn Tuổi.',
        'Đợi tuyến đầu mở hoặc bọc sườn vào chủ lực máu giấy của đối thủ.',
      ],
    };
  }
  return {
    early: [
      `Tập trung ăn lính chuẩn ở ${LANE_LABEL_VI[lane]} và chỉ trao đổi khi có lợi thế hồi chiêu.`,
      'Cắm mắt sớm ở bụi sông để tránh bị Rừng địch hỏi thăm bất ngờ.',
    ],
    mid: [
      'Đẩy nhanh đợt lính trước rồi di chuyển hỗ trợ đồng minh tranh chấp Rồng/Sứ Giả.',
      champ.tags.isFrontline
        ? 'Đi trước kiểm soát góc giao tranh và che chắn cho xạ thủ/pháp sư tuyến sau.'
        : 'Giữ góc đánh an toàn, ưu tiên hoàn thành mốc 2 trang bị trấn phái.',
    ],
    late: [
      'Đi cùng đội hình, hạn chế đi lẻ quá sâu ở cánh không có tầm nhìn.',
      champ.tags.isBurst
        ? 'Chờ khống chế quan trọng của địch tung ra rồi dứt điểm chủ lực đối phương.'
        : 'Giữ nhịp giao tranh mục tiêu lớn, ưu tiên bảo vệ hoặc hỗ trợ chủ lực gây sát thương.',
    ],
  };
}

function buildDefaultMistakes(champ: Champion): string[] {
  const mistakes = [
    `Tung hết chiêu dọn lính rồi đứng lên cao khi chưa thấy Rừng địch trên bản đồ nhỏ.`,
  ];
  if (champ.tags.hasHardCC || champ.tags.hasEngage) {
    mistakes.push('Lao vào mở giao tranh quá xa khiến đồng minh phía sau không kịp theo sát thương.');
  } else {
    mistakes.push('Đứng quá gần tuyến đầu đối phương dẫn tới bị bắt chết trước khi kịp xả sát thương.');
  }
  mistakes.push('Lên cứng một bộ đồ theo thói quen mà quên xoay đồ khắc chế khi địch hồi máu hoặc nhiều giáp.');
  return mistakes;
}

export function buildQuickGuidesForAllChampions(params: {
  champions: Champion[];
  builds: BuildsWrMetaData;
  mechanics: MechanicsWikiData;
  curatedGuides?: Record<string, Partial<ChampionQuickGuide>>;
}): Record<string, ChampionQuickGuide> {
  const { champions, builds, mechanics, curatedGuides = {} } = params;
  const result: Record<string, ChampionQuickGuide> = {};

  for (const champ of champions) {
    const build = builds.builds[champ.id];
    const wiki = mechanics.champions[champ.id];
    const curated = curatedGuides[champ.id];

    const missingExternalSources: SourceId[] = [];
    if (!build) missingExternalSources.push('wrmeta');
    if (!wiki) missingExternalSources.push('wiki');

    const laneText = champ.primaryLanes.map((l) => LANE_LABEL_VI[l]).join(' / ');
    const roleDesc = ROLE_PLAYSTYLE_VI[champ.roles[0] ?? 'fighter'];
    const defaultSummary = `${champ.nameVi} là ${roleDesc}, mạnh nhất ở ${laneText}. ${
      champ.tags.isScaling
        ? 'Càng về cuối trận càng gánh đội khỏe nếu giữ được nhịp farm ổn định.'
        : 'Hãy tận dụng giai đoạn đi đường và giao tranh mục tiêu sớm để tạo lợi thế.'
    }`;

    const baseGuide: ChampionQuickGuide = {
      championId: champ.id,
      summaryVi: sanitizeVi(curated?.summaryVi, defaultSummary),
      difficulty: curated?.difficulty ?? champ.difficulty,
      bestLanes: curated?.bestLanes?.length ? curated.bestLanes : champ.primaryLanes,
      skills: curated?.skills?.length === 5 ? curated.skills : buildDefaultSkills(champ, wiki?.abilities),
      combos: curated?.combos?.length ? curated.combos : buildDefaultCombos(champ),
      skillOrder: curated?.skillOrder ?? build?.skillOrder ?? ['1', '2', '3'],
      spellIds: curated?.spellIds ?? build?.spellIds ?? defaultSpellsForLane(champ.primaryLanes),
      phasesVi: curated?.phasesVi ?? buildDefaultPhases(champ),
      commonMistakesVi: curated?.commonMistakesVi?.length
        ? curated.commonMistakesVi
        : buildDefaultMistakes(champ),
      sourceQuality: curated ? 'curated' : 'generated',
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
