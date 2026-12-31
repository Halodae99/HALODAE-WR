import * as cheerio from 'cheerio';
import type { DictionaryData } from '../../../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../../../src/core/types/encyclopedia.ts';

function normKey(s: string): string {
  return (s || '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

const CHAMP_SLUG_ALIASES: Record<string, string[]> = {
  monkeyking: ['wukong'],
  nunu: ['nunuampwillump', 'nunuwillump'],
  aurelionsol: ['aurelionsol'],
  drmundo: ['drmundo'],
  jarvaniv: ['jarvaniv'],
  kaisa: ['kaisa'],
  khazix: ['khazix'],
  leesin: ['leesin'],
  masteryi: ['masteryi'],
  missfortune: ['missfortune'],
  reksai: ['reksai'],
  renata: ['renataglasc'],
  tahmkench: ['tahmkench'],
  twistedfate: ['twistedfate'],
  velkoz: ['velkoz'],
  xinzhao: ['xinzhao'],
};

const STATIC_CHAMP_WRMETA_URLS: Record<string, string> = {
  veigar: 'https://wr-meta.com/uploads/posts/2023-01/1675036484_1644099032_veigar_70_11zon.webp',
};

const ITEM_WRMETA_KEY_ALIASES: Record<string, string[]> = {
  'rabadon-deathcap': ['rabadonsdeathcap'],
  'serylda-grudge': ['seryldasgrudge'],
  'mantle-twelfth-hour': ['mantleofthetwelfthhour'],
  'boots-lucidity': ['ionianbootsoflucidity'],
  'boots-berserkers': ['berserkersgreaves'],
  'boots-mercury-treads': ['mercurystreads'],
  'enchant-quicksilver': ['quicksilversash'],
  'enchant-locket': ['locketoftheironsolari'],
  'enchant-gargoyle': ['gargoylestoneplate'],
  'enchant-protobelt': ['hextechrocketbelt'],
  'enchant-stasis': ['zhonyashourglass'],
  'protectors-vow': ['knightsvow'],
  'boots-plated-steelcaps': ['platedsteelcaps', 'armorcrusherboots'],
};

const WIKI_VERIFIED_ITEM_URLS: Record<string, string> = {
  'searing-crown': 'https://wiki.leagueoflegends.com/en-us/images/Searing_Crown_WR_item.png',
  'protectors-vow': 'https://wiki.leagueoflegends.com/en-us/images/Protector%27s_Vow_WR_item.png',
  'boots-gluttonous': 'https://wiki.leagueoflegends.com/en-us/images/Gluttonous_Greaves_WR_item.png',
  'enchant-stasis': 'https://wiki.leagueoflegends.com/en-us/images/Stasis_Enchant_WR_item.png',
  'enchant-protobelt': 'https://wiki.leagueoflegends.com/en-us/images/Protobelt_Enchant_WR_item.png',
  'jaurims-fist': 'https://wiki.leagueoflegends.com/en-us/images/Jaurim%27s_Fist_WR_item.png',
};

const WIKI_VERIFIED_RUNE_URLS: Record<string, string> = {
  empowerment: 'https://wiki.leagueoflegends.com/en-us/images/Empowerment_WR_rune.png',
  'empowered-attack': 'https://wiki.leagueoflegends.com/en-us/images/Empowered_Attack_WR_rune.png',
  'mark-of-the-weak': 'https://wiki.leagueoflegends.com/en-us/images/Mark_of_the_Weak_WR_rune.png',
  'chain-assault': 'https://wiki.leagueoflegends.com/en-us/images/Chain_Assault_WR_rune.png',
  tyrant: 'https://wiki.leagueoflegends.com/en-us/images/Tyrant_WR_rune.png',
  'zombie-ward': 'https://wiki.leagueoflegends.com/en-us/images/Zombie_Ward_WR_rune.png',
  'ingenious-hunter': 'https://wiki.leagueoflegends.com/en-us/images/Ingenious_Hunter_WR_rune.png',
  'eyeball-collector': 'https://wiki.leagueoflegends.com/en-us/images/Eyeball_Collection_WR_rune.png',
  'gathering-precision': 'https://wiki.leagueoflegends.com/en-us/images/Onslaught_WR_rune.png',
  brutal: 'https://wiki.leagueoflegends.com/en-us/images/Brutal_WR_rune.png',
  'giant-slayer': 'https://wiki.leagueoflegends.com/en-us/images/Giant_Slayer_WR_rune.png',
  colossus: 'https://wiki.leagueoflegends.com/en-us/images/Courage_of_the_Colossus_WR_rune.png',
  'steadfast-bulwark': 'https://wiki.leagueoflegends.com/en-us/images/Adaptive_Carapace_WR_rune.png',
  perseverance: 'https://wiki.leagueoflegends.com/en-us/images/Perseverance_WR_rune.png',
  'ultimate-shield': 'https://wiki.leagueoflegends.com/en-us/images/Ultimate_Shield_WR_rune.png',
  'loyalty-backbone': 'https://wiki.leagueoflegends.com/en-us/images/Loyalty_WR_rune.png',
  'sweet-tooth': 'https://wiki.leagueoflegends.com/en-us/images/Sweet_Tooth_WR_rune.png',
  pathfinder: 'https://wiki.leagueoflegends.com/en-us/images/Pathfinder_WR_rune.png',
  'ixtali-seedjar': 'https://wiki.leagueoflegends.com/en-us/images/Ixtali_Seedjar_WR_item.png',
};

const DDRAGON_RUNE_KEY_ALIASES: Record<string, string> = {
  grasp: 'graspoftheundying',
  aery: 'summonaery',
  hexflash: 'hextechflashtraption',
};

const DDRAGON_SPELL_FILES: Record<string, string> = {
  flash: 'SummonerFlash.png',
  ignite: 'SummonerDot.png',
  smite: 'SummonerSmite.png',
  exhaust: 'SummonerExhaust.png',
  barrier: 'SummonerBarrier.png',
  ghost: 'SummonerHaste.png',
  heal: 'SummonerHeal.png',
  cleanse: 'SummonerBoost.png',
  teleport: 'SummonerTeleport.png',
  mark: 'SummonerSnowball.png',
  clarity: 'SummonerMana.png',
};

export interface CleanMediaCatalog {
  ddVersion: string;
  championPortraits: Map<string, string>;
  ddChampionIcons: Map<string, string>;
  ddChampionIds: Map<string, string>;
  wrmetaItemIcons: Map<string, string>;
  ddItemIcons: Map<string, string>;
  ddRuneIcons: Map<string, string>;
}

const DEFAULT_DD_VER = '16.24.1';

async function fetchTextSafe(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) HALODAE-WR/2.0' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

export async function fetchCleanMediaCatalog(): Promise<CleanMediaCatalog> {
  let ddVersion = DEFAULT_DD_VER;
  try {
    const versions = JSON.parse(
      await fetchTextSafe('https://ddragon.leagueoflegends.com/api/versions.json'),
    ) as string[];
    if (versions[0]) ddVersion = versions[0];
  } catch {
    ddVersion = DEFAULT_DD_VER;
  }

  const championPortraits = new Map<string, string>(Object.entries(STATIC_CHAMP_WRMETA_URLS));
  const wrmetaItemIcons = new Map<string, string>();
  const ddChampionIcons = new Map<string, string>();
  const ddChampionIds = new Map<string, string>();
  const ddItemIcons = new Map<string, string>();
  const ddRuneIcons = new Map<string, string>();

  // 1. WR-Meta champion portraits from /meta/ & /
  for (const pageUrl of ['https://wr-meta.com/meta/', 'https://wr-meta.com/']) {
    try {
      const html = await fetchTextSafe(pageUrl);
      const $ = cheerio.load(html);
      $('a[href]').each((_, el) => {
        const href = $(el).attr('href') || '';
        const m = href.match(/\/\d+-([a-z0-9-]+)\.html/i);
        if (!m) return;
        const img = $(el).find('img').first();
        const src = img.attr('data-src') || img.attr('src') || '';
        if (src && /\/uploads\//.test(src)) {
          const full = src.startsWith('http') ? src : `https://wr-meta.com${src}`;
          const slug = normKey(m[1]);
          if (slug && !championPortraits.has(slug)) championPortraits.set(slug, full);
        }
      });
    } catch {
      // Fall back gracefully to DDragon below
    }
  }

  // 2. WR-Meta items from /items/
  try {
    const itemsHtml = await fetchTextSafe('https://wr-meta.com/items/');
    const $i = cheerio.load(itemsHtml);
    $i('img').each((_, el) => {
      const src = $i(el).attr('data-src') || $i(el).attr('src') || '';
      const alt = ($i(el).attr('alt') || $i(el).attr('title') || '')
        .replace(/^wild\s*rift\s*items:\s*/i, '')
        .trim();
      if (src && /\/uploads\//.test(src) && alt) {
        const full = src.startsWith('http') ? src : `https://wr-meta.com${src}`;
        const k = normKey(alt);
        if (k && !wrmetaItemIcons.has(k)) wrmetaItemIcons.set(k, full);
      }
    });
  } catch {
    // Fall back to DDragon + Wiki
  }

  // 3. Riot Data Dragon champions, items, runes
  try {
    const ddChamps = JSON.parse(
      await fetchTextSafe(`https://ddragon.leagueoflegends.com/cdn/${ddVersion}/data/en_US/champion.json`),
    ) as { data: Record<string, { id: string; name: string; image?: { full?: string } }> };
    for (const info of Object.values(ddChamps.data)) {
      const imgFile = info.image?.full || `${info.id}.png`;
      const url = `https://ddragon.leagueoflegends.com/cdn/${ddVersion}/img/champion/${imgFile}`;
      ddChampionIcons.set(normKey(info.id), url);
      ddChampionIcons.set(normKey(info.name), url);
      ddChampionIds.set(normKey(info.id), info.id);
      ddChampionIds.set(normKey(info.name), info.id);
    }
  } catch {
    // ignore
  }

  try {
    const ddItems = JSON.parse(
      await fetchTextSafe(`https://ddragon.leagueoflegends.com/cdn/${ddVersion}/data/en_US/item.json`),
    ) as { data: Record<string, { name: string }> };
    for (const [id, info] of Object.entries(ddItems.data)) {
      const k = normKey(info.name);
      if (k && !ddItemIcons.has(k)) {
        ddItemIcons.set(k, `https://ddragon.leagueoflegends.com/cdn/${ddVersion}/img/item/${id}.png`);
      }
    }
  } catch {
    // ignore
  }

  try {
    const ddRunes = JSON.parse(
      await fetchTextSafe(`https://ddragon.leagueoflegends.com/cdn/${ddVersion}/data/en_US/runesReforged.json`),
    ) as Array<{ slots: Array<{ runes: Array<{ key: string; name: string; icon: string }> }> }>;
    for (const tree of ddRunes) {
      for (const slot of tree.slots) {
        for (const r of slot.runes) {
          const url = `https://ddragon.leagueoflegends.com/cdn/img/${r.icon}`;
          ddRuneIcons.set(normKey(r.key), url);
          ddRuneIcons.set(normKey(r.name), url);
        }
      }
    }
  } catch {
    // ignore
  }

  return {
    ddVersion,
    championPortraits,
    ddChampionIcons,
    ddChampionIds,
    wrmetaItemIcons,
    ddItemIcons,
    ddRuneIcons,
  };
}

function resolveChampionPortrait(
  id: string,
  catalog: CleanMediaCatalog,
): string | null {
  const k = normKey(id);
  const candidates = [k, ...(CHAMP_SLUG_ALIASES[k] ?? [])];
  for (const cand of candidates) {
    const wrm = catalog.championPortraits.get(cand);
    if (wrm) return wrm;
  }
  for (const cand of candidates) {
    const dd = catalog.ddChampionIcons.get(cand);
    if (dd) return dd;
  }
  return null;
}

function resolveItemIcon(itemId: string, catalog: CleanMediaCatalog): string | null {
  if (WIKI_VERIFIED_ITEM_URLS[itemId]) {
    // Prefer WR-Meta native AVIF if alias exists, else Wiki WR item icon
    const aliases = ITEM_WRMETA_KEY_ALIASES[itemId] ?? [];
    for (const a of aliases) {
      const wrm = catalog.wrmetaItemIcons.get(a);
      if (wrm) return wrm;
    }
    return WIKI_VERIFIED_ITEM_URLS[itemId];
  }
  const k = normKey(itemId);
  const kStripped = normKey(itemId.replace(/^boots-|^enchant-/, ''));
  const aliases = ITEM_WRMETA_KEY_ALIASES[itemId] ?? [];
  for (const cand of [k, kStripped, ...aliases]) {
    const wrm = catalog.wrmetaItemIcons.get(cand);
    if (wrm) return wrm;
  }
  for (const cand of [k, kStripped, ...aliases]) {
    const dd = catalog.ddItemIcons.get(cand);
    if (dd) return dd;
  }
  return null;
}

function resolveChampionPoster(
  id: string,
  fallbackAvatar: string,
  catalog: CleanMediaCatalog,
): string {
  const k = normKey(id);
  const candidates = [k, ...(CHAMP_SLUG_ALIASES[k] ?? [])];
  for (const cand of candidates) {
    const ddId = catalog.ddChampionIds.get(cand);
    if (ddId) {
      return `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${ddId}_0.jpg`;
    }
  }
  return fallbackAvatar;
}

const DICT_RUNE_FALLBACK_ALIASES: Record<string, string> = {
  'courage-colossus': 'colossus',
  'future-market': 'hexflash',
  'sudden-impact': 'suddenimpact',
  'eyeball-collector': 'eyeballcollection',
  'legend-alacrity': 'legendalacrity',
  'bone-plating': 'boneplating',
  'second-wind': 'secondwind',
  'nimbus-cloak': 'nimbuscloak',
  'phase-rush': 'phaserush',
  'lethal-tempo': 'lethaltempo',
  'fleet-footwork': 'fleetfootwork',
  'kraken-slayer': 'empowerment',
  'first-strike': 'firststrike',
  'glacial-augment': 'glacialaugment',
  'arcane-comet': 'arcanecomet',
  'cheap-shot': 'cheapshot',
  'zombie-ward': 'zombieward',
  'ingenious-hunter': 'ingenioushunter',
  'gathering-storm': 'gatheringstorm',
  'coup-de-grace': 'coupdegrace',
  'last-stand': 'laststand',
  'nullifying-orb': 'nullifyingorb',
  'sweet-tooth': 'sweettooth',
};

function resolveRuneIcon(runeId: string, catalog: CleanMediaCatalog): string | null {
  if (WIKI_VERIFIED_RUNE_URLS[runeId]) return WIKI_VERIFIED_RUNE_URLS[runeId];
  const aliasId = DICT_RUNE_FALLBACK_ALIASES[runeId];
  if (aliasId && WIKI_VERIFIED_RUNE_URLS[aliasId]) return WIKI_VERIFIED_RUNE_URLS[aliasId];
  const k = normKey(runeId);
  const ddAlias = DDRAGON_RUNE_KEY_ALIASES[runeId] ?? (aliasId ? normKey(aliasId) : undefined);
  return (
    catalog.ddRuneIcons.get(k) ??
    (ddAlias ? catalog.ddRuneIcons.get(ddAlias) ?? null : null)
  );
}

function resolveSpellIcon(spellId: string, ddVersion: string): string | null {
  const file = DDRAGON_SPELL_FILES[spellId];
  if (!file) return null;
  return `https://ddragon.leagueoflegends.com/cdn/${ddVersion}/img/spell/${file}`;
}

export function applyCleanMediaCatalogToDictionary(
  dictionary: DictionaryData,
  catalog: CleanMediaCatalog,
): DictionaryData {
  return {
    ...dictionary,
    champions: dictionary.champions.map((c) => {
      const cleanAvatar = resolveChampionPortrait(c.id, catalog) ?? c.avatarUrl;
      const cleanPoster =
        !c.posterUrl || /game\.gtimg\.cn/i.test(c.posterUrl)
          ? resolveChampionPoster(c.id, cleanAvatar, catalog)
          : c.posterUrl;
      return { ...c, avatarUrl: cleanAvatar, posterUrl: cleanPoster };
    }),
    items: dictionary.items.map((it) => {
      const clean = resolveItemIcon(it.id, catalog);
      return clean ? { ...it, iconUrl: clean } : it;
    }),
    runes: dictionary.runes.map((r) => {
      const clean = resolveRuneIcon(r.id, catalog);
      return clean ? { ...r, iconUrl: clean } : r;
    }),
    spells: dictionary.spells.map((s) => {
      const clean = resolveSpellIcon(s.id, catalog.ddVersion);
      return clean ? { ...s, iconUrl: clean } : s;
    }),
  };
}

export function applyCleanMediaCatalogToEncyclopedia(
  enc: GameEncyclopediaData,
  catalog: CleanMediaCatalog,
): GameEncyclopediaData {
  return {
    ...enc,
    items: enc.items.map((it) => {
      if (!/game\.gtimg\.cn/i.test(it.iconUrl)) return it;
      const clean = resolveItemIcon(it.itemId, catalog);
      return clean ? { ...it, iconUrl: clean } : it;
    }),
    runes: enc.runes.map((r) => {
      const clean = resolveRuneIcon(r.id, catalog);
      return clean ? { ...r, iconUrl: clean } : r;
    }),
    spells: enc.spells.map((sp) => {
      const clean = resolveSpellIcon(sp.id, catalog.ddVersion);
      return clean ? { ...sp, iconUrl: clean } : sp;
    }),
  };
}

/**
 * Offline-safe fallback sanitizer for run-sync.ts so daily/mocked sync runs
 * preserve non-gtimg URLs from previous valid dictionary whenever available.
 */
export function preserveCleanMediaUrls(
  incoming: DictionaryData,
  previous: DictionaryData | null,
): DictionaryData {
  const prevChampMap = new Map(
    (previous?.champions ?? [])
      .filter((c) => /^https:\/\//.test(c.avatarUrl) && !/game\.gtimg\.cn/i.test(c.avatarUrl))
      .map((c) => [c.id, c.avatarUrl]),
  );
  const prevPosterMap = new Map(
    (previous?.champions ?? [])
      .filter((c) => /^https:\/\//.test(c.posterUrl ?? '') && !/game\.gtimg\.cn/i.test(c.posterUrl ?? ''))
      .map((c) => [c.id, c.posterUrl!]),
  );
  const prevItemMap = new Map(
    (previous?.items ?? [])
      .filter((it) => /^https:\/\//.test(it.iconUrl ?? '') && !/game\.gtimg\.cn/i.test(it.iconUrl ?? ''))
      .map((it) => [it.id, it.iconUrl!]),
  );
  const prevRuneMap = new Map(
    (previous?.runes ?? [])
      .filter((r) => /^https:\/\//.test(r.iconUrl ?? '') && !/game\.gtimg\.cn/i.test(r.iconUrl ?? ''))
      .map((r) => [r.id, r.iconUrl!]),
  );
  const prevSpellMap = new Map(
    (previous?.spells ?? [])
      .filter((s) => /^https:\/\//.test(s.iconUrl ?? '') && !/game\.gtimg\.cn/i.test(s.iconUrl ?? ''))
      .map((s) => [s.id, s.iconUrl!]),
  );

  return {
    ...incoming,
    champions: incoming.champions.map((c) => {
      const avatarUrl =
        /game\.gtimg\.cn/i.test(c.avatarUrl)
          ? prevChampMap.get(c.id) ?? STATIC_CHAMP_WRMETA_URLS[c.id] ?? c.avatarUrl
          : c.avatarUrl;
      const posterUrl =
        !c.posterUrl || /game\.gtimg\.cn/i.test(c.posterUrl)
          ? prevPosterMap.get(c.id) ?? avatarUrl
          : c.posterUrl;
      return { ...c, avatarUrl, posterUrl };
    }),
    items: incoming.items.map((it) => {
      if (!it.iconUrl || !/game\.gtimg\.cn/i.test(it.iconUrl)) return it;
      const preserved = prevItemMap.get(it.id) ?? WIKI_VERIFIED_ITEM_URLS[it.id];
      return preserved ? { ...it, iconUrl: preserved } : it;
    }),
    runes: incoming.runes.map((r) => {
      if (!r.iconUrl || !/game\.gtimg\.cn/i.test(r.iconUrl)) return r;
      const preserved = prevRuneMap.get(r.id) ?? WIKI_VERIFIED_RUNE_URLS[r.id];
      return preserved ? { ...r, iconUrl: preserved } : r;
    }),
    spells: incoming.spells.map((s) => {
      if (!s.iconUrl || !/game\.gtimg\.cn/i.test(s.iconUrl)) return s;
      const preserved = prevSpellMap.get(s.id) ?? resolveSpellIcon(s.id, DEFAULT_DD_VER);
      return preserved ? { ...s, iconUrl: preserved } : s;
    }),
  };
}
