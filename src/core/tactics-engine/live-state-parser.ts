import type { Champion, Item, ThreatTag } from '../types/index.ts';
import type { ItemVisualFingerprint } from '../types/scanner.ts';
import type {
  AutoThreatInference,
  GamePhaseId,
  ScannedPlayerStats,
} from '../types/tactics.ts';

export function parseMatchClockSeconds(raw: string | null | undefined): number | null {
  if (!raw) return null;
  // Chấp nhận 07:43, 7:43, 07.43, 07 43
  const m = raw.match(/\b(\d{1,2})\s*[:.;]\s*(\d{2})\b/);
  if (!m) return null;
  const mins = Number(m[1]);
  const secs = Number(m[2]);
  if (!Number.isFinite(mins) || !Number.isFinite(secs)) return null;
  if (mins < 0 || mins > 60 || secs < 0 || secs > 59) return null;
  return mins * 60 + secs;
}

export function formatClockFromSeconds(sec: number | null | undefined): string | null {
  if (typeof sec !== 'number' || !Number.isFinite(sec) || sec < 0) return null;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function determineGamePhase(
  matchTimeSec: number | null | undefined,
  avgLevel?: number | null,
  avgGold?: number | null,
): { phase: GamePhaseId; phaseLabelVi: string } {
  if (typeof matchTimeSec === 'number' && Number.isFinite(matchTimeSec) && matchTimeSec >= 0) {
    if (matchTimeSec < 450) {
      return { phase: 'early', phaseLabelVi: 'Đầu trận (Đi đường & Khiên trụ)' };
    }
    if (matchTimeSec < 840) {
      return { phase: 'mid', phaseLabelVi: 'Giữa trận (Xoay cánh & Mục tiêu lớn)' };
    }
    return { phase: 'late', phaseLabelVi: 'Cuối trận (Giao tranh tổng quyết định)' };
  }

  // Dự phòng thông minh nếu không đọc được đồng hồ: dựa trên cấp độ hoặc vàng trung bình
  if (typeof avgLevel === 'number' && Number.isFinite(avgLevel)) {
    if (avgLevel <= 7) return { phase: 'early', phaseLabelVi: 'Đầu trận (Ước lượng theo cấp)' };
    if (avgLevel <= 11) return { phase: 'mid', phaseLabelVi: 'Giữa trận (Ước lượng theo cấp)' };
    return { phase: 'late', phaseLabelVi: 'Cuối trận (Ước lượng theo cấp)' };
  }
  if (typeof avgGold === 'number' && Number.isFinite(avgGold)) {
    if (avgGold < 4500) return { phase: 'early', phaseLabelVi: 'Đầu trận (Ước lượng theo vàng)' };
    if (avgGold < 9500) return { phase: 'mid', phaseLabelVi: 'Giữa trận (Ước lượng theo vàng)' };
    return { phase: 'late', phaseLabelVi: 'Cuối trận (Ước lượng theo vàng)' };
  }

  return { phase: 'mid', phaseLabelVi: 'Giữa trận (Mặc định)' };
}

export function parseKdaString(
  raw: string | null | undefined,
): { kills: number; deaths: number; assists: number } | null {
  if (!raw) return null;
  const normalized = raw.replace(/[|lI\\]/g, '/');
  const m = normalized.match(/\b(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})\b/);
  if (!m) return null;
  const kills = Number(m[1]);
  const deaths = Number(m[2]);
  const assists = Number(m[3]);
  if (kills > 50 || deaths > 50 || assists > 60) return null;
  return { kills, deaths, assists };
}

export function parseGoldValue(raw: string | null | undefined): number | null {
  if (!raw) return null;
  // Loại bỏ mẫu KDA trước để tránh lấy nhầm chữ số từ KDA
  const cleaned = raw.replace(/\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{1,2}/g, ' ');
  // Bắt định dạng 6.248 / 6,248 / 12.450 hoặc 6248
  const grouped = cleaned.match(/\b(\d{1,2})[.,](\d{3})\b/);
  if (grouped) {
    const val = Number(`${grouped[1]}${grouped[2]}`);
    if (val >= 500 && val <= 40000) return val;
  }
  const plain = cleaned.match(/\b(\d{4,5})\b/);
  if (plain) {
    const val = Number(plain[1]);
    if (val >= 500 && val <= 40000) return val;
  }
  return null;
}

export function parseLevelValue(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const m = raw.match(/\b(\d{1,2})\b/);
  if (!m) return null;
  const lv = Number(m[1]);
  if (!Number.isFinite(lv) || lv < 1 || lv > 15) return null;
  return lv;
}

const KNOWN_HEAL_CHAMPS = new Set([
  'aatrox',
  'soraka',
  'drmundo',
  'warwick',
  'vladimir',
  'yuumi',
  'swain',
  'olaf',
  'fiora',
  'irelia',
  'nami',
  'sona',
  'seraphine',
  'volibear',
  'kayn',
  'masteryi',
  'tryndamere',
  'darius',
]);

const KNOWN_SHIELD_CHAMPS = new Set([
  'lulu',
  'karma',
  'janna',
  'lux',
  'seraphine',
  'sett',
  'shen',
  'nautilus',
  'thresh',
  'orianna',
  'morgana',
  'milio',
  'yuumi',
  'riven',
  'ambessa',
  'yasuo',
  'yone',
]);

const KNOWN_ITEM_THREAT_FALLBACKS: Readonly<Record<string, ThreatTag[]>> = {
  'rabadon-deathcap': ['heavy_burst'],
  'ludens-echo': ['heavy_burst'],
  'infinity-orb': ['heavy_burst'],
  'awakened-soulstealer': ['heavy_burst'],
  'lich-bane': ['heavy_burst'],
  'horizon-focus': ['heavy_burst'],
  'duskblade-of-draktharr': ['heavy_burst'],
  'youmuus-ghostblade': ['heavy_burst'],
  'eclipse': ['heavy_burst', 'heavy_shield'],
  'the-collector': ['heavy_burst', 'heavy_crit_as'],
  'malignance': ['heavy_burst'],
  'heartsteel': ['heavy_hp'],
  'warmogs-armor': ['heavy_hp'],
  'spirit-visage': ['heavy_mr', 'heavy_heal'],
  'force-of-nature': ['heavy_mr'],
  'maws-of-malmortius': ['heavy_mr', 'heavy_shield'],
  'steraks-gage': ['heavy_shield', 'heavy_hp'],
  'immortal-shieldbow': ['heavy_shield', 'heavy_heal', 'heavy_crit_as'],
  'thornmail': ['heavy_armor'],
  'randuins-omen': ['heavy_armor'],
  'frozen-heart': ['heavy_armor'],
  'bloodthirster': ['heavy_heal', 'heavy_crit_as'],
  'blade-of-the-ruined-king': ['heavy_heal', 'heavy_crit_as'],
  'riftmaker': ['heavy_heal'],
};

export function inferEnemyPlaystyleDirections(params: {
  enemyChampionIds: string[];
  enemyItemIds: string[];
  enemyPlayers?: ScannedPlayerStats[];
  champions: Champion[];
  items: Item[];
  itemFingerprints?: ItemVisualFingerprint[];
}): AutoThreatInference[] {
  const {
    enemyChampionIds,
    enemyItemIds,
    enemyPlayers = [],
    champions,
    items,
    itemFingerprints = [],
  } = params;

  const champMap = new Map(champions.map((c) => [c.id, c]));
  const itemMap = new Map(items.map((i) => [i.id, i]));
  const fpMap = new Map(itemFingerprints.map((fp) => [fp.itemId, fp]));

  const reasonsByThreat = new Map<ThreatTag, Set<string>>();
  const weightByThreat = new Map<ThreatTag, number>();

  const addEvidence = (threat: ThreatTag, reason: string, weight = 1) => {
    if (!reasonsByThreat.has(threat)) reasonsByThreat.set(threat, new Set());
    reasonsByThreat.get(threat)!.add(reason);
    weightByThreat.set(threat, (weightByThreat.get(threat) ?? 0) + weight);
  };

  // 1. Suy luận từ chất tướng địch
  let tankCount = 0;
  let ccCount = 0;
  let burstCount = 0;
  let critAdCount = 0;

  for (const cid of enemyChampionIds) {
    const c = champMap.get(cid);
    if (!c) continue;
    if (KNOWN_HEAL_CHAMPS.has(cid)) {
      addEvidence('heavy_heal', `${c.nameVi} (hồi máu/hút máu mạnh)`, 2);
    }
    if (KNOWN_SHIELD_CHAMPS.has(cid)) {
      addEvidence('heavy_shield', `${c.nameVi} (tạo lá chắn lớn)`, 1.5);
    }
    if (c.roles.includes('tank')) {
      tankCount += 1;
      addEvidence('heavy_armor', `${c.nameVi} (tướng Đỡ đòn)`, 1);
      addEvidence('heavy_hp', `${c.nameVi} (tướng trâu máu)`, 1);
    }
    if (c.tags.hasHardCC) ccCount += 1;
    if (c.tags.isBurst || c.roles.includes('assassin')) burstCount += 1;
    if (c.roles.includes('marksman') || cid === 'yasuo' || cid === 'yone' || cid === 'tryndamere') {
      critAdCount += 1;
    }
  }

  if (ccCount >= 2) {
    const names = enemyChampionIds
      .map((id) => champMap.get(id))
      .filter((c): c is Champion => Boolean(c?.tags.hasHardCC))
      .slice(0, 3)
      .map((c) => c.nameVi)
      .join(', ');
    addEvidence('heavy_cc', `Địch có ${ccCount} tướng khống chế cứng (${names})`, 2);
  }
  if (burstCount >= 2) {
    const names = enemyChampionIds
      .map((id) => champMap.get(id))
      .filter((c): c is Champion => Boolean(c && (c.tags.isBurst || c.roles.includes('assassin'))))
      .slice(0, 3)
      .map((c) => c.nameVi)
      .join(', ');
    addEvidence('heavy_burst', `Đội hình nhiều dồn sát thương (${names})`, 2);
  }
  if (critAdCount >= 2) {
    addEvidence('heavy_crit_as', `Địch có ${critAdCount} chủ lực đánh tay / chí mạng`, 1.5);
  }
  if (tankCount >= 2) {
    addEvidence('heavy_hp', `Địch có ${tankCount} tướng chống chịu tuyến đầu`, 1.5);
  }

  // 2. Suy luận trực tiếp từ trang bị địch đã mua (gồm cả giày & mảnh)
  const allEnemyItems = new Set<string>(enemyItemIds);
  for (const p of enemyPlayers) {
    for (const iid of p.itemIds) allEnemyItems.add(iid);
  }

  for (const iid of allEnemyItems) {
    const dictItem = itemMap.get(iid);
    const fpItem = fpMap.get(iid);
    const signals = dictItem?.enemyThreatSignals?.length
      ? dictItem.enemyThreatSignals
      : fpItem?.enemyThreatSignals?.length
        ? fpItem.enemyThreatSignals
        : KNOWN_ITEM_THREAT_FALLBACKS[iid] ?? [];
    const nameVi = dictItem?.nameVi ?? fpItem?.nameVi ?? iid;
    for (const t of signals) {
      addEvidence(t, `Đồ địch: ${nameVi}`, 2);
    }
  }

  // 3. Suy luận thêm từ Ngọc Siêu Cấp & Tướng địch đang xanh (Fed KDA / Vàng)
  for (const p of enemyPlayers) {
    const c = p.championId ? champMap.get(p.championId) : undefined;
    const cName = c?.nameVi ?? 'Tướng địch';
    const isFed = (p.kills ?? 0) >= 4 && (p.kills ?? 0) >= (p.deaths ?? 0) + 3;

    if (p.keystoneId === 'electrocute' || p.keystoneId === 'dark-harvest' || p.keystoneId === 'first-strike') {
      addEvidence('heavy_burst', `${cName} cầm ngọc dồn sát thương`, isFed ? 2 : 1);
    }
    if (p.keystoneId === 'lethal-tempo') {
      addEvidence('heavy_crit_as', `${cName} cầm Nhịp Độ Chết Người`, 1.5);
    }
    if (p.keystoneId === 'glacial-augment') {
      addEvidence('heavy_cc', `${cName} cầm Nâng Cấp Băng Giá`, 1.5);
    }
    if (p.keystoneId === 'grasp') {
      addEvidence('heavy_hp', `${cName} tích máu Quyền Năng Bất Diệt`, 1);
    }
    if (isFed && c) {
      if (c.tags.isBurst || c.damageType === 'magic') {
        addEvidence('heavy_burst', `${cName} đang rất xanh (${p.kills}/${p.deaths}/${p.assists})`, 2.5);
      } else if (c.roles.includes('marksman')) {
        addEvidence('heavy_crit_as', `${cName} đang rất xanh (${p.kills}/${p.deaths}/${p.assists})`, 2.5);
      }
    }
  }

  const results: AutoThreatInference[] = [];
  for (const [threat, reasons] of reasonsByThreat.entries()) {
    const weight = weightByThreat.get(threat) ?? 1;
    if (weight < 1.5) continue;
    results.push({
      threat,
      reasonsVi: Array.from(reasons).slice(0, 3),
      severity: weight >= 3 ? 'high' : 'medium',
    });
  }

  results.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'high' ? -1 : 1;
    return (weightByThreat.get(b.threat) ?? 0) - (weightByThreat.get(a.threat) ?? 0);
  });

  return results;
}
