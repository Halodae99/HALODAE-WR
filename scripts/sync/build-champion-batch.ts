import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import type {
  BuildsWrMetaData,
  Champion,
  DictionaryData,
  MechanicsWikiData,
  QuickGuidesData,
} from '../../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../../src/core/types/encyclopedia.ts';
import type {
  ChampionDetailFile,
  ChampionDetailIndex,
} from '../../src/core/types/champion-detail-file.ts';
import { containsChineseCharacters } from '../../src/core/search/index.ts';
import { fetchWrMetaChampionDetail } from './adapters/wrmeta-detail-adapter.ts';
import { fetchWrChinaGuidaOnly } from './adapters/wrchina-guida-only-adapter.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../public/data');
const CHAMPIONS_OUT_DIR = path.join(DATA_DIR, 'champions');

const BATCH_0_IDS = ['ahri', 'fiora', 'leesin', 'jinx', 'thresh'];
const BATCH_SIZE = 20;

const FORBIDDEN_PATTERNS: Array<{ name: string; re: RegExp }> = [
  { name: 'template-patch', re: /tối ưu cảm giác tung chiêu/i },
  { name: 'template-powerspike', re: /Ngưỡng sức mạnh bùng nổ đầu tiên/i },
  { name: 'wrmeta-pro-gate', re: /UNLOCK CHAMPION COUNTERS|GET PRO/i },
  { name: 'broken-combo-repeat', re: /Chiêu cuối \(R\)\s*→\s*Chiêu cuối \(R\)/i },
];

async function readJson<T>(file: string): Promise<T> {
  const raw = await fs.readFile(path.join(DATA_DIR, file), 'utf-8');
  return JSON.parse(raw) as T;
}

async function discoverWrMetaUrlMap(
  champions: Champion[],
  builds: BuildsWrMetaData,
): Promise<Map<string, string>> {
  const urlById = new Map<string, string>();
  for (const c of champions) {
    const existing = builds.builds[c.id]?.sourceUrl;
    if (existing && /^https:\/\/wr-meta\.com\/\d+-[a-z0-9-]+\.html$/i.test(existing)) {
      urlById.set(c.id, existing);
    }
  }

  // Bổ sung từ trang chủ wr-meta.com cho những tướng chưa có trong builds-wrmeta.json
  const missing = champions.filter((c) => !urlById.has(c.id));
  if (missing.length > 0) {
    try {
      const html = await fetch('https://wr-meta.com/', {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(10000),
      }).then((r) => r.text());
      const $ = cheerio.load(html);
      const bySlug = new Map<string, string>();
      $('a[href]').each((_, a) => {
        const href = $(a).attr('href') ?? '';
        const m = href.match(/(?:https:\/\/wr-meta\.com)?\/(\d+)-([a-z0-9-]+)\.html$/i);
        if (m) {
          const key = m[2].toLowerCase().replace(/[^a-z0-9]/g, '');
          bySlug.set(key, `https://wr-meta.com/${m[1]}-${m[2]}.html`);
        }
      });
      for (const c of missing) {
        const k1 = c.id.toLowerCase().replace(/[^a-z0-9]/g, '');
        const k2 = c.enSlug.toLowerCase().replace(/[^a-z0-9]/g, '');
        const hit = bySlug.get(k1) ?? bySlug.get(k2);
        if (hit) urlById.set(c.id, hit);
      }
    } catch {
      // Giữ map hiện có nếu không kéo được trang chủ
    }
  }

  return urlById;
}

function validateStrictZeroFabrication(data: ChampionDetailFile): string[] {
  const errors: string[] = [];
  const serialized = JSON.stringify(data);

  if (containsChineseCharacters(serialized)) {
    errors.push('Chứa ký tự tiếng Trung');
  }
  if (serialized.includes('game.gtimg.cn')) {
    errors.push('Chứa URL game.gtimg.cn bị chặn ORB');
  }
  for (const p of FORBIDDEN_PATTERNS) {
    if (p.re.test(serialized)) {
      errors.push(`Vi phạm mẫu cấm: ${p.name}`);
    }
  }
  if (data.wrmeta.summonerSpells.length < 2) errors.push('Thiếu phép bổ trợ WR-Meta');
  if (data.wrmeta.exampleFullBuild.length < 5) errors.push('Thiếu lộ trình 6 món WR-Meta');
  if (data.wrmeta.runes.length < 5) errors.push(`Thiếu ngọc WR-Meta (${data.wrmeta.runes.length}/5)`);
  if (data.wrmeta.abilities.length !== 5) errors.push('Thiếu 5 kỹ năng');
  if (!data.wrmeta.dnaStats || data.wrmeta.dnaStats.length < 8) {
    errors.push(`Thiếu dnaStats (${data.wrmeta.dnaStats?.length ?? 0})`);
  }

  const allLv = [
    ...data.wrmeta.levelGrid['1'],
    ...data.wrmeta.levelGrid['2'],
    ...data.wrmeta.levelGrid['3'],
    ...data.wrmeta.levelGrid.R,
  ].sort((a, b) => a - b);
  if (allLv.length !== 15 || !allLv.every((v, i) => v === i + 1)) {
    errors.push('Lưới cấp 1..15 không hợp lệ');
  }

  if (data.wrchinaGuide.available) {
    const texts = [
      data.wrchinaGuide.introVi,
      ...data.wrchinaGuide.strengthsVi,
      ...data.wrchinaGuide.weaknessesVi,
      ...data.wrchinaGuide.combosVi,
      ...data.wrchinaGuide.earlyGameVi,
      ...data.wrchinaGuide.midLateGameVi,
      ...data.wrchinaGuide.proTipsVi,
    ];
    for (const t of texts) {
      if (t.trim().endsWith('...')) {
        errors.push(`Phát hiện câu bị cắt cụt "...": ${t.slice(0, 40)}`);
        break;
      }
    }
  }

  return errors;
}

function selectTargetChampions(
  allChamps: Champion[],
  argv: string[],
): { batchNumber: number; targets: Champion[] } {
  const champsArg = argv.find((a) => a.startsWith('--champs='));
  if (champsArg) {
    const wanted = new Set(
      champsArg
        .slice('--champs='.length)
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    );
    return {
      batchNumber: 0,
      targets: allChamps.filter((c) => wanted.has(c.id.toLowerCase())),
    };
  }

  if (argv.includes('--all')) {
    return {
      batchNumber: 99,
      targets: [...allChamps].sort((a, b) => a.id.localeCompare(b.id)),
    };
  }

  const batchArg = argv.find((a) => a.startsWith('--batch='));
  const batchNum = batchArg ? Number(batchArg.slice('--batch='.length)) : 0;
  if (batchNum === 0) {
    return {
      batchNumber: 0,
      targets: BATCH_0_IDS.map((id) => allChamps.find((c) => c.id === id)).filter(
        (c): c is Champion => Boolean(c),
      ),
    };
  }

  const remaining = allChamps
    .filter((c) => !BATCH_0_IDS.includes(c.id))
    .sort((a, b) => a.id.localeCompare(b.id));
  const start = (batchNum - 1) * BATCH_SIZE;
  return {
    batchNumber: batchNum,
    targets: remaining.slice(start, start + BATCH_SIZE),
  };
}

async function main(): Promise<void> {
  const [dictionary, encyclopedia, builds, mechanics, quickGuides] = await Promise.all([
    readJson<DictionaryData>('dictionary.json'),
    readJson<GameEncyclopediaData>('game-encyclopedia.json'),
    readJson<BuildsWrMetaData>('builds-wrmeta.json'),
    readJson<MechanicsWikiData>('mechanics-wiki.json'),
    readJson<QuickGuidesData>('quick-guides.json'),
  ]);

  const { batchNumber, targets } = selectTargetChampions(dictionary.champions, process.argv.slice(2));
  if (targets.length === 0) {
    console.log('[BATCH] Không có tướng nào trong lô đã chọn.');
    return;
  }

  await fs.mkdir(CHAMPIONS_OUT_DIR, { recursive: true });
  const indexPath = path.join(CHAMPIONS_OUT_DIR, 'index.json');
  let indexData: ChampionDetailIndex = {
    updatedAt: new Date().toISOString(),
    totalCompleted: 0,
    champions: {},
  };
  try {
    indexData = JSON.parse(await fs.readFile(indexPath, 'utf-8')) as ChampionDetailIndex;
  } catch {
    // Khởi tạo mới
  }

  const urlMap = await discoverWrMetaUrlMap(dictionary.champions, builds);
  console.log(
    `[SPEC 014 BATCH ${batchNumber}] Bắt đầu trích xuất 100% dữ liệu thật cho ${targets.length} tướng: ${targets.map((t) => t.id).join(', ')}`,
  );

  let okCount = 0;
  let warnCount = 0;
  const concArg = process.argv.find((a) => a.startsWith('--concurrency='));
  const concurrency = Math.max(1, Math.min(8, Number(concArg?.slice('--concurrency='.length) ?? 4) || 4));
  let cursor = 0;

  const processOne = async (champ: Champion): Promise<void> => {
    const wrmetaUrl = urlMap.get(champ.id);
    if (!wrmetaUrl) {
      console.error(`  [LỖI] ${champ.id}: không tìm thấy URL wr-meta.com`);
      warnCount += 1;
      return;
    }

    try {
      const wrchinaRes = await fetchWrChinaGuidaOnly(champ);
      const wrmeta = await fetchWrMetaChampionDetail({
        url: wrmetaUrl,
        champ,
        dictionary,
        encyclopedia,
        mechanics,
        quickGuides,
        wrchinaGuide: wrchinaRes.guide,
      });

      const fetchedAt = new Date().toISOString();
      const detailFile: ChampionDetailFile = {
        championId: champ.id,
        patch: mechanics.patch,
        fetchedAt,
        sources: {
          wrmetaUrl,
          wrchinaGuideUrl: wrchinaRes.url,
        },
        wrmeta,
        wrchinaGuide: wrchinaRes.guide,
      };

      const issues = validateStrictZeroFabrication(detailFile);
      await fs.writeFile(
        path.join(CHAMPIONS_OUT_DIR, `${champ.id}.json`),
        JSON.stringify(detailFile, null, 2),
        'utf-8',
      );

      indexData.champions[champ.id] = {
        championId: champ.id,
        batch: BATCH_0_IDS.includes(champ.id) ? 0 : batchNumber,
        fetchedAt,
        wrmetaUrl,
        wrchinaGuideUrl: wrchinaRes.url,
        hasWrChinaGuide: wrchinaRes.guide.available,
      };

      if (issues.length === 0) {
        okCount += 1;
        console.log(
          `  [OK ${okCount + warnCount}/${targets.length}] ${champ.id} | Runes:${wrmeta.runes.length} | DNA:${wrmeta.dnaStats?.length ?? 0} | Combos:${wrmeta.combos?.length ?? 0} | WRChina:${wrchinaRes.guide.available ? 'OK' : 'NO'}`,
        );
      } else {
        warnCount += 1;
        console.warn(`  [CẢNH BÁO] ${champ.id}: ${issues.join(' ; ')}`);
      }
    } catch (err) {
      warnCount += 1;
      console.error(`  [LỖI] ${champ.id}:`, err instanceof Error ? err.message : err);
    }
  };

  const workers = Array.from({ length: concurrency }, async () => {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= targets.length) break;
      await processOne(targets[idx]);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await Promise.all(workers);

  indexData.updatedAt = new Date().toISOString();
  indexData.totalCompleted = Object.keys(indexData.champions).length;
  await fs.writeFile(indexPath, JSON.stringify(indexData, null, 2), 'utf-8');

  console.log(
    `[HOÀN TẤT LÔ ${batchNumber}] Đạt chuẩn: ${okCount}/${targets.length} | Cảnh báo: ${warnCount} | Tổng kho riêng: ${indexData.totalCompleted}/144 tướng.`,
  );
}

main().catch((err) => {
  console.error('[LỖI NGHIÊM TRỌNG]', err);
  process.exit(1);
});
