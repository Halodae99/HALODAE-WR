import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  BuildsWrMetaData,
  DictionaryData,
  MechanicsWikiData,
  MetaCnData,
  QuickGuidesData,
  SyncStatusData,
} from '../../src/core/types/index.ts';
import { validateVietnameseDictionary } from '../../src/core/search/index.ts';
import { buildQuickGuidesForAllChampions } from '../../src/core/guide-engine/index.ts';
import { executeResilientSync, type ExistingDataBundle } from './run-sync.ts';
import { fetchCnWildRiftData } from './adapters/cn-adapter.ts';
import {
  buildUpcomingChampionsDataset,
  fetchWrMetaBuilds,
  fetchWrMetaLaneDirectory,
  fetchWrMetaRoleDirectory,
  reconcileChampionLanesWithWrMeta,
  reconcileChampionRolesWithWrMeta,
} from './adapters/wrmeta-adapter.ts';
import { fetchWikiLatestPatch, fetchWikiWildRiftMechanics } from './adapters/wiki-adapter.ts';
import {
  fetchRiotChampionDetailsVi,
  type RiotChampionDetailVi,
} from './adapters/ddragon-detail-adapter.ts';
import type {
  ItemFingerprintsData,
  VisualFingerprintsData,
} from '../../src/core/types/scanner.ts';
import type { RuneSpellFingerprintsData } from '../../src/core/types/tactics.ts';
import type { MatchupsData } from '../../src/core/types/matchups.ts';
import { fetchWrChinaCounterMatchups } from './adapters/wrchina-counter-adapter.ts';
import { buildMatchupsDataset } from './normalizer/matchups-builder.ts';
import { fetchAllWrChinaDeepGuides } from './adapters/wrchina-guide-adapter.ts';
import { buildDeepGuidesDataset } from './normalizer/deep-guides-builder.ts';
import { CURATED_QUICK_GUIDES_VI } from './normalizer/curated-guides-vi.ts';
import { buildChampionVisualFingerprints } from './normalizer/fingerprint-builder.ts';
import { buildItemVisualFingerprints } from './normalizer/item-fingerprint-builder.ts';
import {
  applySkillMetaToGuidesAndMechanics,
  fetchAllChampionSkillMeta,
} from './normalizer/skill-icons-builder.ts';
import { buildGameEncyclopedia } from './normalizer/encyclopedia-builder.ts';
import { buildRuneSpellFingerprints } from './normalizer/rune-spell-fingerprint-builder.ts';
import {
  REMOVED_ITEM_REPLACEMENTS,
  sanitizeItemIdList,
} from './normalizer/catalog-vi.ts';
import {
  applyCleanMediaCatalogToDictionary,
  applyCleanMediaCatalogToEncyclopedia,
  fetchCleanMediaCatalog,
} from './adapters/wrmeta-media-catalog.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../public/data');

async function readJsonSafe<T>(filename: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, filename), 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeJson(filename: string, data: unknown, compact = false): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, filename),
    compact ? JSON.stringify(data) : JSON.stringify(data, null, 2),
    'utf8',
  );
}

async function main(): Promise<void> {
  console.log('[HALODAE WR] Bắt đầu đồng bộ 3 nguồn Tốc Chiến...');

  const previous: ExistingDataBundle = {
    dictionary: await readJsonSafe<DictionaryData>('dictionary.json'),
    metaCn: await readJsonSafe<MetaCnData>('meta-cn.json'),
    builds: await readJsonSafe<BuildsWrMetaData>('builds-wrmeta.json'),
    mechanics: await readJsonSafe<MechanicsWikiData>('mechanics-wiki.json'),
    quickGuides: await readJsonSafe<QuickGuidesData>('quick-guides.json'),
    syncStatus: await readJsonSafe<SyncStatusData>('sync-status.json'),
  };

  const patchHint = await fetchWikiLatestPatch();
  let riotDetailsPromise: Promise<Record<string, RiotChampionDetailVi>> | null = null;
  const getRiotDetails = (dict: DictionaryData) => {
    if (!riotDetailsPromise) {
      riotDetailsPromise = fetchRiotChampionDetailsVi(dict.champions);
    }
    return riotDetailsPromise;
  };

  const result = await executeResilientSync({
    adapters: {
      fetchCn: () => fetchCnWildRiftData(patchHint),
      fetchWrMeta: (dict) => fetchWrMetaBuilds(dict, 200, previous.builds?.builds),
      fetchWiki: async (dict) => {
        const ddDetails = await getRiotDetails(dict);
        return fetchWikiWildRiftMechanics(
          dict,
          200,
          ddDetails,
          previous.mechanics?.champions,
        );
      },
    },
    previous,
  });

  // Spec 020 & 021: Đối chiếu chuẩn đường đi + đa vai trò 6 danh mục + 30 tướng Sắp ra mắt từ wr-meta.com
  let upcomingData = await readJsonSafe<import('../../src/core/types/index.ts').UpcomingChampionsData>(
    'upcoming-champions.json',
  );
  try {
    const [wrMetaLanes, wrMetaRoles] = await Promise.all([
      fetchWrMetaLaneDirectory(),
      fetchWrMetaRoleDirectory(),
    ]);
    if (wrMetaLanes.size > 0) {
      result.dictionary = reconcileChampionLanesWithWrMeta(
        result.dictionary,
        wrMetaLanes,
        result.metaCn,
      );
      const laneById = new Map(
        result.dictionary.champions.map((c) => [c.id, c.primaryLanes[0]]),
      );
      const syncedBuilds: BuildsWrMetaData['builds'] = {};
      for (const [cid, b] of Object.entries(result.builds.builds)) {
        const l = laneById.get(cid);
        syncedBuilds[cid] = l ? { ...b, lane: l } : b;
      }
      result.builds = { ...result.builds, builds: syncedBuilds };
    }
    if (wrMetaRoles.size > 0) {
      result.dictionary = reconcileChampionRolesWithWrMeta(result.dictionary, wrMetaRoles);
      upcomingData = await buildUpcomingChampionsDataset(result.dictionary, wrMetaRoles);
    }
  } catch (err) {
    console.warn('[HALODAE WR] Không tải được bảng làn đường/vai trò từ wr-meta.com:', err);
  }

  const riotDetails = await getRiotDetails(result.dictionary);

  // Trộn gói cẩm nang biên soạn sâu + dữ liệu mô tả 5 chiêu & mẹo thật tiếng Việt 144/144 tướng
  const enhancedGuides = buildQuickGuidesForAllChampions({
    champions: result.dictionary.champions,
    builds: result.builds,
    mechanics: result.mechanics,
    curatedGuides: CURATED_QUICK_GUIDES_VI,
    riotDetails,
    items: result.dictionary.items,
  });
  result.quickGuides = {
    ...result.quickGuides,
    guides: enhancedGuides,
  };

  // Kiểm định Luật 2 (100% tiếng Việt, 0 ký tự tiếng Trung) trước khi xuất bản
  const validation = validateVietnameseDictionary(result.dictionary);
  if (!validation.valid) {
    throw new Error(
      `Từ điển vi phạm Luật 2 (100% Tiếng Việt):\n${validation.errorsVi.join('\n')}`,
    );
  }

  const prevFingerprints = await readJsonSafe<VisualFingerprintsData>(
    'visual-fingerprints.json',
  );
  const prevItemFingerprints = await readJsonSafe<ItemFingerprintsData>(
    'item-fingerprints.json',
  );
  const [fingerprints, itemFpRes, skillMetaByChamp] = await Promise.all([
    buildChampionVisualFingerprints({
      champions: result.dictionary.champions,
      patch: result.syncStatus.patch,
      previous: prevFingerprints,
    }),
    buildItemVisualFingerprints({
      curatedItems: result.dictionary.items,
      patch: result.syncStatus.patch,
      previous: prevItemFingerprints,
    }),
    fetchAllChampionSkillMeta({
      champions: result.dictionary.champions,
      previousGuides: previous.quickGuides,
    }),
  ]);

  const appliedSkills = applySkillMetaToGuidesAndMechanics({
    quickGuides: result.quickGuides,
    mechanics: result.mechanics,
    skillMetaByChamp,
  });
  result.quickGuides = appliedSkills.quickGuides;
  result.mechanics = appliedSkills.mechanics;

  const { encyclopedia, runeIconById, spellIconById } = await buildGameEncyclopedia({
    patch: result.syncStatus.patch,
    curatedItems: result.dictionary.items,
    curatedRunes: result.dictionary.runes,
    curatedSpells: result.dictionary.spells,
    itemFingerprints: itemFpRes.itemFingerprints,
  });

  // Gắn iconUrl chính hãng & lọc chặt: 100% trang bị trong dictionary.items phải tồn tại ở Xếp Hạng (game-encyclopedia.json) và có iconUrl hợp lệ (Spec 012 — H1)
  const rankedEncIds = new Set(
    encyclopedia.items
      .filter((it) => Array.isArray(it.gameModes) && it.gameModes.includes('ranked'))
      .map((it) => it.itemId),
  );
  const encIconById = new Map(
    encyclopedia.items.map((it) => [it.itemId, it.iconUrl]),
  );

  result.dictionary = {
    ...result.dictionary,
    items: result.dictionary.items
      .map((it) => ({
        ...it,
        iconUrl:
          itemFpRes.iconUrlByItemId[it.id] ?? encIconById.get(it.id) ?? it.iconUrl,
      }))
      .filter(
        (it) =>
          rankedEncIds.has(it.id) &&
          typeof it.iconUrl === 'string' &&
          /^https?:\/\//.test(it.iconUrl),
      ),
    runes: result.dictionary.runes.map((r) => ({
      ...r,
      iconUrl: runeIconById[r.id] ?? r.iconUrl,
    })),
    spells: result.dictionary.spells.map((s) => ({
      ...s,
      iconUrl: spellIconById[s.id] ?? s.iconUrl,
    })),
  };

  // Ánh xạ sạch mọi món đã bị Riot xóa khỏi builds-wrmeta.json (Spec 012 — H2)
  const cleanedBuilds: BuildsWrMetaData['builds'] = {};
  for (const [cid, b] of Object.entries(result.builds.builds)) {
    cleanedBuilds[cid] = {
      ...b,
      coreItemIds: sanitizeItemIdList(b.coreItemIds ?? []),
      situationalItemIds: sanitizeItemIdList(b.situationalItemIds ?? []),
      bootId: REMOVED_ITEM_REPLACEMENTS[b.bootId] ?? b.bootId,
      enchantId: REMOVED_ITEM_REPLACEMENTS[b.enchantId] ?? b.enchantId,
    };
  }
  result.builds = { ...result.builds, builds: cleanedBuilds };

  const prevRuneSpellFps = await readJsonSafe<RuneSpellFingerprintsData>(
    'rune-spell-fingerprints.json',
  );
  const prevMatchups = await readJsonSafe<MatchupsData>('matchups.json');
  const [runeSpellFingerprints, wrChinaCounters, wrChinaDeepRaw] = await Promise.all([
    buildRuneSpellFingerprints({
      encyclopedia,
      previous: prevRuneSpellFps,
    }),
    fetchWrChinaCounterMatchups(result.dictionary.champions),
    fetchAllWrChinaDeepGuides({
      dictionary: result.dictionary,
      encyclopedia,
    }),
  ]);

  const deepFusion = buildDeepGuidesDataset({
    patch: result.syncStatus.patch,
    dictionary: result.dictionary,
    metaCn: result.metaCn,
    builds: result.builds,
    mechanics: result.mechanics,
    quickGuides: result.quickGuides,
    encyclopedia,
    wrchinaRawByChamp: wrChinaDeepRaw,
  });
  result.dictionary = deepFusion.updatedDictionary;
  result.builds = deepFusion.updatedBuilds;
  result.quickGuides = deepFusion.updatedQuickGuides;

  // Spec 018: Thay sạch mọi URL game.gtimg.cn (bị lỗi ORB trên GitHub Pages) sang WR-Meta / Data Dragon / Wild Rift Wiki
  let cleanEncyclopedia = encyclopedia;
  try {
    const cleanCatalog = await fetchCleanMediaCatalog();
    result.dictionary = applyCleanMediaCatalogToDictionary(result.dictionary, cleanCatalog);
    cleanEncyclopedia = applyCleanMediaCatalogToEncyclopedia(encyclopedia, cleanCatalog);
  } catch (err) {
    console.warn('[HALODAE WR] Không tải được danh mục ảnh sạch WR-Meta/DDragon:', err);
  }

  const matchupsData = buildMatchupsDataset({
    patch: result.syncStatus.patch,
    champions: result.dictionary.champions,
    builds: result.builds,
    wrChinaCounters,
    riotDetails,
    previous: prevMatchups,
  });

  await Promise.all([
    writeJson('dictionary.json', result.dictionary),
    writeJson('meta-cn.json', result.metaCn),
    writeJson('builds-wrmeta.json', result.builds),
    writeJson('mechanics-wiki.json', result.mechanics),
    writeJson('quick-guides.json', result.quickGuides),
    writeJson('sync-status.json', result.syncStatus),
    writeJson('visual-fingerprints.json', fingerprints),
    writeJson('item-fingerprints.json', itemFpRes.itemFingerprints),
    writeJson('game-encyclopedia.json', cleanEncyclopedia),
    writeJson('rune-spell-fingerprints.json', runeSpellFingerprints),
    writeJson('matchups.json', matchupsData, true),
    writeJson('deep-guides.json', deepFusion.deepGuides, true),
    ...(upcomingData ? [writeJson('upcoming-champions.json', upcomingData)] : []),
  ]);

  const totalMatchupEdges = Object.values(matchupsData.champions).reduce(
    (s, c) => s + c.strongAgainst.length + c.weakAgainst.length + c.evenMatchups.length,
    0,
  );

  console.log('[HALODAE WR] Đồng bộ hoàn tất!');
  console.log(`- Phiên bản: ${result.syncStatus.patch}`);
  console.log(`- Tổng số tướng: ${result.dictionary.champions.length} (đủ 5 ảnh kỹ năng/tướng)`);
  console.log(`- Kho kèo thật matchups.json: ${wrChinaCounters.fetchedCount}/${wrChinaCounters.totalChampions} tướng WRChina · ${totalMatchupEdges} cạnh kèo thật (0 cắt 6/12)`);
  console.log(`- Bách Khoa Game: ${encyclopedia.items.length} trang bị · ${encyclopedia.runes.length} ngọc · ${encyclopedia.spells.length} phép bổ trợ`);
  console.log(`- Dấu vân tay hình ảnh (không AI): ${fingerprints.champions.length} tướng & ${itemFpRes.itemFingerprints.items.length} trang bị`);
  console.log(`- Tổng số dòng thống kê rank CN: ${result.metaCn.rows.length}`);
  console.log(`- WRChina / CN: ${result.syncStatus.sources.cn.status} — ${result.syncStatus.sources.cn.messageVi}`);
  console.log(`- WR-Meta: ${result.syncStatus.sources.wrmeta.status} — ${result.syncStatus.sources.wrmeta.messageVi}`);
  console.log(`- LoL Wiki: ${result.syncStatus.sources.wiki.status} — ${result.syncStatus.sources.wiki.messageVi}`);
}

main().catch((err) => {
  console.error('[HALODAE WR] Lỗi nghiêm trọng khi đồng bộ:', err);
  process.exit(1);
});
