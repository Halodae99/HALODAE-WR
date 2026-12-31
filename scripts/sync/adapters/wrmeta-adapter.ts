import * as cheerio from 'cheerio';
import type {
  BuildsWrMetaData,
  Champion,
  ChampionRole,
  DictionaryData,
  LaneId,
  MetaCnData,
  UpcomingChampion,
  UpcomingChampionsData,
  UpcomingChampionSkill,
  WrMetaBuild,
} from '../../../src/core/types/index.ts';
import {
  REMOVED_ITEM_REPLACEMENTS,
  matchItemByEnglishName,
  matchRuneByEnglishName,
  matchSpellByEnglishName,
  sanitizeItemIdList,
} from '../normalizer/catalog-vi.ts';

const UA = 'Mozilla/5.0 (compatible; HalodaeWR/1.0; +https://github.com/Halodae99)';

// Bảng alias khắc phục khác biệt slug trên wr-meta.com (E4: VD vejgar -> veigar, wukong -> monkeyking)
const WRMETA_SLUG_ALIASES: Record<string, string> = {
  vejgar: 'veigar',
  wukong: 'monkeyking',
  vukong: 'monkeyking',
  nunuwillump: 'nunu',
  nunuandwillump: 'nunu',
  nunuampwillump: 'nunu',
  renataglasc: 'renata',
  kaisa: 'kaisa',
  khazix: 'khazix',
  reksai: 'reksai',
  ksante: 'ksante',
  belveth: 'belveth',
  chogath: 'chogath',
  kogmaw: 'kogmaw',
  velkoz: 'velkoz',
  drmundo: 'drmundo',
  jarvaniv: 'jarvaniv',
  leesin: 'leesin',
  masteryi: 'masteryi',
  missfortune: 'missfortune',
  aurelionsol: 'aurelionsol',
  tahmkench: 'tahmkench',
  twistedfate: 'twistedfate',
  xinzhao: 'xinzhao',
};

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
      situationalItemIds: ['morellonomicon', 'banshee-s-veil', 'oceanids-trident'],
      bootId: 'boots-of-mana',
      enchantId: 'enchant-stasis',
      keystoneId: role === 'support' ? 'aery' : 'electrocute',
      primaryRuneIds: ['scorch', 'sudden-impact', 'eyeball-collector'],
      secondaryRuneId: 'transcendence',
      spellIds: spells,
      skillOrder: ['1', '2', '3'],
      strongAgainstIds: [],
      weakAgainstIds: [],
      synergyIds: [],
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
      synergyIds: [],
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
      synergyIds: [],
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
    synergyIds: [],
    sourceUrl,
  };
}

const WRMETA_LANE_MAP: Record<string, LaneId> = {
  solo: 'baron',
  jungle: 'jungle',
  mid: 'mid',
  duo: 'dragon',
  support: 'support',
};

const WRMETA_ROLE_PAGES: Array<{ role: ChampionRole; url: string }> = [
  { role: 'assassin', url: 'https://wr-meta.com/assassins/' },
  { role: 'fighter', url: 'https://wr-meta.com/fighters/' },
  { role: 'mage', url: 'https://wr-meta.com/mages/' },
  { role: 'marksman', url: 'https://wr-meta.com/marksmans/' },
  { role: 'support', url: 'https://wr-meta.com/supports/' },
  { role: 'tank', url: 'https://wr-meta.com/tanks/' },
];

export interface WrMetaRoleDirectoryEntry {
  slug: string;
  enSlug: string;
  nameEn: string;
  wrmetaUrl: string;
  avatarUrl: string;
  isComingSoon: boolean;
  roles: ChampionRole[];
}

const ROLE_ORDER: ChampionRole[] = [
  'assassin',
  'fighter',
  'mage',
  'marksman',
  'support',
  'tank',
];

const UPCOMING_DEFAULT_LANES: Record<string, LaneId[]> = {
  anivia: ['mid'],
  aphelios: ['dragon'],
  azir: ['mid'],
  belveth: ['jungle'],
  briar: ['jungle'],
  cassiopeia: ['mid'],
  elise: ['jungle'],
  gangplank: ['baron'],
  illaoi: ['baron'],
  ivern: ['jungle', 'support'],
  karthus: ['jungle', 'mid'],
  kled: ['baron'],
  leblanc: ['mid'],
  locke: ['mid', 'jungle'],
  malzahar: ['mid'],
  naafiri: ['mid', 'jungle'],
  neeko: ['mid', 'support'],
  qiyana: ['mid', 'jungle'],
  quinn: ['baron', 'dragon'],
  renata: ['support'],
  sejuani: ['jungle'],
  shaco: ['jungle'],
  tahmkench: ['support', 'baron'],
  taric: ['support'],
  trundle: ['jungle', 'baron'],
  udyr: ['jungle', 'baron'],
  xerath: ['mid', 'support'],
  yorick: ['baron'],
  zaahen: ['baron', 'jungle'],
  zac: ['jungle'],
};

const UPCOMING_DD_KEY_ALIAS: Record<string, string> = {
  belveth: 'Belveth',
  leblanc: 'Leblanc',
  renata: 'Renata',
  tahmkench: 'TahmKench',
};

function stripHtmlTags(raw: string): string {
  return (raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Đọc đủ 6 trang danh mục vai trò thật trên wr-meta.com
 * (/assassins/, /fighters/, /mages/, /marksmans/, /supports/, /tanks/)
 * để thu thập đủ 1–2 vai trò cho cả 144 tướng đang chơi + 30 tướng Sắp ra mắt (COMING SOON).
 */
export async function fetchWrMetaRoleDirectory(): Promise<Map<string, WrMetaRoleDirectoryEntry>> {
  const bySlug = new Map<string, WrMetaRoleDirectoryEntry>();

  for (const { role, url: baseUrl } of WRMETA_ROLE_PAGES) {
    for (let page = 1; page <= 8; page++) {
      const pageUrl = page === 1 ? baseUrl : `${baseUrl}page/${page}/`;
      const html = await fetchHtmlWithRetry(pageUrl);
      if (!html) break;
      const $ = cheerio.load(html);
      let foundOnPage = 0;

      $('.wrm2-champion-card').each((_, card) => {
        const a = $(card).find('a[href*=".html"]').first();
        const href = a.attr('href') ?? '';
        const m = href.match(/\/(\d+)-([a-z0-9-]+)\.html/i);
        if (!m) return;
        foundOnPage++;
        const slug = normalizeSlugKey(m[2]);
        const nameEn =
          $(card).find('.wrm2-champion-name, strong, h2, h3').first().text().trim() ||
          a.text().replace(/COMING SOON|↗/gi, '').trim() ||
          m[2];
        const imgEl = $(card).find('img').first();
        const rawSrc = imgEl.attr('data-src') || imgEl.attr('src') || '';
        const avatarUrl =
          rawSrc && !rawSrc.startsWith('data:')
            ? rawSrc.startsWith('http')
              ? rawSrc
              : `https://wr-meta.com${rawSrc.startsWith('/') ? '' : '/'}${rawSrc}`
            : '';
        const wrmetaUrl = href.startsWith('http')
          ? href
          : `https://wr-meta.com${href.startsWith('/') ? '' : '/'}${href}`;
        const isComingSoon = /coming\s+soon/i.test($(card).text());

        const existing = bySlug.get(slug);
        if (existing) {
          if (!existing.roles.includes(role)) {
            existing.roles.push(role);
            existing.roles.sort((aRole, bRole) => ROLE_ORDER.indexOf(aRole) - ROLE_ORDER.indexOf(bRole));
          }
          if (!existing.avatarUrl && avatarUrl) existing.avatarUrl = avatarUrl;
          if (!isComingSoon) existing.isComingSoon = false;
        } else {
          bySlug.set(slug, {
            slug,
            enSlug: m[2],
            nameEn,
            wrmetaUrl,
            avatarUrl,
            isComingSoon,
            roles: [role],
          });
        }
      });

      if (foundOnPage === 0) break;
    }
  }

  return bySlug;
}

/**
 * Cập nhật đủ đa vai trò (1–2 vai trò) cho toàn bộ 144 tướng đang có trong dictionary.json
 * dựa theo 6 danh mục vai trò thật trên wr-meta.com.
 */
export function reconcileChampionRolesWithWrMeta(
  dictionary: DictionaryData,
  roleDir: Map<string, WrMetaRoleDirectoryEntry>,
): DictionaryData {
  const champions = dictionary.champions.map((champ) => {
    const hit =
      roleDir.get(normalizeSlugKey(champ.id)) ??
      roleDir.get(normalizeSlugKey(champ.enSlug)) ??
      roleDir.get(normalizeSlugKey(champ.nameVi));
    if (!hit || hit.roles.length === 0) return champ;
    // Bảo toàn vai trò phụ cho Norra (tướng độc quyền Tốc Chiến Pháp Sư/Hỗ Trợ)
    if (champ.id === 'norra') {
      const merged = Array.from(new Set<ChampionRole>([...hit.roles, ...champ.roles]));
      return { ...champ, roles: merged };
    }
    return {
      ...champ,
      roles: [...hit.roles],
    };
  });

  return {
    ...dictionary,
    champions,
  };
}

/**
 * Xây dựng bộ 30 tướng Sắp ra mắt (COMING SOON) từ wr-meta.com kèm tên/danh hiệu & 5 kỹ năng tiếng Việt
 * lấy từ Riot Data Dragon vi_VN (0 ảnh gtimg, 0 chữ Trung Quốc).
 */
export async function buildUpcomingChampionsDataset(
  dictionary: DictionaryData,
  roleDir: Map<string, WrMetaRoleDirectoryEntry>,
): Promise<UpcomingChampionsData> {
  const nowIso = new Date().toISOString();
  const liveKeys = new Set<string>();
  for (const c of dictionary.champions) {
    liveKeys.add(normalizeSlugKey(c.id));
    liveKeys.add(normalizeSlugKey(c.enSlug));
  }

  const upcomingRaw = Array.from(roleDir.values())
    .filter((entry) => !liveKeys.has(entry.slug))
    .sort((a, b) => a.slug.localeCompare(b.slug));

  let ddVer = '16.24.1';
  let ddIndex: Record<string, { id: string; name: string; title: string }> = {};
  try {
    const versions = (await fetch('https://ddragon.leagueoflegends.com/api/versions.json').then((r) =>
      r.json(),
    )) as string[];
    if (versions[0]) ddVer = versions[0];
    const viJson = (await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/champion.json`,
    ).then((r) => r.json())) as { data: Record<string, { id: string; name: string; title: string }> };
    ddIndex = viJson.data ?? {};
  } catch {
    // Fallback gracefully to wr-meta titles
  }

  const ddKeyByNorm = new Map<string, { id: string; name: string; title: string }>();
  for (const info of Object.values(ddIndex)) {
    ddKeyByNorm.set(normalizeSlugKey(info.id), info);
    ddKeyByNorm.set(normalizeSlugKey(info.name), info);
  }

  const slotDefs: Array<{ slot: 'P' | '1' | '2' | '3' | 'R'; keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R' }> = [
    { slot: 'P', keyLabel: 'P' },
    { slot: '1', keyLabel: 'Q' },
    { slot: '2', keyLabel: 'W' },
    { slot: '3', keyLabel: 'E' },
    { slot: 'R', keyLabel: 'R' },
  ];

  const champions: UpcomingChampion[] = [];
  const CONCURRENCY = 8;

  for (let i = 0; i < upcomingRaw.length; i += CONCURRENCY) {
    const slice = upcomingRaw.slice(i, i + CONCURRENCY);
    const built = await Promise.all(
      slice.map(async (entry): Promise<UpcomingChampion> => {
        const ddInfo =
          ddKeyByNorm.get(entry.slug) ??
          (UPCOMING_DD_KEY_ALIAS[entry.slug] ? ddIndex[UPCOMING_DD_KEY_ALIAS[entry.slug]] : undefined);

        const nameVi =
          ddInfo?.name ||
          entry.nameEn
            .toLowerCase()
            .replace(/(^|\s|')\w/g, (m) => m.toUpperCase());
        const rawTitle = ddInfo?.title || 'Tướng Sắp Ra Mắt Tốc Chiến';
        const titleVi = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
        const posterUrl = ddInfo?.id
          ? `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${ddInfo.id}_0.jpg`
          : entry.avatarUrl;

        let skills: UpcomingChampionSkill[] = [];
        if (ddInfo?.id) {
          try {
            const detRes = await fetch(
              `https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/champion/${ddInfo.id}.json`,
            );
            if (detRes.ok) {
              const detJson = (await detRes.json()) as {
                data?: Record<
                  string,
                  {
                    passive?: { name?: string; description?: string; image?: { full?: string } };
                    spells?: Array<{ name?: string; description?: string; image?: { full?: string } }>;
                  }
                >;
              };
              const cDet = detJson.data?.[ddInfo.id] ?? Object.values(detJson.data ?? {})[0];
              if (cDet?.passive && Array.isArray(cDet.spells) && cDet.spells.length >= 4) {
                skills = [
                  {
                    slot: 'P',
                    keyLabel: 'P',
                    nameVi: cDet.passive.name || 'Nội tại',
                    descriptionVi: stripHtmlTags(cDet.passive.description || ''),
                    iconUrl: cDet.passive.image?.full
                      ? `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/passive/${cDet.passive.image.full}`
                      : entry.avatarUrl,
                  },
                  ...cDet.spells.slice(0, 4).map((sp, idx) => ({
                    slot: slotDefs[idx + 1].slot,
                    keyLabel: slotDefs[idx + 1].keyLabel,
                    nameVi: sp.name || `Chiêu ${slotDefs[idx + 1].keyLabel}`,
                    descriptionVi: stripHtmlTags(sp.description || ''),
                    iconUrl: sp.image?.full
                      ? `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/${sp.image.full}`
                      : entry.avatarUrl,
                  })),
                ];
              }
            }
          } catch {
            // Fall through to wr-meta / default skills
          }
        }

        if (skills.length < 5) {
          skills = slotDefs.map((sd) => ({
            slot: sd.slot,
            keyLabel: sd.keyLabel,
            nameVi:
              sd.slot === 'P'
                ? `Nội tại của ${nameVi}`
                : `Kỹ năng ${sd.keyLabel} của ${nameVi}`,
            descriptionVi: `Thông tin bộ kỹ năng chính thức cho ${nameVi} sẽ được cập nhật đầy đủ ngay khi tướng ra mắt tại máy chủ Tốc Chiến.`,
            iconUrl: entry.avatarUrl,
          }));
        }

        const primaryLanes: LaneId[] = UPCOMING_DEFAULT_LANES[entry.slug] ?? [
          entry.roles.includes('marksman')
            ? 'dragon'
            : entry.roles.includes('support')
              ? 'support'
              : entry.roles.includes('mage')
                ? 'mid'
                : 'baron',
        ];

        return {
          id: entry.slug,
          enSlug: entry.enSlug,
          nameVi,
          titleVi,
          avatarUrl: entry.avatarUrl,
          posterUrl,
          roles: entry.roles,
          primaryLanes,
          wrmetaUrl: entry.wrmetaUrl,
          isComingSoon: true,
          skills,
        };
      }),
    );
    champions.push(...built);
  }

  champions.sort((a, b) => a.nameVi.localeCompare(b.nameVi, 'vi'));
  return {
    updatedAt: nowIso,
    champions,
  };
}

function normalizeSlugKey(s: string): string {
  const k = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return WRMETA_SLUG_ALIASES[k] ?? k;
}

/**
 * Đọc bảng phân đường chuẩn từ https://wr-meta.com/meta/ (a.wrm2-meta-card[data-lane]).
 * Ánh xạ solo -> baron, jungle -> jungle, mid -> mid, duo -> dragon, support -> support.
 */
export async function fetchWrMetaLaneDirectory(): Promise<Map<string, LaneId[]>> {
  const bySlug = new Map<string, LaneId[]>();
  const html = await fetchHtmlWithRetry('https://wr-meta.com/meta/');
  if (!html) return bySlug;
  const $ = cheerio.load(html);
  $('a.wrm2-meta-card[data-lane]').each((_, el) => {
    const rawLane = ($(el).attr('data-lane') ?? '').trim().toLowerCase();
    const lane = WRMETA_LANE_MAP[rawLane];
    const href = $(el).attr('href') ?? '';
    const m = href.match(/\/\d+-([a-z0-9-]+)\.html/i);
    if (!lane || !m) return;
    const key = normalizeSlugKey(m[1]);
    const list = bySlug.get(key) ?? [];
    if (!list.includes(lane)) list.push(lane);
    bySlug.set(key, list);
  });
  return bySlug;
}

/**
 * Đối chiếu chuẩn đường đi (primaryLanes) của 144 tướng theo wr-meta.com/meta/
 * kết hợp dữ liệu rank meta-cn.json để đảm bảo 0 tướng AD thuần bị đẩy nhầm vào baron.
 */
export function reconcileChampionLanesWithWrMeta(
  dictionary: DictionaryData,
  wrMetaLanes: Map<string, LaneId[]>,
  metaCn?: MetaCnData | null,
): DictionaryData {
  const metaLanesByChamp = new Map<string, Set<LaneId>>();
  for (const row of metaCn?.rows ?? []) {
    const set = metaLanesByChamp.get(row.championId) ?? new Set<LaneId>();
    set.add(row.lane);
    metaLanesByChamp.set(row.championId, set);
  }

  const champions = dictionary.champions.map((champ) => {
    const wm =
      wrMetaLanes.get(normalizeSlugKey(champ.enSlug)) ??
      wrMetaLanes.get(normalizeSlugKey(champ.id)) ??
      wrMetaLanes.get(normalizeSlugKey(champ.nameVi));
    const cnMeta = metaLanesByChamp.get(champ.id) ?? new Set<LaneId>();

    // Nhóm AD trên wr-meta.com/meta/ (data-lane="duo" -> dragon)
    if (wm && wm.includes('dragon')) {
      const next: LaneId[] = ['dragon'];
      for (const existing of champ.primaryLanes) {
        if (existing === 'dragon') continue;
        // Bỏ hẳn 'baron' rơi dự phòng cũ khỏi AD thuần nếu wr-meta.com không xếp ở đường Baron (solo)
        if (existing === 'baron' && !wm.includes('baron')) continue;
        if (!next.includes(existing)) next.push(existing);
      }
      return { ...champ, primaryLanes: next };
    }

    // Nhóm Xạ Thủ đánh cả Đường Rồng & Đường Baron (vd: Kalista, Vayne)
    if (champ.roles.includes('marksman') && cnMeta.has('dragon')) {
      const next: LaneId[] = ['dragon'];
      for (const l of [...(wm ?? []), ...champ.primaryLanes]) {
        if (!next.includes(l)) next.push(l);
      }
      return { ...champ, primaryLanes: next };
    }

    // Senna: Hỗ trợ chính + Đường Rồng phụ
    if (champ.id === 'senna') {
      return { ...champ, primaryLanes: ['support', 'dragon'] as LaneId[] };
    }

    return champ;
  });

  return {
    ...dictionary,
    champions,
  };
}

async function fetchHtmlWithRetry(url: string): Promise<string | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.ok) return await res.text();
    } catch {
      // Thử lại 1 lần nếu nghẽn mạng tạm thời (E3)
    }
    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 350));
    }
  }
  return null;
}

function extractMatchupIdsFromPanel(
  $: cheerio.CheerioAPI,
  selector: string,
  selfId: string,
  allChampsByKey: Map<string, Champion>,
  limit: number,
): string[] {
  const ids: string[] = [];
  $(selector).each((_, el) => {
    const href = $(el).attr('href') ?? '';
    const m = href.match(/wr-meta\.com\/\d+-([a-z0-9-]+)\.html/i);
    if (!m) return;
    const other = allChampsByKey.get(normalizeSlugKey(m[1]));
    if (!other || other.id === selfId || ids.includes(other.id)) return;
    if (ids.length < limit) ids.push(other.id);
  });
  return ids;
}

async function parseWrMetaChampionPage(
  champ: Champion,
  url: string,
  allChampsByKey: Map<string, Champion>,
  previousBuild?: WrMetaBuild,
): Promise<WrMetaBuild> {
  const canonicalLane: LaneId = champ.primaryLanes[0] ?? 'baron';
  const base = previousBuild
    ? { ...previousBuild, lane: canonicalLane, sourceUrl: url }
    : defaultBuildForChampion(champ, url);
  const html = await fetchHtmlWithRetry(url);
  if (!html) return base;
  const $ = cheerio.load(html);

  // Spec 013 (G2): Khoanh chính xác vùng Official Build (#wrm2-guide-panel-build .wrm2-legacy-build)
  // thay vì quét toàn trang $('img[alt]') gây nhầm lẫn với tab Counter Items / Patch Changes!
  const officialBuild = $('#wrm2-guide-panel-build .wrm2-legacy-build').first();
  const matchedCompleted: string[] = [];
  let matchedBoot = base.bootId;
  let matchedEnchant = base.enchantId;
  let matchedKeystone = base.keystoneId;
  const matchedMinorRunes: string[] = [];
  const matchedSpells: string[] = [];

  if (officialBuild.length > 0) {
    const extractStageLabels = (stageHeadingRe: RegExp): string[] => {
      const labels: string[] = [];
      officialBuild.find('.wrm2-legacy-item-stage').each((_, stEl) => {
        const heading = $(stEl).find('h4, h3').first().text().trim();
        if (!stageHeadingRe.test(heading)) return;
        $(stEl)
          .find('.wrm2-game-icon__label')
          .each((__, lbl) => {
            const t = $(lbl).text().trim();
            if (t) labels.push(t);
          });
      });
      return labels;
    };

    const spellLabels = extractStageLabels(/^SUMMONER SPELLS$/i);
    for (const lbl of spellLabels) {
      const sp = matchSpellByEnglishName(lbl);
      if (sp && !matchedSpells.includes(sp.id) && matchedSpells.length < 2) {
        matchedSpells.push(sp.id);
      }
    }

    const itemLabels = [
      ...extractStageLabels(/^CORE$/i),
      ...extractStageLabels(/^EXAMPLE BUILD$/i),
      ...extractStageLabels(/^BOOTS$/i),
    ];
    for (const lbl of itemLabels) {
      const it = matchItemByEnglishName(lbl);
      if (!it) continue;
      if (it.category === 'completed' && !matchedCompleted.includes(it.id)) {
        matchedCompleted.push(it.id);
      } else if (it.category === 'boots' && matchedBoot === base.bootId) {
        matchedBoot = it.id;
      } else if (it.category === 'enchant' && matchedEnchant === base.enchantId) {
        matchedEnchant = it.id;
      }
    }

    const runeLabels = officialBuild
      .find('.wrm2-legacy-runes .wrm2-game-icon__label')
      .map((_, el) => $(el).text().trim())
      .get()
      .filter(Boolean);
    for (const lbl of runeLabels) {
      const rn = matchRuneByEnglishName(lbl);
      if (!rn) continue;
      if (rn.slot === 'keystone' && matchedKeystone === base.keystoneId) {
        matchedKeystone = rn.id;
      } else if (rn.slot !== 'keystone' && !matchedMinorRunes.includes(rn.id)) {
        matchedMinorRunes.push(rn.id);
      }
    }
  } else {
    const imgAlts = $('img[alt]')
      .map((_, el) => $(el).attr('alt')?.trim() ?? '')
      .get()
      .filter(Boolean);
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
  }

  // Parser DOM wrm2 chính xác cho TẤT CẢ kèo Khắc chế (threats: minor + even + major/extreme) và Đồng minh hợp rơ (synergies) — KHÔNG cắt 6/5 (A5 & M2)
  const strongAgainstIds = extractMatchupIdsFromPanel(
    $,
    'section[data-wrm2-matchups-type="threats"] [data-wrm2-matchups-panel="minor"] a[href*="wr-meta.com/"]',
    champ.id,
    allChampsByKey,
    200,
  );
  const evenAgainstIds = extractMatchupIdsFromPanel(
    $,
    'section[data-wrm2-matchups-type="threats"] [data-wrm2-matchups-panel="even"] a[href*="wr-meta.com/"]',
    champ.id,
    allChampsByKey,
    200,
  );
  const weakAgainstMajor = extractMatchupIdsFromPanel(
    $,
    'section[data-wrm2-matchups-type="threats"] [data-wrm2-matchups-panel="major"] a[href*="wr-meta.com/"], section[data-wrm2-matchups-type="threats"] [data-wrm2-matchups-panel="extreme"] a[href*="wr-meta.com/"]',
    champ.id,
    allChampsByKey,
    200,
  );

  const synergyTiers: Record<string, 'ideal' | 'strong' | 'ok' | 'low'> = {};
  const synergyIds: string[] = [];
  const tierPanels: Array<'ideal' | 'strong' | 'ok' | 'low'> = ['ideal', 'strong', 'ok', 'low'];
  for (const tier of tierPanels) {
    const found = extractMatchupIdsFromPanel(
      $,
      `section[data-wrm2-matchups-type="synergies"] [data-wrm2-matchups-panel="${tier}"] a[href*="wr-meta.com/"]`,
      champ.id,
      allChampsByKey,
      200,
    );
    for (const sid of found) {
      if (!synergyTiers[sid]) {
        synergyTiers[sid] = tier;
        synergyIds.push(sid);
      }
    }
  }

  // Thử trích thứ tự nâng chiêu Q/W/E (1/2/3) từ bảng Ability Order chuẩn của wr-meta
  let skillOrder = base.skillOrder;
  const maxOrderText = $(
    '.champ-max-order, [class*="skill-order"], [class*="ability-order"], [data-wrm2-skill-order]',
  )
    .first()
    .text();
  if (maxOrderText) {
    const seq: ('1' | '2' | '3')[] = [];
    for (const ch of maxOrderText.toUpperCase()) {
      const mapped = ch === 'Q' || ch === '1' ? '1' : ch === 'W' || ch === '2' ? '2' : ch === 'E' || ch === '3' ? '3' : null;
      if (mapped && !seq.includes(mapped)) seq.push(mapped);
    }
    if (seq.length === 3) {
      skillOrder = seq;
    }
  }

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
    skillOrder,
    strongAgainstIds: strongAgainstIds.length > 0 ? strongAgainstIds : base.strongAgainstIds,
    weakAgainstIds: weakAgainstMajor.length > 0 ? weakAgainstMajor : base.weakAgainstIds,
    evenAgainstIds: evenAgainstIds.length > 0 ? evenAgainstIds : base.evenAgainstIds ?? [],
    synergyIds: synergyIds.length > 0 ? synergyIds : base.synergyIds ?? [],
    synergyTiers:
      Object.keys(synergyTiers).length > 0 ? synergyTiers : base.synergyTiers ?? {},
    sourceUrl: url,
  };
}

export async function fetchWrMetaBuilds(
  dictionary: DictionaryData,
  maxLivePages = 200,
  previousBuilds?: Record<string, WrMetaBuild>,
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
    const key = normalizeSlugKey(match[1]);
    if (!urlMap.has(key)) {
      urlMap.set(key, match[0]);
    }
  }

  const allChampsByKey = new Map<string, Champion>();
  for (const c of dictionary.champions) {
    allChampsByKey.set(normalizeSlugKey(c.enSlug), c);
    allChampsByKey.set(normalizeSlugKey(c.id), c);
    allChampsByKey.set(normalizeSlugKey(c.nameVi), c);
  }

  const builds: Record<string, WrMetaBuild> = {};
  const liveTargets: Array<{ champ: Champion; url: string }> = [];

  for (const champ of dictionary.champions) {
    const canonicalLane: LaneId = champ.primaryLanes[0] ?? 'baron';
    const url =
      urlMap.get(normalizeSlugKey(champ.enSlug)) ??
      urlMap.get(normalizeSlugKey(champ.id)) ??
      urlMap.get(normalizeSlugKey(champ.nameVi));
    if (url) {
      builds[champ.id] = previousBuilds?.[champ.id]
        ? { ...previousBuilds[champ.id], lane: canonicalLane, sourceUrl: url }
        : defaultBuildForChampion(champ, url);
      liveTargets.push({ champ, url });
    } else {
      builds[champ.id] = previousBuilds?.[champ.id]
        ? { ...previousBuilds[champ.id], lane: canonicalLane }
        : defaultBuildForChampion(champ, 'https://wr-meta.com/');
    }
  }

  const ordered = liveTargets.slice(0, maxLivePages);
  const CONCURRENCY = 6;
  for (let i = 0; i < ordered.length; i += CONCURRENCY) {
    const slice = ordered.slice(i, i + CONCURRENCY);
    const parsed = await Promise.all(
      slice.map((t) =>
        parseWrMetaChampionPage(
          t.champ,
          t.url,
          allChampsByKey,
          previousBuilds?.[t.champ.id],
        ).catch(() => previousBuilds?.[t.champ.id] ?? defaultBuildForChampion(t.champ, t.url)),
      ),
    );
    for (const b of parsed) {
      builds[b.championId] = b;
    }
  }

  // Đảo chiều đối xứng toàn cục trên đủ 144 tướng để sinh weakAgainstIds thật từ strongAgainstIds
  const strongSets = new Map<string, Set<string>>();
  const weakSets = new Map<string, Set<string>>();
  for (const [id, b] of Object.entries(builds)) {
    strongSets.set(id, new Set(b.strongAgainstIds.filter((x) => x !== id)));
    weakSets.set(id, new Set(b.weakAgainstIds.filter((x) => x !== id)));
  }

  for (const [id, b] of Object.entries(builds)) {
    for (const strongTarget of b.strongAgainstIds) {
      if (strongTarget !== id && weakSets.has(strongTarget)) {
        weakSets.get(strongTarget)!.add(id);
      }
    }
    for (const weakTarget of b.weakAgainstIds) {
      if (weakTarget !== id && strongSets.has(weakTarget)) {
        strongSets.get(weakTarget)!.add(id);
      }
    }
  }

  // E5: Khử tuyệt đối tự khắc chế & xung đột (1 đối thủ không thể vừa strong vừa weak)
  for (const [id, b] of Object.entries(builds)) {
    const sSet = strongSets.get(id) ?? new Set<string>();
    const wSet = weakSets.get(id) ?? new Set<string>();
    const conflicts: string[] = [];
    for (const x of sSet) {
      if (wSet.has(x)) conflicts.push(x);
    }
    for (const c of conflicts) {
      sSet.delete(c);
      wSet.delete(c);
    }
    sSet.delete(id);
    wSet.delete(id);
    // A5 & M2: Giữ TẤT CẢ các kèo thật — bỏ giới hạn cắt .slice(0, 6)!
    b.strongAgainstIds = Array.from(sSet);
    b.weakAgainstIds = Array.from(wSet);
    // Spec 012 (H2): Ánh xạ sạch mọi đồ đã bị Riot xóa sang món thay thế bản 7.0–7.2
    b.coreItemIds = sanitizeItemIdList(b.coreItemIds ?? []);
    b.situationalItemIds = sanitizeItemIdList(b.situationalItemIds ?? []);
    b.bootId = REMOVED_ITEM_REPLACEMENTS[b.bootId] ?? b.bootId;
    b.enchantId = REMOVED_ITEM_REPLACEMENTS[b.enchantId] ?? b.enchantId;
  }

  return {
    patch: dictionary.patch,
    updatedAt: nowIso,
    builds,
  };
}
