import { PNG } from 'pngjs';
import jpeg from 'jpeg-js';
import type { Item, ThreatTag } from '../../../src/core/types/index.ts';
import type {
  ItemFingerprintsData,
  ItemFingerprintTier,
  ItemVisualFingerprint,
} from '../../../src/core/types/scanner.ts';
import {
  containsChineseCharacters,
  normalizeVietnamese,
} from '../../../src/core/search/index.ts';
import {
  ARAM_EXCLUSIVE_CN_ITEMS,
  isAramExclusiveCnEquip,
  isIgnoredCnEquip,
} from './item-mode-catalog.ts';

interface CnEquipRaw {
  equipId: string;
  name: string;
  iconPath?: string;
  type?: string;
  level?: string;
  price?: string;
  hp?: string;
  armor?: string;
  magicBlock?: string;
  ad?: string;
  magicAttack?: string;
  critRate?: string;
  attackSpeed?: string;
  healthPerAttack?: string;
  healthPerMagic?: string;
  armorPene?: string;
  magicPene?: string;
}

interface DDragonItemRaw {
  name: string;
}

interface ExplicitItemOverride {
  itemId: string;
  nameVi: string;
  tier?: ItemFingerprintTier;
  extraThreats?: ThreatTag[];
}

// Ánh xạ chuẩn cho trang bị độc quyền Tốc Chiến hoặc tên CN khác Data Dragon PC
const CN_EQUIP_OVERRIDES: Record<string, ExplicitItemOverride> = {
  '2113': { itemId: 'ring-of-revelation', nameVi: 'Nhẫn Khải Huyền', tier: 'component' },
  '2129': { itemId: 'void-amethyst', nameVi: 'Tử Tinh Hư Không', tier: 'component', extraThreats: ['heavy_burst'] },
  '2141': { itemId: 'liandrys-torment', nameVi: 'Mặt Nạ Đọa Đày Liandry', tier: 'completed' },
  '2145': { itemId: 'rabadon-deathcap', nameVi: 'Mũ Phù Thủy Rabadon', tier: 'completed', extraThreats: ['heavy_burst'] },
  '2148': { itemId: 'ludens-echo', nameVi: 'Vọng Âm Luden', tier: 'completed', extraThreats: ['heavy_burst'] },
  '2155': { itemId: 'harmonic-echo', nameVi: 'Vọng Âm Hòa Điệu', tier: 'completed', extraThreats: ['heavy_heal'] },
  '2158': { itemId: 'infinity-orb', nameVi: 'Ngọc Vô Cực', tier: 'completed', extraThreats: ['heavy_burst'] },
  '2168': { itemId: 'riftmaker', nameVi: 'Quyền Trượng Ác Thần', tier: 'completed', extraThreats: ['heavy_heal'] },
  '2170': { itemId: 'oceanids-trident', nameVi: 'Đinh Ba Hải Thần', tier: 'completed' },
  '2221': { itemId: 'vampiric-scepter', nameVi: 'Huyết Trượng', tier: 'component', extraThreats: ['heavy_heal'] },
  '2229': { itemId: 'executioners-calling', nameVi: 'Gươm Đồ Tể', tier: 'component' },
  '2231': { itemId: 'kircheis-shard', nameVi: 'Mảnh Vỡ Kircheis', tier: 'component', extraThreats: ['heavy_crit_as'] },
  '2255': { itemId: 'youmuus-ghostblade', nameVi: 'Kiếm Ma Youmuu', tier: 'completed', extraThreats: ['heavy_burst'] },
  '2263': { itemId: 'muramana', nameVi: 'Thần Kiếm Muramana', tier: 'completed' },
  '2271': { itemId: 'navori-quickblades', nameVi: 'Đoản Đao Navori', tier: 'completed', extraThreats: ['heavy_crit_as'] },
  '2295': { itemId: 'enchant-quicksilver', nameVi: 'Phù Phép: Khăn Giải Thuật', tier: 'enchant' },
  '2326': { itemId: 'jaurims-fist', nameVi: 'Nắm Đấm Jaurim', tier: 'component', extraThreats: ['heavy_hp'] },
  '2355': { itemId: 'winters-approach', nameVi: 'Băng Giáp', tier: 'completed', extraThreats: ['heavy_hp', 'heavy_shield'] },
  '2356': { itemId: 'fimbulwinter', nameVi: 'Giáp Băng Fimbulwinter', tier: 'completed', extraThreats: ['heavy_hp', 'heavy_shield'] },
  '2361': { itemId: 'searing-crown', nameVi: 'Áo Choàng Nhật Thực', tier: 'completed', extraThreats: ['heavy_armor', 'heavy_hp'] },
  '2362': { itemId: 'amaranths-twinguard', nameVi: 'Giáp Bảo Hộ Bình Minh', tier: 'completed', extraThreats: ['heavy_armor', 'heavy_mr'] },
  '2363': { itemId: 'mantle-twelfth-hour', nameVi: 'Áo Choàng Hoàng Hôn', tier: 'completed', extraThreats: ['heavy_armor', 'heavy_mr', 'heavy_heal'] },
  '2374': { itemId: 'yordle-trap', nameVi: 'Bẫy Yordle', tier: 'completed', extraThreats: ['heavy_armor', 'heavy_hp'] },
  '2379': { itemId: 'protectors-vow', nameVi: 'Lời Thề Hộ Vệ', tier: 'completed', extraThreats: ['heavy_shield', 'heavy_armor'] },
  '2380': { itemId: 'enchant-locket', nameVi: 'Phù Phép: Dây Chuyền Iron Solari', tier: 'enchant', extraThreats: ['heavy_shield'] },
  '2383': { itemId: 'enchant-gargoyle', nameVi: 'Phù Phép: Thú Tượng Thạch Giáp', tier: 'enchant', extraThreats: ['heavy_shield'] },
  '2385': { itemId: 'enchant-protobelt', nameVi: 'Phù Phép: Đai Lưng Hextech', tier: 'enchant', extraThreats: ['heavy_burst'] },
  '2386': { itemId: 'enchant-stasis', nameVi: 'Phù Phép: Đồng Hồ Cát', tier: 'enchant' },
  '2403': { itemId: 'boots-berserkers', nameVi: 'Giày Cuồng Nộ', tier: 'boots', extraThreats: ['heavy_crit_as'] },
  '2405': { itemId: 'boots-mercury-treads', nameVi: 'Giày Thủy Ngân', tier: 'boots', extraThreats: ['heavy_mr'] },
  '2406': { itemId: 'boots-plated-steelcaps', nameVi: 'Giày Thép Gai', tier: 'boots', extraThreats: ['heavy_armor'] },
  '2407': { itemId: 'boots-lucidity', nameVi: 'Giày Khai Sáng Ionia', tier: 'boots' },
  '2408': { itemId: 'boots-gluttonous', nameVi: 'Giày Phàm Ăn', tier: 'boots', extraThreats: ['heavy_heal'] },
  '2409': { itemId: 'boots-of-mana', nameVi: 'Giày Năng Lượng', tier: 'boots', extraThreats: ['heavy_burst'] },
  '2410': { itemId: 'boots-of-dynamism', nameVi: 'Giày Bộc Phát', tier: 'boots', extraThreats: ['heavy_burst'] },
  '2412': { itemId: 'boots-gunmetal', nameVi: 'Giày Đồng Pháo', tier: 'boots', extraThreats: ['heavy_crit_as'] },
  '2413': { itemId: 'boots-chainlaced', nameVi: 'Giày Xích Nghiền', tier: 'boots', extraThreats: ['heavy_mr'] },
  '2414': { itemId: 'boots-armored-advance', nameVi: 'Giày Chiến Giáp', tier: 'boots', extraThreats: ['heavy_armor'] },
  '2415': { itemId: 'boots-crimson-lucidity', nameVi: 'Giày Đỏ Ionia', tier: 'boots' },
  '2416': { itemId: 'boots-immortal', nameVi: 'Giày Bất Tử', tier: 'boots', extraThreats: ['heavy_heal'] },
  '2417': { itemId: 'boots-spellslinger', nameVi: 'Giày Tâm Linh', tier: 'boots', extraThreats: ['heavy_burst'] },
  '2418': { itemId: 'boots-armor-breaker', nameVi: 'Giày Phá Giáp', tier: 'boots', extraThreats: ['heavy_burst'] },
  '2601': { itemId: 'boots-of-speed', nameVi: 'Giày Thường', tier: 'boots' },
  '2705': { itemId: 'spectral-cutlass', nameVi: 'Đao Bóng Ma', tier: 'completed', extraThreats: ['heavy_burst'] },
  '2707': { itemId: 'durands-edge', nameVi: 'Kiếm Nhọn Durand', tier: 'completed' },
  '2708': { itemId: 'ravenous-hydra', nameVi: 'Rìu Mãng Xà', tier: 'completed', extraThreats: ['heavy_heal'] },
  '2709': { itemId: 'profane-hydra', nameVi: 'Rìu Tà Ác', tier: 'completed', extraThreats: ['heavy_burst'] },
  '2807': { itemId: 'tycoons-plate', nameVi: 'Giáp Tài Phiệt', tier: 'completed', extraThreats: ['heavy_armor', 'heavy_hp'] },
  '2904': { itemId: 'hysteria-blade', nameVi: 'Linh Thống', tier: 'completed', extraThreats: ['heavy_crit_as'] },
};

// Các trang bị/mảnh có trong Tốc Chiến thực tế nhưng thiếu trong equip.js (lấy icon chính hãng từ LoL Wiki WR)
const EXTRA_WR_WIKI_ITEMS: Array<{
  itemId: string;
  nameVi: string;
  iconUrl: string;
  tier: ItemFingerprintTier;
  enemyThreatSignals: ThreatTag[];
}> = [
  {
    itemId: 'cloak-of-agility',
    nameVi: 'Áo Choàng Tím',
    iconUrl: 'https://wiki.leagueoflegends.com/en-us/images/Cloak_of_Agility_WR_item.png',
    tier: 'component',
    enemyThreatSignals: ['heavy_crit_as'],
  },
  {
    itemId: 'stinger',
    nameVi: 'Kiếm Chích',
    iconUrl: 'https://wiki.leagueoflegends.com/en-us/images/Stinger_WR_item.png',
    tier: 'component',
    enemyThreatSignals: ['heavy_crit_as'],
  },
  {
    itemId: 'sapphire-crystal',
    nameVi: 'Lam Ngọc',
    iconUrl: 'https://wiki.leagueoflegends.com/en-us/images/Sapphire_Crystal_WR_item.png',
    tier: 'component',
    enemyThreatSignals: [],
  },
  {
    itemId: 'shimmering-spark',
    nameVi: 'Tia Lửa Lấp Lánh',
    iconUrl: 'https://wiki.leagueoflegends.com/en-us/images/Shimmering_Spark_WR_item.png',
    tier: 'component',
    enemyThreatSignals: [],
  },
  {
    itemId: 'nashors-talon',
    nameVi: 'Móng Vuốt Nashor',
    iconUrl: 'https://wiki.leagueoflegends.com/en-us/images/Nashor%27s_Talon_WR_item.png',
    tier: 'component',
    enemyThreatSignals: [],
  },
  {
    itemId: 'ancient-coin',
    nameVi: 'Đồng Xu Cổ Đại',
    iconUrl: 'https://wiki.leagueoflegends.com/en-us/images/Ancient_Coin_WR_item.png',
    tier: 'component',
    enemyThreatSignals: [],
  },
  {
    itemId: 'solari-chargeblade',
    nameVi: 'Lưỡi Gươm Năng Lượng Solari',
    iconUrl:
      'https://wiki.leagueoflegends.com/en-us/images/thumb/Solari_Chargeblade_WR_item_HD.png/128px-Solari_Chargeblade_WR_item_HD.png',
    tier: 'completed',
    enemyThreatSignals: ['heavy_crit_as', 'heavy_burst'],
  },
  {
    itemId: 'crystalline-reflector',
    nameVi: 'Phản Quang Kết Tinh',
    iconUrl:
      'https://wiki.leagueoflegends.com/en-us/images/thumb/Crystalline_Reflector_WR_item_HD.png/128px-Crystalline_Reflector_WR_item_HD.png',
    tier: 'completed',
    enemyThreatSignals: ['heavy_armor'],
  },
];

const INNER_SQUARE_CROP = 0.82;
const GRID_SIZE = 8;

function toKebabSlug(input: string): string {
  return normalizeVietnamese(input)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function decodeImageRgba(buffer: Buffer): {
  width: number;
  height: number;
  data: Uint8Array;
} {
  // Một số ảnh trên CDN Tencent có đuôi .png nhưng dữ liệu thực là JPEG (0xFF 0xD8)
  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    const decoded = jpeg.decode(buffer, { useTArray: true });
    return {
      width: decoded.width,
      height: decoded.height,
      data: decoded.data,
    };
  }
  const png = PNG.sync.read(buffer);
  return {
    width: png.width,
    height: png.height,
    data: png.data,
  };
}

export function extractSquareRgb8x8FromPng(buffer: Buffer): number[] {
  const { width, height, data } = decodeImageRgba(buffer);

  const cropW = width * INNER_SQUARE_CROP;
  const cropH = height * INNER_SQUARE_CROP;
  const startX = (width - cropW) / 2;
  const startY = (height - cropH) / 2;
  const cellW = cropW / GRID_SIZE;
  const cellH = cropH / GRID_SIZE;

  const rgb: number[] = [];
  for (let gy = 0; gy < GRID_SIZE; gy++) {
    const y0 = Math.max(0, Math.floor(startY + gy * cellH));
    const y1 = Math.min(height, Math.max(y0 + 1, Math.floor(startY + (gy + 1) * cellH)));

    for (let gx = 0; gx < GRID_SIZE; gx++) {
      const x0 = Math.max(0, Math.floor(startX + gx * cellW));
      const x1 = Math.min(width, Math.max(x0 + 1, Math.floor(startX + (gx + 1) * cellW)));

      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (y * width + x) * 4;
          rSum += data[idx];
          gSum += data[idx + 1];
          bSum += data[idx + 2];
          count += 1;
        }
      }

      if (count === 0) {
        rgb.push(0, 0, 0);
      } else {
        rgb.push(
          Math.round(rSum / count),
          Math.round(gSum / count),
          Math.round(bSum / count),
        );
      }
    }
  }
  return rgb;
}

function inferThreatSignalsFromRaw(
  raw: CnEquipRaw,
  curated?: Item,
  extra?: ThreatTag[],
): ThreatTag[] {
  const set = new Set<ThreatTag>(curated?.enemyThreatSignals ?? []);
  if (extra) {
    for (const t of extra) set.add(t);
  }

  const armor = Number(raw.armor ?? 0);
  const mr = Number(raw.magicBlock ?? 0);
  const hp = Number(raw.hp ?? 0);
  const ap = Number(raw.magicAttack ?? 0);
  const crit = Number(raw.critRate ?? 0);
  const vamp = Number(raw.healthPerAttack ?? 0) + Number(raw.healthPerMagic ?? 0);
  const flatPen = Number(raw.armorPene ?? 0) + Number(raw.magicPene ?? 0);

  if (armor >= 300000) set.add('heavy_armor');
  if (mr >= 300000) set.add('heavy_mr');
  if (hp >= 3500000) set.add('heavy_hp');
  if (vamp > 0) set.add('heavy_heal');
  if (crit >= 2000) set.add('heavy_crit_as');
  if (ap >= 750000 || flatPen >= 100000) set.add('heavy_burst');

  return Array.from(set);
}

export async function buildItemVisualFingerprints(params: {
  curatedItems: Item[];
  patch: string;
  previous?: ItemFingerprintsData | null;
}): Promise<{
  itemFingerprints: ItemFingerprintsData;
  iconUrlByItemId: Record<string, string>;
}> {
  const { curatedItems, patch, previous = null } = params;
  const prevByIcon = new Map(
    (previous?.items ?? []).map((fp) => [fp.iconUrl, fp]),
  );

  const [versionsRes, cnEquipRes] = await Promise.all([
    fetch('https://ddragon.leagueoflegends.com/api/versions.json').then(
      (r) => r.json() as Promise<string[]>,
    ),
    fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/equip/equip.js').then(
      (r) => r.json() as Promise<{ equipList?: CnEquipRaw[] | Record<string, CnEquipRaw> }>,
    ),
  ]);

  const ddVer = versionsRes[0];
  const [zhItemsRes, viItemsRes, enItemsRes] = await Promise.all([
    fetch(`https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/zh_CN/item.json`).then(
      (r) => r.json() as Promise<{ data: Record<string, DDragonItemRaw> }>,
    ),
    fetch(`https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/item.json`).then(
      (r) => r.json() as Promise<{ data: Record<string, DDragonItemRaw> }>,
    ),
    fetch(`https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/en_US/item.json`).then(
      (r) => r.json() as Promise<{ data: Record<string, DDragonItemRaw> }>,
    ),
  ]);

  const zhToDd = new Map<string, { ddId: string; viName: string; enName: string }>();
  for (const [ddId, zh] of Object.entries(zhItemsRes.data)) {
    const vi = viItemsRes.data[ddId];
    const en = enItemsRes.data[ddId];
    if (vi && en) {
      const key = zh.name.replace(/<[^>]+>/g, '').trim();
      if (!zhToDd.has(key)) {
        zhToDd.set(key, {
          ddId,
          viName: vi.name.replace(/<[^>]+>/g, '').trim(),
          enName: en.name.replace(/<[^>]+>/g, '').trim(),
        });
      }
    }
  }

  // Fallback icon Riot Data Dragon cho các món 34xx mà Tencent CDN trả 404 và tên hơi lệch DDragon
  const MANUAL_DDRAGON_ICON_ID: Record<string, string> = {
    '3436': '223193', // Giáp Thạch Thần (Gargoyle Stoneplate)
    '3440': '226671', // Quyền Năng Cuồng Phong (Galeforce)
    '3444': '3152', // Thiết Bị Triệu Hồi Hextech
    '3477': '1001', // Giày Võ Đài
  };

  const curatedByNormVi = new Map<string, Item>();
  const curatedByNormEn = new Map<string, Item>();
  const curatedById = new Map<string, Item>();
  for (const it of curatedItems) {
    curatedById.set(it.id, it);
    curatedByNormVi.set(normalizeVietnamese(it.nameVi), it);
    if (it.enSlug) {
      curatedByNormEn.set(normalizeVietnamese(it.enSlug.replace(/-/g, ' ')), it);
    }
  }

  const rawList: CnEquipRaw[] = Array.isArray(cnEquipRes.equipList)
    ? cnEquipRes.equipList
    : Object.values(cnEquipRes.equipList ?? {});

  // Giữ đủ cả đồ Xếp Hạng lẫn đồ ARAM / AAA ARAM (kể cả 46 món 34xx), loại sạch Recommend/Arcade/Medicine (E6)
  const validEquip = rawList.filter((e) => {
    const numId = Number(e.equipId);
    if (!Number.isFinite(numId)) return false;
    if (!e.iconPath) return false;
    if (isIgnoredCnEquip(String(e.equipId), e.type, e.price)) return false;
    return true;
  });

  // Khử trùng lặp theo iconPath & gắn chính xác chế độ Xếp Hạng vs ARAM / AAA ARAM
  interface ResolvedItemCandidate {
    itemId: string;
    nameVi: string;
    iconUrl: string;
    fallbackIconUrl?: string;
    tier: ItemFingerprintTier;
    gameModes: ('ranked' | 'aram')[];
    aramExclusive: boolean;
    enemyThreatSignals: ThreatTag[];
  }

  const seenIconUrl = new Set<string>();
  const seenItemId = new Set<string>();
  const resolvedList: ResolvedItemCandidate[] = [];
  const iconUrlByItemId: Record<string, string> = {};

  for (const raw of validEquip) {
    const iconUrl = raw.iconPath!;
    if (seenIconUrl.has(iconUrl)) continue;

    const aramMeta = ARAM_EXCLUSIVE_CN_ITEMS[String(raw.equipId)];
    const override = CN_EQUIP_OVERRIDES[raw.equipId];
    const ddHit = zhToDd.get((raw.name || '').replace(/<[^>]+>/g, '').trim());
    const aramExclusive = isAramExclusiveCnEquip(String(raw.equipId));
    const gameModes: ('ranked' | 'aram')[] = aramExclusive ? ['aram'] : ['ranked', 'aram'];

    const fallbackDdId = ddHit?.ddId ?? MANUAL_DDRAGON_ICON_ID[String(raw.equipId)];
    const fallbackIconUrl = fallbackDdId
      ? `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/item/${fallbackDdId}.png`
      : undefined;

    let curated: Item | undefined;
    if (!aramExclusive) {
      if (override) {
        curated = curatedById.get(override.itemId);
      } else if (ddHit) {
        curated =
          curatedByNormVi.get(normalizeVietnamese(ddHit.viName)) ??
          curatedByNormEn.get(normalizeVietnamese(ddHit.enName));
      }
    }

    const nameVi = aramMeta?.nameVi ?? curated?.nameVi ?? override?.nameVi ?? ddHit?.viName ?? '';
    if (!nameVi || containsChineseCharacters(nameVi)) continue;

    const itemId =
      aramMeta?.itemId ??
      curated?.id ??
      override?.itemId ??
      toKebabSlug(ddHit?.enName || nameVi) ??
      `wr-item-${raw.equipId}`;

    if (seenItemId.has(itemId)) continue;

    const tier: ItemFingerprintTier =
      aramMeta?.tier ??
      override?.tier ??
      (curated?.category === 'boots'
        ? 'boots'
        : curated?.category === 'enchant'
          ? 'enchant'
          : raw.type === 'Active'
            ? 'boots'
            : raw.level === '高级' || Number(raw.equipId) >= 2700
              ? 'completed'
              : 'component');

    const enemyThreatSignals = inferThreatSignalsFromRaw(
      raw,
      curated,
      aramMeta?.extraThreats ?? override?.extraThreats,
    );

    seenIconUrl.add(iconUrl);
    seenItemId.add(itemId);
    iconUrlByItemId[itemId] = iconUrl;
    resolvedList.push({
      itemId,
      nameVi,
      iconUrl,
      fallbackIconUrl,
      tier,
      gameModes,
      aramExclusive,
      enemyThreatSignals,
    });
  }

  for (const extra of EXTRA_WR_WIKI_ITEMS) {
    if (seenItemId.has(extra.itemId)) continue;
    seenItemId.add(extra.itemId);
    iconUrlByItemId[extra.itemId] = extra.iconUrl;
    resolvedList.push({
      itemId: extra.itemId,
      nameVi: extra.nameVi,
      iconUrl: extra.iconUrl,
      tier: extra.tier,
      gameModes: ['ranked', 'aram'],
      aramExclusive: false,
      enemyThreatSignals: extra.enemyThreatSignals,
    });
  }

  const items: ItemVisualFingerprint[] = [];
  const CONCURRENCY = 10;

  for (let i = 0; i < resolvedList.length; i += CONCURRENCY) {
    const slice = resolvedList.slice(i, i + CONCURRENCY);
    const batch = await Promise.all(
      slice.map(async (entry): Promise<ItemVisualFingerprint | null> => {
        const urlsToTry = [entry.iconUrl, ...(entry.fallbackIconUrl ? [entry.fallbackIconUrl] : [])];
        for (const tryUrl of urlsToTry) {
          try {
            const res = await fetch(tryUrl, {
              headers: {
                'User-Agent': 'HalodaeWR/1.0 (personal-study; +https://github.com/Halodae99)',
              },
            });
            if (!res.ok) continue;
            const buf = Buffer.from(await res.arrayBuffer());
            const rgb8x8 = extractSquareRgb8x8FromPng(buf);
            iconUrlByItemId[entry.itemId] = tryUrl;
            return {
              itemId: entry.itemId,
              nameVi: entry.nameVi,
              iconUrl: tryUrl,
              tier: entry.tier,
              gameModes: entry.gameModes,
              ...(entry.aramExclusive ? { aramExclusive: true } : {}),
              enemyThreatSignals: entry.enemyThreatSignals,
              rgb8x8,
            };
          } catch {
            // Thử URL dự phòng kế tiếp
          }
        }
        const prev = prevByIcon.get(entry.iconUrl) ?? (entry.fallbackIconUrl ? prevByIcon.get(entry.fallbackIconUrl) : undefined);
        if (prev) {
          return {
            ...prev,
            itemId: entry.itemId,
            nameVi: entry.nameVi,
            tier: entry.tier,
            gameModes: entry.gameModes,
            ...(entry.aramExclusive ? { aramExclusive: true } : {}),
            enemyThreatSignals: entry.enemyThreatSignals,
          };
        }
        return null;
      }),
    );

    for (const fp of batch) {
      if (fp) items.push(fp);
    }
  }

  return {
    itemFingerprints: {
      version: 1,
      patch,
      updatedAt: new Date().toISOString(),
      gridSize: 8,
      items,
    },
    iconUrlByItemId,
  };
}
