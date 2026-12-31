import type {
  BuildsWrMetaData,
  DictionaryData,
  MechanicsWikiData,
  MetaCnData,
  MetaSnapshot,
  QuickGuidesData,
  SourceSyncRecord,
  SyncStatusData,
} from '../../src/core/types/index.ts';
import { buildQuickGuidesForAllChampions } from '../../src/core/guide-engine/index.ts';
import { preserveCleanMediaUrls } from './adapters/wrmeta-media-catalog.ts';

export interface SyncAdapterBundle {
  fetchCn: () => Promise<{ dictionary: DictionaryData; metaCn: MetaCnData }>;
  fetchWrMeta: (dictionary: DictionaryData) => Promise<BuildsWrMetaData>;
  fetchWiki: (dictionary: DictionaryData) => Promise<MechanicsWikiData>;
}

export interface ExistingDataBundle {
  dictionary: DictionaryData | null;
  metaCn: MetaCnData | null;
  builds: BuildsWrMetaData | null;
  mechanics: MechanicsWikiData | null;
  quickGuides: QuickGuidesData | null;
  syncStatus: SyncStatusData | null;
}

export interface SyncExecutionResult {
  dictionary: DictionaryData;
  metaCn: MetaCnData;
  builds: BuildsWrMetaData;
  mechanics: MechanicsWikiData;
  quickGuides: QuickGuidesData;
  syncStatus: SyncStatusData;
}

const MAX_SNAPSHOT_DAYS = 30;

function mergeSnapshotHistory(
  previousHistory: MetaSnapshot[],
  incoming: MetaCnData,
): MetaSnapshot[] {
  const byDate = new Map<string, MetaSnapshot>();
  for (const snap of previousHistory) {
    byDate.set(snap.date, snap);
  }
  for (const snap of incoming.history) {
    byDate.set(snap.date, snap);
  }
  if (incoming.latestDate && incoming.rows.length > 0) {
    byDate.set(incoming.latestDate, {
      date: incoming.latestDate,
      patch: incoming.patch,
      rows: incoming.rows,
    });
  }
  return Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-MAX_SNAPSHOT_DAYS);
}

function emptyDictionary(nowIso: string): DictionaryData {
  return {
    patch: '6.0',
    updatedAt: nowIso,
    champions: [],
    items: [],
    runes: [],
    spells: [],
  };
}

function emptyMetaCn(nowIso: string): MetaCnData {
  return {
    patch: '6.0',
    updatedAt: nowIso,
    latestDate: nowIso.slice(0, 10),
    rows: [],
    history: [],
  };
}

function emptyBuilds(patch: string, nowIso: string): BuildsWrMetaData {
  return { patch, updatedAt: nowIso, builds: {} };
}

function emptyMechanics(patch: string, nowIso: string): MechanicsWikiData {
  return { patch, updatedAt: nowIso, champions: {} };
}

export async function executeResilientSync(params: {
  adapters: SyncAdapterBundle;
  previous: ExistingDataBundle;
  nowIso?: string;
}): Promise<SyncExecutionResult> {
  const { adapters, previous, nowIso = new Date().toISOString() } = params;

  // 1. Nguồn CN (wrchina.gg / Tencent CN)
  let dictionary: DictionaryData;
  let metaCn: MetaCnData;
  let cnStatus: SourceSyncRecord;

  try {
    const cnRes = await adapters.fetchCn();
    if (!cnRes.dictionary?.champions?.length) {
      throw new Error('Danh sách tướng từ nguồn Trung Quốc trống.');
    }
    dictionary = preserveCleanMediaUrls(cnRes.dictionary, previous.dictionary);
    metaCn = {
      ...cnRes.metaCn,
      history: mergeSnapshotHistory(previous.metaCn?.history ?? [], cnRes.metaCn),
    };
    cnStatus = {
      source: 'cn',
      labelVi: 'WRChina / Máy chủ Trung Quốc',
      status: 'success',
      updatedAt: nowIso,
      itemCount: dictionary.champions.length,
      messageVi: `Đồng bộ thành công ${dictionary.champions.length} tướng và ${metaCn.rows.length} dòng thống kê rank.`,
    };
  } catch (err) {
    dictionary = previous.dictionary ?? emptyDictionary(nowIso);
    metaCn = previous.metaCn ?? emptyMetaCn(nowIso);
    const reason = err instanceof Error ? err.message : 'Lỗi không xác định';
    cnStatus = {
      source: 'cn',
      labelVi: 'WRChina / Máy chủ Trung Quốc',
      status: 'error',
      updatedAt: previous.syncStatus?.sources.cn?.updatedAt ?? previous.metaCn?.updatedAt ?? null,
      itemCount: dictionary.champions.length,
      messageVi: `Lỗi đồng bộ nguồn Trung Quốc (${reason}). Đã giữ nguyên dữ liệu hợp lệ gần nhất.`,
    };
  }

  const activePatch = dictionary.patch || metaCn.patch || '6.0';

  // 2. Nguồn WR-Meta (độc lập)
  let builds: BuildsWrMetaData;
  let wrmetaStatus: SourceSyncRecord;

  try {
    const res = await adapters.fetchWrMeta(dictionary);
    const count = Object.keys(res.builds ?? {}).length;
    if (count === 0) {
      throw new Error('Không phân tích được build nào từ wr-meta.com.');
    }
    builds = res;
    wrmetaStatus = {
      source: 'wrmeta',
      labelVi: 'WR-Meta (Build & Khắc chế)',
      status: 'success',
      updatedAt: nowIso,
      itemCount: count,
      messageVi: `Đồng bộ thành công build chuẩn & khắc chế cho ${count} tướng.`,
    };
  } catch (err) {
    builds = previous.builds ?? emptyBuilds(activePatch, nowIso);
    const reason = err instanceof Error ? err.message : 'Lỗi kết nối';
    wrmetaStatus = {
      source: 'wrmeta',
      labelVi: 'WR-Meta (Build & Khắc chế)',
      status: 'error',
      updatedAt: previous.syncStatus?.sources.wrmeta?.updatedAt ?? previous.builds?.updatedAt ?? null,
      itemCount: Object.keys(builds.builds).length,
      messageVi: `Lỗi đồng bộ từ wr-meta.com (${reason}). Đã giữ nguyên bản build hợp lệ cũ.`,
    };
  }

  // 3. Nguồn LoL Wiki WR (độc lập)
  let mechanics: MechanicsWikiData;
  let wikiStatus: SourceSyncRecord;

  try {
    const res = await adapters.fetchWiki(dictionary);
    const count = Object.keys(res.champions ?? {}).length;
    if (count === 0) {
      throw new Error('Không nhận được dữ liệu cơ chế tướng từ LoL Wiki.');
    }
    mechanics = res;
    wikiStatus = {
      source: 'wiki',
      labelVi: 'LoL Wiki (Cơ chế & Patch)',
      status: 'success',
      updatedAt: nowIso,
      itemCount: count,
      messageVi: `Đồng bộ thành công cơ chế kỹ năng & lịch sử bản vá cho ${count} tướng.`,
    };
  } catch (err) {
    mechanics = previous.mechanics ?? emptyMechanics(activePatch, nowIso);
    const reason = err instanceof Error ? err.message : 'Lỗi kết nối';
    wikiStatus = {
      source: 'wiki',
      labelVi: 'LoL Wiki (Cơ chế & Patch)',
      status: 'error',
      updatedAt: previous.syncStatus?.sources.wiki?.updatedAt ?? previous.mechanics?.updatedAt ?? null,
      itemCount: Object.keys(mechanics.champions).length,
      messageVi: `Lỗi đồng bộ từ LoL Wiki (${reason}). Đã giữ nguyên dữ liệu cơ chế cũ.`,
    };
  }

  // Đảm bảo lane trong builds-wrmeta khớp đường chính của dictionary.champions
  const primaryLaneByChamp = new Map(
    dictionary.champions.map((c) => [c.id, c.primaryLanes[0]]),
  );
  const syncedBuilds: BuildsWrMetaData['builds'] = {};
  for (const [cid, b] of Object.entries(builds.builds)) {
    const canonical = primaryLaneByChamp.get(cid);
    syncedBuilds[cid] = canonical ? { ...b, lane: canonical } : b;
  }
  builds = { ...builds, builds: syncedBuilds };

  // 4. Sinh Cẩm nang dạy chơi 30 giây phủ 100% tướng
  const guidesMap = buildQuickGuidesForAllChampions({
    champions: dictionary.champions,
    builds,
    mechanics,
  });

  const quickGuides: QuickGuidesData = {
    patch: activePatch,
    updatedAt: nowIso,
    guides: guidesMap,
  };

  const syncStatus: SyncStatusData = {
    patch: activePatch,
    lastRunAt: nowIso,
    sources: {
      cn: cnStatus,
      wrmeta: wrmetaStatus,
      wiki: wikiStatus,
    },
  };

  return {
    dictionary,
    metaCn,
    builds,
    mechanics,
    quickGuides,
    syncStatus,
  };
}
