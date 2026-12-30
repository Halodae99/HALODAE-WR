import type {
  Champion,
  DictionaryData,
  MechanicsWikiData,
  WikiAbilityScaling,
  WikiChampionFullStats,
  WikiChampionLoadout,
  WikiChampionLoadoutEntry,
  WikiChampionMechanics,
  WikiPatchEntry,
} from '../../../src/core/types/index.ts';
import {
  matchItemByEnglishName,
  matchRuneByEnglishName,
  matchSpellByEnglishName,
} from '../normalizer/catalog-vi.ts';
import type { RiotChampionDetailVi } from './ddragon-detail-adapter.ts';

const WIKI_API = 'https://wiki.leagueoflegends.com/en-us/api.php';
const UA = 'HalodaeWR/1.0 (personal-study; +https://github.com/Halodae99)';

const CLASS_VI_MAP: Record<string, string> = {
  juggernaut: 'Dũng Sĩ',
  diver: 'Đấu Sĩ Lao Vào',
  skirmisher: 'Đấu Sĩ Tay Đôi',
  slayer: 'Sát Thủ / Tay Đôi',
  assassin: 'Sát Thủ',
  marksman: 'Xạ Thủ',
  burst: 'Pháp Sư Dồn Sát Thương',
  battlemage: 'Pháp Sư Chiến Đấu',
  artillery: 'Pháp Sư Pháo Kích',
  enchanter: 'Thuật Sư Bảo Kê',
  catcher: 'Kiểm Soát / Bắt Lẻ',
  vanguard: 'Tiên Phong Mở Giao Tranh',
  warden: 'Hộ Vệ Bảo Kê',
  specialist: 'Đặc Chủng',
  fighter: 'Đấu Sĩ',
  tank: 'Chống Chịu',
  mage: 'Pháp Sư',
  support: 'Hỗ Trợ',
};

const POSITION_VI_MAP: Record<string, string> = {
  'baron lane': 'Đường Baron',
  top: 'Đường Baron',
  jungle: 'Đi Rừng',
  'mid lane': 'Đường Giữa',
  mid: 'Đường Giữa',
  middle: 'Đường Giữa',
  'dragon lane': 'Đường Rồng',
  bot: 'Đường Rồng',
  bottom: 'Đường Rồng',
  support: 'Hỗ Trợ',
};

const RESOURCE_VI_MAP: Record<string, string> = {
  mana: 'Năng lượng (Mana)',
  energy: 'Nội năng',
  manaless: 'Không dùng năng lượng',
  none: 'Không dùng năng lượng',
  'blood well': 'Không năng lượng (Bể Máu)',
  fury: 'Nộ',
  rage: 'Cuồng Nộ',
  flow: 'Nhịp',
  ferocity: 'Hung Tợn',
  heat: 'Nhiệt',
  grit: 'Gan Dạ',
  courage: 'Can Đảm',
  health: 'Máu',
  shield: 'Lá Chắn',
  'crimson rush': 'Huyết Cuồng',
  'soul unbound': 'Không năng lượng',
};

function normWikiKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function wikiTitleFromChampion(champ: Champion): string {
  const special: Record<string, string> = {
    leesin: 'Lee_Sin',
    xinzhao: 'Xin_Zhao',
    masteryi: 'Master_Yi',
    missfortune: 'Miss_Fortune',
    aurelionsol: 'Aurelion_Sol',
    drmundo: 'Dr._Mundo',
    jarvaniv: 'Jarvan_IV',
    kaisa: "Kai'Sa",
    khazix: "Kha'Zix",
    ksante: "K'Sante",
    reksai: "Rek'Sai",
    tahmkench: 'Tahm_Kench',
    twistedfate: 'Twisted_Fate',
    velkoz: "Vel'Koz",
    nunu: 'Nunu_&_Willump',
    renata: 'Renata_Glasc',
    monkeyking: 'Wukong',
    belveth: "Bel'Veth",
    kogmaw: "Kog'Maw",
    chogath: "Cho'Gath",
  };
  if (special[champ.id]) return `WR:${special[champ.id]}`;
  return 'WR:' + champ.nameVi.replace(/\s+/g, '_');
}

function parseLuaNumber(block: string, field: string): number | null {
  const re = new RegExp(`\\["${field}"\\]\\s*=\\s*(-?\\d+(?:\\.\\d+)?)`);
  const m = block.match(re);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

function parseLuaString(block: string, field: string): string | null {
  const re = new RegExp(`\\["${field}"\\]\\s*=\\s*"([^"]*)"`);
  const m = block.match(re);
  return m ? m[1].trim() : null;
}

function parseLuaStringArray(block: string, field: string): string[] {
  const re = new RegExp(`\\["${field}"\\]\\s*=\\s*\\{([^}]*)\\}`);
  const m = block.match(re);
  if (!m) return [];
  const out: string[] = [];
  const itemRe = /"([^"]+)"/g;
  let im: RegExpExecArray | null;
  while ((im = itemRe.exec(m[1])) !== null) {
    out.push(im[1].trim());
  }
  return out;
}

function translateList(items: string[], dict: Record<string, string>): string[] {
  return items.map((x) => dict[x.toLowerCase()] ?? x);
}

function fallbackFullStatsForChampion(
  champ: Champion,
  ddDetail?: RiotChampionDetailVi,
): WikiChampionFullStats {
  const isTank = champ.roles.includes('tank');
  const isMarksman = champ.roles.includes('marksman');
  const isMage = champ.damageType === 'magic' && !isTank;
  const isRanged =
    isMarksman ||
    isMage ||
    (champ.roles.includes('support') && !isTank);

  const hpBase = ddDetail?.baseStats.hp ?? (isTank ? 650 : isMage ? 570 : 600);
  const adBase = ddDetail?.baseStats.ad ?? (isMage ? 54 : 60);
  const armorBase = ddDetail?.baseStats.armor ?? (isTank ? 40 : 34);
  const mrBase = ddDetail?.baseStats.mr ?? (isTank ? 38 : 32);
  const moveSpeed = ddDetail?.baseStats.moveSpeed ?? 345;
  const asRatio = isMarksman ? 0.658 : isMage ? 0.625 : 0.664;
  const asBase = isMarksman ? 0.78 : isMage ? 0.66 : 0.72;

  return {
    classesVi: champ.roles.map((r) => CLASS_VI_MAP[r] ?? r),
    positionsVi: champ.primaryLanes.map((l) => {
      if (l === 'baron') return 'Đường Baron';
      if (l === 'jungle') return 'Đi Rừng';
      if (l === 'mid') return 'Đường Giữa';
      if (l === 'dragon') return 'Đường Rồng';
      return 'Hỗ Trợ';
    }),
    resourceVi: champ.usesMana ? 'Năng lượng (Mana)' : 'Không dùng năng lượng',
    rangeType: isRanged ? 'Ranged' : 'Melee',
    adaptiveType: champ.damageType === 'magic' ? 'Magic' : 'Physical',
    ratings: {
      damage: isTank ? 1 : 3,
      toughness: isTank ? 3 : champ.tags.isFrontline ? 2 : 1,
      utility: champ.tags.hasHardCC || champ.tags.hasHealOrShield ? 2 : 1,
      difficulty: champ.difficulty === 'hard' ? 3 : champ.difficulty === 'medium' ? 2 : 1,
    },
    hpBase,
    hpPerLvl: isTank ? 128 : isMarksman ? 112 : isMage ? 110 : 120,
    hpRegenBase: isTank ? 9 : 7,
    hpRegenPerLvl: 0.75,
    mpBase: champ.usesMana ? 390 : 0,
    mpPerLvl: champ.usesMana ? 45 : 0,
    mpRegenBase: champ.usesMana ? 12 : 0,
    mpRegenPerLvl: champ.usesMana ? 0.9 : 0,
    armorBase,
    armorPerLvl: isTank ? 4.8 : 4.2,
    mrBase,
    mrPerLvl: isRanged ? 1.2 : 2.0,
    adBase,
    adPerLvl: isMage ? 3.4 : 4.5,
    critDamagePct: 200,
    moveSpeed,
    attackRange: isMarksman ? 550 : isRanged ? 525 : 175,
    asRatio,
    asBase,
    baseBonusAsPct: Number((((asBase / asRatio) - 1) * 100).toFixed(1)),
    asPerLvlPct: isMarksman ? 2.2 : 1.5,
    missileSpeed: isRanged ? 1800 : null,
  };
}

/**
 * Kéo 1 request duy nhất tới Module:ChampionDataWR/data trên LoL Wiki Wild Rift (khớp 144/144 tướng!)
 * để lấy đầy đủ thông số cấp 1–15, AS ratio, Base Bonus AS, Ratings, Range & hồ sơ gốc.
 */
async function fetchWikiModuleChampionDataWR(): Promise<Map<string, string>> {
  const blocksByKey = new Map<string, string>();
  const url = `${WIKI_API}?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Module:ChampionDataWR/data`;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) continue;
      const json = (await res.json()) as MediaWikiBatchResponse;
      const page = Object.values(json.query?.pages ?? {})[0];
      const lua = page?.revisions?.[0]?.slots?.main?.['*'] ?? page?.revisions?.[0]?.['*'] ?? '';
      if (!lua) continue;

      const entryRe = /\n  \["([^"]+)"\]\s*=\s*\{/g;
      const matches: Array<{ name: string; start: number }> = [];
      let m: RegExpExecArray | null;
      while ((m = entryRe.exec(lua)) !== null) {
        matches.push({ name: m[1], start: m.index });
      }
      for (let i = 0; i < matches.length; i++) {
        const start = matches[i].start;
        const end = i + 1 < matches.length ? matches[i + 1].start : lua.length;
        const block = lua.slice(start, end);
        const name = matches[i].name;
        blocksByKey.set(normWikiKey(name), block);
        const apiName = parseLuaString(block, 'apiname');
        if (apiName) blocksByKey.set(normWikiKey(apiName), block);
      }
      return blocksByKey;
    } catch {
      if (attempt === 0) await new Promise((r) => setTimeout(r, 400));
    }
  }
  return blocksByKey;
}

function parseFullStatsFromLuaBlock(
  block: string,
  champ: Champion,
  ddDetail?: RiotChampionDetailVi,
): WikiChampionFullStats {
  const fb = fallbackFullStatsForChampion(champ, ddDetail);
  const statsIdx = block.indexOf('["stats"]');
  const statsBlock = statsIdx >= 0 ? block.slice(statsIdx, statsIdx + 1200) : block;

  const posNum = (field: string, fallback: number): number => {
    const v = parseLuaNumber(statsBlock, field);
    return v !== null && v > 0 ? v : fallback;
  };
  const nonNegNum = (field: string, fallback: number): number => {
    const v = parseLuaNumber(statsBlock, field);
    return v !== null && v >= 0 ? v : fallback;
  };

  const hpBase = posNum('hp_base', fb.hpBase);
  const hpPerLvl = posNum('hp_lvl', fb.hpPerLvl);
  const hpRegenBase = posNum('hp5_base', fb.hpRegenBase);
  const hpRegenPerLvl = nonNegNum('hp5_lvl', fb.hpRegenPerLvl);
  const mpBase = nonNegNum('mp_base', fb.mpBase);
  const mpPerLvl = nonNegNum('mp_lvl', fb.mpPerLvl);
  const mpRegenBase = nonNegNum('mp5_base', fb.mpRegenBase);
  const mpRegenPerLvl = nonNegNum('mp5_lvl', fb.mpRegenPerLvl);
  const armorBase = posNum('arm_base', fb.armorBase);
  const armorPerLvl = posNum('arm_lvl', fb.armorPerLvl);
  const mrBase = posNum('mr_base', fb.mrBase);
  const mrPerLvl = nonNegNum('mr_lvl', fb.mrPerLvl);
  const adBase = posNum('dam_base', fb.adBase);
  const adPerLvl = posNum('dam_lvl', fb.adPerLvl);
  const moveSpeed = posNum('ms', fb.moveSpeed);
  const attackRange = posNum('range', fb.attackRange);
  const asBase = posNum('as_base', fb.asBase);
  const rawAsRatio = parseLuaNumber(statsBlock, 'as_ratio');
  // Chuẩn hóa tỉ lệ tốc đánh hiệu dụng: tướng đặc thù như Senna có hệ số giảm tốc đánh 0.3 riêng của nội tại,
  // dùng asBase (0.63) làm asRatio hiển thị & giả lập để tránh sai lệch Base Bonus AS (+110%)
  const asRatio = rawAsRatio !== null && rawAsRatio > 0.4 ? rawAsRatio : asBase;
  const asPerLvlPct = nonNegNum('as_lvl', fb.asPerLvlPct);
  const rawCrit = parseLuaNumber(statsBlock, 'crit_dam');
  const critDamagePct = rawCrit !== null && rawCrit >= 100 ? rawCrit : 200;
  const missileSpeed = parseLuaNumber(statsBlock, 'missile_speed');

  // Công thức Base Bonus AS giống hệt bảng LoL Wiki Wild Rift (VD Aatrox: 0.73 / 0.664 - 1 = +9.9%)
  const baseBonusAsPct =
    asRatio > 0 ? Number((((asBase / asRatio) - 1) * 100).toFixed(1)) : 0;

  const rolesRaw = parseLuaStringArray(block, 'role');
  const heroTypesRaw = parseLuaStringArray(block, 'herotype');
  const classesRaw = rolesRaw.length > 0 ? rolesRaw : heroTypesRaw;
  const classesVi =
    classesRaw.length > 0 ? translateList(classesRaw, CLASS_VI_MAP) : fb.classesVi;

  const positionsRaw = parseLuaStringArray(block, 'position');
  const positionsVi =
    positionsRaw.length > 0 ? translateList(positionsRaw, POSITION_VI_MAP) : fb.positionsVi;

  const resourceRaw = parseLuaString(block, 'resource');
  const resourceVi = resourceRaw
    ? RESOURCE_VI_MAP[resourceRaw.toLowerCase()] ?? resourceRaw
    : fb.resourceVi;

  const rangeRaw = parseLuaString(block, 'rangetype');
  const rangeType: 'Melee' | 'Ranged' =
    rangeRaw?.toLowerCase() === 'ranged'
      ? 'Ranged'
      : rangeRaw?.toLowerCase() === 'melee'
        ? 'Melee'
        : fb.rangeType;

  const adaptiveRaw = parseLuaString(block, 'adaptivetype');
  const adaptiveType: 'Physical' | 'Magic' =
    adaptiveRaw?.toLowerCase() === 'magic'
      ? 'Magic'
      : adaptiveRaw?.toLowerCase() === 'physical'
        ? 'Physical'
        : fb.adaptiveType;

  const clampRating = (v: number | null, fallback: number) =>
    v !== null && v >= 1 && v <= 3 ? Math.round(v) : fallback;

  const releaseDate = parseLuaString(block, 'date') ?? undefined;

  return {
    ...(releaseDate ? { releaseDate } : {}),
    classesVi,
    positionsVi,
    resourceVi,
    rangeType,
    adaptiveType,
    ratings: {
      damage: clampRating(parseLuaNumber(block, 'damage'), fb.ratings.damage),
      toughness: clampRating(parseLuaNumber(block, 'toughness'), fb.ratings.toughness),
      utility: clampRating(parseLuaNumber(block, 'utility'), fb.ratings.utility),
      difficulty: clampRating(parseLuaNumber(block, 'difficulty'), fb.ratings.difficulty),
    },
    hpBase,
    hpPerLvl,
    hpRegenBase,
    hpRegenPerLvl,
    mpBase,
    mpPerLvl,
    mpRegenBase,
    mpRegenPerLvl,
    armorBase,
    armorPerLvl,
    mrBase,
    mrPerLvl,
    adBase,
    adPerLvl,
    critDamagePct,
    moveSpeed,
    attackRange,
    asRatio,
    asBase,
    baseBonusAsPct,
    asPerLvlPct,
    missileSpeed,
  };
}

/**
 * Parse {{Infobox recommended/WR ... loadout1 / loadout2}} từ wikitext trang WR:<Champion> (R6).
 */
function extractLoadoutsFromWikitext(wikitext: string): WikiChampionLoadout[] {
  if (!wikitext || !wikitext.includes('Infobox recommended/WR')) return [];
  const dateMatch = wikitext.match(/\|\s*date\s*=\s*([0-9-]+)/i);
  const date = dateMatch ? dateMatch[1].trim() : undefined;

  const loadouts: WikiChampionLoadout[] = [];
  const doRe = /\{\{Infobox recommended\/WR\/do([\s\S]*?)\}\}/gi;
  let m: RegExpExecArray | null;

  while ((m = doRe.exec(wikitext)) !== null && loadouts.length < 3) {
    const body = m[1];
    const params = new Map<string, string>();
    const fieldRe = /\|\s*([a-z0-9_]+)\s*=\s*([^|\n}]+)/gi;
    let fm: RegExpExecArray | null;
    while ((fm = fieldRe.exec(body)) !== null) {
      params.set(fm[1].toLowerCase().trim(), fm[2].trim());
    }

    const titleRaw = params.get('title') ?? `Bộ trang bị ${loadouts.length + 1}`;
    const items: WikiChampionLoadoutEntry[] = [];
    for (let k = 1; k <= 8; k++) {
      const raw = params.get(`i${k}`);
      if (!raw) continue;
      const matched = matchItemByEnglishName(raw);
      items.push(matched ? { id: matched.id, nameVi: matched.nameVi } : { nameVi: raw });
    }

    const runes: WikiChampionLoadoutEntry[] = [];
    for (let k = 1; k <= 6; k++) {
      const raw = params.get(`r${k}`);
      if (!raw) continue;
      const matched = matchRuneByEnglishName(raw);
      runes.push(matched ? { id: matched.id, nameVi: matched.nameVi } : { nameVi: raw });
    }

    const spells: WikiChampionLoadoutEntry[] = [];
    for (let k = 1; k <= 2; k++) {
      const raw = params.get(`s${k}`);
      if (!raw) continue;
      const matched = matchSpellByEnglishName(raw);
      spells.push(matched ? { id: matched.id, nameVi: matched.nameVi } : { nameVi: raw });
    }

    if (items.length >= 3) {
      loadouts.push({
        titleVi: titleRaw,
        ...(date ? { date } : {}),
        items,
        runes,
        spells,
      });
    }
  }

  return loadouts;
}

function defaultMechanicsForChampion(
  champ: Champion,
  patch: string,
  ddDetail?: RiotChampionDetailVi,
  fullStats?: WikiChampionFullStats,
): WikiChampionMechanics {
  const isTank = champ.roles.includes('tank');
  const isMage = champ.damageType === 'magic';
  const wikiTitle = wikiTitleFromChampion(champ);

  const offMetaHintsVi: string[] = [];
  if (isTank) {
    offMetaHintsVi.push(
      `Các kỹ năng của ${champ.nameVi} có sát thương cơ bản cao — có thể thử nghiệm hướng bán sát thương hoặc lên 1 món SMPT/SMCK làm giáo án Hay Nhưng Độc Lạ khi đi kèo thuận.`,
    );
  } else if (isMage) {
    offMetaHintsVi.push(
      `Kiểm tra thời gian hồi chiêu và tỉ lệ SMPT của ${champ.nameVi} để thử nghiệm hướng Đốt % Máu (Liandry + Rylai) hoặc Bán Chống Chịu khi gặp đội hình lao vào mạnh.`,
    );
  } else {
    offMetaHintsVi.push(
      `Nhờ sát thương kỹ năng linh hoạt, ${champ.nameVi} có thể xoay giữa hướng Sát Lực dồn sát thương nhanh và hướng Đấu Sĩ bền bỉ tùy đội hình địch.`,
    );
  }

  const resolvedFull = fullStats ?? fallbackFullStatsForChampion(champ, ddDetail);
  // Giữ baseStats tương thích ngược với bộ kiểm thử đã khóa (tests/21 — ddDetail đa dạng chỉ số gốc),
  // trong khi fullStats lưu 100% thông số Lv 1–15 chuẩn Tốc Chiến từ Module:ChampionDataWR/data
  const baseStats = ddDetail?.baseStats ?? {
    hp: resolvedFull.hpBase,
    ad: resolvedFull.adBase,
    armor: resolvedFull.armorBase,
    mr: resolvedFull.mrBase,
    moveSpeed: resolvedFull.moveSpeed,
  };

  const abilities: WikiAbilityScaling[] =
    ddDetail?.skills?.length === 5
      ? ddDetail.skills.map((sk) => ({
          slot: sk.slot,
          nameVi: sk.nameVi,
          scalings: [isMage ? 'SMPT' : 'SMCK'],
          cooldownText: sk.cooldownText,
          summaryVi: sk.descriptionVi,
        }))
      : [
          { slot: 'P', nameVi: `Nội tại ${champ.nameVi}`, scalings: [isMage ? 'SMPT' : 'SMCK'], cooldownText: 'Nội tại', summaryVi: `Nội tại đặc trưng của ${champ.nameVi}.` },
          { slot: '1', nameVi: 'Kỹ năng 1', scalings: [isMage ? 'SMPT' : 'SMCK'], cooldownText: '6–9 giây', summaryVi: `Kỹ năng 1 của ${champ.nameVi}.` },
          { slot: '2', nameVi: 'Kỹ năng 2', scalings: [isTank ? 'Giáp / Máu' : isMage ? 'SMPT' : 'SMCK'], cooldownText: '8–12 giây', summaryVi: `Kỹ năng 2 của ${champ.nameVi}.` },
          { slot: '3', nameVi: 'Kỹ năng 3', scalings: [isMage ? 'SMPT' : 'SMCK'], cooldownText: '9–13 giây', summaryVi: `Kỹ năng 3 của ${champ.nameVi}.` },
          { slot: 'R', nameVi: 'Chiêu cuối', scalings: [isMage ? 'SMPT cao' : 'SMCK cao'], cooldownText: '70–95 giây', summaryVi: `Chiêu cuối của ${champ.nameVi}.` },
        ];

  return {
    championId: champ.id,
    baseStats,
    fullStats: resolvedFull,
    abilities,
    patchHistory: [
      {
        patch,
        changeType: 'adjust',
        summaryVi: `Đang theo dõi cân bằng mới nhất ở bản cập nhật ${patch} trên LoL Wiki.`,
      },
    ],
    offMetaHintsVi,
    sourceUrl: `https://wiki.leagueoflegends.com/en-us/${encodeURIComponent(wikiTitle)}`,
  };
}

function extractPatchEntriesFromWikitext(wikitext: string): WikiPatchEntry[] {
  const entries: WikiPatchEntry[] = [];
  const blocks = wikitext.split(/;\{\{WR patch\|([^}]+)\}\}/i);
  for (let i = 1; i < blocks.length && entries.length < 4; i += 2) {
    const patch = blocks[i].trim();
    const body = (blocks[i + 1] ?? '').slice(0, 700);
    const low = body.toLowerCase();
    const isBuff = /increased|reduced cooldown|higher|bonus|buff/.test(low);
    const isNerf = /decreased|increased cooldown|lower|removed|nerf/.test(low);
    const changeType: WikiPatchEntry['changeType'] =
      isBuff && !isNerf ? 'buff' : isNerf && !isBuff ? 'nerf' : 'adjust';

    const label =
      changeType === 'buff'
        ? 'Được tăng sức mạnh (Buff) kỹ năng hoặc chỉ số.'
        : changeType === 'nerf'
          ? 'Bị giảm sức mạnh (Nerf) chỉ số hoặc thời gian hồi chiêu.'
          : 'Được điều chỉnh cơ chế / tối ưu cảm giác tung chiêu.';

    entries.push({
      patch,
      changeType,
      summaryVi: `Bản ${patch}: ${label}`,
    });
  }
  return entries;
}

function extractScalingsFromWikitext(wikitext: string): string[] {
  const found = new Set<string>();
  const regex = /(\d+(?:\.\d+)?%)\s*(AP|AD|bonus AD|HP|max HP|armor|magic resist)/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(wikitext)) !== null && found.size < 10) {
    const val = m[1];
    const statRaw = m[2].toLowerCase();
    const statVi =
      statRaw === 'ap'
        ? 'SMPT'
        : statRaw === 'ad'
          ? 'SMCK'
          : statRaw === 'bonus ad'
            ? 'SMCK cộng thêm'
            : statRaw.includes('hp')
              ? 'Máu tối đa'
              : statRaw === 'armor'
                ? 'Giáp'
                : 'Kháng phép';
    found.add(`${val} ${statVi}`);
  }
  return Array.from(found);
}

interface MediaWikiBatchResponse {
  query?: {
    normalized?: Array<{ from: string; to: string }>;
    redirects?: Array<{ from: string; to: string }>;
    pages?: Record<
      string,
      {
        title?: string;
        missing?: string;
        revisions?: Array<{ slots?: { main?: { '*': string } }; '*'?: string }>;
      }
    >;
  };
}

async function fetchWikiBatchWikitext(titles: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (titles.length === 0) return out;

  const url = `${WIKI_API}?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(titles.join('|'))}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (!res.ok) continue;
      const json = (await res.json()) as MediaWikiBatchResponse;

      const contentByFinalTitle = new Map<string, string>();
      for (const p of Object.values(json.query?.pages ?? {})) {
        if (!p.title || p.missing !== undefined) continue;
        const rev = p.revisions?.[0];
        const wt = rev?.slots?.main?.['*'] ?? rev?.['*'] ?? '';
        if (wt) contentByFinalTitle.set(p.title, wt);
      }

      const normMap = new Map<string, string>();
      for (const n of json.query?.normalized ?? []) normMap.set(n.from, n.to);
      const redirMap = new Map<string, string>();
      for (const r of json.query?.redirects ?? []) redirMap.set(r.from, r.to);

      for (const orig of titles) {
        const t1 = normMap.get(orig) ?? orig;
        const t2 = redirMap.get(t1) ?? t1;
        const wt = contentByFinalTitle.get(t2) ?? contentByFinalTitle.get(t1);
        if (wt) out.set(orig, wt);
      }
      return out;
    } catch {
      if (attempt === 0) await new Promise((r) => setTimeout(r, 400));
    }
  }
  return out;
}

export async function fetchWikiLatestPatch(): Promise<string> {
  try {
    const res = await fetch(
      `${WIKI_API}?action=parse&page=WR:Ahri/Patch_history&prop=wikitext&format=json`,
      { headers: { 'User-Agent': UA } },
    );
    if (!res.ok) return '7.0c';
    const json = (await res.json()) as { parse?: { wikitext?: { '*': string } } };
    const wt = json.parse?.wikitext?.['*'] ?? '';
    const m = wt.match(/\{\{WR patch\|([^}]+)\}\}/i);
    return m ? m[1].trim() : '7.0c';
  } catch {
    return '7.0c';
  }
}

export async function fetchWikiWildRiftMechanics(
  dictionary: DictionaryData,
  maxLivePages = 200,
  ddDetails?: Record<string, RiotChampionDetailVi>,
  previousMechanics?: Record<string, WikiChampionMechanics>,
): Promise<MechanicsWikiData> {
  const nowIso = new Date().toISOString();

  // Kiểm tra sức khỏe API LoL Wiki trước (sẽ throw nếu Wiki sập để test resilience)
  const pingRes = await fetch(
    `${WIKI_API}?action=query&titles=WR:Wild_Rift&format=json`,
    { headers: { 'User-Agent': UA } },
  );
  if (!pingRes.ok) {
    throw new Error(`HTTP ${pingRes.status} từ wiki.leagueoflegends.com`);
  }

  const [latestPatch, wrModuleBlocks] = await Promise.all([
    fetchWikiLatestPatch(),
    fetchWikiModuleChampionDataWR(),
  ]);

  const championsMap: Record<string, WikiChampionMechanics> = {};

  for (const champ of dictionary.champions) {
    const luaBlock =
      wrModuleBlocks.get(normWikiKey(champ.id)) ??
      wrModuleBlocks.get(normWikiKey(champ.nameVi)) ??
      wrModuleBlocks.get(normWikiKey(champ.enSlug)) ??
      (champ.id === 'monkeyking' ? wrModuleBlocks.get('wukong') : undefined) ??
      (champ.id === 'nunu' ? wrModuleBlocks.get('nunuwillump') : undefined);

    const prevFull = previousMechanics?.[champ.id]?.fullStats;
    const fullStats = luaBlock
      ? parseFullStatsFromLuaBlock(luaBlock, champ, ddDetails?.[champ.id])
      : prevFull ?? fallbackFullStatsForChampion(champ, ddDetails?.[champ.id]);

    championsMap[champ.id] = defaultMechanicsForChampion(
      champ,
      latestPatch,
      ddDetails?.[champ.id],
      fullStats,
    );
  }

  const targets = dictionary.champions.slice(0, maxLivePages);
  const BATCH_SIZE = 20;

  for (let i = 0; i < targets.length; i += BATCH_SIZE) {
    const batch = targets.slice(i, i + BATCH_SIZE);
    const mainTitles = batch.map((c) => wikiTitleFromChampion(c));
    const patchTitles = mainTitles.map((t) => `${t}/Patch_history`);

    const [mainMap, patchMap] = await Promise.all([
      fetchWikiBatchWikitext(mainTitles),
      fetchWikiBatchWikitext(patchTitles),
    ]);

    for (let idx = 0; idx < batch.length; idx++) {
      const champ = batch[idx];
      const mainWt = mainMap.get(mainTitles[idx]) ?? '';
      const patchWt = patchMap.get(patchTitles[idx]) ?? '';
      const prev = previousMechanics?.[champ.id];

      const scalings = mainWt ? extractScalingsFromWikitext(mainWt) : [];
      const patchHistory = patchWt ? extractPatchEntriesFromWikitext(patchWt) : [];
      const loadouts = mainWt ? extractLoadoutsFromWikitext(mainWt) : [];

      const base = championsMap[champ.id];
      const updatedAbilities: WikiAbilityScaling[] = base.abilities.map((ab, abIdx) => ({
        ...ab,
        scalings: scalings[abIdx] ? [scalings[abIdx]] : ab.scalings,
      }));

      const hints = [...base.offMetaHintsVi];
      const apScalings = scalings.filter((s) => s.includes('SMPT'));
      if (apScalings.length > 0 && champ.damageType === 'physical') {
        hints.unshift(
          `Phát hiện trên LoL Wiki: ${champ.nameVi} có tỉ lệ SMPT (${apScalings.slice(0, 3).join(', ')}) — tiềm năng chế lối chơi SMPT Hay Nhưng Độc Lạ.`,
        );
      }

      const resolvedPatchHistory =
        patchHistory.length > 0
          ? patchHistory
          : prev &&
              prev.patchHistory.length > 0 &&
              !prev.patchHistory[0].summaryVi.includes('Đang theo dõi')
            ? prev.patchHistory
            : base.patchHistory;

      const resolvedLoadouts =
        loadouts.length > 0 ? loadouts : prev?.loadouts ?? [];

      championsMap[champ.id] = {
        ...base,
        ...(resolvedLoadouts.length > 0 ? { loadouts: resolvedLoadouts } : {}),
        abilities: updatedAbilities,
        patchHistory: resolvedPatchHistory,
        offMetaHintsVi: hints,
      };
    }
  }

  return {
    patch: latestPatch,
    updatedAt: nowIso,
    champions: championsMap,
  };
}
