import type {
  Champion,
  ChampionRole,
  Item,
  ItemUserClass,
  ThreatTag,
} from '../types/index.ts';

export interface CounterQuery {
  userChampion?: Champion | null;
  userRole?: ChampionRole | null;
  selectedThreats: ThreatTag[];
  enemyItemIds: string[];
}

export interface CounterItemRecommendation {
  item: Item;
  matchedThreats: ThreatTag[];
  priorityScore: number;
  reasonVi: string;
}

export interface CounterRecommendationResult {
  resolvedThreats: ThreatTag[];
  targetClasses: ItemUserClass[];
  recommendedItems: CounterItemRecommendation[];
  groupedByClass?: Partial<Record<ItemUserClass, CounterItemRecommendation[]>>;
  recommendedEnchants: CounterItemRecommendation[];
  tacticalTipsVi: string[];
}

const THREAT_LABEL_VI: Record<ThreatTag, string> = {
  heavy_heal: 'Địch hồi máu mạnh',
  heavy_armor: 'Địch lên nhiều giáp',
  heavy_mr: 'Địch lên nhiều kháng phép',
  heavy_burst: 'Địch sốc sát thương mạnh',
  heavy_shield: 'Địch nhiều lá chắn',
  heavy_cc: 'Địch nhiều khống chế cứng',
  heavy_crit_as: 'Địch bắn chí mạng / tốc đánh cao',
  heavy_hp: 'Địch trâu máu',
};

const THREAT_TIP_VI: Record<ThreatTag, string> = {
  heavy_heal: 'Ưu tiên mua mảnh Vết Thương Sâu (800 vàng) sớm ngay sau món 1 để bẻ gãy lượng hồi phục của địch.',
  heavy_armor: 'Hoàn thành món Xuyên Giáp % ở mốc món 2–3 để không bị tuyến đầu địch chặn đứng sát thương.',
  heavy_mr: 'Lên sớm Xuyên Kháng Phép hoặc đốt % máu để xuyên qua lớp kháng phép của địch.',
  heavy_burst: 'Lên sớm Phù Phép Đồng Hồ Cát hoặc món tạo khiên/hồi sinh và tránh đi lẻ không tầm nhìn.',
  heavy_shield: 'Lên món Phá Lá Chắn (Kiếm Ác Xà / Đinh Ba Hải Thần) để cắt tới 50% lớp khiên giao tranh.',
  heavy_cc: 'Chuẩn bị Phù Phép Khăn Giải Thuật và đợi địch xả khống chế lớn trước khi bước vào tầm đánh.',
  heavy_crit_as: 'Giảm tốc đánh và sát thương chí mạng bằng Giày Thép Gai / Khiên Băng Randuin, ép góc xạ thủ địch.',
  heavy_hp: 'Ưu tiên trang bị gây sát thương theo % máu tối đa thay vì chỉ lên sát thương phẳng.',
};

export function inferThreatsFromEnemyItems(
  enemyItemIds: string[],
  items: Item[],
): ThreatTag[] {
  const itemMap = new Map(items.map((i) => [i.id, i]));
  const threats = new Set<ThreatTag>();

  for (const id of enemyItemIds) {
    const item = itemMap.get(id);
    if (!item?.enemyThreatSignals) continue;
    for (const t of item.enemyThreatSignals) {
      threats.add(t);
    }
  }

  return Array.from(threats);
}

function resolveTargetClasses(
  userChampion?: Champion | null,
  userRole?: ChampionRole | null,
): { classes: ItemUserClass[]; isUnscoped: boolean } {
  if (userChampion) {
    const roles = userChampion.roles;
    if (roles.includes('marksman')) {
      return { classes: ['physical'], isUnscoped: false };
    }
    if (roles.includes('tank') && !roles.includes('marksman')) {
      const extra: ItemUserClass[] =
        userChampion.damageType === 'magic'
          ? ['magic']
          : userChampion.damageType === 'physical'
            ? ['physical']
            : [];
      return { classes: ['tank', ...extra], isUnscoped: false };
    }
    if (roles.includes('support')) {
      return {
        classes: userChampion.damageType === 'magic' ? ['support', 'magic'] : ['support', 'tank'],
        isUnscoped: false,
      };
    }
    if (userChampion.damageType === 'magic') {
      return { classes: ['magic'], isUnscoped: false };
    }
    if (userChampion.damageType === 'physical') {
      return { classes: ['physical'], isUnscoped: false };
    }
    return { classes: ['physical', 'magic'], isUnscoped: false };
  }

  if (userRole) {
    switch (userRole) {
      case 'marksman':
      case 'fighter':
      case 'assassin':
        return { classes: ['physical'], isUnscoped: false };
      case 'mage':
        return { classes: ['magic'], isUnscoped: false };
      case 'tank':
        return { classes: ['tank'], isUnscoped: false };
      case 'support':
        return { classes: ['support', 'magic', 'tank'], isUnscoped: false };
    }
  }

  return { classes: ['physical', 'magic', 'tank', 'support'], isUnscoped: true };
}

function scoreItemForThreats(
  item: Item,
  resolvedThreats: ThreatTag[],
  primaryClass?: ItemUserClass,
): CounterItemRecommendation | null {
  const matchedThreats = item.counterThreats.filter((t) => resolvedThreats.includes(t));
  if (matchedThreats.length === 0) return null;

  const classBonus = primaryClass && item.forClasses[0] === primaryClass ? 10 : 0;
  const tipBonus = item.counterTipVi ? 4 : 0;
  const priorityScore = matchedThreats.length * 40 + classBonus + tipBonus;

  const threatLabels = matchedThreats.map((t) => THREAT_LABEL_VI[t]).join(' + ');
  const reasonVi = item.counterTipVi
    ? `Khắc chế: ${threatLabels}. ${item.counterTipVi}`
    : `Giải quyết trực tiếp mối đe dọa: ${threatLabels}.`;

  return {
    item,
    matchedThreats,
    priorityScore,
    reasonVi,
  };
}

export function recommendInGameCounters(
  query: CounterQuery,
  items: Item[],
): CounterRecommendationResult {
  const inferred = inferThreatsFromEnemyItems(query.enemyItemIds, items);
  const resolvedThreats = Array.from(new Set([...query.selectedThreats, ...inferred]));
  const { classes: targetClasses, isUnscoped } = resolveTargetClasses(
    query.userChampion,
    query.userRole,
  );
  const primaryClass = isUnscoped ? undefined : targetClasses[0];

  // Spec 012 (H3): Khi chạy trên dữ liệu thật (có iconUrl), tự chặn mọi món thiếu iconUrl hợp lệ
  const hasRealIcons = items.some((i) => /^https?:\/\//.test(i.iconUrl ?? ''));
  const eligibleItems = hasRealIcons
    ? items.filter((i) => /^https?:\/\//.test(i.iconUrl ?? ''))
    : items;

  const completedItems = eligibleItems.filter((i) => i.category === 'completed');
  const enchantItems = eligibleItems.filter((i) => i.category === 'enchant');

  const recommendedItems = completedItems
    .filter((item) => item.forClasses.some((c) => targetClasses.includes(c)))
    .map((item) => scoreItemForThreats(item, resolvedThreats, primaryClass))
    .filter((rec): rec is CounterItemRecommendation => rec !== null)
    .sort((a, b) => {
      if (b.matchedThreats.length !== a.matchedThreats.length) {
        return b.matchedThreats.length - a.matchedThreats.length;
      }
      return b.priorityScore - a.priorityScore;
    });

  const recommendedEnchants = enchantItems
    .map((item) => scoreItemForThreats(item, resolvedThreats))
    .filter((rec): rec is CounterItemRecommendation => rec !== null)
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const tacticalTipsVi = resolvedThreats.slice(0, 4).map((t) => THREAT_TIP_VI[t]);

  let groupedByClass: Partial<Record<ItemUserClass, CounterItemRecommendation[]>> | undefined;
  if (isUnscoped) {
    groupedByClass = {
      physical: recommendedItems.filter((r) => r.item.forClasses.includes('physical')),
      magic: recommendedItems.filter((r) => r.item.forClasses.includes('magic')),
      tank: recommendedItems.filter((r) => r.item.forClasses.includes('tank')),
      support: recommendedItems.filter((r) => r.item.forClasses.includes('support')),
    };
  }

  return {
    resolvedThreats,
    targetClasses,
    recommendedItems,
    ...(groupedByClass ? { groupedByClass } : {}),
    recommendedEnchants,
    tacticalTipsVi,
  };
}
