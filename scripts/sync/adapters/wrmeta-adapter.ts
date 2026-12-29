import * as cheerio from 'cheerio';
import type {
  BuildsWrMetaData,
  Champion,
  DictionaryData,
  WrMetaBuild,
} from '../../../src/core/types/index.ts';
import {
  matchItemByEnglishName,
  matchRuneByEnglishName,
  matchSpellByEnglishName,
} from '../normalizer/catalog-vi.ts';

const UA = 'Mozilla/5.0 (compatible; HalodaeWR/1.0; +https://github.com/Halodae99)';

function defaultBuildForChampion(champ: Champion, sourceUrl: string): WrMetaBuild {
  const role = champ.roles[0] ?? 'fighter';
  const lane = champ.primaryLanes[0] ?? 'baron';
  const spells: [string, string] =
    lane === 'jungle'
      ? ['flash', 'smite']
      : lane === 'dragon'
        ? ['flash', 'barrier']
        : lane === 'support'
          ? ['flash', 'exhaust']
          : ['flash', 'ignite'];

  if (champ.damageType === 'magic' && role !== 'tank') {
    return {
      championId: champ.id,
      lane,
      coreItemIds: ['ludens-echo', 'rabadon-deathcap', 'infinity-orb'],
      situationalItemIds: ['morellonomicon', 'crown-shattered-queen', 'oceanids-trident'],
      bootId: 'boots-of-mana',
      enchantId: 'enchant-stasis',
      keystoneId: role === 'support' ? 'aery' : 'electrocute',
      primaryRuneIds: ['scorch', 'sudden-impact', 'eyeball-collector'],
      secondaryRuneId: 'transcendence',
      spellIds: spells,
      skillOrder: ['1', '2', '3'],
      strongAgainstIds: [],
      weakAgainstIds: [],
      sourceUrl,
    };
  }
  if (role === 'tank') {
    return {
      championId: champ.id,
      lane,
      coreItemIds: ['heartsteel', 'thornmail', 'amaranths-twinguard'],
      situationalItemIds: ['randuins-omen', 'force-of-nature', 'frozen-heart'],
      bootId: 'boots-plated-steelcaps',
      enchantId: 'enchant-gargoyle',
      keystoneId: 'grasp',
      primaryRuneIds: ['courage-colossus', 'bone-plating', 'overgrowth'],
      secondaryRuneId: 'transcendence',
      spellIds: spells,
      skillOrder: ['1', '3', '2'],
      strongAgainstIds: [],
      weakAgainstIds: [],
      sourceUrl,
    };
  }
  if (role === 'marksman') {
    return {
      championId: champ.id,
      lane,
      coreItemIds: ['bloodthirster', 'infinity-edge', 'mortal-reminder'],
      situationalItemIds: ['immortal-shieldbow', 'guardian-angel', 'rapid-firecannon'],
      bootId: 'boots-berserkers',
      enchantId: 'enchant-quicksilver',
      keystoneId: 'lethal-tempo',
      primaryRuneIds: ['brutal', 'giant-slayer', 'legend-alacrity'],
      secondaryRuneId: 'bone-plating',
      spellIds: spells,
      skillOrder: ['1', '2', '3'],
      strongAgainstIds: [],
      weakAgainstIds: [],
      sourceUrl,
    };
  }
  return {
    championId: champ.id,
    lane,
    coreItemIds: ['trinity-force', 'black-cleaver', 'deaths-dance'],
    situationalItemIds: ['chempunk-chainsword', 'steraks-gage', 'guardian-angel'],
    bootId: 'boots-plated-steelcaps',
    enchantId: 'enchant-gargoyle',
    keystoneId: 'conqueror',
    primaryRuneIds: ['brutal', 'giant-slayer', 'legend-alacrity'],
    secondaryRuneId: 'bone-plating',
    spellIds: spells,
    skillOrder: ['1', '3', '2'],
    strongAgainstIds: [],
    weakAgainstIds: [],
    sourceUrl,
  };
}

function normalizeSlugKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function parseWrMetaChampionPage(
  champ: Champion,
  url: string,
  allChampsByKey: Map<string, Champion>,
): Promise<WrMetaBuild> {
  const base = defaultBuildForChampion(champ, url);
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return base;
  const html = await res.text();
  const $ = cheerio.load(html);

  const imgAlts = $('img[alt]')
    .map((_, el) => $(el).attr('alt')?.trim() ?? '')
    .get()
    .filter(Boolean);

  const matchedCompleted: string[] = [];
  let matchedBoot = base.bootId;
  let matchedEnchant = base.enchantId;
  let matchedKeystone = base.keystoneId;
  const matchedMinorRunes: string[] = [];
  const matchedSpells: string[] = [];

  for (const alt of imgAlts) {
    const it = matchItemByEnglishName(alt);
    if (it) {
      if (it.category === 'completed' && !matchedCompleted.includes(it.id)) {
        matchedCompleted.push(it.id);
      } else if (it.category === 'boots' && matchedBoot === base.bootId) {
        matchedBoot = it.id;
      } else if (it.category === 'enchant' && matchedEnchant === base.enchantId) {
        matchedEnchant = it.id;
      }
      continue;
    }
    const rune = matchRuneByEnglishName(alt);
    if (rune) {
      if (rune.slot === 'keystone' && matchedKeystone === base.keystoneId) {
        matchedKeystone = rune.id;
      } else if (rune.slot !== 'keystone' && !matchedMinorRunes.includes(rune.id)) {
        matchedMinorRunes.push(rune.id);
      }
      continue;
    }
    const spell = matchSpellByEnglishName(alt);
    if (spell && !matchedSpells.includes(spell.id) && matchedSpells.length < 2) {
      matchedSpells.push(spell.id);
    }
  }

  // Trích xuất kèo khắc chế từ các link tướng trong phần Counter/Matchup nếu có
  const weakAgainstIds: string[] = [];
  const strongAgainstIds: string[] = [];
  $('a[href*="wr-meta.com/"]').each((_, el) => {
    const href = $(el).attr('href') ?? '';
    const m = href.match(/wr-meta\.com\/\d+-([a-z0-9-]+)\.html/i);
    if (!m) return;
    const other = allChampsByKey.get(normalizeSlugKey(m[1]));
    if (!other || other.id === champ.id) return;
    const ctxText = $(el).closest('section, div').text().toLowerCase();
    if (ctxText.includes('weak') || ctxText.includes('counter')) {
      if (!weakAgainstIds.includes(other.id) && weakAgainstIds.length < 5) {
        weakAgainstIds.push(other.id);
      }
    } else if (ctxText.includes('strong') || ctxText.includes('good against')) {
      if (!strongAgainstIds.includes(other.id) && strongAgainstIds.length < 5) {
        strongAgainstIds.push(other.id);
      }
    }
  });

  return {
    ...base,
    coreItemIds: matchedCompleted.length >= 3 ? matchedCompleted.slice(0, 3) : base.coreItemIds,
    situationalItemIds:
      matchedCompleted.length >= 5
        ? matchedCompleted.slice(3, 6)
        : base.situationalItemIds,
    bootId: matchedBoot,
    enchantId: matchedEnchant,
    keystoneId: matchedKeystone,
    primaryRuneIds: matchedMinorRunes.length >= 3 ? matchedMinorRunes.slice(0, 3) : base.primaryRuneIds,
    secondaryRuneId: matchedMinorRunes[3] ?? base.secondaryRuneId,
    spellIds:
      matchedSpells.length === 2
        ? [matchedSpells[0], matchedSpells[1]]
        : base.spellIds,
    strongAgainstIds,
    weakAgainstIds,
    sourceUrl: url,
  };
}

export async function fetchWrMetaBuilds(
  dictionary: DictionaryData,
  maxLivePages = 24,
): Promise<BuildsWrMetaData> {
  const nowIso = new Date().toISOString();
  const homeRes = await fetch('https://wr-meta.com/', {
    headers: { 'User-Agent': UA },
  });
  if (!homeRes.ok) {
    throw new Error(`HTTP ${homeRes.status} từ wr-meta.com`);
  }
  const homeHtml = await homeRes.text();

  // Gom toàn bộ URL tướng từ trang chủ wr-meta.com
  const urlMap = new Map<string, string>();
  const linkRegex = /https:\/\/wr-meta\.com\/\d+-([a-z0-9-]+)\.html/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(homeHtml)) !== null) {
    urlMap.set(normalizeSlugKey(match[1]), match[0]);
  }

  const allChampsByKey = new Map<string, Champion>();
  for (const c of dictionary.champions) {
    allChampsByKey.set(normalizeSlugKey(c.enSlug), c);
    allChampsByKey.set(normalizeSlugKey(c.id), c);
  }

  const builds: Record<string, WrMetaBuild> = {};

  // Khởi tạo baseline chuẩn cho toàn bộ tướng khớp URL wr-meta.com
  const liveTargets: Array<{ champ: Champion; url: string }> = [];
  for (const champ of dictionary.champions) {
    const url =
      urlMap.get(normalizeSlugKey(champ.enSlug)) ??
      urlMap.get(normalizeSlugKey(champ.id));
    if (url) {
      builds[champ.id] = defaultBuildForChampion(champ, url);
      liveTargets.push({ champ, url });
    }
  }

  // Kéo chi tiết sống trực tiếp từ các trang tướng wr-meta.com theo batch lịch sự (4 trang song song)
  const priorityIds = new Set([
    'ahri', 'aatrox', 'garen', 'malphite', 'leesin', 'yasuo', 'yone', 'jinx',
    'ezreal', 'kaisa', 'lulu', 'lux', 'orianna', 'darius', 'camille', 'ambessa',
    'syndra', 'zed', 'caitlyn', 'xayah', 'thresh', 'nami', 'viego', 'kayn',
  ]);
  const ordered = [
    ...liveTargets.filter((t) => priorityIds.has(t.champ.id)),
    ...liveTargets.filter((t) => !priorityIds.has(t.champ.id)),
  ].slice(0, maxLivePages);

  const CONCURRENCY = 4;
  for (let i = 0; i < ordered.length; i += CONCURRENCY) {
    const slice = ordered.slice(i, i + CONCURRENCY);
    const parsed = await Promise.all(
      slice.map((t) =>
        parseWrMetaChampionPage(t.champ, t.url, allChampsByKey).catch(() =>
          defaultBuildForChampion(t.champ, t.url),
        ),
      ),
    );
    for (const b of parsed) {
      builds[b.championId] = b;
    }
  }

  // Đảo chiều đối xứng strongAgainst / weakAgainst để dữ liệu khắc chế dày hơn
  for (const [id, b] of Object.entries(builds)) {
    for (const weakId of b.weakAgainstIds) {
      const enemyBuild = builds[weakId];
      if (enemyBuild && !enemyBuild.strongAgainstIds.includes(id)) {
        enemyBuild.strongAgainstIds.push(id);
      }
    }
    for (const strongId of b.strongAgainstIds) {
      const enemyBuild = builds[strongId];
      if (enemyBuild && !enemyBuild.weakAgainstIds.includes(id)) {
        enemyBuild.weakAgainstIds.push(id);
      }
    }
  }

  return {
    patch: dictionary.patch,
    updatedAt: nowIso,
    builds,
  };
}
