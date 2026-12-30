import type {
  Champion,
  DictionaryData,
  Item,
  LaneId,
  Rune,
  SummonerSpell,
} from '../types/index.ts';

export type RandomMode = 'fun' | 'playable';

export interface RandomBuildResult {
  mode: RandomMode;
  champion: Champion;
  lane: LaneId;
  spells: [SummonerSpell, SummonerSpell];
  keystone: Rune;
  primaryRunes: [Rune, Rune, Rune];
  secondaryRune: Rune;
  boots: Item;
  enchant: Item;
  items: [Item, Item, Item, Item, Item];
  warningsVi: string[];
  allLockedNoticeVi?: string;
}

export interface RandomLockState {
  champion?: boolean;
  lane?: boolean;
  spells?: boolean;
  runes?: boolean;
  boots?: boolean;
  enchant?: boolean;
  itemSlots?: [boolean, boolean, boolean, boolean, boolean];
}

const ALL_LANES: LaneId[] = ['baron', 'jungle', 'mid', 'dragon', 'support'];

function pickRandom<T>(arr: T[], rng: () => number): T {
  const idx = Math.floor(rng() * arr.length) % arr.length;
  return arr[idx];
}

function isAllLocked(locks?: RandomLockState): boolean {
  if (!locks) return false;
  const slotsLocked =
    Array.isArray(locks.itemSlots) &&
    locks.itemSlots.length === 5 &&
    locks.itemSlots.every(Boolean);
  return Boolean(
    locks.champion &&
      locks.lane &&
      locks.spells &&
      locks.runes &&
      locks.boots &&
      locks.enchant &&
      slotsLocked,
  );
}

export function rollRandomBuild(params: {
  dictionary: DictionaryData;
  mode: RandomMode;
  previous?: RandomBuildResult | null;
  locks?: RandomLockState;
  rng?: () => number;
}): RandomBuildResult {
  const { dictionary, mode, previous = null, locks = {}, rng = Math.random } = params;
  const warningsVi: string[] = [];

  if (previous && isAllLocked(locks)) {
    return {
      ...previous,
      mode,
      allLockedNoticeVi:
        'Bạn đang khóa toàn bộ mục — hãy mở khóa ít nhất 1 mục để quay lại.',
    };
  }

  // 1. Champion
  const champion =
    locks.champion && previous
      ? previous.champion
      : pickRandom(dictionary.champions, rng);

  // 2. Lane
  const lane: LaneId =
    locks.lane && previous
      ? previous.lane
      : mode === 'playable' && champion.primaryLanes.length > 0 && rng() < 0.7
        ? pickRandom(champion.primaryLanes, rng)
        : pickRandom(ALL_LANES, rng);

  // 3. Summoner Spells (2 distinct; Jungle in playable mode requires Smite unless user hand-locked)
  let spells: [SummonerSpell, SummonerSpell];
  if (locks.spells && previous) {
    spells = previous.spells;
    if (mode === 'playable' && lane === 'jungle' && !spells.some((s) => s.isSmite)) {
      warningsVi.push(
        'Lưu ý: Bạn đang khóa 2 phép không có Trừng Phạt cho vị trí Đi Rừng.',
      );
    }
  } else {
    const smite = dictionary.spells.find((s) => s.isSmite);
    const nonSmite = dictionary.spells.filter((s) => !s.isSmite);
    if (mode === 'playable' && lane === 'jungle' && smite) {
      const other = pickRandom(nonSmite, rng);
      spells = [other, smite];
    } else {
      const pool = mode === 'playable' && lane !== 'jungle' && nonSmite.length >= 2
        ? nonSmite
        : dictionary.spells;
      const first = pickRandom(pool, rng);
      const secondPool = pool.filter((s) => s.id !== first.id);
      const second = pickRandom(secondPool, rng);
      spells = [first, second];
    }
  }

  // 4. Runes (1 Keystone + 3 Primary slots same tree + 1 Secondary from different tree)
  let keystone: Rune;
  let primaryRunes: [Rune, Rune, Rune];
  let secondaryRune: Rune;

  if (locks.runes && previous) {
    keystone = previous.keystone;
    primaryRunes = previous.primaryRunes;
    secondaryRune = previous.secondaryRune;
  } else {
    const keystones = dictionary.runes.filter((r) => r.slot === 'keystone');
    keystone = pickRandom(keystones, rng);

    const trees = ['domination', 'precision', 'resolve', 'inspiration'] as const;
    const validTrees = trees.filter((t) => {
      const byTree = dictionary.runes.filter((r) => r.tree === t);
      return (
        byTree.some((r) => r.slot === 'primary_1') &&
        byTree.some((r) => r.slot === 'primary_2') &&
        byTree.some((r) => r.slot === 'primary_3')
      );
    });
    const chosenTree = pickRandom([...validTrees], rng);
    const p1 = pickRandom(
      dictionary.runes.filter((r) => r.tree === chosenTree && r.slot === 'primary_1'),
      rng,
    );
    const p2 = pickRandom(
      dictionary.runes.filter((r) => r.tree === chosenTree && r.slot === 'primary_2'),
      rng,
    );
    const p3 = pickRandom(
      dictionary.runes.filter((r) => r.tree === chosenTree && r.slot === 'primary_3'),
      rng,
    );
    primaryRunes = [p1, p2, p3];

    const secondaryPool = dictionary.runes.filter(
      (r) => r.slot !== 'keystone' && r.tree !== chosenTree,
    );
    secondaryRune = pickRandom(secondaryPool, rng);
  }

  // Spec 012 (H3): Khi chạy trên dữ liệu thật (có iconUrl), chỉ quay trong nhóm đồ có ảnh thật hợp lệ
  const hasRealIcons = dictionary.items.some((i) => /^https?:\/\//.test(i.iconUrl ?? ''));
  const eligibleItems = hasRealIcons
    ? dictionary.items.filter((i) => /^https?:\/\//.test(i.iconUrl ?? ''))
    : dictionary.items;

  // 5. Boots & Enchant
  const bootsPool = eligibleItems.filter((i) => i.category === 'boots');
  const enchantPool = eligibleItems.filter((i) => i.category === 'enchant');
  const boots = locks.boots && previous ? previous.boots : pickRandom(bootsPool, rng);
  const enchant = locks.enchant && previous ? previous.enchant : pickRandom(enchantPool, rng);

  // 6. 5 Completed Items (respect locks + uniquePassiveGroups + mana check in playable mode)
  const completedPool = eligibleItems.filter((i) => i.category === 'completed');
  const itemSlotsLock = locks.itemSlots ?? [false, false, false, false, false];
  const resultItems: (Item | null)[] = [null, null, null, null, null];
  const usedIds = new Set<string>();
  const usedPassiveGroups = new Set<string>();

  for (let i = 0; i < 5; i++) {
    if (itemSlotsLock[i] && previous) {
      const lockedItem = previous.items[i];
      resultItems[i] = lockedItem;
      usedIds.add(lockedItem.id);
      for (const g of lockedItem.uniquePassiveGroups) {
        usedPassiveGroups.add(g);
      }
    }
  }

  for (let i = 0; i < 5; i++) {
    if (resultItems[i]) continue;

    let candidates = completedPool.filter((it) => !usedIds.has(it.id));

    if (mode === 'playable') {
      const playableCandidates = candidates.filter((it) => {
        if (!champion.usesMana && it.grantsManaOnly) return false;
        const hasPassiveConflict = it.uniquePassiveGroups.some((g) =>
          usedPassiveGroups.has(g),
        );
        return !hasPassiveConflict;
      });
      if (playableCandidates.length > 0) {
        candidates = playableCandidates;
      }
    }

    const picked = pickRandom(candidates, rng);
    resultItems[i] = picked;
    usedIds.add(picked.id);
    for (const g of picked.uniquePassiveGroups) {
      usedPassiveGroups.add(g);
    }
  }

  return {
    mode,
    champion,
    lane,
    spells,
    keystone,
    primaryRunes,
    secondaryRune,
    boots,
    enchant,
    items: resultItems as [Item, Item, Item, Item, Item],
    warningsVi,
  };
}
