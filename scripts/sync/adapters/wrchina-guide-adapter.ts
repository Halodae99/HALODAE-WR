import * as cheerio from 'cheerio';
import type {
  Champion,
  DictionaryData,
  LaneId,
  MetaTierGrade,
  QuickGuideCombo,
  RankTierId,
} from '../../../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../../../src/core/types/encyclopedia.ts';
import type {
  DeepCoreItemCombo,
  DeepDetailedCounter,
  DeepLaneSynergyEntry,
  DeepRankBuildSet,
  DeepRankStatRow,
  DeepRunePage,
  DeepSkillBreakdown,
  DeepTopPlayerBuild,
  DeepTopPlayersSummary,
} from '../../../src/core/types/deep-guide.ts';
import { normalizeVietnamese } from '../../../src/core/search/index.ts';
import { REMOVED_ITEM_REPLACEMENTS } from '../normalizer/catalog-vi.ts';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

export interface WrChinaDeepChampionRaw {
  championId: string;
  difficulty: 1 | 2 | 3;
  ratings: {
    damage: number;
    toughness: number;
    utility: number;
    difficulty: number;
  };
  rankStats: DeepRankStatRow[];
  buildsByRank: Partial<Record<RankTierId, DeepRankBuildSet>>;
  topPlayersSummary?: DeepTopPlayersSummary;
  skillBreakdowns: DeepSkillBreakdown[];
  skillOrderFromGuide?: Array<'1' | '2' | '3'>;
  introVi: string;
  strengthsVi: string[];
  weaknessesVi: string[];
  combos: QuickGuideCombo[];
  earlyGameVi: string[];
  midLateGameVi: string[];
  proTipsVi: string[];
  detailedCounters: DeepDetailedCounter[];
  synergiesByLane: Partial<Record<LaneId, DeepLaneSynergyEntry[]>>;
}

const RANK_ID_MAP: Record<string, RankTierId> = {
  '1': 'diamond_plus',
  '2': 'master_plus',
  '3': 'challenger_plus',
  '4': 'sovereign',
};

const POS_ID_MAP: Record<string, LaneId> = {
  '1': 'mid',
  '2': 'baron',
  '3': 'dragon',
  '4': 'support',
  '5': 'jungle',
};

const VALID_TIERS = new Set<MetaTierGrade>(['S+', 'S', 'A', 'B', 'C', 'D']);

function normKey(s: string): string {
  return normalizeVietnamese(s).replace(/[^a-z0-9]/g, '');
}

/** Khử sạch ký tự tiếng Trung (\u4E00-\u9FFF) khỏi văn bản đầu ra (Luật 2 / G1) */
export function stripChineseStrict(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw
    .replace(/[\u3000-\u303F\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

async function fetchTextRetry(url: string, retries = 1): Promise<string | null> {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return await res.text();
    } catch {
      // retry
    }
    if (i < retries) await new Promise((r) => setTimeout(r, 250 * (i + 1)));
  }
  return null;
}

async function fetchJsonRetry<T>(url: string, retries = 2): Promise<T | null> {
  const txt = await fetchTextRetry(url, retries);
  if (!txt) return null;
  try {
    return JSON.parse(txt) as T;
  } catch {
    return null;
  }
}

interface LookupMaps {
  champBySlugKey: Map<string, Champion>;
  rankedItemByIconFile: Map<string, string>;
  rankedItemByNameKey: Map<string, string>;
  rankedItemIds: Set<string>;
  runeByIconFile: Map<string, string>;
  runeByNameKey: Map<string, string>;
  spellByKey: Map<string, string>;
}

function buildLookupMaps(
  dictionary: DictionaryData,
  encyclopedia: GameEncyclopediaData,
): LookupMaps {
  const champBySlugKey = new Map<string, Champion>();
  for (const c of dictionary.champions) {
    champBySlugKey.set(normKey(c.id), c);
    champBySlugKey.set(normKey(c.nameVi), c);
    champBySlugKey.set(normKey(c.enSlug), c);
  }
  const addAlias = (alias: string, id: string) => {
    const found = dictionary.champions.find((c) => c.id === id);
    if (found) champBySlugKey.set(normKey(alias), found);
  };
  addAlias('wukong', 'monkeyking');
  addAlias('nunuwillump', 'nunu');
  addAlias('nunuandwillump', 'nunu');
  addAlias('renataglasc', 'renata');
  addAlias('drmundo', 'drmundo');

  const rankedItemIds = new Set<string>();
  const rankedItemByIconFile = new Map<string, string>();
  const rankedItemByNameKey = new Map<string, string>();

  for (const it of encyclopedia.items) {
    if (!Array.isArray(it.gameModes) || !it.gameModes.includes('ranked')) continue;
    const mappedId = REMOVED_ITEM_REPLACEMENTS[it.itemId] ?? it.itemId;
    rankedItemIds.add(mappedId);
    rankedItemByNameKey.set(normKey(it.nameVi), mappedId);
    const fileMatch = it.iconUrl.match(/\/([^/?]+)\.(?:png|webp|jpg)/i);
    if (fileMatch) {
      rankedItemByIconFile.set(fileMatch[1].toLowerCase(), mappedId);
    }
  }
  for (const it of dictionary.items) {
    if (!rankedItemIds.has(it.id)) continue;
    rankedItemByNameKey.set(normKey(it.nameVi), it.id);
    if (it.enSlug) rankedItemByNameKey.set(normKey(it.enSlug), it.id);
  }
  // Bổ sung tên tiếng Việt biến thể trên wrchina.gg
  const itemAliases: Array<[string, string]> = [
    ['Gươm Suy Vong', 'blade-of-the-ruined-king'],
    ['Gươm Vô Danh', 'blade-of-the-ruined-king'],
    ['Giày Xung Kích', 'boots-plated-steelcaps'],
    ['Immortal Treads', 'boots-mercury-treads'],
    ['Giày Thép', 'boots-plated-steelcaps'],
    ['Giày Phàm Ăn', 'boots-gluttonous'],
    ['Giày Năng Lượng', 'boots-of-mana'],
    ['Giày Cuồng Nộ', 'boots-berserkers'],
    ['Giày Khai Sáng', 'boots-lucidity'],
    ['Ngọn Giáo Shojin', 'spear-of-shojin'],
    ['Rìu Đen', 'black-cleaver'],
    ['Tam Hợp Kiếm', 'trinity-force'],
    ['Búa Tiến Công', 'hullbreaker'],
    ['Nguyệt Đao', 'eclipse'],
    ['Vũ Điệu Tử Thần', 'deaths-dance'],
    ['Móng Vuốt Sterak', 'steraks-gage'],
    ['Chùy Gai Malmortius', 'maw-of-malmortius'],
    ['Giáp Thiên Thần', 'guardian-angel'],
    ['Giáp Bảo Hộ Bình Minh', 'amaranths-twinguard'],
    ['Dây Chuyền Chữ Thập', 'banshee-s-veil'],
    ['Vòng Sắt Cổ Tự', 'kaenic-rookern'],
    ['Áo Choàng Hắc Quang', 'hollow-radiance'],
    ['Giáo Thiên Ly', 'sundered-sky'],
    ['Áo Choàng Nhật Thực', 'searing-crown'],
  ];
  for (const [alias, id] of itemAliases) {
    if (rankedItemIds.has(id)) rankedItemByNameKey.set(normKey(alias), id);
  }

  const runeByIconFile = new Map<string, string>();
  const runeByNameKey = new Map<string, string>();
  for (const r of encyclopedia.runes) {
    runeByNameKey.set(normKey(r.nameVi), r.id);
    runeByNameKey.set(normKey(r.id), r.id);
    const fm = r.iconUrl.match(/\/([^/?]+)\.(?:png|webp|jpg)/i);
    if (fm) runeByIconFile.set(fm[1].toLowerCase(), r.id);
  }
  for (const r of dictionary.runes) {
    runeByNameKey.set(normKey(r.nameVi), r.id);
    runeByNameKey.set(normKey(r.id), r.id);
  }
  // Map icon filename biến thể của Tencent CN sang ID chuẩn
  const runeFileAliases: Array<[string, string]> = [
    ['keystone_graspoftheundying', 'grasp'],
    ['keystone_conqueror', 'conqueror'],
    ['keystone_electrocute', 'electrocute'],
    ['keystone_lethaltempo', 'lethal-tempo'],
    ['keystone_firststrike', 'first-strike'],
    ['keystone_fleetfootwork', 'fleet-footwork'],
    ['keystone_phaserush', 'phase-rush'],
    ['keystone_summonaery', 'aery'],
    ['keystone_aftershock', 'aftershock'],
    ['keystone_arcanecomet', 'arcane-comet'],
    ['keystone_empowerment', 'empowerment'],
    ['keystone_glacialaugment', 'glacial-augment'],
    ['keystone_darkharvest', 'dark-harvest'],
    ['defense_demolish', 'demolish'],
    ['defense_regeneration', 'second-wind'],
    ['defense_tenacity', 'perseverance'],
    ['defense_boneplating', 'bone-plating'],
    ['defense_overgrowth', 'overgrowth'],
    ['offense_suddenimpact', 'sudden-impact'],
    ['offense_brutal', 'brutal'],
    ['precision_triumph', 'triumph'],
    ['precision_laststand', 'last-stand'],
    ['precision_alacrity', 'legend-alacrity'],
    ['precision_coupdegrace', 'coup-de-grace'],
    ['precision_giantslayer', 'giant-slayer'],
  ];
  for (const [f, id] of runeFileAliases) {
    if (!runeByIconFile.has(f)) runeByIconFile.set(f, id);
  }

  const spellByKey = new Map<string, string>();
  for (const sp of dictionary.spells) {
    spellByKey.set(normKey(sp.id), sp.id);
    spellByKey.set(normKey(sp.nameVi), sp.id);
  }
  for (const [alias, id] of [
    ['flash', 'flash'],
    ['ignite', 'ignite'],
    ['barrier', 'barrier'],
    ['exhaust', 'exhaust'],
    ['heal', 'heal'],
    ['ghost', 'ghost'],
    ['smite', 'smite'],
    ['teleport', 'teleport'],
    ['cleanse', 'cleanse'],
    ['toc bien', 'flash'],
    ['thieu dot', 'ignite'],
    ['la chan', 'barrier'],
    ['kiet suc', 'exhaust'],
    ['hoi mau', 'heal'],
    ['toc hanh', 'ghost'],
    ['trung phat', 'smite'],
    ['dich chuyen', 'teleport'],
    ['thanh tay', 'cleanse'],
  ] as const) {
    spellByKey.set(normKey(alias), id);
  }

  return {
    champBySlugKey,
    rankedItemByIconFile,
    rankedItemByNameKey,
    rankedItemIds,
    runeByIconFile,
    runeByNameKey,
    spellByKey,
  };
}

function resolveItemId(
  maps: LookupMaps,
  nameAlt?: string,
  iconPath?: string,
): string | null {
  if (iconPath) {
    const m = iconPath.match(/\/([^/?]+)\.(?:png|webp|jpg)/i);
    if (m) {
      const byIcon = maps.rankedItemByIconFile.get(m[1].toLowerCase());
      if (byIcon && maps.rankedItemIds.has(byIcon)) return byIcon;
    }
  }
  if (nameAlt) {
    const k = normKey(nameAlt);
    const byName = maps.rankedItemByNameKey.get(k);
    if (byName && maps.rankedItemIds.has(byName)) return byName;
  }
  return null;
}

function resolveRuneId(
  maps: LookupMaps,
  nameAlt?: string,
  iconPath?: string,
): string | null {
  if (iconPath) {
    const m = iconPath.match(/\/([^/?]+)\.(?:png|webp|jpg)/i);
    if (m) {
      const byIcon = maps.runeByIconFile.get(m[1].toLowerCase());
      if (byIcon) return byIcon;
    }
  }
  if (nameAlt) {
    const byName = maps.runeByNameKey.get(normKey(nameAlt));
    if (byName) return byName;
  }
  return null;
}

function resolveSpellId(maps: LookupMaps, nameAlt?: string, src?: string): string | null {
  if (src) {
    const m = src.match(/\/s\/([a-z0-9_-]+)\.(?:webp|png)/i);
    if (m) {
      const bySrc = maps.spellByKey.get(normKey(m[1]));
      if (bySrc) return bySrc;
    }
  }
  if (nameAlt) {
    return maps.spellByKey.get(normKey(nameAlt)) ?? null;
  }
  return null;
}

function parseComboItem(rawText: string, idx: number, champNameVi: string): QuickGuideCombo {
  const clean = stripChineseStrict(rawText);
  const sepMatch = clean.match(/^(.{4,110}?)\s*(?:—|–| - |:)\s+(.+)$/);
  const head = sepMatch ? sepMatch[1].trim() : clean.slice(0, 75);
  const noteVi = sepMatch ? sepMatch[2].trim() : clean;

  // Tách bước bấm từ đầu câu combo (VD "Q -> AA -> E -> 2x AA" hoặc "Q rồi đánh thường, sau đó E...")
  let steps: string[] = [];
  if (/→|->|>/.test(head)) {
    steps = head
      .split(/\s*(?:→|->|>)\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 45);
  } else {
    const tokenRe =
      /\b(?:Q|W|E|R|AA|Tốc Biến|Flash|Đánh thường|2x\s*AA|Nội tại|Chiêu\s*[123])\b/g;
    const found = head.match(tokenRe);
    if (found && found.length >= 2) {
      const mapped = found.slice(0, 6).map((t) => {
        const up = t.toUpperCase();
        if (up === 'Q') return 'Chiêu 1 (Q)';
        if (up === 'W') return 'Chiêu 2 (W)';
        if (up === 'E') return 'Chiêu 3 (E)';
        if (up === 'R') return 'Chiêu cuối (R)';
        if (up === 'AA') return 'Đánh thường';
        if (up === 'FLASH') return 'Tốc Biến';
        return t;
      });
      steps = mapped.filter((step, i) => i === 0 || step !== mapped[i - 1]);
    }
  }

  if (steps.length < 2) {
    steps = [head.length <= 65 ? head : `Nhịp mở combo #${idx + 1}`, 'Bồi sát thương & giữ vị trí'];
  }

  return {
    titleVi:
      head.length <= 72
        ? head
        : `Combo thực chiến #${idx + 1} của ${champNameVi}`,
    stepsVi: steps.slice(0, 6),
    noteVi,
  };
}

function parseLaneFromHeader(headerText: string): LaneId | null {
  const low = normalizeVietnamese(headerText);
  if (low.includes('rung') || low.includes('jungle')) return 'jungle';
  if (low.includes('giua') || low.includes('mid')) return 'mid';
  if (low.includes('duoi') || low.includes('xa thu') || low.includes('rong') || low.includes('adc')) {
    return 'dragon';
  }
  if (low.includes('ho tro') || low.includes('support')) return 'support';
  if (low.includes('baron') || low.includes('top') || low.includes('solo')) return 'baron';
  return null;
}

function parseWrChinaSsrPage(
  html: string,
  champ: Champion,
  maps: LookupMaps,
): Omit<WrChinaDeepChampionRaw, 'difficulty' | 'ratings' | 'rankStats' | 'buildsByRank'> {
  const $ = cheerio.load(html);

  // 1. Top 30 CN summary & public player builds (0 chữ Trung!)
  let topPlayersSummary: DeepTopPlayersSummary | undefined;
  const t3 = $('.t3').first();
  if (t3.length > 0) {
    const updatedDate = t3.attr('data-d') || undefined;
    const countText = t3.find('p.td').first().text();
    const countMatch = countText.match(/(\d+)\s*\/\s*30/);
    const sampleCount = countMatch ? Number(countMatch[1]) : 0;

    const topItems: Array<{ itemId: string; usagePct: number }> = [];
    const seenTopItems = new Set<string>();
    t3.find('details.pu summary .it > span').each((_, sp) => {
      const img = $(sp).find('img').first();
      const itemId = resolveItemId(maps, img.attr('alt'), img.attr('src'));
      const pctM = $(sp).text().match(/(\d+(?:\.\d+)?)%/);
      if (itemId && pctM && !seenTopItems.has(itemId)) {
        seenTopItems.add(itemId);
        topItems.push({ itemId, usagePct: Math.round(Number(pctM[1])) });
      }
    });

    const topRunes: Array<{ runeId: string; usagePct: number }> = [];
    const seenTopRunes = new Set<string>();
    t3.find('details.pu summary .ru > span').each((_, sp) => {
      const img = $(sp).find('img').first();
      const runeId = resolveRuneId(maps, img.attr('alt'), img.attr('src'));
      const pctM = $(sp).text().match(/(\d+(?:\.\d+)?)%/);
      if (runeId && pctM && !seenTopRunes.has(runeId)) {
        seenTopRunes.add(runeId);
        topRunes.push({ runeId, usagePct: Math.round(Number(pctM[1])) });
      }
    });

    const players: DeepTopPlayerBuild[] = [];
    t3.find('.tg .pl').each((idx, plEl) => {
      if (players.length >= 12) return;
      const rkText = $(plEl).find('.rk').text();
      const rkM = rkText.match(/(\d+)/);
      const rank = rkM ? Number(rkM[1]) : idx + 1;

      const itemIds: string[] = [];
      $(plEl)
        .find('.it img')
        .each((__, im) => {
          const id = resolveItemId(maps, $(im).attr('alt'), $(im).attr('src'));
          if (id && !itemIds.includes(id)) itemIds.push(id);
        });

      const runeIds: string[] = [];
      $(plEl)
        .find('.ru img')
        .each((__, im) => {
          const id = resolveRuneId(maps, $(im).attr('alt'), $(im).attr('src'));
          if (id && !runeIds.includes(id)) runeIds.push(id);
        });

      const spellIds: string[] = [];
      $(plEl)
        .find('.sp img')
        .each((__, im) => {
          const id = resolveSpellId(maps, $(im).attr('alt'), $(im).attr('src'));
          if (id && !spellIds.includes(id)) spellIds.push(id);
        });

      if (itemIds.length >= 3) {
        players.push({
          rank,
          tagVi: `Cao thủ #${rank} CN`,
          itemIds: itemIds.slice(0, 6),
          runeIds: runeIds.slice(0, 5),
          spellIds: spellIds.slice(0, 2),
        });
      }
    });

    if (topItems.length > 0 || players.length > 0) {
      topPlayersSummary = {
        ...(updatedDate ? { updatedDate } : {}),
        sampleCount: sampleCount || players.length,
        topItems: topItems.slice(0, 6),
        topRunes: topRunes.slice(0, 6),
        players,
      };
    }
  }

  // 2. 5 Kỹ năng chi tiết (sát thương, hồi chiêu, năng lượng)
  const skillBreakdowns: DeepSkillBreakdown[] = [];
  $('.abilities .ability').each((idx, abEl) => {
    const slotRaw = $(abEl).find('.slot').text().trim().toUpperCase();
    const slot: 'P' | '1' | '2' | '3' | 'R' =
      slotRaw.includes('NỘI') || slotRaw === 'P' || idx === 0
        ? 'P'
        : slotRaw === 'Q' || slotRaw === '1'
          ? '1'
          : slotRaw === 'W' || slotRaw === '2'
            ? '2'
            : slotRaw === 'E' || slotRaw === '3'
              ? '3'
              : 'R';
    const nameVi = stripChineseStrict($(abEl).find('.anm').text()) || `Kỹ năng ${slot}`;
    const cdRaw = stripChineseStrict($(abEl).find('.ab-cd').text());
    let cooldownText = slot === 'P' ? 'Nội tại' : 'Theo cấp chiêu';
    let costText: string | undefined;
    const cdM = cdRaw.match(/Hồi chiêu:\s*([^·]+)/i);
    if (cdM) cooldownText = cdM[1].trim();
    const costM = cdRaw.match(/(?:Năng lượng|Nội năng|Máu|Chi phí):\s*([^·]+)/i);
    if (costM) costText = costM[1].trim();

    const damageLinesVi: string[] = [];
    $(abEl)
      .find('ul.ab-n li')
      .each((__, li) => {
        const line = stripChineseStrict($(li).text());
        if (line) damageLinesVi.push(line);
      });

    skillBreakdowns.push({
      slot,
      nameVi,
      cooldownText,
      ...(costText ? { costText } : {}),
      damageLinesVi: damageLinesVi.slice(0, 5),
      descriptionVi: '',
    });
  });

  // 3. Giáo trình 7 mục từ #guide
  const guideH2 = $('#guide');
  const guideSiblings = guideH2.length > 0 ? guideH2.nextUntil('h2') : $();
  let introVi = '';
  const strengthsVi: string[] = [];
  const weaknessesVi: string[] = [];
  const combos: QuickGuideCombo[] = [];
  const earlyGameVi: string[] = [];
  const midLateGameVi: string[] = [];
  const proTipsVi: string[] = [];
  let skillOrderFromGuide: Array<'1' | '2' | '3'> | undefined;

  let currentSection = '';
  guideSiblings.each((_, el) => {
    const tag = String($(el).prop('tagName') ?? '').toLowerCase();
    const cls = $(el).attr('class') || '';

    if (tag === 'p' && cls.includes('g-over')) {
      introVi = stripChineseStrict($(el).text());
      return;
    }

    if ($(el).find('.g-str').length > 0 || cls.includes('g-str')) {
      $(el)
        .find('.g-str li')
        .each((__, li) => {
          const t = stripChineseStrict($(li).text());
          if (t) strengthsVi.push(t);
        });
      $(el)
        .find('.g-wk li')
        .each((__, li) => {
          const t = stripChineseStrict($(li).text());
          if (t) weaknessesVi.push(t);
        });
      return;
    }

    if (tag === 'h3') {
      const h = normalizeVietnamese($(el).text());
      if (h.includes('combo')) currentSection = 'combo';
      else if (h.includes('dau game') || h.includes('early')) currentSection = 'early';
      else if (h.includes('giua') || h.includes('cuoi') || h.includes('giao tranh')) {
        currentSection = 'midlate';
      } else if (h.includes('meo') || h.includes('pro')) currentSection = 'protips';
      else currentSection = '';
      return;
    }

    if (tag === 'ul' && (cls.includes('g-combos') || currentSection === 'combo')) {
      $(el)
        .find('li')
        .each((cIdx, li) => {
          const txt = stripChineseStrict($(li).text());
          if (txt.length >= 12) combos.push(parseComboItem(txt, cIdx, champ.nameVi));
        });
      return;
    }

    if (tag === 'p') {
      const txt = stripChineseStrict($(el).text());
      if (!txt) return;
      // Kiểm tra dòng "Thứ tự lên kỹ năng: Q > E > W"
      if (/thứ tự lên kỹ năng|skill order/i.test(txt)) {
        const orderM = txt.match(/\b([QWE123])\s*[>→]\s*([QWE123])\s*[>→]\s*([QWE123])\b/i);
        if (orderM) {
          const mapSlot = (c: string): '1' | '2' | '3' =>
            c.toUpperCase() === 'Q' || c === '1'
              ? '1'
              : c.toUpperCase() === 'W' || c === '2'
                ? '2'
                : '3';
          const seq = [mapSlot(orderM[1]), mapSlot(orderM[2]), mapSlot(orderM[3])];
          if (new Set(seq).size === 3) skillOrderFromGuide = seq;
        }
        return;
      }
      if (currentSection === 'early') earlyGameVi.push(txt);
      else if (currentSection === 'midlate') midLateGameVi.push(txt);
      else if (currentSection === 'protips') proTipsVi.push(txt);
      else if (!introVi && txt.length >= 30) introVi = txt;
      return;
    }

    if (tag === 'ul') {
      $(el)
        .find('li')
        .each((__, li) => {
          const txt = stripChineseStrict($(li).text());
          if (!txt) return;
          if (currentSection === 'protips') proTipsVi.push(txt);
          else if (currentSection === 'early') earlyGameVi.push(txt);
          else if (currentSection === 'midlate') midLateGameVi.push(txt);
        });
    }
  });

  // 4. Kèo khắc chế chuyên sâu (.ctr-grid details.ctr)
  const detailedCounters: DeepDetailedCounter[] = [];
  $('.ctr-grid details.ctr').each((_, det) => {
    const href = $(det).find('a.ctr-go').attr('href') || '';
    const slugM = href.match(/\/vi\/c\/([a-z0-9-]+)\//i);
    const altName = $(det).find('summary img').attr('alt') || '';
    const enemy =
      (slugM ? maps.champBySlugKey.get(normKey(slugM[1])) : undefined) ??
      maps.champBySlugKey.get(normKey(altName));
    if (!enemy || enemy.id === champ.id) return;

    const sevRaw = normalizeVietnamese($(det).find('.csev').text());
    const difficultyVi: DeepDetailedCounter['difficultyVi'] = sevRaw.includes('bat loi')
      ? 'Bất lợi'
      : sevRaw.includes('thuan')
        ? 'Thuận lợi'
        : 'Đấu kỹ năng';

    const ps = $(det)
      .find('p')
      .map((__, p) => stripChineseStrict($(p).text()))
      .get()
      .filter(Boolean);
    const cleanField = (s: string) => s.replace(/^[^:]{3,65}:\s*/, '').trim();
    const whyCounterVi = cleanField(ps[0] ?? '');
    const howToPlayVi = cleanField(ps[1] ?? '');

    if (whyCounterVi.length >= 12 && howToPlayVi.length >= 12) {
      detailedCounters.push({
        enemyId: enemy.id,
        difficultyVi,
        whyCounterVi,
        howToPlayVi,
      });
    }
  });

  // 5. Đồng minh chia 4 đường (.syn-sez)
  const synergiesByLane: Partial<Record<LaneId, DeepLaneSynergyEntry[]>> = {};
  $('.syn-sez').each((_, sez) => {
    const lane = parseLaneFromHeader($(sez).find('h3.syn-corsia').text());
    if (!lane) return;
    const entries: DeepLaneSynergyEntry[] = [];
    $(sez)
      .find('.syn-card')
      .each((__, card) => {
        const title = $(card).find('.syn-capo b').text();
        const parts = title.split('+').map((s) => s.trim());
        const allyName = parts[parts.length - 1] ?? '';
        const ally = maps.champBySlugKey.get(normKey(allyName));
        if (!ally || ally.id === champ.id) return;
        const badge = normalizeVietnamese($(card).find('.csev').text());
        const isTopPick = badge.includes('tot nhat') || badge.includes('top');
        const reasonVi = stripChineseStrict($(card).find('p.syn-why').text());
        if (reasonVi.length >= 12 && !entries.some((e) => e.allyId === ally.id)) {
          entries.push({ allyId: ally.id, ...(isTopPick ? { isTopPick: true } : {}), reasonVi });
        }
      });
    if (entries.length > 0) {
      synergiesByLane[lane] = entries.slice(0, 5);
    }
  });

  return {
    championId: champ.id,
    topPlayersSummary,
    skillBreakdowns,
    ...(skillOrderFromGuide ? { skillOrderFromGuide } : {}),
    introVi,
    strengthsVi: strengthsVi.slice(0, 5),
    weaknessesVi: weaknessesVi.slice(0, 5),
    combos: combos.slice(0, 4),
    earlyGameVi: earlyGameVi.slice(0, 4),
    midLateGameVi: midLateGameVi.slice(0, 4),
    proTipsVi: proTipsVi.slice(0, 5),
    detailedCounters: detailedCounters.slice(0, 8),
    synergiesByLane,
  };
}

interface WrChinaBuildApiResp {
  rank_level?: number;
  positions?: Array<{
    pos?: string;
    core?: Array<{
      items?: Array<{ id?: string; name?: string; icon?: string }>;
      win?: number;
      pick?: number;
    }>;
    runes?: Array<{
      runes?: Array<{ id?: string; name?: string; icon?: string }>;
      win?: number;
      pick?: number;
    }>;
  }>;
}

interface WrChinaChampApiStatRow {
  pos?: string;
  win?: number;
  pick?: number;
  appear?: number;
  ban?: number;
  tier?: string;
  rank?: number;
  n?: number;
}

interface WrChinaChampApiResp {
  difficulty?: number;
  damage?: number;
  survive?: number;
  assist?: number;
  stats?: Record<
    string,
    {
      label?: string;
      rows?: WrChinaChampApiStatRow[];
    }
  >;
}

interface WrChinaDataApiResp {
  champ_index?: Record<
    string,
    Record<string, Record<string, { tier?: string; score?: number; rank?: number; n?: number }>>
  >;
}

function extractBuildSetFromApi(
  resp: WrChinaBuildApiResp | null,
  preferredLane: LaneId,
  maps: LookupMaps,
): DeepRankBuildSet | null {
  if (!resp?.positions || resp.positions.length === 0) return null;
  const matchedPos =
    resp.positions.find((p) => POS_ID_MAP[String(p.pos)] === preferredLane) ??
    resp.positions[0];
  if (!matchedPos) return null;

  const coreCombos: DeepCoreItemCombo[] = [];
  for (const row of matchedPos.core ?? []) {
    const ids: string[] = [];
    for (const it of row.items ?? []) {
      const id = resolveItemId(maps, it.name, it.icon);
      if (id && !ids.includes(id)) ids.push(id);
    }
    if (ids.length >= 2 && Number.isFinite(row.win) && Number.isFinite(row.pick)) {
      coreCombos.push({
        itemIds: ids.slice(0, 3),
        winRate: Number((row.win ?? 50).toFixed(1)),
        pickRate: Number((row.pick ?? 1).toFixed(2)),
      });
    }
  }

  const runePages: DeepRunePage[] = [];
  for (const row of matchedPos.runes ?? []) {
    const ids: string[] = [];
    for (const rn of row.runes ?? []) {
      const id = resolveRuneId(maps, rn.name, rn.icon);
      if (id && !ids.includes(id)) ids.push(id);
    }
    if (ids.length >= 4 && Number.isFinite(row.win) && Number.isFinite(row.pick)) {
      runePages.push({
        runeIds: ids.slice(0, 5),
        winRate: Number((row.win ?? 50).toFixed(1)),
        pickRate: Number((row.pick ?? 1).toFixed(2)),
      });
    }
  }

  if (coreCombos.length === 0 && runePages.length === 0) return null;
  return {
    coreCombos: coreCombos.slice(0, 5),
    runePages: runePages.slice(0, 3),
  };
}

export async function fetchAllWrChinaDeepGuides(params: {
  dictionary: DictionaryData;
  encyclopedia: GameEncyclopediaData;
}): Promise<Record<string, WrChinaDeepChampionRaw>> {
  const { dictionary, encyclopedia } = params;
  const maps = buildLookupMaps(dictionary, encyclopedia);

  // 1. Lấy bảng xếp hạng 4 bậc rank & danh sách slug chính xác từ WRChina
  const [dataJson, seedHtml] = await Promise.all([
    fetchJsonRetry<WrChinaDataApiResp>('https://wrchina.gg/api/data.json'),
    fetchTextRetry('https://wrchina.gg/vi/c/fiora/'),
  ]);

  const slugByChampKey = new Map<string, string>();
  if (seedHtml) {
    const $seed = cheerio.load(seedHtml);
    $seed('#ssr a[href^="/vi/c/"]').each((_, a) => {
      const href = $seed(a).attr('href') || '';
      const m = href.match(/^\/vi\/c\/([a-z0-9-]+)\/$/i);
      if (m) {
        slugByChampKey.set(normKey(m[1]), m[1]);
      }
    });
  }

  const resolveSlug = (c: Champion): string => {
    const special: Record<string, string> = {
      monkeyking: 'wukong',
      nunu: 'nunu-willump',
      leesin: 'lee-sin',
      drmundo: 'dr-mundo',
      masteryi: 'master-yi',
      xinzhao: 'xin-zhao',
      jarvaniv: 'jarvan-iv',
      aurelionsol: 'aurelion-sol',
      missfortune: 'miss-fortune',
      twistedfate: 'twisted-fate',
      tahmkench: 'tahm-kench',
      renata: 'renata-glasc',
      kaisa: 'kaisa',
      khazix: 'khazix',
      reksai: 'reksai',
      ksante: 'ksante',
      velkoz: 'velkoz',
      chogath: 'chogath',
      kogmaw: 'kogmaw',
      belveth: 'belveth',
    };
    return (
      slugByChampKey.get(normKey(c.id)) ??
      slugByChampKey.get(normKey(c.enSlug)) ??
      special[c.id] ??
      c.enSlug.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
    );
  };

  const out: Record<string, WrChinaDeepChampionRaw> = {};
  const CONCURRENCY = 4;

  for (let i = 0; i < dictionary.champions.length; i += CONCURRENCY) {
    const batch = dictionary.champions.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (champ): Promise<WrChinaDeepChampionRaw> => {
        const slug = resolveSlug(champ);
        const cnId = champ.cnId;
        const primaryLane = champ.primaryLanes[0] ?? 'baron';

        const [html, champApi, build1, build2, build3, build4] = await Promise.all([
          fetchTextRetry(`https://wrchina.gg/vi/c/${slug}/`, 1),
          cnId ? fetchJsonRetry<WrChinaChampApiResp>(`https://wrchina.gg/api/champion/${cnId}.json`, 1) : Promise.resolve(null),
          cnId ? fetchJsonRetry<WrChinaBuildApiResp>(`https://wrchina.gg/api/build/${cnId}.json`, 1) : Promise.resolve(null),
          cnId ? fetchJsonRetry<WrChinaBuildApiResp>(`https://wrchina.gg/api/build/${cnId}_2.json`, 0) : Promise.resolve(null),
          cnId ? fetchJsonRetry<WrChinaBuildApiResp>(`https://wrchina.gg/api/build/${cnId}_3.json`, 0) : Promise.resolve(null),
          cnId ? fetchJsonRetry<WrChinaBuildApiResp>(`https://wrchina.gg/api/build/${cnId}_4.json`, 0) : Promise.resolve(null),
        ]);

        const clampRating = (v: number | undefined, fb: number): number =>
          v && v >= 1 && v <= 3 ? Math.round(v) : fb;

        const diffNum = clampRating(
          champApi?.difficulty,
          champ.difficulty === 'hard' ? 3 : champ.difficulty === 'medium' ? 2 : 1,
        ) as 1 | 2 | 3;

        const ratings = {
          damage: clampRating(champApi?.damage, 2),
          toughness: clampRating(champApi?.survive, 2),
          utility: clampRating(champApi?.assist, 2),
          difficulty: diffNum,
        };

        // 4 bậc rank + thứ hạng #X / N trong đường chính (đọc đúng cấu trúc stats[rk].rows[] thật của wrchina.gg!)
        const rankStats: DeepRankStatRow[] = [];
        const idxChamp = cnId ? dataJson?.champ_index?.[cnId] : undefined;
        for (const [rkKey, rankTier] of Object.entries(RANK_ID_MAP)) {
          const laneMap = idxChamp?.[rkKey];
          const statRows = champApi?.stats?.[rkKey]?.rows ?? [];
          if (!laneMap && statRows.length === 0) continue;

          let chosenRow = statRows.find((r) => POS_ID_MAP[String(r.pos)] === primaryLane);
          if (!chosenRow && statRows.length > 0) chosenRow = statRows[0];

          const chosenPosKey =
            chosenRow?.pos ??
            Object.entries(POS_ID_MAP).find(([, lid]) => lid === primaryLane && Boolean(laneMap?.[lid]))?.[0] ??
            Object.keys(laneMap ?? {})[0] ??
            null;
          if (!chosenPosKey) continue;

          const idxInfo = laneMap?.[chosenPosKey];
          const rawTier = ((chosenRow?.tier ?? idxInfo?.tier ?? 'B') as MetaTierGrade);
          const tier: MetaTierGrade = VALID_TIERS.has(rawTier) ? rawTier : 'B';

          // Chỉ ghi khi có số liệu thật từ API (tuyệt đối không điền số giả 50/2/0.5!)
          const realWin = chosenRow?.win;
          const realPick = chosenRow?.pick ?? chosenRow?.appear;
          const realBan = chosenRow?.ban;
          if (typeof realWin !== 'number' || typeof realPick !== 'number') continue;

          rankStats.push({
            rankTier,
            lane: POS_ID_MAP[chosenPosKey] ?? primaryLane,
            tier,
            winRate: Number(realWin.toFixed(2)),
            pickRate: Number(realPick.toFixed(2)),
            banRate: Number((realBan ?? 0).toFixed(2)),
            laneRank: chosenRow?.rank ?? idxInfo?.rank ?? 1,
            laneTotal: chosenRow?.n ?? idxInfo?.n ?? 40,
          });
        }

        const buildsByRank: Partial<Record<RankTierId, DeepRankBuildSet>> = {};
        const b1 = extractBuildSetFromApi(build1, primaryLane, maps);
        const b2 = extractBuildSetFromApi(build2, primaryLane, maps);
        const b3 = extractBuildSetFromApi(build3, primaryLane, maps);
        const b4 = extractBuildSetFromApi(build4, primaryLane, maps);
        if (b1) buildsByRank.diamond_plus = b1;
        if (b2) buildsByRank.master_plus = b2;
        if (b3) buildsByRank.challenger_plus = b3;
        if (b4) buildsByRank.sovereign = b4;

        const ssrParsed = html
          ? parseWrChinaSsrPage(html, champ, maps)
          : {
              championId: champ.id,
              skillBreakdowns: [],
              introVi: '',
              strengthsVi: [],
              weaknessesVi: [],
              combos: [],
              earlyGameVi: [],
              midLateGameVi: [],
              proTipsVi: [],
              detailedCounters: [],
              synergiesByLane: {},
            };

        return {
          ...ssrParsed,
          difficulty: diffNum,
          ratings,
          rankStats,
          buildsByRank,
        };
      }),
    );

    for (const r of results) {
      out[r.championId] = r;
    }
    if ((i + CONCURRENCY) % 24 === 0 || i + CONCURRENCY >= dictionary.champions.length) {
      console.log(
        `[WRChina Deep] Synced ${Math.min(i + CONCURRENCY, dictionary.champions.length)}/${dictionary.champions.length} champions...`,
      );
    }
  }

  return out;
}
