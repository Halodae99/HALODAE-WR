import type {
  Champion,
  DictionaryData,
  MechanicsWikiData,
  SkillVisualKind,
  WikiAbilityScaling,
  WikiChampionFullStats,
  WikiChampionLoadout,
  WikiChampionLoadoutEntry,
  WikiChampionMechanics,
  WikiPatchEntry,
  WikiSkillCcType,
  WikiSkillCombatFormula,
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

function wikiChampionPlainName(champ: Champion): string {
  return wikiTitleFromChampion(champ).replace(/^WR:/, '').replace(/_/g, ' ');
}

function clampFinite(val: number, min: number, max: number, fallback = 0): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function extractFirstNumberRange(raw: string): [number, number] | null {
  if (!raw) return null;
  // {{ap|40 to 145 4}} or {{pp|20 to 180}}
  const apMatch = raw.match(/\{\{(?:ap|pp)\|(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)/i);
  if (apMatch) {
    const a = Number(apMatch[1]);
    const b = Number(apMatch[2]);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      return [Math.min(a, b), Math.max(a, b)];
    }
  }
  // Slash-separated: 60 / 100 / 140 / 180
  const slashMatch = raw.match(
    /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?(?:\s*\/\s*(\d+(?:\.\d+)?))?/,
  );
  if (slashMatch) {
    const nums = [slashMatch[1], slashMatch[2], slashMatch[3], slashMatch[4]]
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    if (nums.length >= 2) {
      return [Math.min(...nums), Math.max(...nums)];
    }
  }
  // Plain "X to Y"
  const toMatch = raw.match(/(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)/i);
  if (toMatch) {
    const a = Number(toMatch[1]);
    const b = Number(toMatch[2]);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      return [Math.min(a, b), Math.max(a, b)];
    }
  }
  const single = raw.match(/(\d+(?:\.\d+)?)/);
  if (single) {
    const n = Number(single[1]);
    if (Number.isFinite(n)) return [n, n];
  }
  return null;
}

function extractMaxRatioPercent(text: string, pattern: RegExp): number {
  let best = 0;
  let m: RegExpExecArray | null;
  const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`);
  while ((m = re.exec(text)) !== null) {
    const nums = m
      .slice(1)
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0 && n <= 400);
    if (nums.length > 0) {
      const val = Math.max(...nums) / 100;
      if (val > best) best = val;
    }
  }
  return best;
}

function extractWikiParam(wikitext: string, paramName: string): string {
  const re = new RegExp(`\\|\\s*${paramName}\\s*=([\\s\\S]*?)(?=\\n\\s*\\|[a-z0-9_ -]+\\s*=|\\n\\}\\}|$)`, 'i');
  const m = wikitext.match(re);
  return m ? m[1].trim() : '';
}

function parseSkillFormulaFromWikitext(
  wikitext: string,
  slot: 'P' | '1' | '2' | '3' | 'R',
  champ: Champion,
  ability: WikiAbilityScaling | undefined,
  fullStats: WikiChampionFullStats,
): WikiSkillCombatFormula {
  const nameVi =
    ability?.nameVi?.trim() ||
    (slot === 'P'
      ? `Nội tại ${champ.nameVi}`
      : slot === 'R'
        ? `Chiêu cuối ${champ.nameVi}`
        : `Kỹ năng ${slot} ${champ.nameVi}`);

  const combinedLower = `${wikitext}\n${ability?.summaryVi ?? ''}`.toLowerCase();
  const levelingBlock = extractWikiParam(wikitext, 'leveling') || wikitext;
  const descBlock = `${extractWikiParam(wikitext, 'description')}\n${extractWikiParam(wikitext, 'description2')}\n${ability?.summaryVi ?? ''}`;
  const descLower = descBlock.toLowerCase();

  // 1. Damage type
  const rawDmgType = extractWikiParam(wikitext, 'damagetype').toLowerCase();
  let damageType: WikiSkillCombatFormula['damageType'] = champ.damageType;
  if (rawDmgType.includes('true') && !rawDmgType.includes('magic') && !rawDmgType.includes('physical')) {
    damageType = 'true';
  } else if (rawDmgType.includes('magic') && rawDmgType.includes('true')) {
    damageType = 'mixed';
  } else if (rawDmgType.includes('mixed') || (rawDmgType.includes('magic') && rawDmgType.includes('physical'))) {
    damageType = 'mixed';
  } else if (rawDmgType.includes('magic')) {
    damageType = 'magic';
  } else if (rawDmgType.includes('physical')) {
    damageType = 'physical';
  } else if (/sát thương chuẩn|true damage/.test(combinedLower) && !/physical damage|magic damage/.test(combinedLower)) {
    damageType = 'true';
  } else if (/sát thương phép|magic damage/.test(combinedLower) && !/physical damage/.test(combinedLower)) {
    damageType = 'magic';
  } else if (/sát thương vật lý|physical damage/.test(combinedLower) && !/magic damage/.test(combinedLower)) {
    damageType = 'physical';
  }

  // 2. Base damage min/max
  let baseDmgMin = 0;
  let baseDmgMax = 0;
  const isPureUtilitySkill =
    (champ.id === 'yasuo' && slot === '2') ||
    (champ.id === 'tryndamere' && slot === 'R') ||
    (champ.id === 'kindred' && slot === 'R') ||
    (champ.id === 'sivir' && slot === '3');
  if (!isPureUtilitySkill) {
    const dmgLineMatch = levelingBlock.match(
      /(?:damage|sát thương)[^\n]{0,220}/i,
    );
    const dmgRange = extractFirstNumberRange(dmgLineMatch?.[0] ?? '');
    if (dmgRange && dmgRange[1] >= 10) {
      baseDmgMin = dmgRange[0];
      baseDmgMax = dmgRange[1];
    } else if (wikitext) {
      // Hỗ trợ #vardefine:b1 hoặc dòng {{ap|...}} sát thương (VD: Aatrox Q)
      const varMatch = wikitext.match(/#vardefine:(?:b1|dmg|base)\|([^}\n]+)/i);
      const varRange = varMatch ? extractFirstNumberRange(varMatch[1]) : null;
      if (varRange && varRange[1] >= 10) {
        baseDmgMin = varRange[0];
        baseDmgMax = varRange[1];
      } else {
        const cleaned = levelingBlock
          .replace(/cooldown[^\n]*/gi, '')
          .replace(/cost[^\n]*/gi, '')
          .replace(/width[^\n]*/gi, '');
        const r2 = extractFirstNumberRange(cleaned);
        if (r2 && r2[1] >= 15) {
          baseDmgMin = r2[0];
          baseDmgMax = r2[1];
        }
      }
    }
  }

  // 3. Ratios (AD, bonus AD, AP, Max HP)
  const ratioText = `${levelingBlock}\n${descBlock}`;
  let bonusAdRatio = extractMaxRatioPercent(
    ratioText,
    /(?:\{\{(?:ap|pp)\|)?(\d+(?:\.\d+)?)(?:\s+to\s+(\d+(?:\.\d+)?))?[^}%]{0,12}%?\s*(?:\}\})?%?\s*bonus\s*ad/i,
  );
  let adRatio = extractMaxRatioPercent(
    ratioText,
    /(?:\{\{(?:ap|pp)\|)?(\d+(?:\.\d+)?)(?:\s+to\s+(\d+(?:\.\d+)?))?[^}%]{0,12}%?\s*(?:\}\})?%?\s*(?!bonus\s*)ad\b/i,
  );
  let apRatio = extractMaxRatioPercent(
    ratioText,
    /(?:\{\{(?:ap|pp)\|)?(\d+(?:\.\d+)?)(?:\s+to\s+(\d+(?:\.\d+)?))?[^}%]{0,12}%?\s*(?:\}\})?%?\s*ap\b/i,
  );
  let maxHpRatio = extractMaxRatioPercent(
    ratioText,
    /(?:\{\{(?:ap|pp)\|)?(\d+(?:\.\d+)?)(?:\s+to\s+(\d+(?:\.\d+)?))?[^}%]{0,12}%?\s*(?:\}\})?%?\s*(?:of\s+)?(?:target'?s\s+)?max(?:imum)?\s*health/i,
  );

  // Fallback hợp lý khi tướng mới chưa có template WR Data trên Wiki (VD: Norra, Yunara)
  const isUtilityOnly =
    baseDmgMax === 0 &&
    adRatio === 0 &&
    bonusAdRatio === 0 &&
    apRatio === 0 &&
    maxHpRatio === 0 &&
    /(?:hồi máu|lá chắn|tăng tốc|tường gió|bất tử|heal|shield|wind wall|undying|invulnerable|untargetable)/i.test(
      combinedLower,
    );

  if (!wikitext || (baseDmgMax === 0 && adRatio === 0 && bonusAdRatio === 0 && apRatio === 0 && !isUtilityOnly)) {
    const isAp = damageType === 'magic' || champ.damageType === 'magic';
    if (slot === 'P') {
      baseDmgMin = 20;
      baseDmgMax = 90;
      if (isAp) apRatio = 0.2;
      else bonusAdRatio = 0.25;
    } else if (slot === 'R') {
      baseDmgMin = isAp ? 180 : 160;
      baseDmgMax = isAp ? 380 : 340;
      if (isAp) apRatio = 0.75;
      else bonusAdRatio = 0.95;
    } else {
      baseDmgMin = isAp ? 65 : 55;
      baseDmgMax = isAp ? 185 : 165;
      if (isAp) apRatio = 0.55;
      else bonusAdRatio = 0.65;
    }
  }

  // 4. Cooldown
  const cdParam = extractWikiParam(wikitext, 'cooldown') || ability?.cooldownText || '';
  const cdRange = extractFirstNumberRange(cdParam);
  let cooldownSec: number;
  if (slot === 'P') {
    cooldownSec = cdRange ? clampFinite(cdRange[0], 0, 60, 8) : 0;
  } else if (slot === 'R') {
    cooldownSec = cdRange
      ? clampFinite((cdRange[0] + cdRange[1]) / 2, 15, 180, 75)
      : 75;
  } else {
    cooldownSec = cdRange
      ? clampFinite((cdRange[0] + cdRange[1]) / 2, 2.5, 32, 8)
      : 8;
  }

  // 5. Range
  const rangeParam =
    extractWikiParam(wikitext, 'target range') ||
    extractWikiParam(wikitext, 'range') ||
    extractWikiParam(wikitext, 'effect radius');
  const rangePair = extractFirstNumberRange(rangeParam);
  const defaultRange =
    fullStats.rangeType === 'Ranged'
      ? Math.max(525, fullStats.attackRange)
      : slot === 'P'
        ? fullStats.attackRange
        : 325;
  const range = clampFinite(rangePair ? rangePair[1] : defaultRange, 125, 1600, defaultRange);

  // 6. AoE & Dash
  const targetingLower = extractWikiParam(wikitext, 'targeting').toLowerCase();
  const isAoe =
    targetingLower.includes('area') ||
    targetingLower.includes('location') ||
    targetingLower.includes('direction') ||
    Boolean(extractWikiParam(wikitext, 'effect radius')) ||
    /all enemies|nearby enemies|enemies hit|in an area|in a cone|diện rộng|kẻ địch xung quanh|tất cả kẻ địch/.test(
      combinedLower,
    );

  const hasDash =
    /\b(?:dash|dashes|dashing|blink|blinks|leap|leaps|lunge|lunges|vault|surges? forward)\b|lướt|nhảy tới|dịch chuyển tới/.test(
      descLower,
    );

  // 7. CC type & duration
  let ccType: WikiSkillCcType | null = null;
  let ccDurSec = 0;
  const pullsTarget =
    (champ.id === 'blitzcrank' && slot === '1') ||
    (champ.id === 'thresh' && slot === '1') ||
    (champ.id === 'nautilus' && slot === '1') ||
    (champ.id === 'pyke' && slot === '1') ||
    (champ.id === 'darius' && slot === '3') ||
    /pulls? (?:the |them |target |enemies )?toward|rocket grab|dredge line|kéo kẻ địch về/.test(
      descLower,
    );

  if (pullsTarget) {
    ccType = 'hook';
    ccDurSec = 1.0;
  } else if (
    (champ.id === 'aatrox' && slot === '1') ||
    /knock(?:ed|s|ing)?\s+(?:up|airborne|aside|back)|airborne|hất tung/.test(descLower)
  ) {
    ccType = 'knockup';
    ccDurSec = 0.75;
  } else if (/\bcharm(?:s|ed|ing)?\b|mê hoặc/.test(descLower)) {
    ccType = 'charm';
    ccDurSec = 1.25;
  } else if (/\bsuppress(?:es|ed|ing)?\b|áp chế/.test(descLower)) {
    ccType = 'suppress';
    ccDurSec = 1.5;
  } else if (/\bfear(?:s|ed|ing)?\b|\bterrify\b|\bflee\b|hoảng sợ/.test(descLower)) {
    ccType = 'fear';
    ccDurSec = 1.25;
  } else if (/\bpolymorph|biến hình/.test(descLower)) {
    ccType = 'polymorph';
    ccDurSec = 1.25;
  } else if (/\bstun(?:s|ned|ning)?\b|làm choáng|choáng/.test(descLower)) {
    ccType = 'stun';
    ccDurSec = 1.1;
  } else if (/\broot(?:s|ed|ing)?\b|\bsnare|trói chân/.test(descLower)) {
    ccType = 'root';
    ccDurSec = 1.25;
  } else if (/\bsilence(?:s|d)?\b|câm lặng/.test(descLower)) {
    ccType = 'silence';
    ccDurSec = 1.0;
  } else if (/\bslow(?:s|ed|ing)?\b|làm chậm/.test(descLower)) {
    ccType = 'slow';
    ccDurSec = 1.5;
  }

  // Tinh chỉnh thời lượng CC nếu có ghi trực tiếp trong mô tả (0.5s..2.5s)
  if (ccType) {
    const durM = descLower.match(/(?:for|trong)\s+(\d+(?:\.\d+)?)\s*(?:seconds?|s\b|giây)/);
    if (durM) {
      const parsedDur = Number(durM[1]);
      if (Number.isFinite(parsedDur) && parsedDur >= 0.3 && parsedDur <= 3.0) {
        ccDurSec = Number(parsedDur.toFixed(2));
      }
    }
  }

  // 8. Heal & Shield
  let healBase = 0;
  let healRatio = 0;
  const healLine = levelingBlock.match(/(?:heal|healing|hồi máu)[^\n]{0,180}/i);
  if (healLine || /\bheals?\b|restores? health|hồi máu/.test(descLower)) {
    const hr = extractFirstNumberRange(healLine?.[0] ?? '');
    healBase = clampFinite(hr ? hr[1] : slot === 'R' ? 220 : 90, 0, 600, 0);
    healRatio = clampFinite(
      extractMaxRatioPercent(
        healLine?.[0] ?? descBlock,
        /(\d+(?:\.\d+)?)%\s*(?:ap|ad|bonus\s*ad|max(?:imum)?\s*health)/i,
      ),
      0,
      1.2,
      0.25,
    );
  }

  let shieldBase = 0;
  let shieldRatio = 0;
  const shieldLine = levelingBlock.match(/(?:shield|lá chắn)[^\n]{0,180}/i);
  if (shieldLine || /\bshields?\b|lá chắn|giáp ảo/.test(descLower)) {
    const sr = extractFirstNumberRange(shieldLine?.[0] ?? '');
    shieldBase = clampFinite(sr ? sr[1] : slot === 'R' ? 260 : 120, 0, 650, 0);
    shieldRatio = clampFinite(
      extractMaxRatioPercent(
        shieldLine?.[0] ?? descBlock,
        /(\d+(?:\.\d+)?)%\s*(?:ap|ad|bonus\s*ad|max(?:imum)?\s*health)/i,
      ),
      0,
      1.2,
      0.3,
    );
  }

  // 9. Special combat flags
  const grantsUndying =
    slot === 'R' &&
    ((champ.id === 'tryndamere') ||
      (champ.id === 'kayle') ||
      (champ.id === 'kindred') ||
      /minimum health threshold|cannot die|undying rage|lamb's respite|bất tử|không thể bị hạ gục/.test(
        descLower,
      ));

  const grantsUntargetable =
    (champ.id === 'masteryi' && slot === '1') ||
    (champ.id === 'fizz' && slot === '3') ||
    (champ.id === 'vladimir' && slot === '2') ||
    (champ.id === 'evelynn' && slot === 'R') ||
    (champ.id === 'xayah' && slot === 'R') ||
    (champ.id === 'zed' && slot === 'R') ||
    /\buntargetable\b|không thể bị chỉ định/.test(descLower);

  // 10. Visual kind (16 loại VFX 3D)
  let visualKind: SkillVisualKind = 'slash';
  if ((champ.id === 'yasuo' && slot === '2') || /wind wall|tường gió/.test(descLower)) {
    visualKind = 'windwall';
  } else if (grantsUndying) {
    visualKind = 'undying_flame';
  } else if (pullsTarget) {
    visualKind = 'hook';
  } else if (ccType === 'knockup') {
    visualKind = 'slam_knockup';
  } else if (
    (champ.id === 'darius' && slot === 'R') ||
    (champ.id === 'garen' && slot === 'R') ||
    (champ.id === 'zed' && slot === 'R') ||
    (champ.id === 'evelynn' && slot === 'R') ||
    (champ.id === 'pyke' && slot === 'R') ||
    /execute|missing health|kết liễu/.test(descLower)
  ) {
    visualKind = 'execute_mark';
  } else if (shieldBase > 0 && baseDmgMax <= 20) {
    visualKind = 'shield_dome';
  } else if (healBase > 0 && baseDmgMax <= 20) {
    visualKind = 'heal_pillar';
  } else if (
    (champ.id === 'ahri' && slot === '1') ||
    (champ.id === 'sivir' && slot === '1') ||
    (champ.id === 'ekko' && slot === '1') ||
    /boomerang|returns? to/.test(descLower)
  ) {
    visualKind = 'boomerang';
  } else if (
    (champ.id === 'lux' && slot === 'R') ||
    (champ.id === 'syndra' && slot === 'R') ||
    (champ.id === 'lucian' && slot === 'R') ||
    (champ.id === 'velkoz' && slot === 'R') ||
    (champ.id === 'ezreal' && slot === 'R') ||
    /\b(?:beam|laser|barrage)\b/.test(descLower)
  ) {
    visualKind = 'laser';
  } else if (
    (champ.id === 'sivir' && slot === '2') ||
    (champ.id === 'kennen' && slot === 'R') ||
    (champ.id === 'brand' && slot === 'R') ||
    /lightning|chain|ricochet|bounce/.test(descLower)
  ) {
    visualKind = 'lightning_chain';
  } else if (isAoe && (slot === 'R' || damageType === 'magic' || Boolean(ccType))) {
    visualKind = 'aoe_ring';
  } else if (fullStats.rangeType === 'Ranged' || range >= 450) {
    visualKind = damageType === 'magic' ? 'orb' : 'auto_projectile';
  } else {
    visualKind = 'slash';
  }

  return {
    slot,
    nameVi,
    baseDmgMin: Math.round(clampFinite(baseDmgMin, 0, 1200, 0)),
    baseDmgMax: Math.round(clampFinite(Math.max(baseDmgMin, baseDmgMax), 0, 1800, 0)),
    adRatio: Number(clampFinite(adRatio, 0, 3.0, 0).toFixed(2)),
    bonusAdRatio: Number(clampFinite(bonusAdRatio, 0, 3.0, 0).toFixed(2)),
    apRatio: Number(clampFinite(apRatio, 0, 2.5, 0).toFixed(2)),
    maxHpRatio: Number(clampFinite(maxHpRatio, 0, 0.35, 0).toFixed(3)),
    damageType,
    cooldownSec: Number(cooldownSec.toFixed(1)),
    range: Math.round(range),
    isAoe,
    ...(ccType ? { ccType, ccDurSec } : {}),
    ...(healBase > 0 ? { healBase: Math.round(healBase), healRatio: Number(healRatio.toFixed(2)) } : {}),
    ...(shieldBase > 0 ? { shieldBase: Math.round(shieldBase), shieldRatio: Number(shieldRatio.toFixed(2)) } : {}),
    ...(hasDash ? { hasDash: true } : {}),
    ...(grantsUndying ? { grantsUndying: true } : {}),
    ...(grantsUntargetable ? { grantsUntargetable: true } : {}),
    ...(pullsTarget ? { pullsTarget: true } : {}),
    visualKind,
  };
}

/**
 * Kéo 15 lô MediaWiki API (50 titles/lô, &redirects=1, 4 luồng song song) để lấy đủ
 * 720 công thức kỹ năng thật (144 tướng × 5 chiêu I, 1, 2, 3, 4) từ Template:WR Data <Tướng>/.
 */
export async function fetchAllChampionSkillKits(
  dictionary: DictionaryData,
  championsMap: Record<string, WikiChampionMechanics>,
): Promise<Record<string, WikiSkillCombatFormula[]>> {
  const SLOTS: Array<{ slot: 'P' | '1' | '2' | '3' | 'R'; suffix: string }> = [
    { slot: 'P', suffix: 'I' },
    { slot: '1', suffix: '1' },
    { slot: '2', suffix: '2' },
    { slot: '3', suffix: '3' },
    { slot: 'R', suffix: '4' },
  ];

  const titleMeta: Array<{
    title: string;
    champ: Champion;
    slot: 'P' | '1' | '2' | '3' | 'R';
  }> = [];

  for (const champ of dictionary.champions) {
    const plain = wikiChampionPlainName(champ);
    for (const s of SLOTS) {
      titleMeta.push({
        title: `Template:WR Data ${plain}/${s.suffix}`,
        champ,
        slot: s.slot,
      });
    }
  }

  const allTitles = titleMeta.map((m) => m.title);
  const batches: string[][] = [];
  for (let i = 0; i < allTitles.length; i += 50) {
    batches.push(allTitles.slice(i, i + 50));
  }

  const wtByTitle = new Map<string, string>();
  const CONCURRENCY = 4;
  for (let i = 0; i < batches.length; i += CONCURRENCY) {
    const slice = batches.slice(i, i + CONCURRENCY);
    const maps = await Promise.all(slice.map((b) => fetchWikiBatchWikitext(b)));
    for (const m of maps) {
      for (const [k, v] of m.entries()) {
        wtByTitle.set(k, v);
      }
    }
  }

  const byChamp: Record<string, WikiSkillCombatFormula[]> = {};
  for (const champ of dictionary.champions) {
    const entry = championsMap[champ.id];
    const fullStats = entry?.fullStats ?? fallbackFullStatsForChampion(champ);
    const plain = wikiChampionPlainName(champ);
    const kits: WikiSkillCombatFormula[] = [];

    for (const s of SLOTS) {
      const title = `Template:WR Data ${plain}/${s.suffix}`;
      const wt = wtByTitle.get(title) ?? '';
      const ability = entry?.abilities.find((a) => a.slot === s.slot);
      kits.push(parseSkillFormulaFromWikitext(wt, s.slot, champ, ability, fullStats));
    }
    byChamp[champ.id] = kits;
  }

  return byChamp;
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

  // Kéo đủ 720 công thức kỹ năng thật (144 tướng × 5 chiêu) từ Template:WR Data
  const skillKitsByChamp = await fetchAllChampionSkillKits(dictionary, championsMap);
  for (const champ of dictionary.champions) {
    if (championsMap[champ.id] && skillKitsByChamp[champ.id]?.length === 5) {
      championsMap[champ.id] = {
        ...championsMap[champ.id],
        skillKits: skillKitsByChamp[champ.id],
      };
    }
  }

  return {
    patch: latestPatch,
    updatedAt: nowIso,
    champions: championsMap,
  };
}
