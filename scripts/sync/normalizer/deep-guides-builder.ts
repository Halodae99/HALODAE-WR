import type {
  BuildsWrMetaData,
  Champion,
  DictionaryData,
  DifficultyLevel,
  LaneId,
  MechanicsWikiData,
  MetaCnData,
  QuickGuideCombo,
  QuickGuidesData,
  RankTierId,
} from '../../../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../../../src/core/types/encyclopedia.ts';
import type {
  DeepChampionGuide,
  DeepCounterItemGroup,
  DeepGuidesData,
  DeepPatchDetail,
  DeepRankBuildSet,
  DeepRankStatRow,
  DeepSkillBreakdown,
  DeepWrMetaOfficialBuild,
} from '../../../src/core/types/deep-guide.ts';
import { cleanRiotSkillTextVi } from '../../../src/core/guide-engine/index.ts';
import {
  stripChineseStrict,
  type WrChinaDeepChampionRaw,
} from '../adapters/wrchina-guide-adapter.ts';
import {
  REMOVED_ITEM_REPLACEMENTS,
  sanitizeItemIdList,
} from './catalog-vi.ts';

function difficultyFromNum(d: 1 | 2 | 3): DifficultyLevel {
  return d === 3 ? 'hard' : d === 2 ? 'medium' : 'easy';
}

export function buildStandardLevelGrid(
  skillOrder: Array<'1' | '2' | '3'>,
): Record<'1' | '2' | '3' | 'R', number[]> {
  const order: Array<'1' | '2' | '3'> =
    skillOrder.length === 3 && new Set(skillOrder).size === 3
      ? skillOrder
      : ['1', '3', '2'];

  const grid: Record<'1' | '2' | '3' | 'R', number[]> = {
    '1': [],
    '2': [],
    '3': [],
    R: [5, 9, 13],
  };

  // Phân bổ chuẩn Tốc Chiến (khớp chính xác lưới 1->15 WR-Meta: max1=[1,4,6,7], max2=[3,8,10,11], max3=[2,12,14,15])
  grid[order[0]] = [1, 4, 6, 7];
  grid[order[1]] = [3, 8, 10, 11];
  grid[order[2]] = [2, 12, 14, 15];
  return grid;
}

function buildCounterItemsAgainstChampion(
  champ: Champion,
  rankedEncIds: Set<string>,
): DeepCounterItemGroup[] {
  const keepRanked = (ids: string[]): string[] =>
    sanitizeItemIdList(ids).filter((id) => rankedEncIds.has(id));

  const groups: DeepCounterItemGroup[] = [];

  if (champ.damageType === 'physical' || champ.damageType === 'mixed') {
    const items = keepRanked([
      'boots-plated-steelcaps',
      'thornmail',
      'randuins-omen',
      'frozen-heart',
      'deaths-dance',
    ]);
    if (items.length > 0) {
      groups.push({
        groupVi: 'Giáp & Giảm sát thương vật lý / đòn đánh',
        itemIds: items.slice(0, 5),
        tipVi: `Giảm mạnh sát thương tay đôi và chí mạng của ${champ.nameVi} trong giao tranh kéo dài.`,
      });
    }
  }

  if (champ.damageType === 'magic' || champ.damageType === 'mixed') {
    const items = keepRanked([
      'boots-mercury-treads',
      'kaenic-rookern',
      'force-of-nature',
      'maw-of-malmortius',
      'banshee-s-veil',
    ]);
    if (items.length > 0) {
      groups.push({
        groupVi: 'Kháng phép & Khiên chống dồn phép',
        itemIds: items.slice(0, 5),
        tipVi: `Hấp thụ nhịp dồn sát thương phép của ${champ.nameVi} và trụ vững qua giao tranh.`,
      });
    }
  }

  const heavyHealers = new Set([
    'fiora',
    'aatrox',
    'warwick',
    'vladimir',
    'swain',
    'drmundo',
    'soraka',
    'nami',
    'yuumi',
    'sona',
    'irelia',
    'samira',
    'olaf',
    'darius',
    'kayn',
    'hecarim',
    'nasus',
    'volibear',
    'gwen',
    'briar',
  ]);
  if (champ.tags.hasHealOrShield || heavyHealers.has(champ.id)) {
    const items = keepRanked([
      'mortal-reminder',
      'chempunk-chainsword',
      'morellonomicon',
      'thornmail',
      'serpents-fang',
      'oceanids-trident',
    ]);
    if (items.length > 0) {
      groups.push({
        groupVi: 'Cắt hồi máu (Vết Thương Sâu) & Phá Lá Chắn',
        itemIds: items.slice(0, 5),
        tipVi: `Mua sớm mảnh Vết Thương Sâu (800g) hoặc Phá Lá Chắn để bẻ gãy khả năng hồi phục của ${champ.nameVi}.`,
      });
    }
  }

  if (champ.tags.hasHardCC) {
    const items = keepRanked([
      'enchant-quicksilver',
      'boots-mercury-treads',
      'banshee-s-veil',
      'edge-of-night',
    ]);
    if (items.length > 0) {
      groups.push({
        groupVi: 'Giải khống chế & Khiên chặn kỹ năng',
        itemIds: items.slice(0, 4),
        tipVi: `Hóa giải hoặc chặn đứng kỹ năng khống chế mở giao tranh của ${champ.nameVi}.`,
      });
    }
  }

  if (champ.tags.isBurst || champ.roles.includes('assassin') || groups.length < 2) {
    const items = keepRanked([
      'enchant-stasis',
      'guardian-angel',
      'steraks-gage',
      'immortal-shieldbow',
    ]);
    if (items.length > 0) {
      groups.push({
        groupVi: 'Chống sốc sát thương & Tạo lá chắn sinh tồn',
        itemIds: items.slice(0, 4),
        tipVi: `Né nhịp dồn sát thương chiêu cuối của ${champ.nameVi} bằng Đồng Hồ Cát hoặc Khiên Bảo Hiểm.`,
      });
    }
  }

  if (champ.tags.isFrontline || champ.roles.includes('tank')) {
    const items = keepRanked([
      'blade-of-the-ruined-king',
      'liandrys-torment',
      'divine-sunderer',
      'black-cleaver',
      'searing-crown',
    ]);
    if (items.length > 0) {
      groups.push({
        groupVi: 'Xuyên giáp & Đốt % Máu tối đa',
        itemIds: items.slice(0, 5),
        tipVi: `Đục xuyên lượng máu và giáp dày của ${champ.nameVi} từ giữa tới cuối trận.`,
      });
    }
  }

  return groups.slice(0, 4);
}

function buildFallbackRankStats(champ: Champion, metaCn: MetaCnData): DeepRankStatRow[] {
  const tiers: RankTierId[] = ['diamond_plus', 'master_plus', 'challenger_plus', 'sovereign'];
  const primaryLane = champ.primaryLanes[0] ?? 'baron';
  const rows: DeepRankStatRow[] = [];

  for (const rt of tiers) {
    const laneRows = metaCn.rows
      .filter((r) => r.rankTier === rt && r.lane === primaryLane)
      .sort((a, b) => b.strengthScore - a.strengthScore || b.winRate - a.winRate);
    const idx = laneRows.findIndex((r) => r.championId === champ.id);
    const found =
      idx >= 0
        ? laneRows[idx]
        : metaCn.rows.find((r) => r.rankTier === rt && r.championId === champ.id);
    if (!found) continue;
    rows.push({
      rankTier: rt,
      lane: found.lane,
      tier: found.tier,
      winRate: Number(found.winRate.toFixed(2)),
      pickRate: Number(found.pickRate.toFixed(2)),
      banRate: Number(found.banRate.toFixed(2)),
      laneRank: idx >= 0 ? idx + 1 : 1,
      laneTotal: Math.max(idx + 1, laneRows.length || 35),
      dailyWrDelta: Number((found.dailyWinRateDelta ?? 0).toFixed(2)),
    });
  }
  return rows;
}

function ensureNoEllipsis(text: string, fallback: string): string {
  const cleaned = stripChineseStrict(cleanRiotSkillTextVi(text)).replace(/\.{3,}$/, '').replace(/…+$/, '').trim();
  if (cleaned.length >= 15) return cleaned.endsWith('.') ? cleaned : `${cleaned}.`;
  return fallback;
}

function inferPowerSpikes(
  champ: Champion,
  coreFirstItemName: string,
  earlyLines: string[],
): string[] {
  const spikes: string[] = [];
  const earlyJoined = earlyLines.join(' ');
  if (/cấp 1|lv\s*1/i.test(earlyJoined)) {
    spikes.push(`Cấp 1–2: Tận dụng bộ chiêu sớm của ${champ.nameVi} để ép thế lính và lấy lợi thế máu.`);
  } else {
    spikes.push(`Cấp 2–3: Đủ bộ chiêu cơ bản giúp ${champ.nameVi} mở nhịp trao đổi ngắn có lời trên đường.`);
  }
  spikes.push(`Cấp 5 (Mở Chiêu Cuối): Ngưỡng sức mạnh bùng nổ đầu tiên để tạo đột biến hoặc hạ gục mục tiêu.`);
  spikes.push(
    coreFirstItemName
      ? `Hoàn thành món cốt lõi đầu tiên (${coreFirstItemName}): Thời điểm ${champ.nameVi} tăng tốc snowball và gây áp lực mạnh nhất.`
      : `Hoàn thành món đồ lớn đầu tiên: Chuyển từ phòng thủ sang chủ động ép giao tranh nhỏ.`,
  );
  return spikes;
}

function resolveBestSpells(params: {
  champ: Champion;
  topPlayersSpells: string[][];
  wrmetaSpells: [string, string] | undefined;
}): [string, string] {
  const { champ, topPlayersSpells, wrmetaSpells } = params;
  const lane = champ.primaryLanes[0] ?? 'baron';

  // Đếm cặp phép phổ biến nhất từ Top 30 cao thủ CN
  if (topPlayersSpells.length >= 2) {
    const counts = new Map<string, { pair: [string, string]; n: number }>();
    for (const pair of topPlayersSpells) {
      if (pair.length < 2) continue;
      const sorted = [...pair.slice(0, 2)].sort();
      const k = sorted.join('+');
      const cur = counts.get(k);
      if (cur) cur.n += 1;
      else counts.set(k, { pair: [pair[0], pair[1]], n: 1 });
    }
    const topPair = Array.from(counts.values()).sort((a, b) => b.n - a.n)[0];
    if (topPair) {
      // Đảm bảo Flash đứng trước nếu có
      const [a, b] = topPair.pair;
      return b === 'flash' ? [b, a] : [a, b];
    }
  }

  // Nếu WR-Meta hợp lệ (chứa flash cho hầu hết tướng trừ Yuumi)
  if (
    wrmetaSpells &&
    wrmetaSpells.length === 2 &&
    (wrmetaSpells.includes('flash') || champ.id === 'yuumi')
  ) {
    return wrmetaSpells;
  }

  if (lane === 'jungle') return ['flash', 'smite'];
  if (lane === 'dragon') return ['flash', 'barrier'];
  if (lane === 'support') return ['flash', 'exhaust'];
  return ['flash', 'ignite'];
}

export function buildDeepGuidesDataset(params: {
  patch: string;
  dictionary: DictionaryData;
  metaCn: MetaCnData;
  builds: BuildsWrMetaData;
  mechanics: MechanicsWikiData;
  quickGuides: QuickGuidesData;
  encyclopedia: GameEncyclopediaData;
  wrchinaRawByChamp: Record<string, WrChinaDeepChampionRaw>;
}): {
  deepGuides: DeepGuidesData;
  updatedDictionary: DictionaryData;
  updatedBuilds: BuildsWrMetaData;
  updatedQuickGuides: QuickGuidesData;
} {
  const {
    patch,
    dictionary,
    metaCn,
    builds,
    mechanics,
    quickGuides,
    encyclopedia,
    wrchinaRawByChamp,
  } = params;

  const nowIso = new Date().toISOString();
  const rankedEncIds = new Set(
    encyclopedia.items
      .filter((it) => Array.isArray(it.gameModes) && it.gameModes.includes('ranked'))
      .map((it) => it.itemId),
  );
  const itemNameById = new Map<string, string>();
  for (const it of encyclopedia.items) itemNameById.set(it.itemId, it.nameVi);
  for (const it of dictionary.items) itemNameById.set(it.id, it.nameVi);

  const deepGuidesMap: Record<string, DeepChampionGuide> = {};
  const updatedChampions: Champion[] = [];
  const updatedBuildsMap: BuildsWrMetaData['builds'] = { ...builds.builds };
  const updatedQuickGuidesMap: QuickGuidesData['guides'] = { ...quickGuides.guides };

  for (const champ of dictionary.champions) {
    const raw = wrchinaRawByChamp[champ.id];
    const build = builds.builds[champ.id];
    const mech = mechanics.champions[champ.id];
    const qg = quickGuides.guides[champ.id];

    // 1. Độ khó & 4 chỉ số thật (1..3)
    const diffNum: 1 | 2 | 3 =
      raw?.difficulty ??
      ((mech?.fullStats?.ratings.difficulty as 1 | 2 | 3 | undefined) ??
        (champ.difficulty === 'hard' ? 3 : champ.difficulty === 'medium' ? 2 : 1));
    const difficultyLabel = difficultyFromNum(diffNum);
    const ratings = raw?.ratings ?? {
      damage: mech?.fullStats?.ratings.damage ?? 2,
      toughness: mech?.fullStats?.ratings.toughness ?? 2,
      utility: mech?.fullStats?.ratings.utility ?? 2,
      difficulty: diffNum,
    };

    updatedChampions.push({
      ...champ,
      difficulty: difficultyLabel,
    });

    // 2. Bảng 4 bậc rank + Thứ hạng #X / N
    const deltaByRankLane = new Map<string, number>();
    for (const r of metaCn.rows) {
      if (r.championId === champ.id) {
        deltaByRankLane.set(`${r.rankTier}:${r.lane}`, Number((r.dailyWinRateDelta ?? 0).toFixed(2)));
      }
    }
    const rawRankStats =
      raw?.rankStats && raw.rankStats.length > 0
        ? raw.rankStats.map((rs) => ({
            ...rs,
            dailyWrDelta: deltaByRankLane.get(`${rs.rankTier}:${rs.lane}`) ?? 0,
          }))
        : buildFallbackRankStats(champ, metaCn);

    // 3. Builds & Runes theo 4 bậc rank (WRChina API + fallback sạch)
    const fallbackCoreIds = sanitizeItemIdList(build?.coreItemIds ?? []).filter((id) =>
      rankedEncIds.has(id),
    );
    const fallbackBuildSet: DeepRankBuildSet = {
      coreCombos:
        fallbackCoreIds.length >= 2
          ? [{ itemIds: fallbackCoreIds.slice(0, 3), winRate: 50.0, pickRate: 10.0 }]
          : [],
      runePages: build
        ? [
            {
              runeIds: [
                build.keystoneId,
                ...(build.primaryRuneIds ?? []).slice(0, 3),
                build.secondaryRuneId,
              ].filter(Boolean),
              winRate: 50.0,
              pickRate: 10.0,
            },
          ]
        : [],
    };

    const dPlus = raw?.buildsByRank.diamond_plus ?? fallbackBuildSet;
    const buildsByRank: DeepChampionGuide['buildsByRank'] = {
      diamond_plus: dPlus,
      ...(raw?.buildsByRank.master_plus ? { master_plus: raw.buildsByRank.master_plus } : {}),
      ...(raw?.buildsByRank.challenger_plus
        ? { challenger_plus: raw.buildsByRank.challenger_plus }
        : {}),
      ...(raw?.buildsByRank.sovereign ? { sovereign: raw.buildsByRank.sovereign } : {}),
    };

    // 4. Chọn Build chuẩn sạch (sửa triệt để lỗi Warmog/Barrier+Heal của bản cũ!)
    const topCnCoreIds = dPlus.coreCombos[0]?.itemIds ?? [];
    const topPlayersCoreIds = (raw?.topPlayersSummary?.topItems ?? [])
      .map((t) => t.itemId)
      .filter((id) => rankedEncIds.has(id) && !id.startsWith('boots-'));

    const resolvedCoreIds = sanitizeItemIdList(
      topCnCoreIds.length >= 3
        ? topCnCoreIds
        : topPlayersCoreIds.length >= 3
          ? topPlayersCoreIds.slice(0, 3)
          : fallbackCoreIds,
    ).filter((id) => rankedEncIds.has(id));

    const resolvedSpells = resolveBestSpells({
      champ,
      topPlayersSpells: (raw?.topPlayersSummary?.players ?? []).map((p) => p.spellIds),
      wrmetaSpells: build?.spellIds,
    });

    const resolvedSkillOrder: Array<'1' | '2' | '3'> =
      raw?.skillOrderFromGuide ??
      (build?.skillOrder?.length === 3 ? build.skillOrder : qg?.skillOrder ?? ['1', '3', '2']);

    const levelGrid = buildStandardLevelGrid(resolvedSkillOrder);

    // Cập nhật builds-wrmeta.json sạch (giữ trọn vẹn kèo strong/weak/even/synergy!)
    if (build) {
      const topRunePage = dPlus.runePages[0]?.runeIds;
      const sitIds = sanitizeItemIdList([
        ...topPlayersCoreIds.slice(3, 6),
        ...(build.situationalItemIds ?? []),
      ]).filter((id) => rankedEncIds.has(id) && !resolvedCoreIds.includes(id));

      updatedBuildsMap[champ.id] = {
        ...build,
        coreItemIds: resolvedCoreIds.length >= 3 ? resolvedCoreIds.slice(0, 3) : build.coreItemIds,
        situationalItemIds: sitIds.length >= 2 ? sitIds.slice(0, 4) : build.situationalItemIds,
        spellIds: resolvedSpells,
        skillOrder: resolvedSkillOrder,
        ...(topRunePage && topRunePage.length >= 5
          ? {
              keystoneId: topRunePage[0],
              primaryRuneIds: topRunePage.slice(1, 4),
              secondaryRuneId: topRunePage[4],
            }
          : {}),
      };
    }

    // Lộ trình 6 món gợi ý chuẩn
    const bootId =
      REMOVED_ITEM_REPLACEMENTS[build?.bootId ?? ''] ??
      build?.bootId ??
      (champ.damageType === 'magic' ? 'boots-of-mana' : 'boots-plated-steelcaps');
    const starterItemId =
      champ.damageType === 'magic'
        ? 'amplifying-tome'
        : champ.roles.includes('tank')
          ? 'ruby-crystal'
          : 'long-sword';

    const sixItems = sanitizeItemIdList([
      ...resolvedCoreIds,
      bootId,
      ...topPlayersCoreIds,
      ...(updatedBuildsMap[champ.id]?.situationalItemIds ?? []),
    ]).filter((id) => rankedEncIds.has(id));

    const wrmetaBuild: DeepWrMetaOfficialBuild = {
      starterItemIds: rankedEncIds.has(starterItemId) ? [starterItemId] : [],
      coreItemIds: resolvedCoreIds.slice(0, 3),
      bootIds: rankedEncIds.has(bootId) ? [bootId] : [],
      exampleBuildSlots: sixItems.slice(0, 6).map((itemId) => ({ itemId })),
      spellIds: resolvedSpells,
      skillPriority: resolvedSkillOrder,
    };

    // 5. 5 Thẻ kỹ năng đầy đủ (không bị cắt cụt "...")
    const slots: Array<'P' | '1' | '2' | '3' | 'R'> = ['P', '1', '2', '3', 'R'];
    const skillBreakdowns: DeepSkillBreakdown[] = slots.map((slot) => {
      const fromCn = raw?.skillBreakdowns.find((s) => s.slot === slot);
      const fromMech = mech?.abilities.find((a) => a.slot === slot);
      const fromKit = mech?.skillKits?.find((k) => k.slot === slot);
      const fromQg = qg?.skills.find((s) => s.slot === slot);

      const nameVi = stripChineseStrict(
        fromQg?.nameVi || fromMech?.nameVi || fromCn?.nameVi || `Kỹ năng ${slot}`,
      );
      const iconUrl = fromQg?.iconUrl ?? fromMech?.iconUrl;
      const cooldownText =
        fromCn?.cooldownText && fromCn.cooldownText !== 'Theo cấp chiêu'
          ? fromCn.cooldownText
          : fromMech?.cooldownText && fromMech.cooldownText !== 'Nội tại'
            ? fromMech.cooldownText
            : fromKit && fromKit.cooldownSec > 0
              ? `${fromKit.cooldownSec} giây`
              : slot === 'P'
                ? 'Nội tại'
                : 'Theo cấp chiêu';

      const fullDescSource =
        fromMech?.summaryVi && fromMech.summaryVi.length >= (fromQg?.plainSummaryVi?.length ?? 0)
          ? fromMech.summaryVi
          : fromQg?.plainSummaryVi ?? '';
      const descriptionVi = ensureNoEllipsis(
        fullDescSource,
        `Kỹ năng ${nameVi} của ${champ.nameVi} tạo sát thương và hiệu ứng chủ lực trong bộ chiêu.`,
      );

      const damageLinesVi =
        fromCn?.damageLinesVi && fromCn.damageLinesVi.length > 0
          ? fromCn.damageLinesVi
          : fromKit && fromKit.baseDmgMax > 0
            ? [
                `Sát thương gốc: ${fromKit.baseDmgMin} – ${fromKit.baseDmgMax}${
                  fromKit.adRatio > 0 ? ` (+${Math.round(fromKit.adRatio * 100)}% SMCK)` : ''
                }${fromKit.bonusAdRatio > 0 ? ` (+${Math.round(fromKit.bonusAdRatio * 100)}% SMCK cộng thêm)` : ''}${
                  fromKit.apRatio > 0 ? ` (+${Math.round(fromKit.apRatio * 100)}% SMPT)` : ''
                }`,
              ]
            : [];

      return {
        slot,
        nameVi,
        ...(iconUrl ? { iconUrl } : {}),
        cooldownText,
        ...(fromCn?.costText ? { costText: fromCn.costText } : {}),
        damageLinesVi,
        descriptionVi,
      };
    });

    // 6. Giáo trình 7 mục thực chiến (ưu tiên WRChina tiếng Việt thật + fallback sạch)
    const firstCoreName = itemNameById.get(resolvedCoreIds[0] ?? '') ?? '';
    const introVi =
      raw?.introVi && raw.introVi.length >= 25
        ? raw.introVi
        : stripChineseStrict(
            qg?.summaryVi ??
              `${champ.nameVi} nổi bật nhờ bộ kỹ năng đặc trưng và khả năng kiểm soát giao tranh mạnh ở ${champ.primaryLanes[0] ?? 'đường chính'}.`,
          );

    const strengthsVi =
      raw?.strengthsVi && raw.strengthsVi.length >= 2
        ? raw.strengthsVi
        : [
            `Bộ kỹ năng ${skillBreakdowns[1].nameVi} kết hợp ${skillBreakdowns[4].nameVi} tạo đột biến mạnh trong các pha trao đổi chiêu.`,
            `Tăng tiến sức mạnh ổn định ngay từ mốc đồ cốt lõi đầu tiên${firstCoreName ? ` (${firstCoreName})` : ''}.`,
          ];

    const weaknessesVi =
      raw?.weaknessesVi && raw.weaknessesVi.length >= 2
        ? raw.weaknessesVi
        : [
            `Rất dễ bị trừng phạt nếu tung trượt kỹ năng chủ lực hoặc dùng chiêu phòng thủ quá sớm.`,
            `Cần kiểm soát tầm nhìn tốt để không bị rừng địch hỏi thăm khi dâng cao đường.`,
          ];

    const combos: QuickGuideCombo[] =
      raw?.combos && raw.combos.length >= 2
        ? raw.combos
        : qg?.combos && qg.combos.length >= 2
          ? qg.combos
          : [
              {
                titleVi: `Combo trao đổi ngắn chuẩn của ${champ.nameVi}`,
                stepsVi: [
                  `Chiêu ${resolvedSkillOrder[0]} (${skillBreakdowns.find((s) => s.slot === resolvedSkillOrder[0])?.nameVi ?? 'Chính'})`,
                  'Đánh thường',
                  `Chiêu ${resolvedSkillOrder[1]} (${skillBreakdowns.find((s) => s.slot === resolvedSkillOrder[1])?.nameVi ?? 'Phụ'})`,
                ],
                noteVi: `Mở nhịp bằng kỹ năng nâng tối đa trước rồi bồi sát thương và rút nhẹ khi hết hồi chiêu.`,
              },
              {
                titleVi: `Combo dồn sát thương cùng ${skillBreakdowns[4].nameVi}`,
                stepsVi: [
                  `Chiêu ${resolvedSkillOrder[0]}`,
                  `Chiêu cuối (${skillBreakdowns[4].nameVi})`,
                  `Chiêu ${resolvedSkillOrder[1]}`,
                ],
                noteVi: `Kích hoạt chiêu cuối khi mục tiêu đã mất phép bổ trợ hoặc đứng sai vị trí.`,
              },
            ];

    const earlyGameVi =
      raw?.earlyGameVi && raw.earlyGameVi.length > 0
        ? raw.earlyGameVi
        : qg?.phasesVi.early ?? [
            `Nâng tối đa Chiêu ${resolvedSkillOrder[0]} → Chiêu ${resolvedSkillOrder[1]} và tập trung thắng các pha trao đổi ngắn quanh mốc cấp 2 và cấp 5.`,
          ];

    const midLateGameVi =
      raw?.midLateGameVi && raw.midLateGameVi.length > 0
        ? raw.midLateGameVi
        : [...(qg?.phasesVi.mid ?? []), ...(qg?.phasesVi.late ?? [])].slice(0, 3);

    const powerSpikesVi = inferPowerSpikes(champ, firstCoreName, earlyGameVi);

    const proTipsVi =
      raw?.proTipsVi && raw.proTipsVi.length >= 2
        ? raw.proTipsVi
        : [
            `Luôn giữ chiêu phòng thủ / cơ động quan trọng của ${champ.nameVi} cho tình huống quyết định thay vì xả để dọn lính.`,
            `Tận dụng ngưỡng sức mạnh ngay khi hoàn thành ${firstCoreName || 'món lớn đầu tiên'} để tạo chênh lệch mục tiêu.`,
          ];

    const mistakesVi =
      weaknessesVi.length >= 2
        ? weaknessesVi.slice(0, 3)
        : qg?.commonMistakesVi ?? [
            `Xả hết chiêu thức khi chưa có tầm nhìn rừng địch.`,
            `Bấm chiêu cuối quá vội khi đối thủ còn Đồng Hồ Cát hoặc Tốc Biến.`,
          ];

    // 7. Lịch sử bản vá chi tiết
    const detailedPatches: DeepPatchDetail[] = (mech?.patchHistory ?? []).map((p) => ({
      patch: p.patch,
      changeType: p.changeType,
      changesVi: [stripChineseStrict(p.summaryVi)],
    }));

    const counterItemsAgainstMe = buildCounterItemsAgainstChampion(champ, rankedEncIds);

    deepGuidesMap[champ.id] = {
      championId: champ.id,
      difficulty: diffNum,
      ratings,
      rankStats: rawRankStats,
      buildsByRank,
      ...(raw?.topPlayersSummary ? { topPlayersSummary: raw.topPlayersSummary } : {}),
      wrmetaBuild,
      levelGrid,
      skillBreakdowns,
      editorialGuide: {
        introVi,
        strengthsVi,
        weaknessesVi,
        combos,
        earlyGameVi,
        midLateGameVi,
        powerSpikesVi,
        proTipsVi,
        mistakesVi,
      },
      detailedCounters: raw?.detailedCounters ?? [],
      synergiesByLane: raw?.synergiesByLane ?? {},
      counterItemsAgainstMe,
      detailedPatches,
    };

    // 8. Đồng bộ ngược sang quick-guides.json (sửa độ khó, phép bổ trợ, combo chuẩn, giai đoạn thật; bảo toàn 100% tests/17 & tests/21!)
    if (qg) {
      updatedQuickGuidesMap[champ.id] = {
        ...qg,
        summaryVi: introVi,
        difficulty: difficultyLabel,
        combos: combos.slice(0, 3),
        skillOrder: resolvedSkillOrder,
        spellIds: resolvedSpells,
        phasesVi: {
          early: earlyGameVi.slice(0, 2),
          mid: [
            powerSpikesVi[2] ?? midLateGameVi[0] ?? qg.phasesVi.mid[0],
            ...(midLateGameVi.slice(0, 1)),
          ].slice(0, 2),
          late: midLateGameVi.slice(0, 2).length > 0 ? midLateGameVi.slice(0, 2) : qg.phasesVi.late,
        },
        commonMistakesVi: mistakesVi.slice(0, 3),
      };
    }
  }

  return {
    deepGuides: compactDeepGuidesData({
      patch,
      updatedAt: nowIso,
      guides: deepGuidesMap,
    }),
    updatedDictionary: {
      ...dictionary,
      updatedAt: nowIso,
      champions: updatedChampions,
    },
    updatedBuilds: {
      ...builds,
      updatedAt: nowIso,
      builds: updatedBuildsMap,
    },
    updatedQuickGuides: {
      ...quickGuides,
      updatedAt: nowIso,
      guides: updatedQuickGuidesMap,
    },
  };
}

function trimCleanNoEllipsis(text: string, maxLen: number): string {
  const clean = stripChineseStrict(text)
    .replace(/\s+/g, ' ')
    .replace(/(\.{3,}|…+)$/g, '')
    .trim();
  if (clean.length <= maxLen) {
    return clean;
  }
  const slice = clean.slice(0, maxLen);
  const sentenceMatch = Math.max(
    slice.lastIndexOf('. '),
    slice.lastIndexOf('! '),
    slice.lastIndexOf('? '),
    slice.lastIndexOf('; '),
  );
  if (sentenceMatch >= Math.floor(maxLen * 0.45)) {
    const cut = slice.slice(0, sentenceMatch + 1).replace(/(\.{3,}|…+)$/g, '').trim();
    return cut.endsWith('.') || cut.endsWith('!') || cut.endsWith('?') ? cut : `${cut}.`;
  }
  const wordEnd = slice.lastIndexOf(' ');
  const cut = (wordEnd >= 20 ? slice.slice(0, wordEnd) : slice)
    .replace(/[,;:\-–—\s]+$/, '')
    .replace(/(\.{3,}|…+)$/g, '')
    .trim();
  return cut.endsWith('.') || cut.endsWith('!') || cut.endsWith('?') ? cut : `${cut}.`;
}

export function compactDeepGuidesData(data: DeepGuidesData): DeepGuidesData {
  const compacted: Record<string, DeepChampionGuide> = {};

  for (const [cid, g] of Object.entries(data.guides)) {
    const dPlus = g.buildsByRank.diamond_plus;
    const compactBuildsByRank: DeepChampionGuide['buildsByRank'] = {
      diamond_plus: {
        coreCombos: (dPlus?.coreCombos ?? []).slice(0, 4),
        runePages: (dPlus?.runePages ?? []).slice(0, 3),
      },
      ...(g.buildsByRank.master_plus
        ? {
            master_plus: {
              coreCombos: g.buildsByRank.master_plus.coreCombos.slice(0, 2),
              runePages: g.buildsByRank.master_plus.runePages.slice(0, 2),
            },
          }
        : {}),
      ...(g.buildsByRank.challenger_plus
        ? {
            challenger_plus: {
              coreCombos: g.buildsByRank.challenger_plus.coreCombos.slice(0, 2),
              runePages: g.buildsByRank.challenger_plus.runePages.slice(0, 2),
            },
          }
        : {}),
      ...(g.buildsByRank.sovereign
        ? {
            sovereign: {
              coreCombos: g.buildsByRank.sovereign.coreCombos.slice(0, 2),
              runePages: g.buildsByRank.sovereign.runePages.slice(0, 2),
            },
          }
        : {}),
    };

    const compactSynergies: DeepChampionGuide['synergiesByLane'] = {};
    for (const [laneKey, list] of Object.entries(g.synergiesByLane ?? {})) {
      if (!Array.isArray(list) || list.length === 0) continue;
      const sorted = [...list].sort(
        (a, b) => Number(Boolean(b.isTopPick)) - Number(Boolean(a.isTopPick)),
      );
      compactSynergies[laneKey as LaneId] = sorted.slice(0, 2).map((s) => ({
        allyId: s.allyId,
        ...(s.isTopPick ? { isTopPick: true } : {}),
        reasonVi: trimCleanNoEllipsis(s.reasonVi, 135),
      }));
    }

    const compactSkills: DeepSkillBreakdown[] = g.skillBreakdowns.map((sk) => ({
      slot: sk.slot,
      nameVi: stripChineseStrict(sk.nameVi),
      cooldownText: sk.cooldownText,
      ...(sk.costText ? { costText: sk.costText } : {}),
      damageLinesVi: sk.damageLinesVi.slice(0, 2).map((line) => trimCleanNoEllipsis(line, 100)),
      descriptionVi: trimCleanNoEllipsis(sk.descriptionVi, 150),
    }));

    compacted[cid] = {
      ...g,
      buildsByRank: compactBuildsByRank,
      ...(g.topPlayersSummary
        ? {
            topPlayersSummary: {
              ...(g.topPlayersSummary.updatedDate
                ? { updatedDate: g.topPlayersSummary.updatedDate }
                : {}),
              sampleCount: g.topPlayersSummary.sampleCount,
              topItems: g.topPlayersSummary.topItems.slice(0, 6),
              topRunes: g.topPlayersSummary.topRunes.slice(0, 5),
              players: g.topPlayersSummary.players.slice(0, 6),
            },
          }
        : {}),
      skillBreakdowns: compactSkills,
      editorialGuide: {
        introVi: trimCleanNoEllipsis(g.editorialGuide.introVi, 210),
        strengthsVi: g.editorialGuide.strengthsVi
          .slice(0, 3)
          .map((s) => trimCleanNoEllipsis(s, 140)),
        weaknessesVi: g.editorialGuide.weaknessesVi
          .slice(0, 3)
          .map((s) => trimCleanNoEllipsis(s, 140)),
        combos: g.editorialGuide.combos.slice(0, 3).map((cb) => ({
          titleVi: trimCleanNoEllipsis(cb.titleVi, 80),
          stepsVi: cb.stepsVi.slice(0, 6),
          noteVi: trimCleanNoEllipsis(cb.noteVi, 135),
        })),
        earlyGameVi: g.editorialGuide.earlyGameVi
          .slice(0, 2)
          .map((s) => trimCleanNoEllipsis(s, 200)),
        midLateGameVi: g.editorialGuide.midLateGameVi
          .slice(0, 2)
          .map((s) => trimCleanNoEllipsis(s, 200)),
        powerSpikesVi: g.editorialGuide.powerSpikesVi
          .slice(0, 3)
          .map((s) => trimCleanNoEllipsis(s, 115)),
        proTipsVi: g.editorialGuide.proTipsVi
          .slice(0, 3)
          .map((s) => trimCleanNoEllipsis(s, 140)),
        mistakesVi: g.editorialGuide.mistakesVi
          .slice(0, 2)
          .map((s) => trimCleanNoEllipsis(s, 125)),
      },
      detailedCounters: g.detailedCounters.slice(0, 4).map((ct) => ({
        enemyId: ct.enemyId,
        difficultyVi: ct.difficultyVi,
        whyCounterVi: trimCleanNoEllipsis(ct.whyCounterVi, 140),
        howToPlayVi: trimCleanNoEllipsis(ct.howToPlayVi, 140),
      })),
      synergiesByLane: compactSynergies,
      counterItemsAgainstMe: g.counterItemsAgainstMe.slice(0, 3).map((grp) => ({
        groupVi: grp.groupVi,
        itemIds: grp.itemIds.slice(0, 5),
        tipVi: trimCleanNoEllipsis(grp.tipVi, 110),
      })),
      detailedPatches: g.detailedPatches.slice(0, 3).map((p) => ({
        patch: p.patch,
        changeType: p.changeType,
        changesVi: p.changesVi.slice(0, 2).map((c) => trimCleanNoEllipsis(c, 125)),
      })),
    };
  }

  return {
    ...data,
    guides: compacted,
  };
}
