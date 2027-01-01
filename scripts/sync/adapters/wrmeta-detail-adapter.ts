import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
  ChampionDetailComboEntry,
  ChampionDetailCommunityBuild,
  ChampionDetailCounterItemGroup,
  ChampionDetailDnaStat,
  ChampionDetailItemRef,
  ChampionDetailMatchupCounts,
  ChampionDetailPatchEntry,
  ChampionDetailPatchSection,
  ChampionDetailRuneRef,
  ChampionDetailSpellRef,
  ChampionDetailTipsSection,
  ChampionDetailWrChinaGuideBlock,
  ChampionDetailWrMetaBlock,
} from '../../../src/core/types/champion-detail-file.ts';
import { cleanRiotSkillTextVi } from '../../../src/core/guide-engine/index.ts';
import { normalizeVietnamese } from '../../../src/core/search/index.ts';
import { stripChineseCharsOnly } from './wrchina-guida-only-adapter.ts';
import {
  COUNTER_GROUP_DESC_VI,
  CURATED_WRMETA_ABILITIES_VI,
  CURATED_WRMETA_GAMEPLAY_VI,
  CURATED_WRMETA_VI,
  SHARED_ITEM_DETAIL_VI,
  SHARED_RUNE_DETAIL_VI,
  SHARED_SPELL_DETAIL_VI,
} from '../translations/wrmeta-ahri-vi.ts';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
const WRMETA_ORIGIN = 'https://wr-meta.com';
const WRMETA_AA_ICON = 'https://wr-meta.com/uploads/aa.png';
const WRMETA_EAA_ICON = 'https://wr-meta.com/uploads/eaa.webp';

interface WrMetaAll144ViEntry {
  tipsSections?: ChampionDetailTipsSection[];
  strengthsVi?: string[];
  weaknessesVi?: string[];
  combos?: Array<{ titleVi: string; introVi: string; detailVi: string }>;
  abilityTipsVi?: Partial<Record<'P' | 'Q' | 'W' | 'E' | 'R', string[]>>;
}

let cachedAll144Vi: Record<string, WrMetaAll144ViEntry> | null = null;
function loadWrMetaAll144Vi(): Record<string, WrMetaAll144ViEntry> {
  if (cachedAll144Vi) return cachedAll144Vi;
  try {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const jsonPath = path.resolve(dir, '../translations/wrmeta-all-144-vi.json');
    if (fs.existsSync(jsonPath)) {
      cachedAll144Vi = JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as Record<
        string,
        WrMetaAll144ViEntry
      >;
      return cachedAll144Vi;
    }
  } catch {
    // fallback empty
  }
  cachedAll144Vi = {};
  return cachedAll144Vi;
}

function stripGtimgUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed || /^data:/i.test(trimmed) || /game\.gtimg\.cn/i.test(trimmed)) return '';
  return trimmed;
}

function normKey(s: string): string {
  return normalizeVietnamese(s).replace(/[^a-z0-9]/g, '');
}

function normalizePatchCode(raw: string): string {
  return raw
    .trim()
    .replace(/\u0421/g, 'C')
    .replace(/\u0441/g, 'c')
    .replace(/\u0410/g, 'A')
    .replace(/\u0412/g, 'B')
    .toUpperCase();
}

function toAbsWrMetaUrl(src: string | undefined): string {
  const clean = stripGtimgUrl(src);
  if (!clean) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  return `${WRMETA_ORIGIN}${clean.startsWith('/') ? '' : '/'}${clean}`;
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
export const EXTRA_ITEM_VI_MAP: Record<string, { nameVi: string; itemId?: string; tierTag?: 'T3' }> = {
  trinketwardingtotem: { nameVi: 'Mắt Vật Tổ (Phụ kiện)' },
  trinketcontrolward: { nameVi: 'Mắt Kiểm Soát (Phụ kiện)' },
  trinketoraclelens: { nameVi: 'Máy Quét Oracle (Phụ kiện)' },
  trinketsweepienglens: { nameVi: 'Máy Quét Oracle (Phụ kiện)' },
  trinketsweepinglens: { nameVi: 'Máy Quét Oracle (Phụ kiện)' },
  abyssalmask: { nameVi: 'Mặt Nạ Vực Thẳm', itemId: 'abyssal-mask' },
  ignite: { nameVi: 'Thiêu Đốt (Phép bổ trợ)' },
  blackfiretorch: { nameVi: 'Đuốc Lửa Đen' },
  spellslingersshoes: { nameVi: 'Giày Pháp Sư T3', tierTag: 'T3' },
  armoredadvance: { nameVi: 'Giày Thép Gai T3', tierTag: 'T3' },
  chainlacedcrushers: { nameVi: 'Giày Thủy Ngân T3', tierTag: 'T3' },
  armorcrusherboots: { nameVi: 'Giày Phá Giáp T3', tierTag: 'T3' },
  crimsonlucidity: { nameVi: 'Giày Khai Sáng T3', tierTag: 'T3' },
  gunmetalgreaves: { nameVi: 'Giày Cuồng Nộ T3', tierTag: 'T3' },
  swiftmarch: { nameVi: 'Giày Bạc T3', tierTag: 'T3' },
  immortaltreds: { nameVi: 'Giày Bất Tử T3', tierTag: 'T3' },
  unendingdespair: { nameVi: 'Tuyệt Vọng Vô Tận' },
  staffofflowingwaters: { nameVi: 'Trượng Lưu Thủy', itemId: 'staff-of-flowing-water' },
  bloodletterscurse: { nameVi: 'Lời Nguyền Huyết Thư' },
  experimentalhexplate: { nameVi: 'Giáp Thử Nghiệm Hextech' },
  mantleofthetwelfthhour: { nameVi: 'Áo Choàng Giờ Thứ 12', itemId: 'mantle-of-the-twelfth-hour' },
  dawnshroud: { nameVi: 'Áo Choàng Bình Minh', itemId: 'dawnshroud' },
  knightsvow: { nameVi: 'Lời Thề Hiệp Sĩ' },
  magneticblaster: { nameVi: 'Pháo Từ Trường', itemId: 'magnetic-blaster' },
  stormsurge: { nameVi: 'Bão Tố Sấm Sét' },
  cryptbloom: { nameVi: 'Hoa Độc Hư Không' },
  cosmicdrive: { nameVi: 'Động Cơ Vũ Trụ', itemId: 'cosmic-drive' },
  hextechroketbelt: { nameVi: 'Đai Lưng Hextech', itemId: 'enchant-protobelt' },
  hextechrocketbelt: { nameVi: 'Đai Lưng Hextech', itemId: 'enchant-protobelt' },
  malignance: { nameVi: 'Ác Tính (Malignance)' },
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

const EXTRA_RUNE_VI_MAP: Record<string, { nameVi: string; runeId?: string }> = {
  iceoverlord: { nameVi: 'Nâng Cấp Băng Giá', runeId: 'glacial-augment' },
  glacialaugment: { nameVi: 'Nâng Cấp Băng Giá', runeId: 'glacial-augment' },
  glacial: { nameVi: 'Nâng Cấp Băng Giá', runeId: 'glacial-augment' },
  electrocute: { nameVi: 'Sốc Điện', runeId: 'electrocute' },
  conqueror: { nameVi: 'Chinh Phục', runeId: 'conqueror' },
  graspoftheundying: { nameVi: 'Quyền Năng Bất Diệt', runeId: 'grasp' },
  graspofundying: { nameVi: 'Quyền Năng Bất Diệt', runeId: 'grasp' },
  lethaltempo: { nameVi: 'Nhịp Độ Chết Người', runeId: 'lethal-tempo' },
  firststrike: { nameVi: 'Đòn Phủ Đầu', runeId: 'first-strike' },
  fleetfootwork: { nameVi: 'Bước Chân Thần Tốc', runeId: 'fleet-footwork' },
  phaserush: { nameVi: 'Tăng Tốc Pha', runeId: 'phase-rush' },
  summonaery: { nameVi: 'Triệu Hồi Aery', runeId: 'aery' },
  aery: { nameVi: 'Triệu Hồi Aery', runeId: 'aery' },
  aftershock: { nameVi: 'Dư Chấn', runeId: 'aftershock' },
  arcanecomet: { nameVi: 'Thiên Thạch Bí Ẩn', runeId: 'arcane-comet' },
  empowerment: { nameVi: 'Sẵn Sàng Tấn Công', runeId: 'empowerment' },
  presstheattack: { nameVi: 'Sẵn Sàng Tấn Công', runeId: 'empowerment' },
  darkharvest: { nameVi: 'Thu Thập Hắc Ám', runeId: 'dark-harvest' },
  hailofblades: { nameVi: 'Mưa Kiếm' },
  manaflowband: { nameVi: 'Dải Băng Năng Lượng', runeId: 'manaflow-band' },
  transcendence: { nameVi: 'Thăng Tiến Sức Mạnh', runeId: 'transcendence' },
  scorch: { nameVi: 'Thiêu Rụi', runeId: 'scorch' },
  absolutefocus: { nameVi: 'Tập Trung Tuyệt Đối' },
  axiomarcanist: { nameVi: 'Bí Thuật Tối Thượng' },
  botanist: { nameVi: 'Thảo Dược Học' },
  empoweredattack: { nameVi: 'Đòn Đánh Cường Hóa' },
  psychicwave: { nameVi: 'Sóng Tâm Linh' },
  futuresmarket: { nameVi: 'Thị Trường Tương Lai' },
  itemcrafting: { nameVi: 'Chế Tạo Trang Bị' },
  onslaught: { nameVi: 'Bất Khuất' },
  unflinching: { nameVi: 'Kiên Cường' },
  celerity: { nameVi: 'Mau Lẹ' },
  conditioning: { nameVi: 'Kiểm Soát Điều Kiện' },
  shieldbash: { nameVi: 'Nện Khiên' },
  coupdegrace: { nameVi: 'Nhát Chém Ân Huệ', runeId: 'coup-de-grace' },
  cutdown: { nameVi: 'Đốn Hạ' },
  laststand: { nameVi: 'Chốt Chặn Cuối Cùng', runeId: 'last-stand' },
  giantslayer: { nameVi: 'Diệt Khổng Lồ', runeId: 'giant-slayer' },
  triumph: { nameVi: 'Đắc Thắng', runeId: 'triumph' },
  brutal: { nameVi: 'Tàn Bạo', runeId: 'brutal' },
  battlezeal: { nameVi: 'Nhiệt Huyết Chiến Đấu' },
  suddenimpact: { nameVi: 'Tác Động Bất Chợt', runeId: 'sudden-impact' },
  boneplating: { nameVi: 'Giáp Cốt', runeId: 'bone-plating' },
  secondwind: { nameVi: 'Ngọn Gió Thứ Hai', runeId: 'second-wind' },
  overgrowth: { nameVi: 'Lan Tràn', runeId: 'overgrowth' },
  perseverance: { nameVi: 'Kiên Cường', runeId: 'perseverance' },
  demolish: { nameVi: 'Tàn Phá Hủy Diệt', runeId: 'demolish' },
  demolition: { nameVi: 'Tàn Phá Hủy Diệt', runeId: 'demolish' },
  courageofthecolossus: { nameVi: 'Dũng Khí Khổng Lồ', runeId: 'colossus' },
  hextechflashtraption: { nameVi: 'Tốc Biến Ma Thuật' },
  hexflash: { nameVi: 'Tốc Biến Ma Thuật' },
  chainassault: { nameVi: 'Liên Hoàn Kích' },
  eyeballcollection: { nameVi: 'Thu Thập Nhãn Cầu', runeId: 'eyeball-collector' },
  eyeballcollector: { nameVi: 'Thu Thập Nhãn Cầu', runeId: 'eyeball-collector' },
  markoftheweak: { nameVi: 'Dấu Ấn Kẻ Yếu', runeId: 'mark-of-the-weak' },
  cheapshot: { nameVi: 'Phát Bắn Bẩn', runeId: 'cheap-shot' },
  legendalacrity: { nameVi: 'Huyền Thoại: Tốc Độ Đánh', runeId: 'legend-alacrity' },
  alacrity: { nameVi: 'Huyền Thoại: Tốc Độ Đánh', runeId: 'legend-alacrity' },
  legendbloodline: { nameVi: 'Huyền Thoại: Hút Máu', runeId: 'legend-bloodline' },
  bloodline: { nameVi: 'Huyền Thoại: Hút Máu', runeId: 'legend-bloodline' },
  legendtenacity: { nameVi: 'Huyền Thoại: Kháng Hiệu Ứng', runeId: 'legend-tenacity' },
  tenacity: { nameVi: 'Huyền Thoại: Kháng Hiệu Ứng', runeId: 'legend-tenacity' },
  legendhaste: { nameVi: 'Huyền Thoại: Gia Tốc' },
  unshakeable: { nameVi: 'Kiên Định Bất Khuất' },
  hubris: { nameVi: 'Ngạo Mạn' },
  guardian: { nameVi: 'Hộ Vệ' },
  tyrant: { nameVi: 'Bạo Chúa' },
  relentlesshunter: { nameVi: 'Thợ Săn Tàn Nhẫn' },
  nullifyingorb: { nameVi: 'Quả Cầu Hư Không', runeId: 'nullifying-orb' },
  fontoflife: { nameVi: 'Suối Nguồn Sinh Mệnh', runeId: 'font-of-life' },
  revitalize: { nameVi: 'Tiếp Sức', runeId: 'revitalize' },
  loyalty: { nameVi: 'Trung Thành', runeId: 'loyalty' },
  sweettooth: { nameVi: 'Hảo Ngọt', runeId: 'sweet-tooth' },
  nimbuscloak: { nameVi: 'Áo Choàng Mây', runeId: 'nimbus-cloak' },
  gatheringstorm: { nameVi: 'Cuồng Phong Tích Tụ', runeId: 'gathering-storm' },
  pathfinder: { nameVi: 'Thủy Thượng Phiêu', runeId: 'pathfinder' },
  ingenioushunter: { nameVi: 'Thợ Săn Tài Tình', runeId: 'ingenious-hunter' },
  zombieward: { nameVi: 'Mắt Thây Ma', runeId: 'zombie-ward' },
};

const RUNE_TREE_VI: Record<string, string> = {
  domination: 'Áp Đảo',
  precision: 'Chuẩn Xác',
  resolve: 'Kiên Định',
  sorcery: 'Pháp Thuật',
  inspiration: 'Cảm Hứng',
};

export const COUNTER_GROUP_VI: Record<string, string> = {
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
  'HYBRID RESISTANCES': 'Kháng Hỗn Hợp (Giáp & Kháng Phép)',
  'REVEAL ENEMIES': 'Soi Tầm Nhìn & Phát Hiện Tàng Hình',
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
  JANUARY: '01',
  FEB: '02',
  FEBRUARY: '02',
  MAR: '03',
  MARCH: '03',
  APR: '04',
  APRIL: '04',
  MAY: '05',
  JUN: '06',
  JUNE: '06',
  JUL: '07',
  JULY: '07',
  AUG: '08',
  AUGUST: '08',
  SEP: '09',
  SEPT: '09',
  SEPTEMBER: '09',
  OCT: '10',
  OCTOBER: '10',
  NOV: '11',
  NOVEMBER: '11',
  DEC: '12',
  DECEMBER: '12',
};

export function formatWrMetaDateVi(rawDate: string): string {
  const m = rawDate.trim().match(/^(\d{1,2})\s+([A-Z]{3,9})\s+(\d{4})$/i);
  if (!m) return rawDate.trim();
  const dd = m[1].padStart(2, '0');
  const mm = MONTH_MAP[m[2].toUpperCase()] ?? m[2];
  return `${dd}/${mm}/${m[3]}`;
}

export function normalizeCommunityBuildTitleVi(
  rawTitle: string,
  laneTitleVi: string,
  idx: number,
): string {
  const low = stripChineseCharsOnly(rawTitle).toLowerCase();
  if (/\b(?:burst|one[- ]?shot|explosive|assassin|lethality)\b/.test(low)) {
    return `Lối Lên Đồ Sốc Sát Thương #${idx + 1}`;
  }
  if (/\b(?:tank|defens|resist|armor|hp|guardian)\b/.test(low)) {
    return `Lối Lên Đồ Chống Chịu #${idx + 1}`;
  }
  if (/\b(?:bruiser|fighter|susten|drain|vamp|lifesteal)\b/.test(low)) {
    return `Lối Lên Đồ Đấu Sĩ Hồi Phục #${idx + 1}`;
  }
  if (/\b(?:crit|adc|attack speed|on[- ]?hit|dps)\b/.test(low)) {
    return `Lối Lên Đồ Chủ Lực Đánh Tay #${idx + 1}`;
  }
  if (/\b(?:ap|mage|magic|poke|burn)\b/.test(low)) {
    return `Lối Lên Đồ Thuần Phép Thuật #${idx + 1}`;
  }
  if (/\b(?:support|enchanter|heal|shield|utility)\b/.test(low)) {
    return `Lối Lên Đồ Hỗ Trợ Bảo Kê #${idx + 1}`;
  }
  if (/\b(?:roam|snowball|speed|mobility)\b/.test(low)) {
    return `Lối Lên Đồ Đảo Đường Lăn Cầu Tuyết #${idx + 1}`;
  }
  if (/\b(?:scaling|late|hyper)\b/.test(low)) {
    return `Lối Lên Đồ Tăng Tiến Cuối Trận #${idx + 1}`;
  }
  return `Bộ Trang Bị Cộng Đồng #${idx + 1} (${laneTitleVi})`;
}

export function translatePatchLineStatTermsVi(raw: string): string {
  let out = stripChineseCharsOnly(raw)
    .replace(/\s+/g, ' ')
    .replace(/->/g, '→')
    .trim();

  const replacements: Array<[RegExp, string]> = [
    [/\[Newly\s+Added\]/gi, '[Mới]'],
    [/\[New\]/gi, '[Mới]'],
    [/\[Adjustment\]/gi, '[Điều chỉnh]'],
    [/\[Adjusted\]/gi, '[Điều chỉnh]'],
    [/\[Removed\]/gi, '[Xóa bỏ]'],
    [/\[Bug\s*Fix\]/gi, '[Sửa lỗi]'],
    [/\[Buff\]/gi, '[Tăng sức mạnh]'],
    [/\[Nerf\]/gi, '[Giảm sức mạnh]'],
    [/^Critical\s+Strike\s+Damage(?:\s+with\s+Infinity\s+Edge)?:/i, 'Sát thương chí mạng:'],
    [/^Critical\s+Damage(?:\s+rate)?[:\s]/i, 'Sát thương chí mạng: '],
    [/^Crit(?:ical)?\s+damage\s+rate/i, 'Tỉ lệ sát thương chí mạng'],
    [/^Critical\s+strike(?:\s+with\s+Infinity\s+Edge)?:/i, 'Đòn chí mạng:'],
    [/^Damage\s+of\s+Critical\s+Strike:/i, 'Sát thương đòn chí mạng:'],
    [/^Damage\s+increase\s+from\s+critical-strike\s+stats:/i, 'Sát thương tăng thêm từ chỉ số chí mạng:'],
    [/^Attack\s+Speed\s+cap:/i, 'Giới hạn tốc độ đánh:'],
    [/^Attack\s+Speed\s+Ratio:/i, 'Hệ số tốc độ đánh (AS Ratio):'],
    [/^Base\s+Attack\s+Speed:/i, 'Tốc độ đánh cơ bản:'],
    [/^Base\s+Bonus\s+Attack\s+Speed:/i, 'Tốc độ đánh cộng thêm cơ bản:'],
    [/^Attack\s+Speed\s+per\s+Level:/i, 'Tốc độ đánh mỗi cấp:'],
    [/^Attack\s+Speed\s+growth:/i, 'Tốc độ đánh mỗi cấp:'],
    [/^Base\s+health:/i, 'Máu cơ bản:'],
    [/^Health\s+per\s+level:/i, 'Máu mỗi cấp:'],
    [/^Base\s+armor:/i, 'Giáp cơ bản:'],
    [/^Armor\s+per\s+level:/i, 'Giáp mỗi cấp:'],
    [/^Base\s+magic\s+resist(?:ance)?:/i, 'Kháng phép cơ bản:'],
    [/^Base\s+attack\s+damage:/i, 'SMCK cơ bản:'],
    [/^Attack\s+damage\s+per\s+level:/i, 'SMCK mỗi cấp:'],
    [/^Base\s+mana:/i, 'Năng lượng cơ bản:'],
    [/^Mana\s+regen(?:eration)?:/i, 'Hồi năng lượng:'],
    [/^Movement\s+speed:/i, 'Tốc độ di chuyển:'],
    [/^Move\s+speed:/i, 'Tốc độ di chuyển:'],
    [/^Damage\s+Reduction:/i, 'Giảm sát thương nhận vào:'],
    [/^Turret\s+damage\s+ratio:/i, 'Tỉ lệ sát thương lên trụ:'],
    [/^Minion\s+damage\s+ratio:/i, 'Tỉ lệ sát thương lên lính:'],
    [/^Monster\s+damage\s+ratio:/i, 'Tỉ lệ sát thương lên quái rừng:'],
    [/^Damage\s+ratio\s+to\s+minions:/i, 'Tỉ lệ sát thương lên lính:'],
    [/^Damage\s+ratio\s+to\s+monsters:/i, 'Tỉ lệ sát thương lên quái rừng:'],
    [/^Damage\s+to\s+monsters:/i, 'Sát thương lên quái rừng:'],
    [/^Damage\s+to\s+minions:/i, 'Sát thương lên lính:'],
    [/^Damage\s+to\s+turrets:/i, 'Sát thương lên trụ:'],
    [/^Healing\s+effect(?:\s+from\s+hitting\s+minions)?:/i, 'Hiệu quả hồi máu:'],
    [/^Heal\s+for\s+allied\s+champions:/i, 'Hồi máu cho tướng đồng minh:'],
    [/^Minimum\s+damage\s+to\s+minions:/i, 'Sát thương tối thiểu lên lính:'],
    [/^Minimum\s+damage\s+to\s+monsters:/i, 'Sát thương tối thiểu lên quái rừng:'],
    [/^Maximum\s+damage\s+to\s+minions:/i, 'Sát thương tối đa lên lính:'],
    [/^Maximum\s+damage\s+to\s+monsters:/i, 'Sát thương tối đa lên quái rừng:'],
    [/^Minimum\s+damage:/i, 'Sát thương tối thiểu:'],
    [/^Maximum\s+damage:/i, 'Sát thương tối đa:'],
    [/\bMinimum\s+damage\b/gi, 'Sát thương tối thiểu'],
    [/\bMaximum\s+damage\b/gi, 'Sát thương tối đa'],
    [/^Base\s+Damage(?:\s+based\s+on\s+Health\s+lost)?:/i, 'Sát thương cơ bản:'],
    [/^Base\s+Damage\s+based\s+on\s+Health\s+lost:/i, 'Sát thương cơ bản theo Máu đã mất:'],
    [/^Bonus\s+damage\s+dealt\s+in\s+Basic\s+Attacks:/i, 'Sát thương cộng thêm trên đòn đánh thường:'],
    [/^Bonus\s+damage\s+dealt\s+by\s+sweetspot:/i, 'Sát thương cộng thêm khi trúng rìa/tâm chiêu:'],
    [/^Bonus\s+damage:/i, 'Sát thương cộng thêm:'],
    [/^Bonus\s+Damage:/i, 'Sát thương cộng thêm:'],
    [/^Damage\s+per\s+bullet:/i, 'Sát thương mỗi viên đạn:'],
    [/^Cooldown\s+reduce\s+per\s+control:/i, 'Giảm hồi chiêu mỗi lần khống chế:'],
    [/^Cooldown:/i, 'Hồi chiêu:'],
    [/^Mana\s+cost:/i, 'Tiêu hao năng lượng:'],
    [/^Energy\s+cost:/i, 'Tiêu hao nội năng:'],
    [/^Cast\s+Range:/i, 'Tầm thi triển:'],
    [/^Attack\s+Range:/i, 'Tầm đánh:'],
    [/^Damage:/i, 'Sát thương:'],
    [/^Shield:/i, 'Lá chắn:'],
    [/^Healing:/i, 'Hồi máu:'],
    [/^Heal:/i, 'Hồi máu:'],
    [/^Slow:/i, 'Làm chậm:'],
    [/^Stun\s+duration:/i, 'Thời gian choáng:'],
    [/^Duration:/i, 'Thời lượng:'],
    [/^Range:/i, 'Tầm thi triển:'],
    [/\bBase\s+Damage\b/gi, 'Sát thương cơ bản'],
    [/\bBonus\s+Damage\b/gi, 'Sát thương cộng thêm'],
    [/\bDamage\s+Reduction\b/gi, 'Giảm sát thương'],
    [/\bCritical\s+Strike\s+Damage\b/gi, 'Sát thương chí mạng'],
    [/\bCritical\s+Damage\b/gi, 'Sát thương chí mạng'],
    [/\bCritical\s+Rate\b/gi, 'Tỉ lệ chí mạng'],
    [/\bCrowd\s+Control\b/gi, 'Khống chế cứng'],
    [/\bCast\s+Range\b/gi, 'Tầm thi triển'],
    [/\bCooldown\b/gi, 'Hồi chiêu'],
    [/\bPassive:/gi, 'Nội tại:'],
    [/\bActive:/gi, 'Kích hoạt:'],
    [/\bFirst\s+cast:/gi, 'Lần tung 1:'],
    [/\bSecond\s+cast:/gi, 'Lần tung 2:'],
    [/\bMagic\s+Damage\b/gi, 'Sát thương phép'],
    [/\bPhysical\s+Damage\b/gi, 'Sát thương vật lý'],
    [/\bTrue\s+Damage\b/gi, 'Sát thương chuẩn'],
    [/\bMagic\s+Penetration\b/gi, 'Xuyên Kháng Phép'],
    [/\bArmor\s+Penetration\b/gi, 'Xuyên Giáp'],
    [/\bAdaptive\s+Force\b/gi, 'Sức mạnh thích ứng'],
    [/\bbased\s+on\s+level\b/gi, 'theo cấp'],
    [/\bper\s+level\b/gi, 'mỗi cấp'],
    [/\battacks\s+per\s+second\b/gi, 'đòn/giây'],
    [/\bseconds?\b/gi, 'giây'],
    [/\bAbility\s+Power\b/gi, 'SMPT'],
    [/\bAttack\s+Damage\b/gi, 'SMCK'],
    [/\bBonus\s+Attack\s+Damage\b/gi, 'SMCK cộng thêm'],
    [/\bbonus\s+SMCK\b/gi, 'SMCK cộng thêm'],
    [/\bMaximum\s+Health\b/gi, 'Máu tối đa'],
    [/\bMax\s+Health\b/gi, 'Máu tối đa'],
    [/\bArmor\b/g, 'Giáp'],
    [/\bMagic\s+Resistance\b/gi, 'Kháng phép'],
    [/\bMovement\s+Speed\b/gi, 'Tốc độ di chuyển'],
    [/\bAP\b/g, 'SMPT'],
    [/\bAD\b/g, 'SMCK'],
    [/\bHP\b/g, 'Máu'],
  ];

  for (const [re, rep] of replacements) {
    out = out.replace(re, rep);
  }
  return out;
}

interface WrMetaLookups {
  itemByEnKey: Map<
    string,
    {
      itemId: string;
      nameVi: string;
      iconUrl: string;
      cost?: number;
      statsSummaryVi?: string;
      passiveVi?: string;
    }
  >;
  runeByEnKey: Map<
    string,
    { runeId: string; nameVi: string; iconUrl: string; summaryVi?: string }
  >;
  spellByEnKey: Map<string, { spellId: string; nameVi: string; iconUrl: string }>;
  champByEnKey: Map<string, string>;
}

function buildWrMetaLookups(
  dictionary: DictionaryData,
  encyclopedia: GameEncyclopediaData,
): WrMetaLookups {
  const itemByEnKey = new Map<
    string,
    {
      itemId: string;
      nameVi: string;
      iconUrl: string;
      cost?: number;
      statsSummaryVi?: string;
      passiveVi?: string;
    }
  >();
  for (const it of encyclopedia.items) {
    const id = it.itemId;
    if (!id) continue;
    const entry = {
      itemId: id,
      nameVi: it.nameVi,
      iconUrl: stripGtimgUrl(it.iconUrl),
      cost: it.cost,
      statsSummaryVi: it.statsSummaryVi,
      passiveVi:
        (Array.isArray(it.passivesVi) && it.passivesVi.length > 0
          ? it.passivesVi.filter(Boolean).join(' • ')
          : undefined) || it.counterTipVi,
    };
    itemByEnKey.set(normKey(id), entry);
    itemByEnKey.set(normKey(it.nameVi), entry);
  }
  for (const it of dictionary.items) {
    const existing = itemByEnKey.get(normKey(it.id));
    const entry = {
      itemId: it.id,
      nameVi: it.nameVi,
      iconUrl: stripGtimgUrl(existing?.iconUrl) || stripGtimgUrl(it.iconUrl),
      cost: existing?.cost ?? it.cost,
      statsSummaryVi: existing?.statsSummaryVi,
      passiveVi: existing?.passiveVi || it.counterTipVi,
    };
    itemByEnKey.set(normKey(it.id), entry);
    if (it.enSlug) itemByEnKey.set(normKey(it.enSlug), entry);
    itemByEnKey.set(normKey(it.nameVi), entry);
  }

  const runeByEnKey = new Map<
    string,
    { runeId: string; nameVi: string; iconUrl: string; summaryVi?: string }
  >();
  for (const r of encyclopedia.runes) {
    const entry = {
      runeId: r.id,
      nameVi: r.nameVi,
      iconUrl: stripGtimgUrl(r.iconUrl),
      summaryVi: r.summaryVi,
    };
    runeByEnKey.set(normKey(r.id), entry);
    runeByEnKey.set(normKey(r.nameVi), entry);
  }
  for (const r of dictionary.runes) {
    const existing = runeByEnKey.get(normKey(r.id));
    const entry = {
      runeId: r.id,
      nameVi: r.nameVi,
      iconUrl: stripGtimgUrl(existing?.iconUrl) || stripGtimgUrl(r.iconUrl),
      summaryVi: existing?.summaryVi || r.summaryVi,
    };
    runeByEnKey.set(normKey(r.id), entry);
    runeByEnKey.set(normKey(r.nameVi), entry);
  }

  const spellByEnKey = new Map<string, { spellId: string; nameVi: string; iconUrl: string }>();
  for (const sp of dictionary.spells) {
    const entry = { spellId: sp.id, nameVi: sp.nameVi, iconUrl: stripGtimgUrl(sp.iconUrl) };
    spellByEnKey.set(normKey(sp.id), entry);
    spellByEnKey.set(normKey(sp.nameVi), entry);
  }
  for (const sp of encyclopedia.spells) {
    const entry = { spellId: sp.id, nameVi: sp.nameVi, iconUrl: stripGtimgUrl(sp.iconUrl) };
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
  rawTooltipText?: string,
): ChampionDetailItemRef {
  const cleanEn = stripChineseCharsOnly(nameEn).replace(/\s+/g, ' ').trim();
  const key = normKey(cleanEn);
  const extra = EXTRA_ITEM_VI_MAP[key];
  const sharedVi = SHARED_ITEM_DETAIL_VI[key];
  const fromDict =
    lookups.itemByEnKey.get(key) ??
    (extra?.itemId ? lookups.itemByEnKey.get(normKey(extra.itemId)) : undefined);

  const wrIcon = toAbsWrMetaUrl(imgSrc);
  const tierTag = isT3 || extra?.tierTag === 'T3' ? ('T3' as const) : undefined;

  const costFromTooltip = rawTooltipText
    ? (() => {
        const m = rawTooltipText.match(/\b([4-9]\d{2}|[1-4]\d{3})\b/);
        return m ? Number(m[1]) : undefined;
      })()
    : undefined;

  const cost = sharedVi ? sharedVi.cost : fromDict?.cost ?? costFromTooltip;
  const statsVi = sharedVi
    ? sharedVi.statsVi
    : fromDict?.statsSummaryVi
      ? fromDict.statsSummaryVi
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
  const shortEffectVi = sharedVi ? sharedVi.shortEffectVi : fromDict?.statsSummaryVi;
  const passiveVi = sharedVi ? sharedVi.passiveVi : fromDict?.passiveVi;
  const tipsVi = sharedVi?.tipsVi;

  return {
    ...(fromDict?.itemId ? { itemId: fromDict.itemId } : extra?.itemId ? { itemId: extra.itemId } : {}),
    nameVi: extra?.nameVi ?? fromDict?.nameVi ?? cleanEn,
    nameEn: cleanEn,
    iconUrl: wrIcon || fromDict?.iconUrl || '',
    ...(tierTag ? { tierTag } : {}),
    ...(typeof cost === 'number' && cost > 0 ? { cost } : {}),
    ...(shortEffectVi ? { shortEffectVi } : {}),
    ...(statsVi && statsVi.length > 0 ? { statsVi } : {}),
    ...(passiveVi ? { passiveVi } : {}),
    ...(tipsVi ? { tipsVi } : {}),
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
  const sharedVi = SHARED_RUNE_DETAIL_VI[key];
  const fromDict =
    lookups.runeByEnKey.get(key) ??
    (extra?.runeId ? lookups.runeByEnKey.get(normKey(extra.runeId)) : undefined);
  const wrIcon = toAbsWrMetaUrl(imgSrc);
  const nameVi = extra?.nameVi ?? fromDict?.nameVi ?? cleanEn;
  const fallbackTagVi =
    slotKind === 'keystone'
      ? `Ngọc Siêu Cấp · ${nameVi}`
      : treeVi
        ? `Ngọc Nhánh ${treeVi}`
        : 'Ngọc Bổ Trợ Tốc Chiến';
  const fallbackDescVi = `Tăng cường hiệu quả chiến đấu từ ngọc ${nameVi} trong bảng ngọc chuẩn WR-Meta.`;

  const shortTagVi = sharedVi?.shortTagVi ?? fallbackTagVi;
  const shortDescVi = sharedVi?.shortDescVi ?? fromDict?.summaryVi ?? fallbackDescVi;
  const detailDescVi = sharedVi?.detailDescVi ?? fromDict?.summaryVi ?? fallbackDescVi;
  const tipsVi = sharedVi?.tipsVi;

  return {
    ...(fromDict?.runeId ? { runeId: fromDict.runeId } : extra?.runeId ? { runeId: extra.runeId } : {}),
    nameVi,
    nameEn: cleanEn,
    iconUrl: wrIcon || stripGtimgUrl(fromDict?.iconUrl),
    slotKind,
    ...(treeVi ? { treeVi } : {}),
    ...(shortTagVi ? { shortTagVi } : {}),
    ...(shortDescVi ? { shortDescVi } : {}),
    ...(detailDescVi ? { detailDescVi } : {}),
    ...(tipsVi ? { tipsVi } : {}),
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
  const sharedSp = SHARED_SPELL_DETAIL_VI[fromDict?.spellId ?? key];
  const wrIcon = toAbsWrMetaUrl(imgSrc);
  return {
    ...(fromDict?.spellId ? { spellId: fromDict.spellId } : {}),
    nameVi: fromDict?.nameVi ?? cleanEn,
    nameEn: cleanEn,
    iconUrl: wrIcon || fromDict?.iconUrl || '',
    ...(sharedSp ? { cooldownText: sharedSp.cooldownText, descriptionVi: sharedSp.descriptionVi } : {}),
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

const DNA_STAT_LABEL_VI: Record<string, { labelVi: string; suffix?: string }> = {
  attackdamage: { labelVi: 'Sức Mạnh Công Kích (SMCK)' },
  heal: { labelVi: 'Máu Tối Đa' },
  health: { labelVi: 'Máu Tối Đa' },
  healthregeneration: { labelVi: 'Hồi Máu (mỗi 5s)' },
  attackspeed: { labelVi: 'Tốc Độ Đánh' },
  mana: { labelVi: 'Năng Lượng Tối Đa' },
  manaregeneration: { labelVi: 'Hồi Năng Lượng (mỗi 5s)' },
  movementspeed: { labelVi: 'Tốc Độ Di Chuyển' },
  armor: { labelVi: 'Giáp' },
  magicresistance: { labelVi: 'Kháng Phép' },
  criticalstrikechance: { labelVi: 'Sát Thương Chí Mạng', suffix: '%' },
  criticalstrikedamage: { labelVi: 'Sát Thương Chí Mạng', suffix: '%' },
};

function parseWrMetaDnaStats($: cheerio.CheerioAPI): ChampionDetailDnaStat[] {
  const stats: ChampionDetailDnaStat[] = [];
  $('#wrm2-guide-panel-dna [data-wrm2-dna-table] td').each((_, td) => {
    const alt = ($(td).find('img').first().attr('alt') ?? '').trim();
    const txt = $(td).text().replace(/\s+/g, ' ').trim();
    if (!alt || !txt) return;
    const m = txt.match(/(\d+(?:[.,]\d+)?)\s*(%?)\s*\(\s*(\d+(?:[.,]\d+)?)\s*\)/);
    if (!m) return;
    const baseVal = Number(m[1].replace(',', '.'));
    const perLvl = Number(m[3].replace(',', '.'));
    if (!Number.isFinite(baseVal) || !Number.isFinite(perLvl)) return;
    const meta = DNA_STAT_LABEL_VI[normKey(alt)];
    const suffix = m[2] || meta?.suffix;
    stats.push({
      keyEn: alt,
      labelVi: meta?.labelVi ?? alt,
      baseVal,
      perLvl,
      ...(suffix ? { suffix } : {}),
    });
  });
  return stats;
}

export function extractVietnameseAbilityTipsFromGuide(
  abilities: ChampionDetailAbilityWr[],
  wrchinaGuide?: ChampionDetailWrChinaGuideBlock,
): ChampionDetailAbilityWr[] {
  if (!wrchinaGuide?.available) return abilities;

  const pool = [
    ...(wrchinaGuide.proTipsVi ?? []),
    ...(wrchinaGuide.earlyGameVi ?? []),
    ...(wrchinaGuide.midLateGameVi ?? []),
    ...(wrchinaGuide.combosVi ?? []),
    ...(wrchinaGuide.strengthsVi ?? []),
    ...(wrchinaGuide.weaknessesVi ?? []),
  ]
    .map((s) => stripChineseCharsOnly(s).trim())
    .filter((s) => s.length >= 20 && !s.endsWith('...'));

  if (pool.length === 0) return abilities;

  const slotHintRe: Record<'P' | 'Q' | 'W' | 'E' | 'R', RegExp> = {
    P: /\bnội tại\b/i,
    Q: /\bchiêu\s*(?:1|q)\b/i,
    W: /\bchiêu\s*(?:2|w)\b/i,
    E: /\bchiêu\s*(?:3|e)\b/i,
    R: /\b(?:chiêu cuối|chiêu\s*(?:4|r)|tuyệt kỹ|ultimate)\b/i,
  };

  return abilities.map((ab) => {
    if (ab.tipsVi && ab.tipsVi.length > 0) return ab;

    const en = (ab.nameEn ?? '').trim().toLowerCase();
    const vi = (ab.nameVi ?? '').trim().toLowerCase();
    const key = ab.keyLabel;
    const keyRe = new RegExp(`(?:\\(${key}[123]?\\)|(?<![\\p{L}\\p{N}])${key}[123]?(?![\\p{L}\\p{N}]))`, 'u');

    const matched: string[] = [];
    const seen = new Set<string>();
    const addTip = (line: string) => {
      const k = line.toLowerCase();
      if (seen.has(k) || matched.length >= 2) return;
      seen.add(k);
      matched.push(line);
    };

    for (const line of pool) {
      const low = line.toLowerCase();
      if (
        (en.length >= 4 && !/^(?:ability|passive)\b/.test(en) && low.includes(en)) ||
        (vi.length >= 4 && low.includes(vi)) ||
        keyRe.test(line)
      ) {
        addTip(line);
      }
    }

    if (matched.length === 0) {
      const hint = slotHintRe[key];
      for (const line of pool) {
        if (hint.test(line)) {
          addTip(line);
        }
      }
    }

    return matched.length > 0 ? { ...ab, tipsVi: matched } : ab;
  });
}

function parseWrMetaAbilities(
  $: cheerio.CheerioAPI,
  champ: Champion,
  mechanics: MechanicsWikiData,
  quickGuides: QuickGuidesData,
): ChampionDetailAbilityWr[] {
  const mech = mechanics.champions[champ.id];
  const qg = quickGuides.guides[champ.id];
  const curated = CURATED_WRMETA_VI[champ.id];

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

    const wrTabImgSrc = getWrMetaImgSrc($(`#wrm2-ability-tab-${keyLabel} img`).first());
    const wrImgSrc = getWrMetaImgSrc(panel.find('.wrm2-guide-ability-portrait img, img').first());
    const iconUrl =
      toAbsWrMetaUrl(wrTabImgSrc || wrImgSrc) ||
      stripGtimgUrl(qgSk?.iconUrl) ||
      stripGtimgUrl(mechAb?.iconUrl) ||
      '';

    const posterRaw = getWrMetaImgSrc(panel.find('img.wrm2-guide-ability-poster').first());
    const posterUrl = toAbsWrMetaUrl(posterRaw) || undefined;

    const videoEl = panel.find('source[type="video/mp4"]').first();
    const videoRaw = videoEl.attr('data-src') || videoEl.attr('src');
    const videoUrl = toAbsWrMetaUrl(videoRaw) || undefined;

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
          .replace(/\bPer\s+Level\b/gi, '/cấp')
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

    // Ưu tiên mô tả cơ chế Tốc Chiến chuẩn Việt hóa 100% thông số từ WR-Meta
    const curatedAb = curated?.abilities[slot] ?? CURATED_WRMETA_ABILITIES_VI[champ.id]?.[slot];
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
      curatedAb?.descriptionVi ??
      (riotFullVi.length >= 20
        ? riotFullVi
        : `Kỹ năng ${nameVi} (${keyLabel}) của ${champ.nameVi} theo thông số Tốc Chiến từ WR-Meta.`);

    // Chỉ giữ tipsVi đã Việt hóa chuẩn (không thả đoạn tiếng Anh nguyên bản từ WR-Meta lên giao diện tiếng Việt)
    const tipsVi = curatedAb?.tipsVi && curatedAb.tipsVi.length > 0 ? curatedAb.tipsVi : undefined;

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
      ...(tipsVi && tipsVi.length > 0 ? { tipsVi } : {}),
      ...(posterUrl ? { posterUrl } : {}),
      ...(videoUrl ? { videoUrl } : {}),
    };
  });
}

function parseWrMetaPatchChanges(
  $: cheerio.CheerioAPI,
  champ: Champion,
  abilities: ChampionDetailAbilityWr[],
): ChampionDetailPatchEntry[] {
  const out: ChampionDetailPatchEntry[] = [];
  const curated = CURATED_WRMETA_VI[champ.id];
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
    const patch = normalizePatchCode(headM[3]);

    // Nếu đã có bản dịch chuẩn 100% tiếng Việt khớp đúng số bản vá từ HTML thật → dùng ngay
    const curatedSections = curated?.patchSectionsByVersion[patch];
    if (curatedSections && curatedSections.length > 0) {
      out.push({ patch, dateText, changeType, sections: curatedSections });
      return;
    }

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

function parseWrMetaMatchupCounts($: cheerio.CheerioAPI): ChampionDetailMatchupCounts | undefined {
  const counts: ChampionDetailMatchupCounts = {
    minor: 0,
    even: 0,
    major: 0,
    extreme: 0,
    low: 0,
    ok: 0,
    strong: 0,
    ideal: 0,
  };
  let foundAny = false;
  $('#wrm2-guide-panel-counters [role="tab"]').each((_, tab) => {
    const id = ($(tab).attr('id') ?? '').toLowerCase();
    const numM = $(tab).text().match(/(\d+)/);
    if (!numM) return;
    const n = Number(numM[1]);
    if (id.endsWith('-threats-minor')) {
      counts.minor = n;
      foundAny = true;
    } else if (id.endsWith('-threats-even')) {
      counts.even = n;
      foundAny = true;
    } else if (id.endsWith('-threats-major')) {
      counts.major = n;
      foundAny = true;
    } else if (id.endsWith('-threats-extreme')) {
      counts.extreme = n;
      foundAny = true;
    } else if (id.endsWith('-synergies-low')) {
      counts.low = n;
      foundAny = true;
    } else if (id.endsWith('-synergies-ok')) {
      counts.ok = n;
      foundAny = true;
    } else if (id.endsWith('-synergies-strong')) {
      counts.strong = n;
      foundAny = true;
    } else if (id.endsWith('-synergies-ideal')) {
      counts.ideal = n;
      foundAny = true;
    }
  });
  return foundAny ? counts : undefined;
}

function translateComboTitleVi(rawTitle: string, champNameVi: string): string {
  let out = stripChineseCharsOnly(rawTitle).replace(/\s+/g, ' ').trim();
  const pairs: Array<[RegExp, string]> = [
    [/\bStandard All[- ]?In\b/gi, 'All-In Chuẩn'],
    [/\bAll[- ]?In\b/gi, 'All-In'],
    [/\bOne[- ]?Shot\b/gi, 'Dồn Chết Nhanh'],
    [/\bFull Combo\b/gi, 'Chuỗi Combo Đầy Đủ'],
    [/\bFast Combo\b/gi, 'Combo Nhanh'],
    [/\bBasic Combo\b/gi, 'Combo Cơ Bản'],
    [/\bShort Trade\b/gi, 'Trao Đổi Chiêu Ngắn'],
    [/\bExtended Trade\b/gi, 'Trao Đổi Kéo Dài'],
    [/\bTrade\b/gi, 'Trao Đổi Chiêu'],
    [/\bBurst\b/gi, 'Dồn Sát Thương'],
    [/\bPoke\b/gi, 'Cấu Rỉa'],
    [/\bEngage\b/gi, 'Mở Giao Tranh'],
    [/\bFlash\b/gi, 'Tốc Biến'],
    [/\bTeamfight\b/gi, 'Giao Tranh Tổng'],
    [/\bAssassination\b/gi, 'Ám Sát'],
    [/\bEscape\b/gi, 'Thoát Thân'],
    [/\bHarass\b/gi, 'Ép Đường'],
    [/\bCombo\b/gi, 'Combo'],
    [/\bStandard\b/gi, 'Chuẩn'],
    [/\bBasic\b/gi, 'Cơ Bản'],
    [/\bAdvanced\b/gi, 'Nâng Cao'],
    [/\bFast\b/gi, 'Nhanh'],
  ];
  for (const [re, rep] of pairs) {
    out = out.replace(re, rep);
  }
  return out || `Combo Chuẩn ${champNameVi}`;
}

function describeStepVi(step: string, abilityNameByKey: Map<string, string>): string {
  const up = step.trim().toUpperCase();
  if (up === 'EAA') return 'đòn đánh cường hóa (eAA)';
  if (up === 'AA') return 'đánh thường (AA)';
  if (up === 'F' || up === 'FLASH') return 'Tốc Biến (F)';
  if (up === 'HR' || up === 'PROTOBELT') return 'Đai Lưng Hextech (HR)';
  if (up === 'IG' || up === 'IGNITE') return 'Thiêu Đốt (IG)';
  if (up === 'ST' || up === 'STASIS') return 'Đồng Hồ Cát Zhonya';
  const base = up.startsWith('R')
    ? 'R'
    : up.startsWith('Q')
      ? 'Q'
      : up.startsWith('W')
        ? 'W'
        : up.startsWith('E')
          ? 'E'
          : 'P';
  const nm = abilityNameByKey.get(base);
  return nm ? `(${up}) ${nm}` : `(${up})`;
}

function parseWrMetaCombos(
  $: cheerio.CheerioAPI,
  champ: Champion,
  abilities: ChampionDetailAbilityWr[],
  wrchinaGuide?: ChampionDetailWrChinaGuideBlock,
): ChampionDetailComboEntry[] | undefined {
  const extractedDomCombos: Array<{
    tierVi: string;
    rawTitle: string;
    steps: string[];
    stepIcons: string[];
    videoUrl?: string;
    posterUrl?: string;
  }> = [];

  $('#wrm2-guide-panel-combo .wrm2-combo-item, #wrm2-guide-panel-combo .wrm2-combo-card, #wrm2-guide-panel-combo article').each((idx, el) => {
    const txt = stripChineseCharsOnly($(el).text());
    if (!txt || /UNLOCK|GET PRO/i.test(txt)) return;
    const rawTitle = stripChineseCharsOnly($(el).find('h3, h4, strong').first().text());
    const rawKicker = stripChineseCharsOnly($(el).find('.wrm2-kicker').first().text()).toUpperCase();
    const diffVi = rawKicker.includes('SEVERE')
      ? 'Rất Khó'
      : rawKicker.includes('HARD')
        ? 'Khó'
        : rawKicker.includes('MEDIUM')
          ? 'Trung Bình'
          : rawKicker.includes('EASY')
            ? 'Cơ Bản'
            : 'Chuẩn WR-Meta';

    const steps: string[] = [];
    const stepIcons: string[] = [];
    $(el)
      .find('.wrm2-combo-step')
      .each((__, s) => {
        const lbl =
          $(s).find('.wrm2-combo-step-label').first().text().trim() ||
          $(s).attr('aria-label')?.trim() ||
          '';
        if (!/^(?:P[12]?|Q[123]?|W[123]?|E[123]?|R[123]?|AA|eAA|F|FLASH|IG|IGNITE|ST|STASIS|HR|PROTOBELT)$/i.test(lbl)) {
          return;
        }
        const normLbl = lbl.toUpperCase() === 'EAA' ? 'eAA' : lbl.toUpperCase();
        const rawImg = toAbsWrMetaUrl(getWrMetaImgSrc($(s).find('img').first()));
        const resolvedImg =
          normLbl === 'eAA'
            ? WRMETA_EAA_ICON
            : normLbl === 'AA'
              ? rawImg || WRMETA_AA_ICON
              : rawImg;
        steps.push(normLbl);
        stepIcons.push(resolvedImg);
      });

    const videoRaw =
      $(el).find('source[type="video/mp4"]').first().attr('data-src') ||
      $(el).find('source[type="video/mp4"]').first().attr('src') ||
      '';
    const posterRaw =
      $(el).find('video').first().attr('poster') ||
      getWrMetaImgSrc($(el).find('img[src*="combo-cadr"], img[data-src*="combo-cadr"]').first()) ||
      '';
    const videoUrl = toAbsWrMetaUrl(videoRaw) || undefined;
    const posterUrl = toAbsWrMetaUrl(posterRaw) || undefined;

    if (rawTitle && steps.length >= 2) {
      extractedDomCombos.push({
        tierVi: `Combo ${idx + 1} / ${diffVi}`,
        rawTitle,
        steps,
        stepIcons,
        ...(videoUrl ? { videoUrl } : {}),
        ...(posterUrl ? { posterUrl } : {}),
      });
    }
  });

  const attachCuratedStepIcons = (combos: ChampionDetailComboEntry[]): ChampionDetailComboEntry[] =>
    combos.map((cb, idx) => {
      const dom = extractedDomCombos[idx];
      if (dom && dom.steps.length === cb.steps.length) {
        return { ...cb, stepIcons: dom.stepIcons };
      }
      const fallbackIcons = cb.steps.map((st) => {
        const up = st.trim().toUpperCase();
        if (up === 'EAA') return WRMETA_EAA_ICON;
        if (up === 'AA') return WRMETA_AA_ICON;
        return '';
      });
      return fallbackIcons.some(Boolean) ? { ...cb, stepIcons: fallbackIcons } : cb;
    });

  const curated = CURATED_WRMETA_VI[champ.id];
  if (curated?.combos && curated.combos.length > 0) return attachCuratedStepIcons(curated.combos);
  const curatedGameplay = CURATED_WRMETA_GAMEPLAY_VI[champ.id];
  if (curatedGameplay?.combos && curatedGameplay.combos.length > 0) {
    return attachCuratedStepIcons(curatedGameplay.combos);
  }

  if (extractedDomCombos.length === 0) return undefined;

  const translatedEntry = loadWrMetaAll144Vi()[champ.id];
  const abilityNameByKey = new Map<string, string>();
  for (const ab of abilities) {
    abilityNameByKey.set(ab.keyLabel.toUpperCase(), ab.nameVi);
  }

  return extractedDomCombos.map((dom, idx) => {
    const viCombo = translatedEntry?.combos?.[idx];
    if (viCombo) {
      return {
        tierVi: dom.tierVi,
        titleVi: viCombo.titleVi || translateComboTitleVi(dom.rawTitle, champ.nameVi),
        steps: dom.steps,
        stepIcons: dom.stepIcons,
        ...(dom.videoUrl ? { videoUrl: dom.videoUrl } : {}),
        ...(dom.posterUrl ? { posterUrl: dom.posterUrl } : {}),
        introVi: viCombo.introVi,
        detailVi: viCombo.detailVi,
      };
    }
    const stepTextVi = dom.steps.map((st) => describeStepVi(st, abilityNameByKey)).join(' → ');
    const titleVi = translateComboTitleVi(dom.rawTitle, champ.nameVi);
    return {
      tierVi: dom.tierVi,
      titleVi,
      steps: dom.steps,
      stepIcons: dom.stepIcons,
      ...(dom.videoUrl ? { videoUrl: dom.videoUrl } : {}),
      ...(dom.posterUrl ? { posterUrl: dom.posterUrl } : {}),
      introVi: `Combo ${titleVi} của ${champ.nameVi}.`,
      detailVi: `Thứ tự tung chiêu: ${stepTextVi}.`,
    };
  });
}

function parseWrMetaTipsAndCon(
  $: cheerio.CheerioAPI,
  champ: Champion,
): {
  tipsSections?: ChampionDetailTipsSection[];
  strengthsVi?: string[];
  weaknessesVi?: string[];
} {
  const curated = CURATED_WRMETA_VI[champ.id];
  if (curated) {
    return {
      tipsSections: curated.tipsSections,
      strengthsVi: curated.strengthsVi,
      weaknessesVi: curated.weaknessesVi,
    };
  }
  const curatedGameplay = CURATED_WRMETA_GAMEPLAY_VI[champ.id];
  if (curatedGameplay) {
    return {
      tipsSections: curatedGameplay.tipsSections,
      strengthsVi: curatedGameplay.strengthsVi,
      weaknessesVi: curatedGameplay.weaknessesVi,
    };
  }

  // Spec 028: Thuần 100% nội dung gốc wr-meta.com dịch 1-1 sang tiếng Việt (tuyệt đối KHÔNG đổ wrchinaGuide vào wrmeta.*)
  const translated = loadWrMetaAll144Vi()[champ.id];
  if (translated) {
    return {
      ...(translated.tipsSections?.length ? { tipsSections: translated.tipsSections } : {}),
      ...(translated.strengthsVi?.length ? { strengthsVi: translated.strengthsVi } : {}),
      ...(translated.weaknessesVi?.length ? { weaknessesVi: translated.weaknessesVi } : {}),
    };
  }

  // Kiểm chứng tồn tại bảng gốc WR-Meta (không bao giờ lấy WRChina thay thế)
  const hasTipsDom = $('#wrm2-guide-panel-tips .wrm2-legacy-editorial').length > 0;
  return hasTipsDom ? {} : {};
}

export function parseWrMetaChampionPageHtml(params: {
  html: string;
  champ: Champion;
  dictionary: DictionaryData;
  encyclopedia: GameEncyclopediaData;
  mechanics: MechanicsWikiData;
  quickGuides: QuickGuidesData;
  wrchinaGuide?: ChampionDetailWrChinaGuideBlock;
}): ChampionDetailWrMetaBlock {
  const { html, champ, dictionary, encyclopedia, mechanics, quickGuides, wrchinaGuide } = params;
  const $ = cheerio.load(html);
  const lookups = buildWrMetaLookups(dictionary, encyclopedia);
  const curated = CURATED_WRMETA_VI[champ.id];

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

  const rawStartIntro = stripChineseCharsOnly(
    buildPanel.find('[id^="wrm2-item-intro-"][id$="-start"]').first().text().replace(/^TIPS:\s*/i, ''),
  );
  const rawCoreIntro = stripChineseCharsOnly(
    buildPanel.find('[id^="wrm2-item-intro-"][id$="-core"]').first().text().replace(/^TIPS:\s*/i, ''),
  );
  const rawRuneIntro = stripChineseCharsOnly(
    buildPanel.find('[id^="wrm2-rune-intro-"]').first().text(),
  );

  const summonerSpells: ChampionDetailSpellRef[] = [];
  const startItems: ChampionDetailItemRef[] = [];
  const coreItems: ChampionDetailItemRef[] = [];
  const boots: ChampionDetailItemRef[] = [];
  const exampleFullBuild: ChampionDetailItemRef[] = [];
  const situationalItems: ChampionDetailItemRef[] = [];

  // Đọc đồ thay thế ⇄ từ .wrm2-legacy-item-choices (VD: "Instead of Zhonya's Hourglass" -> 4 món thay thế)
  const itemAlternativesByTargetKey = new Map<string, ChampionDetailItemRef[]>();
  legacyBuild.find('.wrm2-legacy-item-choices').each((_, choiceBox) => {
    const headerTxt = $(choiceBox).text();
    const insteadM = headerTxt.match(/Instead of\s+([^→\n]+?)\s*→/i);
    if (!insteadM) return;
    const targetKey = normKey(insteadM[1]);
    const alts: ChampionDetailItemRef[] = [];
    const seenAlt = new Set<string>();

    // Đọc chính xác các khối tiêu đề .wrm2-legacy-item-tip-heading (có sẵn ảnh AVIF gốc wr-meta.com + tên món)
    $(choiceBox)
      .find('.wrm2-legacy-item-tip-heading')
      .each((__, heading) => {
        const rawHead = stripChineseCharsOnly($(heading).text()).replace(/\s+/g, ' ').trim();
        const lbl = rawHead.replace(/\s+TIPS$/i, '').trim();
        if (!lbl || seenAlt.has(normKey(lbl)) || normKey(lbl) === targetKey) return;
        const img = getWrMetaImgSrc($(heading).find('img').first());
        seenAlt.add(normKey(lbl));
        alts.push(resolveItemRef(lbl, img, lookups, false));
      });

    if (alts.length === 0) {
      $(choiceBox)
        .find('.wrm2-game-icon, [data-wrm2-item-option], button')
        .each((__, opt) => {
          const lbl =
            $(opt).find('.wrm2-game-icon__label').first().text().trim() ||
            $(opt).attr('title')?.trim() ||
            $(opt).find('img').first().attr('alt')?.trim() ||
            '';
          if (!lbl || seenAlt.has(normKey(lbl)) || normKey(lbl) === targetKey) return;
          const img = getWrMetaImgSrc($(opt).find('img').first());
          const tip = stripChineseCharsOnly($(opt).text());
          seenAlt.add(normKey(lbl));
          alts.push(resolveItemRef(lbl, img, lookups, false, tip));
        });
    }

    // Fallback đọc các khối có tiêu đề "<ItemName> TIPS" ngay bên trong .wrm2-legacy-item-choices
    if (alts.length === 0) {
      const imgsByKey = new Map<string, string>();
      $(choiceBox)
        .find('img')
        .each((__, im) => {
          const src = getWrMetaImgSrc($(im));
          const alt = ($(im).attr('alt') ?? '').trim();
          if (src && alt) imgsByKey.set(normKey(alt), src);
        });
      const tipMatches = Array.from(
        headerTxt.matchAll(/([A-Z][A-Za-z'’ -]{2,35})\s+TIPS/g),
      );
      for (const tm of tipMatches) {
        const lbl = tm[1].trim();
        if (!lbl || seenAlt.has(normKey(lbl)) || normKey(lbl) === targetKey) continue;
        seenAlt.add(normKey(lbl));
        alts.push(resolveItemRef(lbl, imgsByKey.get(normKey(lbl)), lookups, false));
      }
    }

    if (alts.length > 0) {
      itemAlternativesByTargetKey.set(targetKey, alts);
    }
  });

  legacyBuild.find('.wrm2-legacy-item-stage').each((_, stage) => {
    const title = $(stage)
      .find('.wrm2-legacy-item-stage-label, h3, h4, .title, strong')
      .first()
      .text()
      .trim()
      .toUpperCase();

    // Chỉ lấy các .wrm2-game-icon trực tiếp của stage (KHÔNG ăn lẫn các icon ẩn bên trong .wrm2-legacy-item-choices!)
    const icons = $(stage)
      .find('.wrm2-game-icon')
      .filter((__, ic) => $(ic).closest('.wrm2-legacy-item-choices').length === 0);

    if (title.includes('SUMMONER')) {
      icons.each((__, ic) => {
        const label = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        const img = getWrMetaImgSrc($(ic).find('img').first());
        if (label) summonerSpells.push(resolveSpellRef(label, img, lookups));
      });
      return;
    }

    const pushTo = (arr: ChampionDetailItemRef[], attachAlternatives = false) => {
      icons.each((__, ic) => {
        const label = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        if (!label) return;
        const img = getWrMetaImgSrc($(ic).find('img').first());
        const tip = stripChineseCharsOnly($(ic).find('.wrm2-game-icon__tooltip').first().text());
        const hasT3 = $(ic).text().includes('T3') || $(ic).find('[class*="t3"]').length > 0;
        const ref = resolveItemRef(label, img, lookups, hasT3, tip);
        if (attachAlternatives) {
          const alts = itemAlternativesByTargetKey.get(normKey(label));
          if (alts && alts.length > 0) {
            ref.alternatives = alts;
          }
        }
        arr.push(ref);
      });
    };

    if (title.includes('START')) pushTo(startItems);
    else if (title.includes('CORE')) pushTo(coreItems);
    else if (title.includes('BOOT')) pushTo(boots);
    else if (title.includes('EXAMPLE') || title.includes('FULL')) pushTo(exampleFullBuild, true);
    else if (title.includes('SITUATIONAL') || title.includes('OPTION')) pushTo(situationalItems);
  });

  // Đọc Ngọc thay thế ⇄ từ .champ-rune-switch-tray (aria-label="Alternatives for <RuneName>")
  const runeAlternativesByTargetKey = new Map<string, ChampionDetailRuneRef[]>();
  buildPanel.find('.champ-rune-switch-tray').each((_, tray) => {
    const aria = $(tray).attr('aria-label') ?? '';
    const m = aria.match(/Alternatives for\s+(.+)/i);
    if (!m) return;
    const targetKey = normKey(m[1]);
    const alts: ChampionDetailRuneRef[] = [];
    const seen = new Set<string>();

    $(tray)
      .find('.champ-rune-switch-option')
      .each((__, btn) => {
        const lbl =
          $(btn).attr('title')?.trim() ||
          $(btn).find('img').first().attr('alt')?.trim() ||
          '';
        if (!lbl || seen.has(normKey(lbl))) return;
        seen.add(normKey(lbl));
        const img = getWrMetaImgSrc($(btn).find('img').first());
        const slotKind: ChampionDetailRuneRef['slotKind'] =
          targetKey === 'electrocute' || targetKey === 'conqueror' || targetKey === 'graspoftheundying'
            ? 'keystone'
            : 'secondary';
        alts.push(resolveRuneRef(lbl, img, slotKind, undefined, lookups));
      });

    if (alts.length > 0) {
      runeAlternativesByTargetKey.set(targetKey, alts);
    }
  });

  // Ngọc 5 ô từ [id^="wrm2-rune-intro-"] + gắn ngọc thay thế ⇄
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
      const ref = resolveRuneRef(nameEn, img, slotKind, treeVi, lookups);
      const alts = runeAlternativesByTargetKey.get(normKey(nameEn));
      if (alts && alts.length > 0) {
        ref.alternatives = alts;
      }
      runes.push(ref);
    });

  if (runes.length < 5) {
    runes.length = 0;
    const ksEl = buildPanel
      .find('.champ-rune-keystone .wrm2-game-icon, [class*="keystone"] .wrm2-game-icon')
      .first();
    if (ksEl.length > 0) {
      const lbl = ksEl.find('.wrm2-game-icon__label').first().text().trim();
      const img = getWrMetaImgSrc(ksEl.find('img').first());
      if (lbl) {
        const ref = resolveRuneRef(lbl, img, 'keystone', undefined, lookups);
        const alts = runeAlternativesByTargetKey.get(normKey(lbl));
        if (alts && alts.length > 0) ref.alternatives = alts;
        runes.push(ref);
      }
    }
    buildPanel.find('.champ-rune-game-tree').each((tIdx, tr) => {
      const tVi = treeNames[tIdx];
      const slotKind: ChampionDetailRuneRef['slotKind'] = tIdx === 0 ? 'primary' : 'secondary';
      const limit = tIdx === 0 ? 3 : 1;
      let added = 0;
      $(tr)
        .find('.wrm2-game-icon')
        .filter((__, ic) => $(ic).closest('.champ-rune-switch-tray').length === 0)
        .each((__, ic) => {
          if (added >= limit) return;
          const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
          const img = getWrMetaImgSrc($(ic).find('img').first());
          if (lbl && !runes.some((r) => r.nameEn === lbl)) {
            const ref = resolveRuneRef(lbl, img, slotKind, tVi, lookups);
            const alts = runeAlternativesByTargetKey.get(normKey(lbl));
            if (alts && alts.length > 0) ref.alternatives = alts;
            runes.push(ref);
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
        const rawTitle = stripChineseCharsOnly($(card).find('h3, h4, .wrm2-cb-title').first().text()).trim();
        const translatedTitle = normalizeCommunityBuildTitleVi(rawTitle, laneTitleVi, idx);
        communityBuilds.push({
          titleVi: translatedTitle,
          fullBuild: fullBuild.slice(0, 6),
          runes: cbRunes.slice(0, 5),
          summonerSpells: cbSpells.slice(0, 2),
        });
      }
    });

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
              const img = getWrMetaImgSrc($(ic).find('img').first());
              if (lbl) cbSpells.push(resolveSpellRef(lbl, img, lookups));
            });
        } else if (gCls.includes('--rune')) {
          $(grp)
            .find('.wrm2-game-icon')
            .slice(0, 5)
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
        } else if (fullBuild.length === 0) {
          $(grp)
            .find('.wrm2-game-icon')
            .slice(0, 6)
            .each((__, ic) => {
              const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
              const img = getWrMetaImgSrc($(ic).find('img').first());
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
  const dnaStats = parseWrMetaDnaStats($);
  const abilities = extractVietnameseAbilityTipsFromGuide(
    parseWrMetaAbilities($, champ, mechanics, quickGuides),
    wrchinaGuide,
  );

  // Đồ khắc chế thật từ #wrm2-guide-panel-counter-items .wrm2-counter-row (kèm mô tả nhóm & công dụng từng món!)
  const counterItemGroups: ChampionDetailCounterItemGroup[] = [];
  $('#wrm2-guide-panel-counter-items .wrm2-counter-row').each((_, row) => {
    const groupKeyEn = stripChineseCharsOnly($(row).find('h2, h3, h4').first().text())
      .toUpperCase()
      .trim();
    const rawGroupDesc = stripChineseCharsOnly($(row).find('p').first().text());
    const groupDescVi = COUNTER_GROUP_DESC_VI[groupKeyEn] ?? (rawGroupDesc || undefined);
    const items: ChampionDetailItemRef[] = [];
    const seen = new Set<string>();
    $(row)
      .find('.wrm2-game-icon')
      .each((__, ic) => {
        const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        const img = getWrMetaImgSrc($(ic).find('img').first());
        const tip = stripChineseCharsOnly($(ic).find('.wrm2-game-icon__tooltip').first().text());
        if (!lbl || seen.has(lbl)) return;
        seen.add(lbl);
        items.push(resolveItemRef(lbl, img, lookups, false, tip));
      });
    if (groupKeyEn && items.length > 0) {
      counterItemGroups.push({
        groupKeyEn,
        groupTitleVi: COUNTER_GROUP_VI[groupKeyEn] ?? groupKeyEn,
        ...(groupDescVi ? { groupDescVi } : {}),
        items,
      });
    }
  });

  // Kèo đấu & Đồng minh công khai + bộ đếm đủ 8 tab + ảnh chân dung gốc WR-Meta (không dùng game.gtimg.cn)
  const matchupAvatarMap: Record<string, string> = {};
  const extractMatchupPanelIds = (panelSelector: string): string[] => {
    const ids: string[] = [];
    const panel = $(panelSelector).first();
    if (panel.length === 0 || /UNLOCK|GET PRO/i.test(panel.text())) return ids;
    panel.find('a').each((_, a) => {
      const txt = $(a).text().replace(/↗/g, '').trim();
      const cid = lookups.champByEnKey.get(normKey(txt));
      if (cid && cid !== champ.id && !ids.includes(cid)) {
        ids.push(cid);
        const mImg = toAbsWrMetaUrl(getWrMetaImgSrc($(a).find('img').first()));
        if (mImg) matchupAvatarMap[cid] = mImg;
      }
    });
    return ids;
  };

  const counts = parseWrMetaMatchupCounts($);
  const publicMatchups = {
    minorThreats: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-threats-minor"]'),
    evenMatchups: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-threats-even"]'),
    synergiesLow: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-synergies-low"]'),
    synergiesOk: extractMatchupPanelIds('div.wrm2-matchups-panel[id$="-synergies-ok"]'),
    ...(counts ? { counts } : {}),
  };

  const combos = parseWrMetaCombos($, champ, abilities, wrchinaGuide);
  const { tipsSections, strengthsVi, weaknessesVi } = parseWrMetaTipsAndCon($, champ);
  const patchChanges = parseWrMetaPatchChanges($, champ, abilities);

  const heroEl = $('.champ-profile-hero').first();
  const heroSplashUrl = toAbsWrMetaUrl(
    getWrMetaImgSrc(heroEl.find('img').first()),
  );
  const heroText = stripChineseCharsOnly(heroEl.text()).replace(/\s+/g, ' ').trim();
  const patchBadgeMatch = heroText.match(/PATCH\s+([0-9]+\.[0-9]+[A-Z]?)/i);
  const wrmetaPatchLabel = patchBadgeMatch ? normalizePatchCode(patchBadgeMatch[1]) : undefined;
  const updatedMatch = heroText.match(/last updated\s+([0-9]{1,2}\s+[A-Z]{3,9}\s+[0-9]{4})/i);
  const updatedDateVi = updatedMatch ? formatWrMetaDateVi(updatedMatch[1]) : undefined;

  const ROLE_EN_TO_VI: Record<string, string> = {
    assassin: 'Sát Thủ',
    mage: 'Pháp Sư',
    fighter: 'Đấu Sĩ',
    tank: 'Đỡ Đòn',
    marksman: 'Xạ Thủ',
    support: 'Hỗ Trợ',
  };
  const heroRolesVi: string[] = [];
  heroEl.find('img[src*="/roles/role-"]').each((_, im) => {
    const src = ($(im).attr('src') ?? '').toLowerCase();
    const m = src.match(/role-([a-z]+)\.svg/);
    if (m && ROLE_EN_TO_VI[m[1]] && !heroRolesVi.includes(ROLE_EN_TO_VI[m[1]])) {
      heroRolesVi.push(ROLE_EN_TO_VI[m[1]]);
    }
  });
  if (heroRolesVi.length === 0) {
    const roleSentence = heroText.match(/role\s*[—–-]\s*([A-Za-z /]+?)(?:\.|$)/i);
    if (roleSentence) {
      for (const part of roleSentence[1].split('/')) {
        const mapped = ROLE_EN_TO_VI[part.trim().toLowerCase()];
        if (mapped && !heroRolesVi.includes(mapped)) heroRolesVi.push(mapped);
      }
    }
  }

  // Bóc khối 6 chỉ số Meta thật (.champ-profile-stats) trên Hero WR-Meta
  const statsBox = heroEl.find('.champ-profile-stats').first();
  let heroMetaStats: ChampionDetailWrMetaBlock['heroMetaStats'];
  if (statsBox.length > 0) {
    const tierAlt = (statsBox.find('img[alt*="tier" i]').first().attr('alt') ?? '').trim();
    const tierMatch = tierAlt.match(/([A-Z]\+?)\s*tier/i);
    const tierTextRaw = statsBox.find('.champ-metric.tier').first().text().replace(/TIER/i, '').trim();
    const tier = (tierMatch?.[1] || tierTextRaw || 'A').toUpperCase();

    const rawStatsText = statsBox.text().replace(/\s+/g, ' ').trim();
    const wrM = rawStatsText.match(/([0-9]+(?:\.[0-9]+)?%)\s*WIN RATE/i);
    const prM = rawStatsText.match(/([0-9]+(?:\.[0-9]+)?%)\s*PICK RATE/i);
    const brM = rawStatsText.match(/([0-9]+(?:\.[0-9]+)?%)\s*BAN RATE/i);
    const trM = rawStatsText.match(/([+-]?[0-9]+(?:\.[0-9]+)?%)\s*TREND/i);
    const scM = rawStatsText.match(/([0-9]+)\s*CHAMPION SCORE/i);

    if (wrM && prM && brM && scM) {
      heroMetaStats = {
        tier,
        winRateText: wrM[1],
        pickRateText: prM[1],
        banRateText: brM[1],
        trendText: trM ? trM[1] : '0.00%',
        championScoreText: scM[1],
        rankLabelVi: 'Kim Cương+',
      };
    }
  }

  // Sinh tự động 100% tiếng Việt chuẩn cho 3 đoạn Mẹo Khởi Đầu / Mẹo Lên Đồ / Giới Thiệu Bảng Ngọc
  // dựa đúng trên tên đồ & ngọc thật đã phân giải của từng tướng (kèm Giày Thường để hiện đủ 100% icon trong dòng!)
  const firstStartItem = startItems[0];
  const autoStartTipVi = firstStartItem
    ? `Khởi đầu trận đấu với ${firstStartItem.nameVi}. Tiếp theo hãy để ý xem độ cơ động hiện tại đã đủ an toàn hay chưa để quyết định bước mua đồ tiếp theo: nếu bạn gặp khó khi né kỹ năng địch hoặc muốn đảo đường sớm sang hai cánh, hãy lên Giày Thường ngay từ giai đoạn đầu.`
    : `Khởi đầu trận đấu với trang bị cơ bản theo đường ${laneTitleVi}, sau đó cân nhắc mua sớm Giày Thường nếu cần thêm độ cơ động né kỹ năng địch hoặc đảo đường hỗ trợ đồng đội.`;

  const core1 = coreItems[0];
  const coreBoot = coreItems[1];
  const core3 = coreItems[2];
  const t3Boots = boots.filter((b) => b.tierTag === 'T3');
  const altBoots = boots.filter((b) => !b.tierTag);
  const autoCoreTipVi =
    core1 && coreBoot
      ? `Về bộ trang bị cốt lõi, bạn nên hoàn thành ${core1.nameVi}${core1.shortEffectVi ? ` (${core1.shortEffectVi})` : ''} làm món lớn đầu tiên, kế đến là ${
          altBoots.length >= 2
            ? `${altBoots[0].nameVi} hoặc ${altBoots[1].nameVi} tùy tình huống`
            : coreBoot.nameVi
        } (đôi khi lên giày trước món đầu vẫn tốt hơn để tăng mạnh độ cơ động)${
          core3 ? `, và mảnh ghép cốt lõi thứ ba là ${core3.nameVi}${core3.shortEffectVi ? ` (${core3.shortEffectVi})` : ''}` : ''
        }.${
          t3Boots.length > 0
            ? ` Sau đó hãy cân nhắc nâng cấp giày lên ${t3Boots.map((b) => b.nameVi).join(' hoặc ')}.`
            : ''
        } Ba món trang bị cuối mang tính tình huống: bạn có thể dùng lộ trình mẫu bên dưới hoặc xoay đồ tùy theo thế trận thực tế.`
      : `Hoàn thành các trang bị cốt lõi và giày phù hợp theo lộ trình bên dưới rồi điều chỉnh 3 món cuối tùy theo đội hình đối phương.`;

  const ks = runes[0];
  const pr = runes.slice(1, 4);
  const sec = runes[4];
  const autoRuneIntroVi =
    ks && pr.length === 3 && sec
      ? `Về bảng ngọc, chọn ${ks.nameVi}${ks.shortTagVi ? ` (${ks.shortTagVi})` : ''} làm Ngọc Siêu Cấp; nhánh chính ${pr[0].treeVi ?? ''} gồm ${pr
          .map((r) => `${r.nameVi}${r.shortTagVi ? ` (${r.shortTagVi})` : ''}`)
          .join(', ')}; nhánh phụ ${sec.treeVi ?? ''} lấy ${sec.nameVi}${sec.shortTagVi ? ` (${sec.shortTagVi})` : ''}. Bên dưới bạn có thể bấm nút ⇄ để xem các ngọc thay thế phù hợp từng kèo.`
      : `Lựa chọn bảng ngọc tối ưu bên dưới cho ${champ.nameVi} tại ${laneTitleVi} và bấm nút ⇄ để đổi ngọc theo từng kèo đấu.`;

  const itemStartTipVi = curated?.itemStartTipVi ?? autoStartTipVi;
  const itemCoreTipVi = curated?.itemCoreTipVi ?? autoCoreTipVi;
  const runeIntroVi = curated?.runeIntroVi ?? autoRuneIntroVi;

  return {
    laneTitleVi,
    ...(heroSplashUrl ? { heroSplashUrl } : {}),
    ...(heroRolesVi.length > 0 ? { heroRolesVi } : {}),
    ...(heroMetaStats ? { heroMetaStats } : {}),
    ...(wrmetaPatchLabel ? { wrmetaPatchLabel } : {}),
    ...(updatedDateVi ? { updatedDateVi } : {}),
    ...(Object.keys(matchupAvatarMap).length > 0 ? { matchupAvatarMap } : {}),
    ...(itemStartTipVi ? { itemStartTipVi } : {}),
    ...(itemCoreTipVi ? { itemCoreTipVi } : {}),
    ...(runeIntroVi ? { runeIntroVi } : {}),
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
    ...(dnaStats.length > 0 ? { dnaStats } : {}),
    abilities,
    counterItemGroups,
    publicMatchups,
    ...(combos ? { combos } : {}),
    ...(tipsSections ? { tipsSections } : {}),
    ...(strengthsVi ? { strengthsVi } : {}),
    ...(weaknessesVi ? { weaknessesVi } : {}),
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
  wrchinaGuide?: ChampionDetailWrChinaGuideBlock;
}): Promise<ChampionDetailWrMetaBlock> {
  let html: string | null = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(params.url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) {
        html = await res.text();
        break;
      }
    } catch {
      // retry
    }
    if (attempt < 2) await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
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
    wrchinaGuide: params.wrchinaGuide,
  });
}
