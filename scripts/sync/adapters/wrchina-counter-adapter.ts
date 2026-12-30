import type { Champion, LaneId } from '../../../src/core/types/index.ts';

const UA = 'Mozilla/5.0 (compatible; HalodaeWR/1.0; +https://github.com/Halodae99)';

export interface WrChinaCounterEdge {
  /** Tướng bị counter (tướng chính của trang counter) */
  targetChampionId: string;
  /** Đối thủ counter (có tỉ lệ thắng `enemyWinRate` khi gặp targetChampionId) */
  counterChampionId: string;
  /** % tỉ lệ thắng thật của counterChampionId khi gặp targetChampionId */
  enemyWinRate: number;
  /** % tỉ lệ chọn thật của kèo */
  pickRate?: number;
  lane?: LaneId;
  /** Bậc rank ưu tiên thấp nhất tìm thấy (1=Kim Cương+ là mẫu lớn nhất) */
  rankBlock: number;
}

export interface WrChinaCounterFetchResult {
  fetchedCount: number;
  totalChampions: number;
  edges: WrChinaCounterEdge[];
  failedChampionIds: string[];
}

interface RawWrChinaCounterItem {
  id?: string | number;
  name?: string;
  win?: number | string;
  pick?: number | string;
}

interface RawWrChinaLaneBlock {
  pos?: string | number;
  pos_label?: string;
  counters?: RawWrChinaCounterItem[];
}

interface RawWrChinaCounterResponse {
  hero_id?: string | number;
  date?: string;
  blocks?: Record<string, RawWrChinaLaneBlock[]>;
}

function mapWrChinaPosToLane(pos?: string | number, label?: string): LaneId | undefined {
  const lbl = (label ?? '').toLowerCase();
  if (lbl.includes('mid')) return 'mid';
  if (lbl.includes('top') || lbl.includes('baron') || lbl.includes('solo')) return 'baron';
  if (lbl.includes('adc') || lbl.includes('dragon') || lbl.includes('bot') || lbl.includes('duo')) {
    return 'dragon';
  }
  if (lbl.includes('sup')) return 'support';
  if (lbl.includes('jun') || lbl.includes('jgl')) return 'jungle';

  const p = String(pos ?? '');
  if (p === '1') return 'mid';
  if (p === '2') return 'baron';
  if (p === '3') return 'dragon';
  if (p === '4') return 'support';
  if (p === '5') return 'jungle';
  return undefined;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 10000): Promise<RawWrChinaCounterResponse | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        return (await res.json()) as RawWrChinaCounterResponse;
      }
      if (res.status === 404) return null;
    } catch {
      clearTimeout(timer);
    }
    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 350));
    }
  }
  return null;
}

/**
 * Kéo TOÀN BỘ kèo khắc chế thật từ wrchina.gg/api/counter/<cnId> cho đủ 144/144 tướng.
 * Duyệt đủ CẢ 4 bậc rank (1..4) × mọi đường — TUYỆT ĐỐI không cắt giới hạn 12 kèo (A5 & M2).
 */
export async function fetchWrChinaCounterMatchups(
  champions: Champion[],
): Promise<WrChinaCounterFetchResult> {
  const cnIdToChamp = new Map<string, Champion>();
  for (const c of champions) {
    if (c.cnId) cnIdToChamp.set(String(c.cnId), c);
  }

  const edges: WrChinaCounterEdge[] = [];
  const failedChampionIds: string[] = [];
  let fetchedCount = 0;

  const CONCURRENCY = 8;
  for (let i = 0; i < champions.length; i += CONCURRENCY) {
    const batch = champions.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (champ) => {
        if (!champ.cnId) return { champ, data: null as RawWrChinaCounterResponse | null };
        const url = `https://wrchina.gg/api/counter/${encodeURIComponent(champ.cnId)}`;
        const data = await fetchJsonWithTimeout(url, 10000);
        return { champ, data };
      }),
    );

    for (const { champ, data } of results) {
      if (!data || !data.blocks) {
        failedChampionIds.push(champ.id);
        continue;
      }
      fetchedCount++;

      // Gộp tất cả 4 bậc rank (1=Kim Cương+, 2=Cao Thủ+, 3=Thách Đấu+, 4=Đỉnh Phong) × mọi đường.
      // Nếu cùng đối thủ xuất hiện ở nhiều bậc rank của tướng này, ưu tiên bậc 1 (mẫu lớn nhất),
      // nhưng giữ toàn bộ mọi đối thủ chỉ xuất hiện ở bậc 2 / 3 / 4!
      const bestByCounterId = new Map<string, WrChinaCounterEdge>();
      const rankKeys = Object.keys(data.blocks).sort((a, b) => Number(a) - Number(b));

      for (const rk of rankKeys) {
        const rankNum = Number(rk) || 9;
        const laneBlocks = data.blocks[rk];
        if (!Array.isArray(laneBlocks)) continue;

        for (const lb of laneBlocks) {
          const lane = mapWrChinaPosToLane(lb.pos, lb.pos_label);
          const list = Array.isArray(lb.counters) ? lb.counters : [];
          for (const item of list) {
            const otherCnId = String(item.id ?? '').trim();
            const otherChamp = cnIdToChamp.get(otherCnId);
            if (!otherChamp || otherChamp.id === champ.id) continue;

            const rawWin = Number(item.win);
            if (!Number.isFinite(rawWin) || rawWin <= 5 || rawWin >= 95) continue;
            const rawPick = Number(item.pick);
            const pickRate =
              Number.isFinite(rawPick) && rawPick >= 0
                ? Math.round(rawPick * 100) / 100
                : undefined;

            const existing = bestByCounterId.get(otherChamp.id);
            if (!existing || rankNum < existing.rankBlock) {
              bestByCounterId.set(otherChamp.id, {
                targetChampionId: champ.id,
                counterChampionId: otherChamp.id,
                enemyWinRate: Math.round(rawWin * 10) / 10,
                pickRate,
                lane,
                rankBlock: rankNum,
              });
            }
          }
        }
      }

      for (const edge of bestByCounterId.values()) {
        edges.push(edge);
      }
    }
  }

  return {
    fetchedCount,
    totalChampions: champions.length,
    edges,
    failedChampionIds,
  };
}
