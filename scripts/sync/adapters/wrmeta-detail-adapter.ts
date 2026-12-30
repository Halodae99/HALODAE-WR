import * as cheerio from 'cheerio';
import type {
  Champion,
  DictionaryData,
  MechanicsWikiData,
  QuickGuidesData,
} from '../../../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../../../src/core/types/encyclopedia.ts';
import type {
  ChampionDetailAbilityWr,
  ChampionDetailCommunityBuild,
  ChampionDetailCounterItemGroup,
  ChampionDetailItemRef,
  ChampionDetailPatchEntry,
  ChampionDetailPatchSection,
  ChampionDetailRuneRef,
  ChampionDetailSpellRef,
  ChampionDetailWrMetaBlock,
} from '../../../src/core/types/champion-detail-file.ts';
import { cleanRiotSkillTextVi } from '../../../src/core/guide-engine/index.ts';
import { normalizeVietnamese } from '../../../src/core/search/index.ts';
import { stripChineseCharsOnly } from './wrchina-guida-only-adapter.ts';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const WRMETA_ORIGIN = 'https://wr-meta.com';

function normKey(s: string): string {
  return normalizeVietnamese(s).replace(/[^a-z0-9]/g, '');
}

function toAbsWrMetaUrl(src: string | undefined): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed || /^data:/i.test(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `${WRMETA_ORIGIN}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

function getWrMetaImgSrc($el: cheerio.Cheerio<any>): string | undefined {
  const candidates = [
    $el.attr('data-src'),
    $el.attr('data-lazy-src'),
    $el.attr('data-original'),
    $el.attr('src'),
  ];
  for (const c of candidates) {
    if (c && c.trim() && !/^data:/i.test(c.trim())) return c.trim();
  }
  return undefined;
}

/** Từ điển Việt hóa chuẩn tên Giày T3, Phụ kiện & Trang bị mới xuất hiện trên wr-meta.com */
const EXTRA_ITEM_VI_MAP: Record<string, { nameVi: string; itemId?: string; tierTag?: 'T3' }> = {
  trinketwardingtotem: { nameVi: 'Mắt Vật Tổ (Phụ kiện)' },
  trinketcontrolward: { nameVi: 'Mắt Kiểm Soát (Phụ kiện)' },
  trinketoraclelens: { nameVi: 'Máy Quét Oracle (Phụ kiện)' },
  blackfiretorch: { nameVi: 'Đuốc Lửa Đen' },
  spellslingersshoes: { nameVi: 'Giày Pháp Sư T3', tierTag: 'T3' },
  armoredadvance: { nameVi: 'Giày Thép Gai T3', tierTag: 'T3' },
  chainlacedcrushers: { nameVi: 'Giày Thủy Ngân T3', tierTag: 'T3' },
  armorcrusherboots: { nameVi: 'Giày Phá Giáp T3', tierTag: 'T3' },
  crimsonlucidity: { nameVi: 'Giày Khai Sáng T3', tierTag: 'T3' },
  gunmetalgreaves: { nameVi: 'Giày Cuồng Nộ T3', tierTag: 'T3' },
  swiftmarch: { nameVi: 'Giày Bạc T3', tierTag: 'T3' },
  stormsurge: { nameVi: 'Bão Tố Sấm Sét' },
  cryptbloom: { nameVi: 'Hoa Độc Hư Không' },
  stridebreaker: { nameVi: 'Chùy Phản Kích' },
  mercurialscimitar: { nameVi: 'Đao Thủy Ngân' },
  quicksilversash: { nameVi: 'Khăn Giải Thuật', itemId: 'enchant-quicksilver' },
  zhonyashourglass: { nameVi: 'Đồng Hồ Cát Zhonya', itemId: 'enchant-stasis' },
  locketoftheironsolari: { nameVi: 'Dây Chuyền Iron Solari', itemId: 'enchant-locket' },
  gargoylestoneplate: { nameVi: 'Thú Tượng Thạch Giáp', itemId: 'enchant-gargoyle' },
  bulwarkofthemountain: { nameVi: 'Pháo Đài Sơn Thạch', itemId: 'bulwark-of-the-mountain' },
  relicshield: { nameVi: 'Khiên Cổ Vật', itemId: 'relic-shield' },
  seekersarmguard: { nameVi: 'Giáp Tay Seeker', itemId: 'seekers-armguard' },
  wardensmail: { nameVi: 'Giáp Cai Ngục', itemId: 'wardens-mail' },
  dominiksregards: { nameVi: 'Nỏ Thần Dominik', itemId: 'lord-dominiks-regards' },
  seryldasgrudge: { nameVi: 'Thương Phục Hận Serylda', itemId: 'seryldas-grudge' },
  serpentsfang: { nameVi: 'Kiếm Ác Xà', itemId: 'serpents-fang' },
  oceanidstrident: { nameVi: 'Đinh Ba Hải Thần', itemId: 'oceanids-trident' },
  amaranthstwinguard: { nameVi: 'Giáp Bảo Hộ Bình Minh', itemId: 'amaranths-twinguard' },
  warmogsarmor: { nameVi: 'Giáp Máu Warmog', itemId: 'warmogs-armor' },
  ionianbootsoflucidity: { nameVi: 'Giày Khai Sáng Ionia', itemId: 'boots-lucidity' },
  platedsteelcaps: { nameVi: 'Giày Thép Gai', itemId: 'boots-plated-steelcaps' },
  mercurystreads: { nameVi: 'Giày Thủy Ngân', itemId: 'boots-mercury-treads' },
  bootsofmana: { nameVi: 'Giày Năng Lượng', itemId: 'boots-of-mana' },
  gluttonousgreaves: { nameVi: 'Giày Phàm Ăn', itemId: 'boots-gluttonous' },
  berserkersgreaves: { nameVi: 'Giày Cuồng Nộ', itemId: 'boots-berserkers' },
  bootsofdynamism: { nameVi: 'Giày Năng Động', itemId: 'boots-dynamism' },
  cleanse: { nameVi: 'Thanh Tẩy (Phép bổ trợ)' },
  exhaust: { nameVi: 'Kiệt Sức (Phép bổ trợ)' },
};

/** Từ điển Việt hóa chuẩn tên Ngọc mới / biến thể từ wr-meta.com */
const EXTRA_RUNE_VI_MAP: Record<string, { nameVi: string; runeId?: string }> = {
  iceoverlord: { nameVi: 'Nâng Cấp Băng Giá', runeId: 'glacial-augment' },
  glacialaugment: { nameVi: 'Nâng Cấp Băng Giá', runeId: 'glacial-augment' },
  electrocute: { nameVi: 'Sốc Điện', runeId: 'electrocute' },
  conqueror: { nameVi: 'Chinh Phục', runeId: 'conqueror' },
  graspoftheundying: { nameVi: 'Quyền Năng Bất Diệt', runeId: 'grasp' },
  lethaltempo: { nameVi: 'Nhịp Độ Chết Người', runeId: 'lethal-tempo' },
  firststrike: { nameVi: 'Đòn Phủ Đầu', runeId: 'first-strike' },
  fleetfootwork: { nameVi: 'Bước Chân Thần Tốc', runeId: 'fleet-footwork' },
  phaserush: { nameVi: 'Tăng Tốc Pha', runeId: 'phase-rush' },
  summonaery: { nameVi: 'Triệu Hồi Aery', runeId: 'aery' },
  aftershock: { nameVi: 'Dư Chấn', runeId: 'aftershock' },
  arcanecomet: { nameVi: 'Thiên Thạch Bí Ẩn', runeId: 'arcane-comet' },
  empowerment: { nameVi: 'Sẵn Sàng Tấn Công', runeId: 'empowerment' },
  darkharvest: { nameVi: 'Thu Thập Hắc Ám', runeId: 'dark-harvest' },
  manaflowband: { nameVi: 'Dải Băng Năng Lượng', runeId: 'manaflow-band' },
  transcendence: { nameVi: 'Thăng Tiến Sức Mạnh', runeId: 'transcendence' },
  scorch: { nameVi: 'Thiêu Rụi', runeId: 'scorch' },
  coupdegrace: { nameVi: 'Nhát Chém Ân Huệ', runeId: 'coup-de-grace' },
  laststand: { nameVi: 'Chốt Chặn Cuối Cùng', runeId: 'last-stand' },
  giantslayer: { nameVi: 'Diệt Khổng Lồ', runeId: 'giant-slayer' },
  triumph: { nameVi: 'Đắc Thắng', runeId: 'triumph' },
  brutal: { nameVi: 'Tàn Bạo', runeId: 'brutal' },
  suddenimpact: { nameVi: 'Tác Động Bất Chợt', runeId: 'sudden-impact' },
  boneplating: { nameVi: 'Giáp Cốt', runeId: 'bone-plating' },
  secondwind: { nameVi: 'Ngọn Gió Thứ Hai', runeId: 'second-wind' },
  overgrowth: { nameVi: 'Lan Tràn', runeId: 'overgrowth' },
  perseverance: { nameVi: 'Kiên Cường', runeId: 'perseverance' },
  demolish: { nameVi: 'Tàn Phá Hủy Diệt', runeId: 'demolish' },
  courageofthecolossus: { nameVi: 'Dũng Khí Khổng Lồ', runeId: 'colossus' },
  hextechflashtraption: { nameVi: 'Tốc Biến Ma Thuật' },
  chainassault: { nameVi: 'Liên Hoàn Kích' },
  eyeballcollection: { nameVi: 'Thu Thập Nhãn Cầu', runeId: 'eyeball-collector' },
  eyeballcollector: { nameVi: 'Thu Thập Nhãn Cầu', runeId: 'eyeball-collector' },
  markoftheweak: { nameVi: 'Dấu Ấn Kẻ Yếu', runeId: 'mark-of-the-weak' },
  cheapShot: { nameVi: 'Phát Bắn Bẩn', runeId: 'cheap-shot' },
  cheapshot: { nameVi: 'Phát Bắn Bẩn', runeId: 'cheap-shot' },
  legendalacrity: { nameVi: 'Huyền Thoại: Tốc Độ Đánh', runeId: 'legend-alacrity' },
  legendbloodline: { nameVi: 'Huyền Thoại: Hút Máu', runeId: 'legend-bloodline' },
  legendtenacity: { nameVi: 'Huyền Thoại: Kháng Hiệu Ứng', runeId: 'legend-tenacity' },
  nullifyingorb: { nameVi: 'Quả Cầu Hư Không', runeId: 'nullifying-orb' },
  fontoflife: { nameVi: 'Suối Nguồn Sinh Mệnh', runeId: 'font-of-life' },
  revitalize: { nameVi: 'Tiếp Sức', runeId: 'revitalize' },
  loyalty: { nameVi: 'Trung Thành', runeId: 'loyalty' },
  sweettooth: { nameVi: 'Hảo Ngọt', runeId: 'sweet-tooth' },
  nimbuscloak: { nameVi: 'Áo Choàng Mây', runeId: 'nimbus-cloak' },
  gatheringstorm: { nameVi: 'Cuồng Phong Tích Tụ', runeId: 'gathering-storm' },
  pathfinder: { nameVi: 'Thủy Thượng Phiêu', runeId: 'pathfinder' },
  ingenioushunter: { nameVi: 'Thợ Săn Tài Tình', runeId: 'ingenious-hunter' },
  zombieWard: { nameVi: 'Mắt Thây Ma', runeId: 'zombie-ward' },
  zombieward: { nameVi: 'Mắt Thây Ma', runeId: 'zombie-ward' },
};

const RUNE_TREE_VI: Record<string, string> = {
  domination: 'Áp Đảo',
  precision: 'Chuẩn Xác',
  resolve: 'Kiên Định',
  sorcery: 'Pháp Thuật',
  inspiration: 'Cảm Hứng',
};

const COUNTER_GROUP_VI: Record<string, string> = {
  'MAGIC RESIST': 'Kháng Phép',
  ARMOR: 'Giáp & Giảm Sát Thương Vật Lý',
  'CLEANSE OR BLOCK SPELLS': 'Giải Khống Chế & Chặn Kỹ Năng',
  'REDUCE MOBILITY': 'Giảm Cơ Động & Làm Chậm',
  'REDUCE HEALING': 'Giảm Hồi Máu (Vết Thương Sâu)',
  'ANTI-HEAL': 'Giảm Hồi Máu (Vết Thương Sâu)',
  'REDUCE SHIELDS': 'Phá Lá Chắn',
  'REDUCE ATTACK SPEED': 'Giảm Tốc Độ Đánh',
  PENETRATION: 'Xuyên Giáp & Xuyên Phép',
  'HEALTH DAMAGE': 'Đốt % Máu Tối Đa',
  'GAIN A SHIELD': 'Tạo Lá Chắn Sinh Tồn',
  'ANTI-BURST': 'Chống Sốc Sát Thương',
  'ANTI-CRIT': 'Giảm Sát Thương Chí Mạng',
  VISION: 'Kiểm Soát Tầm Nhìn',
};

const ABILITY_TAG_VI: Record<string, string> = {
  magic: 'Sát thương phép',
  physical: 'Sát thương vật lý',
  'true damage': 'Sát thương chuẩn',
  control: 'Khống chế',
  mobility: 'Cơ động',
  heal: 'Hồi máu',
  buff: 'Cường hóa',
  shield: 'Lá chắn',
  debuff: 'Suy yếu',
  stealth: 'Tàng hình',
  damage: 'Sát thương',
  utility: 'Tiện ích',
};

const MONTH_MAP: Record<string, string> = {
  JAN: '01',
  FEB: '02',
  MAR: '03',
  APR: '04',
  MAY: '05',
  JUN: '06',
  JUL: '07',
  AUG: '08',
  SEP: '09',
  OCT: '10',
  NOV: '11',
  DEC: '12',
};

function formatWrMetaDateVi(rawDate: string): string {
  const m = rawDate.trim().match(/^(\d{1,2})\s+([A-Z]{3})\s+(\d{4})$/i);
  if (!m) return rawDate.trim();
  const dd = m[1].padStart(2, '0');
  const mm = MONTH_MAP[m[2].toUpperCase()] ?? m[2];
  return `${dd}/${mm}/${m[3]}`;
}

/** Việt hóa tên chỉ số/thuật ngữ trên các dòng bản vá thật của wr-meta.com — GIỮ NGUYÊN 100% CON SỐ GỐC */
function translatePatchLineStatTermsVi(raw: string): string {
  let out = stripChineseCharsOnly(raw)
    .replace(/\s+/g, ' ')
    .replace(/->/g, '→')
    .trim();

  const replacements: Array<[RegExp, string]> = [
    [/^Critical Strike Damage:/i, 'Sát thương chí mạng:'],
    [/^Attack Speed cap:/i, 'Giới hạn tốc độ đánh:'],
    [/^Attack Speed Ratio:/i, 'Hệ số tốc độ đánh (AS Ratio):'],
    [/^Base Attack Speed:/i, 'Tốc độ đánh cơ bản:'],
    [/^Base Bonus Attack Speed:/i, 'Tốc độ đánh cộng thêm cơ bản:'],
    [/^Attack Speed per Level:/i, 'Tốc độ đánh mỗi cấp:'],
    [/^Attack Speed growth:/i, 'Tốc độ đánh mỗi cấp:'],
    [/^Base health:/i, 'Máu cơ bản:'],
    [/^Health per level:/i, 'Máu mỗi cấp:'],
    [/^Base armor:/i, 'Giáp cơ bản:'],
    [/^Armor per level:/i, 'Giáp mỗi cấp:'],
    [/^Base magic resist(?:ance)?:/i, 'Kháng phép cơ bản:'],
    [/^Base attack damage:/i, 'SMCK cơ bản:'],
    [/^Attack damage per level:/i, 'SMCK mỗi cấp:'],
    [/^Base mana:/i, 'Năng lượng cơ bản:'],
    [/^Mana regen(?:eration)?:/i, 'Hồi năng lượng:'],
    [/^Movement speed:/i, 'Tốc độ di chuyển:'],
    [/^Move speed:/i, 'Tốc độ di chuyển:'],
    [/^Cooldown:/i, 'Hồi chiêu:'],
    [/^Mana cost:/i, 'Tiêu hao năng lượng:'],
    [/^Energy cost:/i, 'Tiêu hao nội năng:'],
    [/^Base damage:/i, 'Sát thương cơ bản:'],
    [/^Bonus damage:/i, 'Sát thương cộng thêm:'],
    [/^Damage:/i, 'Sát thương:'],
    [/^Shield:/i, 'Lá chắn:'],
    [/^Healing:/i, 'Hồi máu:'],
    [/^Heal:/i, 'Hồi máu:'],
    [/^Slow:/i, 'Làm chậm:'],
    [/^Stun duration:/i, 'Thời gian choáng:'],
    [/^Duration:/i, 'Thời lượng:'],
    [/^Range:/i, 'Tầm thi triển:'],
    [/\battacks per second\b/gi, 'đòn/giây'],
    [/\bseconds?\b/gi, 'giây'],
    [/\bAbility Power\b/gi, 'SMPT'],
    [/\bAttack Damage\b/gi, 'SMCK'],
    [/\bBonus Attack Damage\b/gi, 'SMCK cộng thêm'],
    [/\bMaximum Health\b/gi, 'Máu tối đa'],
    [/\bMax Health\b/gi, 'Máu tối đa'],
    [/\bArmor\b/g, 'Giáp'],
    [/\bMagic Resistance\b/gi, 'Kháng phép'],
    [/\bMovement Speed\b/gi, 'Tốc độ di chuyển'],
  ];

  for (const [re, rep] of replacements) {
    out = out.replace(re, rep);
  }
  return out;
}

interface WrMetaLookups {
  itemByEnKey: Map<string, { itemId: string; nameVi: string; iconUrl: string }>;
  runeByEnKey: Map<string, { runeId: string; nameVi: string; iconUrl: string }>;
  spellByEnKey: Map<string, { spellId: string; nameVi: string; iconUrl: string }>;
  champByEnKey: Map<string, string>;
}

function buildWrMetaLookups(
  dictionary: DictionaryData,
  encyclopedia: GameEncyclopediaData,
): WrMetaLookups {
  const itemByEnKey = new Map<string, { itemId: string; nameVi: string; iconUrl: string }>();
  for (const it of encyclopedia.items) {
    const id = it.itemId;
    if (!id) continue;
    const entry = { itemId: id, nameVi: it.nameVi, iconUrl: it.iconUrl };
    itemByEnKey.set(normKey(id), entry);
    itemByEnKey.set(normKey(it.nameVi), entry);
  }
  for (const it of dictionary.items) {
    const entry = { itemId: it.id, nameVi: it.nameVi, iconUrl: it.iconUrl ?? '' };
    if (!itemByEnKey.has(normKey(it.id))) itemByEnKey.set(normKey(it.id), entry);
    if (it.enSlug) itemByEnKey.set(normKey(it.enSlug), entry);
    itemByEnKey.set(normKey(it.nameVi), entry);
  }

  const runeByEnKey = new Map<string, { runeId: string; nameVi: string; iconUrl: string }>();
  for (const r of encyclopedia.runes) {
    const entry = { runeId: r.id, nameVi: r.nameVi, iconUrl: r.iconUrl };
    runeByEnKey.set(normKey(r.id), entry);
    runeByEnKey.set(normKey(r.nameVi), entry);
  }
  for (const r of dictionary.runes) {
    const entry = { runeId: r.id, nameVi: r.nameVi, iconUrl: r.iconUrl ?? '' };
    if (!runeByEnKey.has(normKey(r.id))) runeByEnKey.set(normKey(r.id), entry);
    runeByEnKey.set(normKey(r.nameVi), entry);
  }

  const spellByEnKey = new Map<string, { spellId: string; nameVi: string; iconUrl: string }>();
  for (const sp of dictionary.spells) {
    const entry = { spellId: sp.id, nameVi: sp.nameVi, iconUrl: sp.iconUrl ?? '' };
    spellByEnKey.set(normKey(sp.id), entry);
    spellByEnKey.set(normKey(sp.nameVi), entry);
  }
  for (const sp of encyclopedia.spells) {
    const entry = { spellId: sp.id, nameVi: sp.nameVi, iconUrl: sp.iconUrl };
    spellByEnKey.set(normKey(sp.id), entry);
    spellByEnKey.set(normKey(sp.nameVi), entry);
  }

  const champByEnKey = new Map<string, string>();
  for (const c of dictionary.champions) {
    champByEnKey.set(normKey(c.id), c.id);
    champByEnKey.set(normKey(c.enSlug), c.id);
    champByEnKey.set(normKey(c.nameVi), c.id);
  }
  champByEnKey.set('wukong', 'monkeyking');
  champByEnKey.set('nunuwillump', 'nunu');
  champByEnKey.set('nunuandwillump', 'nunu');
  champByEnKey.set('renataglasc', 'renata');
  champByEnKey.set('drmundo', 'drmundo');

  return { itemByEnKey, runeByEnKey, spellByEnKey, champByEnKey };
}

function resolveItemRef(
  nameEn: string,
  imgSrc: string | undefined,
  lookups: WrMetaLookups,
  isT3 = false,
): ChampionDetailItemRef {
  const cleanEn = stripChineseCharsOnly(nameEn).replace(/\s+/g, ' ').trim();
  const key = normKey(cleanEn);
  const extra = EXTRA_ITEM_VI_MAP[key];
  const fromDict =
    lookups.itemByEnKey.get(key) ??
    (extra?.itemId ? lookups.itemByEnKey.get(normKey(extra.itemId)) : undefined);

  const wrIcon = toAbsWrMetaUrl(imgSrc);
  const tierTag = isT3 || extra?.tierTag === 'T3' ? ('T3' as const) : undefined;

  return {
    ...(fromDict?.itemId ? { itemId: fromDict.itemId } : extra?.itemId ? { itemId: extra.itemId } : {}),
    nameVi: extra?.nameVi ?? fromDict?.nameVi ?? cleanEn,
    nameEn: cleanEn,
    iconUrl: fromDict?.iconUrl || wrIcon,
    ...(tierTag ? { tierTag } : {}),
  };
}

function resolveRuneRef(
  nameEn: string,
  imgSrc: string | undefined,
  slotKind: ChampionDetailRuneRef['slotKind'],
  treeVi: string | undefined,
  lookups: WrMetaLookups,
): ChampionDetailRuneRef {
  const cleanEn = stripChineseCharsOnly(nameEn).replace(/\s+/g, ' ').trim();
  const key = normKey(cleanEn);
  const extra = EXTRA_RUNE_VI_MAP[key];
  const fromDict =
    lookups.runeByEnKey.get(key) ??
    (extra?.runeId ? lookups.runeByEnKey.get(normKey(extra.runeId)) : undefined);
  const wrIcon = toAbsWrMetaUrl(imgSrc);

  return {
    ...(fromDict?.runeId ? { runeId: fromDict.runeId } : extra?.runeId ? { runeId: extra.runeId } : {}),
    nameVi: extra?.nameVi ?? fromDict?.nameVi ?? cleanEn,
    nameEn: cleanEn,
    iconUrl: fromDict?.iconUrl || wrIcon,
    slotKind,
    ...(treeVi ? { treeVi } : {}),
  };
}

function resolveSpellRef(
  nameEn: string,
  imgSrc: string | undefined,
  lookups: WrMetaLookups,
): ChampionDetailSpellRef {
  const cleanEn = stripChineseCharsOnly(nameEn).replace(/\s+/g, ' ').trim();
  const key = normKey(cleanEn);
  const fromDict = lookups.spellByEnKey.get(key);
  const wrIcon = toAbsWrMetaUrl(imgSrc);
  return {
    ...(fromDict?.spellId ? { spellId: fromDict.spellId } : {}),
    nameVi: fromDict?.nameVi ?? cleanEn,
    nameEn: cleanEn,
    iconUrl: fromDict?.iconUrl || wrIcon,
  };
}

function buildFallbackLevelGrid(order: Array<'1' | '2' | '3'>): Record<'1' | '2' | '3' | 'R', number[]> {
  const safe: Array<'1' | '2' | '3'> =
    order.length === 3 && new Set(order).size === 3 ? order : ['1', '2', '3'];
  const grid: Record<'1' | '2' | '3' | 'R', number[]> = {
    '1': [],
    '2': [],
    '3': [],
    R: [5, 9, 13],
  };
  grid[safe[0]] = [1, 4, 6, 7];
  grid[safe[1]] = [2, 8, 10, 11];
  grid[safe[2]] = [3, 12, 14, 15];
  return grid;
}

function parseWrMetaSkillMatrix($: cheerio.CheerioAPI): {
  skillOrderMax: Array<'1' | '2' | '3'>;
  levelGrid: Record<'1' | '2' | '3' | 'R', number[]>;
} {
  const mat = $('#wrm2-guide-panel-build .wrm2-legacy-skill-matrix').first();
  const keyToSlot = (k: string): '1' | '2' | '3' | null => {
    const up = k.trim().toUpperCase();
    if (up === 'Q' || up === '1') return '1';
    if (up === 'W' || up === '2') return '2';
    if (up === 'E' || up === '3') return '3';
    return null;
  };

  const maxRaw: Array<'1' | '2' | '3'> = [];
  mat.find('.champ-max-order b').each((_, b) => {
    const s = keyToSlot($(b).text());
    if (s && !maxRaw.includes(s)) maxRaw.push(s);
  });
  const skillOrderMax: Array<'1' | '2' | '3'> =
    maxRaw.length === 3 ? maxRaw : ['1', '2', '3'];

  const grid: Record<'1' | '2' | '3' | 'R', number[]> = {
    '1': [],
    '2': [],
    '3': [],
    R: [],
  };

  const rowDefs: Array<{ cls: string; slot: '1' | '2' | '3' | 'R' }> = [
    { cls: '.champ-skill-row.skill-q', slot: '1' },
    { cls: '.champ-skill-row.skill-w', slot: '2' },
    { cls: '.champ-skill-row.skill-e', slot: '3' },
    { cls: '.champ-skill-row.skill-r', slot: 'R' },
  ];

  for (const { cls, slot } of rowDefs) {
    const row = mat.find(cls).first();
    if (row.length === 0) continue;
    row
      .children()
      .slice(1)
      .each((idx, cell) => {
        const level = idx + 1;
        if (level < 1 || level > 15) return;
        const cCls = $(cell).attr('class') ?? '';
        const cTxt = $(cell).text().trim();
        if (cCls.includes('active') || /^[QWER123]$/i.test(cTxt)) {
          grid[slot].push(level);
        }
      });
  }

  const allLevels = [...grid['1'], ...grid['2'], ...grid['3'], ...grid.R].sort((a, b) => a - b);
  const isValid15 =
    allLevels.length === 15 &&
    allLevels.every((v, idx) => v === idx + 1) &&
    grid.R.length === 3;

  return {
    skillOrderMax,
    levelGrid: isValid15 ? grid : buildFallbackLevelGrid(skillOrderMax),
  };
}

function parseWrMetaDnaRatings(
  $: cheerio.CheerioAPI,
  fallback: { damage: number; toughness: number; utility: number; difficulty: number },
): { damage: number; toughness: number; utility: number; difficulty: number } {
  const dnaText = $('#wrm2-guide-panel-dna [data-wrm2-dna-source]').text();
  // WR-Meta encodes 4 axes right after the stats table as percentages (33 / 66 / 100)
  const pcts = dnaText.match(/\b(33|66|100|0)\b/g);
  if (pcts && pcts.length >= 4) {
    const last4 = pcts.slice(-4).map(Number);
    const toScale3 = (n: number): number => (n >= 85 ? 3 : n >= 50 ? 2 : 1);
    return {
      damage: toScale3(last4[0]),
      toughness: toScale3(last4[1]),
      utility: toScale3(last4[2]),
      difficulty: toScale3(last4[3]),
    };
  }
  return fallback;
}

function parseWrMetaAbilities(
  $: cheerio.CheerioAPI,
  champ: Champion,
  mechanics: MechanicsWikiData,
  quickGuides: QuickGuidesData,
): ChampionDetailAbilityWr[] {
  const mech = mechanics.champions[champ.id];
  const qg = quickGuides.guides[champ.id];

  const slotDefs: Array<{ slot: 'P' | '1' | '2' | '3' | 'R'; keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R' }> = [
    { slot: 'P', keyLabel: 'P' },
    { slot: '1', keyLabel: 'Q' },
    { slot: '2', keyLabel: 'W' },
    { slot: '3', keyLabel: 'E' },
    { slot: 'R', keyLabel: 'R' },
  ];

  return slotDefs.map(({ slot, keyLabel }) => {
    const panel = $(`#wrm2-ability-panel-${keyLabel}`).first();
    const mechAb = mech?.abilities.find((a) => a.slot === slot);
    const qgSk = qg?.skills.find((s) => s.slot === slot);

    const nameEn =
      stripChineseCharsOnly(panel.find('.wrm2-guide-ability-heading h3, h3, h4').first().text()) ||
      mechAb?.nameVi ||
      `Ability ${keyLabel}`;
    const nameVi = stripChineseCharsOnly(qgSk?.nameVi || mechAb?.nameVi || nameEn);

    const wrImgSrc = panel.find('.wrm2-guide-ability-portrait img, img').first().attr('src');
    const iconUrl = qgSk?.iconUrl || mechAb?.iconUrl || toAbsWrMetaUrl(wrImgSrc);

    const tagsVi: string[] = [];
    panel.find('.wrm2-guide-ability-effects span, .wrm2-guide-ability-label-row span').each((_, sp) => {
      const rawTag = $(sp).text().trim();
      const low = rawTag.toLowerCase();
      if (!rawTag || /^(passive|ability\s*[qwer])$/i.test(rawTag)) return;
      const mapped = ABILITY_TAG_VI[low];
      if (mapped && !tagsVi.includes(mapped)) tagsVi.push(mapped);
    });

    const panelText = panel.text().replace(/\s+/g, ' ');
    const cdMatch = panelText.match(/COOLDOWN:\s*([0-9./\s-]+s?)/i);
    let cooldownText = slot === 'P' ? 'Nội tại' : 'Theo cấp chiêu';
    if (cdMatch) {
      const rawCd = cdMatch[1].trim().replace(/s$/i, '').trim();
      cooldownText = `${rawCd} giây`;
    } else if (slot !== 'P' && mechAb?.cooldownText) {
      cooldownText = mechAb.cooldownText;
    }

    const costMatch = panelText.match(/(MANA|ENERGY|HEALTH|COST):\s*([0-9./\s-]+)/i);
    let costText: string | undefined;
    if (costMatch) {
      const kind = costMatch[1].toUpperCase();
      const unitVi =
        kind === 'MANA'
          ? 'Năng lượng'
          : kind === 'ENERGY'
            ? 'Nội năng'
            : kind === 'HEALTH'
              ? 'Máu'
              : 'Tiêu hao';
      costText = `${costMatch[2].trim()} ${unitVi}`;
    }

    // Trích dòng công thức số liệu Tốc Chiến từ wr-meta (thay icon chỉ số img[alt] thành tên chỉ số SMPT/SMCK/Máu!)
    const descEl = panel.find('.wrm2-guide-ability-description').first().clone();
    descEl.find('img').each((__, im) => {
      const alt = ($(im).attr('alt') ?? '').trim();
      $(im).replaceWith(alt ? ` ${alt} ` : ' ');
    });
    const rawDescEn = stripChineseCharsOnly(descEl.text())
      .replace(/COOLDOWN:\s*[0-9./\s-]+s?/gi, '')
      .replace(/(?:MANA|ENERGY|HEALTH|COST):\s*[0-9./\s-]+/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    const formulaMatches = rawDescEn.match(/\([^)]{3,75}\)/g) ?? [];
    const numericFormulas = formulaMatches
      .filter((f) => /\d/.test(f) && /[+/%]/.test(f))
      .map((f) =>
        f
          .replace(/\(\s*|\s*\)/g, '')
          .replace(/\bat\s+(\d+)\s*level\b/gi, 'ở cấp $1')
          .replace(/\bbonus\s*Attack\s*Damage\b/gi, 'SMCK cộng thêm')
          .replace(/\bbonus\s*AD\b/gi, 'SMCK cộng thêm')
          .replace(/\bAttack\s*Damage\b/gi, 'SMCK')
          .replace(/\bAbility\s*Power\b/gi, 'SMPT')
          .replace(/\bAD\b/g, 'SMCK')
          .replace(/\bAP\b/g, 'SMPT')
          .replace(/\bmax(?:imum)?\s*health\b/gi, 'Máu tối đa')
          .replace(/\bHealth\b/gi, 'Máu')
          .replace(/\bArmor\b/gi, 'Giáp')
          .replace(/\bMagic\s*Resist(?:ance)?\b/gi, 'Kháng phép')
          .replace(/\s+/g, ' ')
          .trim(),
      );
    const wrStatsLineVi = Array.from(new Set(numericFormulas)).slice(0, 3).join(' · ');

    // Q2 = A: Mô tả đầy đủ chính thức tiếng Việt từ Riot vi_VN (KHÔNG cắt cụt!)
    const riotFullVi = stripChineseCharsOnly(
      cleanRiotSkillTextVi(
        (mechAb?.summaryVi && mechAb.summaryVi.length >= (qgSk?.plainSummaryVi?.length ?? 0)
          ? mechAb.summaryVi
          : qgSk?.plainSummaryVi) ?? '',
      ),
    )
      .replace(/(\.{3,}|…+)$/g, '')
      .trim();

    const descriptionVi =
      riotFullVi.length >= 20
        ? riotFullVi
        : `Kỹ năng ${nameVi} (${keyLabel}) của ${champ.nameVi} theo thông số Tốc Chiến từ WR-Meta.`;

    return {
      slot,
      keyLabel,
      nameVi,
      nameEn,
      iconUrl,
      tagsVi,
      cooldownText,
      ...(costText ? { costText } : {}),
      wrStatsLineVi,
      descriptionVi,
    };
  });
}

function parseWrMetaPatchChanges(
  $: cheerio.CheerioAPI,
  abilities: ChampionDetailAbilityWr[],
): ChampionDetailPatchEntry[] {
  const out: ChampionDetailPatchEntry[] = [];
  const abilityNameByKey = new Map<string, string>();
  for (const ab of abilities) {
    abilityNameByKey.set(ab.keyLabel, ab.nameVi);
  }

  $('#wrm2-guide-panel-patch-changes [data-wrm2-patch-source] > div').each((_, div) => {
    if (out.length >= 8) return;
    const cls = ($(div).attr('class') ?? '').toLowerCase();
    const rawHtml = $(div).html() ?? '';
    const textLines = rawHtml
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&rarr;/gi, '→')
      .split('\n')
      .map((l) => stripChineseCharsOnly(l).replace(/\s+/g, ' ').trim())
      .filter(Boolean);

    if (textLines.length < 2) return;
    const header = textLines[0];
    const headM = header.match(
      /^(BUFFED|NERFED|ADJUSTED|REWORKED)\s+(\d{1,2}\s+[A-Z]{3}\s+\d{4})\s*\(PATCH\s+([^)]+)\)/i,
    );
    if (!headM) return;

    const actionRaw = headM[1].toUpperCase();
    const changeType: ChampionDetailPatchEntry['changeType'] =
      actionRaw === 'BUFFED' || cls.includes('green')
        ? 'buff'
        : actionRaw === 'NERFED' || cls.includes('red')
          ? 'nerf'
          : actionRaw === 'REWORKED'
            ? 'rework'
            : 'adjust';

    const dateText = formatWrMetaDateVi(headM[2]);
    const patch = headM[3].trim();

    const sections: ChampionDetailPatchSection[] = [];
    let currentSection: ChampionDetailPatchSection | null = null;

    for (const line of textLines.slice(1)) {
      if (/^BASE STATS$/i.test(line)) {
        currentSection = { headingVi: 'Chỉ số cơ bản', linesVi: [] };
        sections.push(currentSection);
        continue;
      }
      const skillHeadM = line.match(/^\((PASSIVE|[PQWER])\)\s+(.+)$/i);
      if (skillHeadM) {
        const rawKey = skillHeadM[1].toUpperCase();
        const key = rawKey === 'PASSIVE' ? 'P' : rawKey;
        const viName = abilityNameByKey.get(key) ?? skillHeadM[2].trim();
        currentSection = { headingVi: `(${key}) ${viName}`, linesVi: [] };
        sections.push(currentSection);
        continue;
      }
      if (/^(PASSIVE|GENERAL)$/i.test(line)) {
        const viName =
          line.toUpperCase() === 'PASSIVE'
            ? `(P) ${abilityNameByKey.get('P') ?? 'Nội tại'}`
            : 'Tổng quan';
        currentSection = { headingVi: viName, linesVi: [] };
        sections.push(currentSection);
        continue;
      }

      if (!currentSection) {
        currentSection = { headingVi: 'Thay đổi chi tiết', linesVi: [] };
        sections.push(currentSection);
      }
      currentSection.linesVi.push(translatePatchLineStatTermsVi(line));
    }

    const nonEmptySections = sections.filter((s) => s.linesVi.length > 0);
    if (nonEmptySections.length > 0) {
      out.push({ patch, dateText, changeType, sections: nonEmptySections });
    }
  });

  return out;
}

export function parseWrMetaChampionPageHtml(params: {
  html: string;
  champ: Champion;
  dictionary: DictionaryData;
  encyclopedia: GameEncyclopediaData;
  mechanics: MechanicsWikiData;
  quickGuides: QuickGuidesData;
}): ChampionDetailWrMetaBlock {
  const { html, champ, dictionary, encyclopedia, mechanics, quickGuides } = params;
  const $ = cheerio.load(html);
  const lookups = buildWrMetaLookups(dictionary, encyclopedia);

  const buildPanel = $('#wrm2-guide-panel-build').first();
  const legacyBuild = buildPanel.find('.wrm2-legacy-build').first();

  const laneHeadingRaw = legacyBuild
    .find('.wrm2-legacy-card-title, h3, h2')
    .first()
    .text()
    .trim();
  const laneTitleVi = /mid/i.test(laneHeadingRaw)
    ? 'Đường Giữa'
    : /baron|solo|top/i.test(laneHeadingRaw)
      ? 'Đường Baron'
      : /jungle/i.test(laneHeadingRaw)
        ? 'Đi Rừng'
        : /adc|dragon|duo/i.test(laneHeadingRaw)
          ? 'Đường Rồng (Xạ Thủ)'
          : /support/i.test(laneHeadingRaw)
            ? 'Hỗ Trợ'
            : 'Đường chính';

  const summonerSpells: ChampionDetailSpellRef[] = [];
  const startItems: ChampionDetailItemRef[] = [];
  const coreItems: ChampionDetailItemRef[] = [];
  const boots: ChampionDetailItemRef[] = [];
  const exampleFullBuild: ChampionDetailItemRef[] = [];
  const situationalItems: ChampionDetailItemRef[] = [];

  legacyBuild.find('.wrm2-legacy-item-stage').each((_, stage) => {
    const title = $(stage)
      .find('.wrm2-legacy-item-stage-label, h3, h4, .title, strong')
      .first()
      .text()
      .trim()
      .toUpperCase();

    const icons = $(stage).find('.wrm2-game-icon');
    if (title.includes('SUMMONER')) {
      icons.each((__, ic) => {
        const label = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        const img = getWrMetaImgSrc($(ic).find('img').first());
        if (label) summonerSpells.push(resolveSpellRef(label, img, lookups));
      });
      return;
    }

    const pushTo = (arr: ChampionDetailItemRef[]) => {
      icons.each((__, ic) => {
        const label = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        const img = getWrMetaImgSrc($(ic).find('img').first());
        const hasT3 = $(ic).text().includes('T3') || $(ic).find('[class*="t3"]').length > 0;
        if (label) arr.push(resolveItemRef(label, img, lookups, hasT3));
      });
    };

    if (title.includes('START')) pushTo(startItems);
    else if (title.includes('CORE')) pushTo(coreItems);
    else if (title.includes('BOOT')) pushTo(boots);
    else if (title.includes('EXAMPLE') || title.includes('FULL')) pushTo(exampleFullBuild);
    else if (title.includes('SITUATIONAL') || title.includes('OPTION')) pushTo(situationalItems);
  });

  // Ngọc 5 ô từ đoạn [id^="wrm2-rune-intro-"] (chính xác 100%, không lấy nhầm đoạn wrm2-item-intro!)
  const runes: ChampionDetailRuneRef[] = [];
  const treeNames: string[] = [];
  buildPanel.find('.champ-rune-game-tree').each((_, tr) => {
    const cls = ($(tr).attr('class') ?? '').toLowerCase();
    for (const [k, vi] of Object.entries(RUNE_TREE_VI)) {
      if (cls.includes(k)) {
        treeNames.push(vi);
        break;
      }
    }
  });

  buildPanel
    .find('[id^="wrm2-rune-intro-"] .wrm2-rune-intro-piece')
    .slice(0, 5)
    .each((idx, el) => {
      const nameEn = $(el).find('b').first().text().trim();
      const img = getWrMetaImgSrc($(el).find('img').first());
      if (!nameEn) return;
      const slotKind: ChampionDetailRuneRef['slotKind'] =
        idx === 0 ? 'keystone' : idx <= 3 ? 'primary' : 'secondary';
      const treeVi = idx === 0 ? undefined : idx <= 3 ? treeNames[0] : treeNames[1];
      runes.push(resolveRuneRef(nameEn, img, slotKind, treeVi, lookups));
    });

  // Fallback đọc từ .champ-rune-keystone + .champ-rune-game-tree nếu trang không có rune-intro-piece
  if (runes.length < 5) {
    runes.length = 0;
    const ksEl = buildPanel.find('.champ-rune-keystone .wrm2-game-icon, [class*="keystone"] .wrm2-game-icon').first();
    if (ksEl.length > 0) {
      const lbl = ksEl.find('.wrm2-game-icon__label').first().text().trim();
      const img = ksEl.find('img').first().attr('src');
      if (lbl) runes.push(resolveRuneRef(lbl, img, 'keystone', undefined, lookups));
    }
    buildPanel.find('.champ-rune-game-tree').each((tIdx, tr) => {
      const tVi = treeNames[tIdx];
      const slotKind: ChampionDetailRuneRef['slotKind'] = tIdx === 0 ? 'primary' : 'secondary';
      const limit = tIdx === 0 ? 3 : 1;
      let added = 0;
      $(tr)
        .find('.wrm2-game-icon')
        .each((__, ic) => {
          if (added >= limit) return;
          const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
          const img = $(ic).find('img').first().attr('src');
          if (lbl && !runes.some((r) => r.nameEn === lbl)) {
            runes.push(resolveRuneRef(lbl, img, slotKind, tVi, lookups));
            added += 1;
          }
        });
    });
  }

  // Community Builds (public) trên WR-Meta
  const communityBuilds: ChampionDetailCommunityBuild[] = [];
  buildPanel
    .find('.wrm2-cb-card, .wrm2-cb-item')
    .slice(0, 3)
    .each((idx, card) => {
      const txt = $(card).text();
      if (/UNLOCK|GET PRO/i.test(txt)) return;
      const fullBuild: ChampionDetailItemRef[] = [];
      const cbRunes: ChampionDetailRuneRef[] = [];
      const cbSpells: ChampionDetailSpellRef[] = [];

      $(card)
        .find('.wrm2-cb-loadout-group')
        .each((__, grp) => {
          const gCls = $(grp).attr('class') ?? '';
          const gTitle = $(grp).text().toUpperCase();
          if (gCls.includes('--spells') || gTitle.includes('SUMMONER')) {
            $(grp)
              .find('.wrm2-game-icon')
              .each((___, ic) => {
                const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
                const img = getWrMetaImgSrc($(ic).find('img').first());
                if (lbl) cbSpells.push(resolveSpellRef(lbl, img, lookups));
              });
          } else if (gCls.includes('--rune') || gTitle.includes('RUNES')) {
            $(grp)
              .find('.wrm2-game-icon')
              .each((rIdx, ic) => {
                const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
                const img = getWrMetaImgSrc($(ic).find('img').first());
                if (lbl) {
                  cbRunes.push(
                    resolveRuneRef(
                      lbl,
                      img,
                      rIdx === 0 ? 'keystone' : rIdx <= 3 ? 'primary' : 'secondary',
                      undefined,
                      lookups,
                    ),
                  );
                }
              });
          } else {
            $(grp)
              .find('.wrm2-game-icon')
              .each((___, ic) => {
                const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
                const img = getWrMetaImgSrc($(ic).find('img').first());
                if (lbl) fullBuild.push(resolveItemRef(lbl, img, lookups));
              });
          }
        });

      if (fullBuild.length >= 4) {
        communityBuilds.push({
          titleVi: `Bộ trang bị cộng đồng WR-Meta #${idx + 1}`,
          fullBuild: fullBuild.slice(0, 6),
          runes: cbRunes.slice(0, 5),
          summonerSpells: cbSpells.slice(0, 2),
        });
      }
    });

  // Fallback nếu communityBuilds nằm trực tiếp trong .wrm2-cb-list-section
  if (communityBuilds.length === 0) {
    const cbSec = buildPanel.find('.wrm2-cb-list-section').first();
    if (cbSec.length > 0) {
      const fullBuild: ChampionDetailItemRef[] = [];
      const cbRunes: ChampionDetailRuneRef[] = [];
      const cbSpells: ChampionDetailSpellRef[] = [];
      cbSec.find('.wrm2-cb-loadout-group').each((_, grp) => {
        const gCls = $(grp).attr('class') ?? '';
        if (gCls.includes('--spells')) {
          $(grp)
            .find('.wrm2-game-icon')
            .slice(0, 2)
            .each((__, ic) => {
              const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
              const img = $(ic).find('img').first().attr('src');
              if (lbl) cbSpells.push(resolveSpellRef(lbl, img, lookups));
            });
        } else if (gCls.includes('--rune')) {
          $(grp)
            .find('.wrm2-game-icon')
            .slice(0, 5)
            .each((rIdx, ic) => {
              const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
              const img = $(ic).find('img').first().attr('src');
              if (lbl) {
                cbRunes.push(
                  resolveRuneRef(
                    lbl,
                    img,
                    rIdx === 0 ? 'keystone' : rIdx <= 3 ? 'primary' : 'secondary',
                    undefined,
                    lookups,
                  ),
                );
              }
            });
        } else if (fullBuild.length === 0) {
          $(grp)
            .find('.wrm2-game-icon')
            .slice(0, 6)
            .each((__, ic) => {
              const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
              const img = $(ic).find('img').first().attr('src');
              if (lbl) fullBuild.push(resolveItemRef(lbl, img, lookups));
            });
        }
      });
      if (fullBuild.length >= 4) {
        communityBuilds.push({
          titleVi: 'Bộ trang bị cộng đồng tiêu biểu trên WR-Meta',
          fullBuild: fullBuild.slice(0, 6),
          runes: cbRunes.slice(0, 5),
          summonerSpells: cbSpells.slice(0, 2),
        });
      }
    }
  }

  const { skillOrderMax, levelGrid } = parseWrMetaSkillMatrix($);

  const wikiRatings = mechanics.champions[champ.id]?.fullStats?.ratings ?? {
    damage: 2,
    toughness: 2,
    utility: 2,
    difficulty: champ.difficulty === 'hard' ? 3 : champ.difficulty === 'medium' ? 2 : 1,
  };
  const dnaRatings = parseWrMetaDnaRatings($, wikiRatings);
  const abilities = parseWrMetaAbilities($, champ, mechanics, quickGuides);

  // Đồ khắc chế thật từ #wrm2-guide-panel-counter-items .wrm2-counter-row
  const counterItemGroups: ChampionDetailCounterItemGroup[] = [];
  $('#wrm2-guide-panel-counter-items .wrm2-counter-row').each((_, row) => {
    const groupKeyEn = stripChineseCharsOnly($(row).find('h2, h3, h4').first().text())
      .toUpperCase()
      .trim();
    const items: ChampionDetailItemRef[] = [];
    const seen = new Set<string>();
    $(row)
      .find('.wrm2-game-icon')
      .each((__, ic) => {
        const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        const img = $(ic).find('img').first().attr('src') ?? $(ic).find('img').first().attr('data-src');
        if (!lbl || seen.has(lbl)) return;
        seen.add(lbl);
        items.push(resolveItemRef(lbl, img, lookups));
      });
    if (groupKeyEn && items.length > 0) {
      counterItemGroups.push({
        groupKeyEn,
        groupTitleVi: COUNTER_GROUP_VI[groupKeyEn] ?? groupKeyEn,
        items,
      });
    }
  });

  // Kèo đấu & Đồng minh công khai (chọn đúng div.wrm2-matchups-panel, bỏ sạch PRO UNLOCK!)
  const extractMatchupPanelIds = (panelSelector: string): string[] => {
    const ids: string[] = [];
    const panel = $(panelSelector).first();
    if (panel.length === 0 || /UNLOCK|GET PRO/i.test(panel.text())) return ids;
    panel.find('a').each((_, a) => {
      const txt = $(a).text().replace(/↗/g, '').trim();
      const cid = lookups.champByEnKey.get(normKey(txt));
      if (cid && cid !== champ.id && !ids.includes(cid)) ids.push(cid);
    });
    return ids;
  };

  const publicMatchups = {
    minorThreats: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-threats-minor"]'),
    evenMatchups: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-threats-even"]'),
    synergiesLow: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-synergies-low"]'),
    synergiesOk: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-synergies-ok"]'),
  };

  const patchChanges = parseWrMetaPatchChanges($, abilities);

  return {
    laneTitleVi,
    summonerSpells: summonerSpells.slice(0, 2),
    startItems,
    coreItems,
    boots,
    exampleFullBuild: exampleFullBuild.slice(0, 6),
    situationalItems,
    runes: runes.slice(0, 5),
    communityBuilds,
    skillOrderMax,
    levelGrid,
    dnaRatings,
    abilities,
    counterItemGroups,
    publicMatchups,
    patchChanges,
  };
}

export async function fetchWrMetaChampionDetail(params: {
  url: string;
  champ: Champion;
  dictionary: DictionaryData;
  encyclopedia: GameEncyclopediaData;
  mechanics: MechanicsWikiData;
  quickGuides: QuickGuidesData;
}): Promise<ChampionDetailWrMetaBlock> {
  let html: string | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(params.url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        html = await res.text();
        break;
      }
    } catch {
      // retry once
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 400));
  }

  if (!html) {
    throw new Error(`Không tải được trang wr-meta.com cho ${params.champ.id}: ${params.url}`);
  }

  return parseWrMetaChampionPageHtml({
    html,
    champ: params.champ,
    dictionary: params.dictionary,
    encyclopedia: params.encyclopedia,
    mechanics: params.mechanics,
    quickGuides: params.quickGuides,
  });
}
