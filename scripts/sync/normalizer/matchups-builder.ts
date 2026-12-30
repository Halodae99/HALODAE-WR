import type {
  BuildsWrMetaData,
  Champion,
  LaneId,
} from '../../../src/core/types/index.ts';
import type {
  ChampionMatchupIntel,
  MatchupEntry,
  MatchupsData,
  MatchupSourceId,
  SynergyEntry,
  SynergyTierId,
} from '../../../src/core/types/matchups.ts';
import { cleanRiotSkillTextVi } from '../../../src/core/guide-engine/index.ts';
import { containsChineseCharacters } from '../../../src/core/search/index.ts';
import type { RiotChampionDetailVi } from '../adapters/ddragon-detail-adapter.ts';
import type { WrChinaCounterFetchResult } from '../adapters/wrchina-counter-adapter.ts';

const SYNERGY_TIER_RANK: Record<SynergyTierId, number> = {
  ideal: 4,
  strong: 3,
  ok: 2,
  low: 1,
};

function sanitizeTipVi(raw: string): string | null {
  const cleaned = cleanRiotSkillTextVi(raw);
  if (!cleaned || cleaned.length < 15) return null;
  if (containsChineseCharacters(cleaned)) return null;
  return cleaned;
}

function buildFallbackAllyTipsVi(champ: Champion): string[] {
  const tips: string[] = [];
  if (champ.tags.isBurst) {
    tips.push(
      `Tận dụng nhịp hồi chiêu của ${champ.nameVi} để rình góc khuất tầm nhìn và dồn sát thương chủ lực máu giấy bên địch.`,
    );
  } else if (champ.tags.isFrontline) {
    tips.push(
      `Đứng tuyến đầu tạo khoảng trống và hứng sát thương đầu giao tranh cho chủ lực tuyến sau cùng ${champ.nameVi}.`,
    );
  } else {
    tips.push(
      `Giữ vị trí an toàn sau tuyến đầu để ${champ.nameVi} xả tối đa lượng sát thương ổn định suốt giao tranh.`,
    );
  }
  if (champ.tags.hasHardCC) {
    tips.push(
      `Không xả bừa kỹ năng khống chế của ${champ.nameVi} lên lính — giữ lại để ngắt chiêu hoặc khóa chân mục tiêu lao vào.`,
    );
  }
  return tips;
}

function buildFallbackEnemyTipsVi(champ: Champion): string[] {
  const tips: string[] = [];
  if (champ.tags.isBurst) {
    tips.push(
      `Kiểm soát tầm nhìn bụi cỏ và lên sớm Đồng Hồ Cát hoặc đồ kháng tương ứng để không bị ${champ.nameVi} sốc sát thương bất ngờ.`,
    );
  } else if (champ.tags.isFrontline) {
    tips.push(
      `Tránh dồn hết chiêu quan trọng vào ${champ.nameVi} khi chưa có Xuyên Giáp / Xuyên Kháng Phép — hãy ưu tiên thả diều và nhắm chủ lực phía sau.`,
    );
  } else {
    tips.push(
      `Ép góc ngay khi ${champ.nameVi} vừa xả chiêu quan trọng hoặc chiêu phòng thủ để lấy lợi thế trao đổi máu.`,
    );
  }
  if (champ.tags.hasHealOrShield) {
    tips.push(
      `Cân nhắc lên sớm mảnh Vết Thương Sâu hoặc Phá Lá Chắn để bóp nghẹt khả năng hồi phục và chống chịu của ${champ.nameVi}.`,
    );
  }
  return tips;
}

interface PairWrChinaStats {
  /** % thắng của A khi gặp B */
  winRateA: number;
  pickRate?: number;
  lane?: LaneId;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Xây dựng bổ sung tối đa đủ 3 đồng minh tương thích bộ chiêu thật (chỉ dùng cho tướng mới ra
 * nếu sau khi đảo chiều WR-Meta vẫn < 3 đồng minh — M5 & A4).
 */
function buildKitSynergyFallbacks(
  champ: Champion,
  allChampions: Champion[],
  existingIds: Set<string>,
  needed: number,
): SynergyEntry[] {
  if (needed <= 0) return [];
  const primaryLane = champ.primaryLanes[0] ?? 'mid';

  const scored: Array<{ other: Champion; score: number; noteVi: string }> = [];
  for (const other of allChampions) {
    if (other.id === champ.id || existingIds.has(other.id)) continue;
    // Ưu tiên đồng minh khác đường (VD: Mid + Rừng, AD + Hỗ Trợ, Baron + Rừng)
    const sameOnlyLane =
      other.primaryLanes.length === 1 && other.primaryLanes[0] === primaryLane;
    if (sameOnlyLane) continue;

    let score = 0;
    const reasons: string[] = [];

    // Cặp Đường Rồng + Hỗ Trợ
    if (
      (primaryLane === 'dragon' && other.primaryLanes.includes('support')) ||
      (primaryLane === 'support' && other.primaryLanes.includes('dragon'))
    ) {
      score += 35;
      reasons.push('cặp đôi đường Rồng phối hợp trực tiếp từ cấp 1');
    }
    // Cặp Đường Giữa / Baron + Đi Rừng
    if (
      (primaryLane !== 'jungle' && other.primaryLanes.includes('jungle')) ||
      (primaryLane === 'jungle' && !other.primaryLanes.includes('jungle'))
    ) {
      score += 22;
    }

    // Bổ trợ khống chế + dồn sát thương
    if (champ.tags.isBurst && other.tags.hasHardCC) {
      score += 24;
      reasons.push(`${other.nameVi} giữ chân cứng giúp ${champ.nameVi} xả trọn combo chuẩn xác`);
    } else if (champ.tags.hasHardCC && other.tags.isBurst) {
      score += 24;
      reasons.push(`${champ.nameVi} khóa mục tiêu mở góc cho ${other.nameVi} dồn sát thương`);
    }

    // Bổ trợ bảo kê / hồi máu cho chủ lực gánh về sau
    if ((champ.tags.isScaling || champ.roles.includes('marksman')) && other.tags.hasHealOrShield) {
      score += 22;
      reasons.push(`${other.nameVi} bảo kê khiên/máu giúp ${champ.nameVi} xả sát thương an toàn`);
    } else if (champ.tags.hasHealOrShield && (other.tags.isScaling || other.roles.includes('marksman'))) {
      score += 22;
      reasons.push(`${champ.nameVi} bảo kê giúp ${other.nameVi} tự tin gánh giao tranh cuối trận`);
    }

    // Mở giao tranh + chống chịu tuyến đầu
    if (!champ.tags.isFrontline && other.tags.isFrontline && other.tags.hasEngage) {
      score += 18;
      reasons.push(`${other.nameVi} mở giao tranh tuyến đầu tạo khoảng trống đẹp`);
    } else if (champ.tags.isFrontline && other.tags.isScaling) {
      score += 16;
      reasons.push(`${champ.nameVi} che chắn tuyến đầu cho ${other.nameVi} bắn tự do`);
    }

    // Đa dạng loại sát thương (Phép + Vật lý)
    if (
      (champ.damageType === 'magic' && other.damageType === 'physical') ||
      (champ.damageType === 'physical' && other.damageType === 'magic')
    ) {
      score += 10;
    }

    if (score > 0) {
      scored.push({
        other,
        score,
        noteVi:
          reasons[0] ??
          `Bộ chiêu ${champ.nameVi} và ${other.nameVi} bổ trợ tốt cả khống chế lẫn sát thương.`,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.other.id.localeCompare(b.other.id));
  return scored.slice(0, needed).map((s) => ({
    championId: s.other.id,
    tier: 'ok',
    source: 'kit_synergy',
    noteVi: s.noteVi,
  }));
}

/**
 * Hợp nhất TOÀN BỘ kèo khắc chế thật & đồng minh hợp rơ thật cho đủ 144/144 tướng -> public/data/matchups.json
 * - WRChina (/api/counter/<cnId> đủ 4 bậc rank × mọi đường + đảo chiều 2 chiều 144 tướng)
 * - WR-Meta (toàn bộ minor + even + major/extreme + synergies đảo chiều 144 tướng, 0 cắt 6/12!)
 * - Riot Data Dragon vi_VN + Norra (allyTipsVi & enemyTipsVi thật 144/144 tướng)
 */
export function buildMatchupsDataset(params: {
  patch: string;
  champions: Champion[];
  builds: BuildsWrMetaData;
  wrChinaCounters: WrChinaCounterFetchResult;
  riotDetails: Record<string, RiotChampionDetailVi>;
  previous?: MatchupsData | null;
}): MatchupsData {
  const { patch, champions, builds, wrChinaCounters, riotDetails, previous } = params;
  const nowIso = new Date().toISOString();
  const validChampIds = new Set(champions.map((c) => c.id));
  const failedSet = new Set(wrChinaCounters.failedChampionIds);

  // 1. Xây ma trận cặp WRChina đối xứng tuyệt đối (key chuẩn hóa "a|b" với a < b)
  // Mỗi cặp lưu mảng ghi nhận winRate của a trước b để khử mâu thuẫn khi cả A và B cùng xuất hiện trên API.
  const pairObservations = new Map<
    string,
    Array<{ winA: number; pickRate?: number; lane?: LaneId; rankBlock: number }>
  >();

  const addObservation = (
    champA: string,
    champB: string,
    winRateOfA: number,
    pickRate: number | undefined,
    lane: LaneId | undefined,
    rankBlock: number,
  ) => {
    if (champA === champB || !validChampIds.has(champA) || !validChampIds.has(champB)) return;
    const [first, second] = champA < champB ? [champA, champB] : [champB, champA];
    const winFirst = champA < champB ? winRateOfA : round1(100 - winRateOfA);
    const key = `${first}|${second}`;
    const list = pairObservations.get(key) ?? [];
    list.push({ winA: winFirst, pickRate, lane, rankBlock });
    pairObservations.set(key, list);
  };

  for (const edge of wrChinaCounters.edges) {
    // edge.counterChampionId có tỉ lệ thắng `edge.enemyWinRate` trước `edge.targetChampionId`
    addObservation(
      edge.counterChampionId,
      edge.targetChampionId,
      edge.enemyWinRate,
      edge.pickRate,
      edge.lane,
      edge.rankBlock,
    );
  }

  // M1: Nếu 1 tướng bị lỗi mạng tạm thời trên WRChina, kế thừa các cạnh có `wrchina` từ matchups.json cũ
  if (previous && failedSet.size > 0) {
    for (const fid of failedSet) {
      const oldIntel = previous.champions[fid];
      if (!oldIntel) continue;
      for (const e of [...oldIntel.strongAgainst, ...oldIntel.weakAgainst, ...oldIntel.evenMatchups]) {
        if (typeof e.winRate === 'number' && e.sources.includes('wrchina')) {
          addObservation(fid, e.championId, e.winRate, e.pickRate, e.lane, 5);
        }
      }
    }
  }

  // Tính kết quả đối xứng cuối cùng cho từng cặp (A, B) có số liệu WRChina
  const wrChinaByChamp = new Map<string, Map<string, PairWrChinaStats>>();
  for (const c of champions) wrChinaByChamp.set(c.id, new Map());

  for (const [key, obs] of pairObservations.entries()) {
    const [first, second] = key.split('|');
    // Ưu tiên các quan sát ở bậc rank tốt nhất (minRankBlock)
    const minRank = Math.min(...obs.map((o) => o.rankBlock));
    const bestObs = obs.filter((o) => o.rankBlock === minRank);
    const avgWinFirst = round1(
      bestObs.reduce((s, o) => s + o.winA, 0) / bestObs.length,
    );
    const avgWinSecond = round1(100 - avgWinFirst);
    const pickObs = bestObs.find((o) => o.pickRate !== undefined);
    const laneObs = bestObs.find((o) => o.lane !== undefined);

    wrChinaByChamp.get(first)!.set(second, {
      winRateA: avgWinFirst,
      pickRate: pickObs?.pickRate,
      lane: laneObs?.lane,
    });
    wrChinaByChamp.get(second)!.set(first, {
      winRateA: avgWinSecond,
      pickRate: pickObs?.pickRate,
      lane: laneObs?.lane,
    });
  }

  // 2. Gom toàn bộ dữ liệu WR-Meta (strong, weak, even) + đảo chiều toàn cục `even` & `synergies`
  const wmStrong = new Map<string, Set<string>>();
  const wmWeak = new Map<string, Set<string>>();
  const wmEven = new Map<string, Set<string>>();
  const synMapByChamp = new Map<string, Map<string, SynergyEntry>>();

  for (const c of champions) {
    wmStrong.set(c.id, new Set());
    wmWeak.set(c.id, new Set());
    wmEven.set(c.id, new Set());
    synMapByChamp.set(c.id, new Map());
  }

  const upsertSynergy = (
    ownerId: string,
    allyId: string,
    tier: SynergyTierId,
    source: SynergyEntry['source'],
  ) => {
    if (ownerId === allyId || !validChampIds.has(ownerId) || !validChampIds.has(allyId)) return;
    const map = synMapByChamp.get(ownerId)!;
    const prev = map.get(allyId);
    if (!prev) {
      map.set(allyId, { championId: allyId, tier, source });
      return;
    }
    // Ưu tiên tier cao hơn; nếu ngang tier thì ưu tiên nguồn trực tiếp wrmeta > wrmeta_reverse
    const prevRank = SYNERGY_TIER_RANK[prev.tier];
    const nextRank = SYNERGY_TIER_RANK[tier];
    if (
      nextRank > prevRank ||
      (nextRank === prevRank && source === 'wrmeta' && prev.source !== 'wrmeta')
    ) {
      map.set(allyId, { championId: allyId, tier, source });
    }
  };

  for (const c of champions) {
    const b = builds.builds[c.id];
    if (!b) continue;

    for (const sId of b.strongAgainstIds ?? []) {
      if (sId !== c.id && validChampIds.has(sId)) {
        wmStrong.get(c.id)!.add(sId);
        wmWeak.get(sId)!.add(c.id);
      }
    }
    for (const wId of b.weakAgainstIds ?? []) {
      if (wId !== c.id && validChampIds.has(wId)) {
        wmWeak.get(c.id)!.add(wId);
        wmStrong.get(wId)!.add(c.id);
      }
    }
    for (const eId of b.evenAgainstIds ?? []) {
      if (eId !== c.id && validChampIds.has(eId)) {
        wmEven.get(c.id)!.add(eId);
        wmEven.get(eId)!.add(c.id);
      }
    }

    const tiers = b.synergyTiers ?? {};
    for (const synId of b.synergyIds ?? []) {
      const tier: SynergyTierId = tiers[synId] ?? 'ok';
      upsertSynergy(c.id, synId, tier, 'wrmeta');
      upsertSynergy(synId, c.id, tier, 'wrmeta_reverse');
    }
  }

  // Khử xung đột nội bộ WR-Meta (1 cặp không nằm cả strong và weak; strong/weak ưu tiên hơn even)
  for (const c of champions) {
    const sSet = wmStrong.get(c.id)!;
    const wSet = wmWeak.get(c.id)!;
    const eSet = wmEven.get(c.id)!;
    for (const id of Array.from(sSet)) {
      if (wSet.has(id)) {
        sSet.delete(id);
        wSet.delete(id);
        eSet.add(id);
      } else {
        eSet.delete(id);
      }
    }
    for (const id of Array.from(wSet)) {
      eSet.delete(id);
    }
  }

  // 3. Hợp nhất cuối cùng cho từng tướng trong đủ 144/144 tướng (M3: 0 xung đột, 0 cắt 6/12!)
  const resultChampions: Record<string, ChampionMatchupIntel> = {};

  for (const champ of champions) {
    const cnPairs = wrChinaByChamp.get(champ.id)!;
    const sWm = wmStrong.get(champ.id)!;
    const wWm = wmWeak.get(champ.id)!;
    const eWm = wmEven.get(champ.id)!;

    const allOppIds = new Set<string>([
      ...cnPairs.keys(),
      ...sWm,
      ...wWm,
      ...eWm,
    ]);
    allOppIds.delete(champ.id);

    const strongAgainst: MatchupEntry[] = [];
    const weakAgainst: MatchupEntry[] = [];
    const evenMatchups: MatchupEntry[] = [];

    for (const oppId of allOppIds) {
      const cn = cnPairs.get(oppId);
      const inWmStrong = sWm.has(oppId);
      const inWmWeak = wWm.has(oppId);
      const inWmEven = eWm.has(oppId);

      if (cn) {
        // M3: Khi WRChina có % thắng thật, phân nhóm 100% theo % thật để không bao giờ mâu thuẫn
        const sources: MatchupSourceId[] = ['wrchina'];
        if (
          (cn.winRateA > 50.5 && inWmStrong) ||
          (cn.winRateA < 49.5 && inWmWeak) ||
          (cn.winRateA >= 49.5 && cn.winRateA <= 50.5 && inWmEven)
        ) {
          sources.push('wrmeta');
        }
        const entry: MatchupEntry = {
          championId: oppId,
          winRate: cn.winRateA,
          ...(cn.pickRate !== undefined ? { pickRate: cn.pickRate } : {}),
          ...(cn.lane ? { lane: cn.lane } : {}),
          sources,
        };
        if (cn.winRateA > 50.5) strongAgainst.push(entry);
        else if (cn.winRateA < 49.5) weakAgainst.push(entry);
        else evenMatchups.push(entry);
      } else {
        const entry: MatchupEntry = {
          championId: oppId,
          sources: ['wrmeta'],
        };
        if (inWmStrong) strongAgainst.push(entry);
        else if (inWmWeak) weakAgainst.push(entry);
        else if (inWmEven) evenMatchups.push(entry);
      }
    }

    // Sắp xếp khoa học: có % thật đứng trước, mạnh nhất (winRate cao nhất) ở đầu strong,
    // khó nhất (winRate thấp nhất) ở đầu weak!
    strongAgainst.sort((a, b) => {
      const wa = a.winRate ?? 50.6;
      const wb = b.winRate ?? 50.6;
      if (a.winRate !== undefined && b.winRate === undefined) return -1;
      if (a.winRate === undefined && b.winRate !== undefined) return 1;
      return wb - wa || a.championId.localeCompare(b.championId);
    });

    weakAgainst.sort((a, b) => {
      const wa = a.winRate ?? 49.4;
      const wb = b.winRate ?? 49.4;
      if (a.winRate !== undefined && b.winRate === undefined) return -1;
      if (a.winRate === undefined && b.winRate !== undefined) return 1;
      return wa - wb || a.championId.localeCompare(b.championId);
    });

    evenMatchups.sort((a, b) => {
      if (a.winRate !== undefined && b.winRate === undefined) return -1;
      if (a.winRate === undefined && b.winRate !== undefined) return 1;
      const da = Math.abs((a.winRate ?? 50) - 50);
      const db = Math.abs((b.winRate ?? 50) - 50);
      return da - db || a.championId.localeCompare(b.championId);
    });

    // Đồng minh hợp rơ: giữ TẤT CẢ đồng minh thật từ WR-Meta + đảo chiều; bổ sung kit_synergy nếu < 3 (M5)
    const synMap = synMapByChamp.get(champ.id)!;
    const synergies = Array.from(synMap.values()).sort((a, b) => {
      const diff = SYNERGY_TIER_RANK[b.tier] - SYNERGY_TIER_RANK[a.tier];
      if (diff !== 0) return diff;
      if (a.source === 'wrmeta' && b.source !== 'wrmeta') return -1;
      if (a.source !== 'wrmeta' && b.source === 'wrmeta') return 1;
      return a.championId.localeCompare(b.championId);
    });

    if (synergies.length < 3) {
      const fallbacks = buildKitSynergyFallbacks(
        champ,
        champions,
        new Set(synergies.map((s) => s.championId)),
        3 - synergies.length,
      );
      synergies.push(...fallbacks);
    }

    // Mẹo chơi & mẹo khắc chế tiếng Việt thật 100% từ Riot Data Dragon vi_VN (+ Norra)
    const dd = riotDetails[champ.id];
    const allyTipsVi = (dd?.allyTipsVi ?? [])
      .map(sanitizeTipVi)
      .filter((x): x is string => Boolean(x));
    const enemyTipsVi = (dd?.enemyTipsVi ?? [])
      .map(sanitizeTipVi)
      .filter((x): x is string => Boolean(x));

    const prevIntel = previous?.champions[champ.id];
    const finalAllyTips =
      allyTipsVi.length > 0
        ? allyTipsVi
        : prevIntel?.allyTipsVi?.length
          ? prevIntel.allyTipsVi
          : buildFallbackAllyTipsVi(champ);
    const finalEnemyTips =
      enemyTipsVi.length > 0
        ? enemyTipsVi
        : prevIntel?.enemyTipsVi?.length
          ? prevIntel.enemyTipsVi
          : buildFallbackEnemyTipsVi(champ);

    resultChampions[champ.id] = {
      championId: champ.id,
      strongAgainst,
      weakAgainst,
      evenMatchups,
      synergies,
      allyTipsVi: finalAllyTips,
      enemyTipsVi: finalEnemyTips,
      wrMetaUrl: builds.builds[champ.id]?.sourceUrl,
    };
  }

  return {
    patch,
    updatedAt: nowIso,
    champions: resultChampions,
  };
}
