import type {
  Champion,
  ChampionRole,
  DamageType,
  DictionaryData,
  DifficultyLevel,
  LaneId,
  MetaCnData,
  MetaStatRow,
  MetaTierGrade,
  RankTierId,
} from '../../../src/core/types/index.ts';
import {
  WR_EXCLUSIVE_CHAMPIONS,
  WR_ITEMS_VI,
  WR_RUNES_VI,
  WR_SPELLS_VI,
} from '../normalizer/catalog-vi.ts';
import { containsChineseCharacters } from '../../../src/core/search/index.ts';

interface CnHeroRaw {
  heroId: string;
  name: string;
  title: string;
  roles: string[];
  lane: string;
  avatar: string;
  poster?: string;
  alias: string;
  difficultyL?: string;
  damage?: string;
  surviveL?: string;
  assistL?: string;
}

interface CnRankRowRaw {
  position: string;
  hero_id: string;
  strength: string;
  appear_rate: string;
  forbid_rate: string;
  win_rate: string;
  dtstatdate?: string;
  strength_level?: string;
  win_rate_float?: string;
  appear_rate_float?: string;
  win_rate_percent?: string;
  appear_rate_percent?: string;
  forbid_rate_percent?: string;
}

interface DDragonChampRaw {
  id: string;
  name: string;
  title: string;
  partype: string;
  tags: string[];
  info: { attack: number; defense: number; magic: number; difficulty: number };
}

const RANK_TIER_MAP: Record<string, RankTierId> = {
  '0': 'diamond_plus',
  '1': 'master_plus',
  '2': 'challenger_plus',
  '3': 'sovereign',
  '4': 'legendary',
};

// Đã kiểm chứng trực tiếp từ hero_rank_list_v2:
// 1=Mid, 2=Baron, 3=Dragon, 4=Support, 5=Jungle
const POSITION_TO_LANE: Record<string, LaneId> = {
  '1': 'mid',
  '2': 'baron',
  '3': 'dragon',
  '4': 'support',
  '5': 'jungle',
};

const CN_ROLE_MAP: Record<string, ChampionRole> = {
  战士: 'fighter',
  法师: 'mage',
  射手: 'marksman',
  刺客: 'assassin',
  坦克: 'tank',
  辅助: 'support',
};

const CN_LANE_MAP: Record<string, LaneId> = {
  单人路: 'baron',
  打野: 'jungle',
  中路: 'mid',
  发育路: 'dragon',
  射手: 'dragon',
  双人路: 'dragon',
  下路: 'dragon',
  辅助: 'support',
};

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’.]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function toCanonicalId(ddKey: string): string {
  return ddKey.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function mapDifficulty(ddDiff?: number, cnDiff?: string): DifficultyLevel {
  const num = ddDiff ?? (cnDiff ? Number(cnDiff) * 3 : 5);
  if (num <= 4) return 'easy';
  if (num <= 7) return 'medium';
  return 'hard';
}

function mapDamageType(dd?: DDragonChampRaw, roles: ChampionRole[] = []): DamageType {
  if (dd) {
    const atk = dd.info.attack;
    const mag = dd.info.magic;
    if (atk >= 5 && mag >= 5) return 'mixed';
    if (mag > atk) return 'magic';
    return 'physical';
  }
  if (roles.includes('mage') || roles.includes('support')) return 'magic';
  return 'physical';
}

function mapStrengthToTier(strengthLevel?: string, winRate = 50): MetaTierGrade {
  switch (strengthLevel) {
    case '1':
      return 'S+';
    case '2':
      return 'S';
    case '3':
      return 'A';
    case '4':
      return 'B';
    case '5':
      return 'C';
    default:
      if (winRate >= 53) return 'S+';
      if (winRate >= 51.5) return 'S';
      if (winRate >= 50) return 'A';
      if (winRate >= 48.5) return 'B';
      return 'C';
  }
}

function computeStrengthScore(strengthLevel: string | undefined, winRate: number, pickRate: number): number {
  const tierBase: Record<string, number> = {
    '1': 93,
    '2': 85,
    '3': 76,
    '4': 66,
    '5': 55,
  };
  const base = tierBase[strengthLevel ?? '3'] ?? 70;
  const wrAdj = (winRate - 50) * 2.2;
  const prAdj = Math.min(pickRate * 0.35, 5);
  return Math.max(30, Math.min(100, Math.round(base + wrAdj + prAdj)));
}

function formatDateYmd(raw?: string): string {
  if (raw && /^\d{8}$/.test(raw)) {
    return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
  }
  return new Date().toISOString().slice(0, 10);
}

export async function fetchCnWildRiftData(patchHint = '7.0c'): Promise<{
  dictionary: DictionaryData;
  metaCn: MetaCnData;
}> {
  const nowIso = new Date().toISOString();

  const [versionsRes, cnHeroesRes, cnRankRes, cnEquipRes, cnRuneRes, cnSpellRes] =
    await Promise.all([
      fetch('https://ddragon.leagueoflegends.com/api/versions.json').then((r) => r.json() as Promise<string[]>),
      fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/heroList/hero_list.js').then(
        (r) => r.json() as Promise<{ heroList: Record<string, CnHeroRaw> }>,
      ),
      fetch('https://mlol.qt.qq.com/go/lgame_battle_info/hero_rank_list_v2').then(
        (r) =>
          r.json() as Promise<{
            data: Record<string, Record<string, CnRankRowRaw[]>>;
          }>,
      ),
      fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/equip/equip.js')
        .then((r) => r.json() as Promise<{ equipList?: Array<{ equipId: string; iconPath?: string }> }>)
        .catch(() => ({ equipList: [] })),
      fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/rune/rune.js')
        .then((r) => r.json() as Promise<{ runeList?: Array<{ runeId: string; iconPath?: string }> }>)
        .catch(() => ({ runeList: [] })),
      fetch('https://game.gtimg.cn/images/lgamem/act/lrlib/js/skill/skill.js')
        .then((r) => r.json() as Promise<{ skillList?: Array<{ skillId: string; iconPath?: string }> }>)
        .catch(() => ({ skillList: [] })),
    ]);

  const ddVer = versionsRes[0];
  const [zhData, viData] = await Promise.all([
    fetch(`https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/zh_CN/champion.json`).then(
      (r) => r.json() as Promise<{ data: Record<string, DDragonChampRaw> }>,
    ),
    fetch(`https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/champion.json`).then(
      (r) => r.json() as Promise<{ data: Record<string, DDragonChampRaw> }>,
    ),
  ]);

  const zhNameToKey = new Map<string, string>();
  const zhTitleToKey = new Map<string, string>();
  for (const [key, champ] of Object.entries(zhData.data)) {
    zhTitleToKey.set(champ.title, key);
    zhNameToKey.set(champ.name, key);
  }

  const champions: Champion[] = [];
  const cnIdToCanonicalId = new Map<string, string>();

  for (const raw of Object.values(cnHeroesRes.heroList)) {
    const exclusive = WR_EXCLUSIVE_CHAMPIONS[raw.heroId];
    const ddKey =
      zhTitleToKey.get(raw.name) ??
      zhNameToKey.get(raw.name) ??
      zhTitleToKey.get(raw.title);
    const ddVi = ddKey ? viData.data[ddKey] : undefined;

    const roles: ChampionRole[] = exclusive
      ? exclusive.roles
      : raw.roles
          .map((r) => CN_ROLE_MAP[r])
          .filter((r): r is ChampionRole => Boolean(r));
    const safeRoles: ChampionRole[] = roles.length > 0 ? roles : ['fighter'];

    const primaryLanes: LaneId[] = exclusive
      ? exclusive.primaryLanes
      : (raw.lane || '')
          .split(';')
          .map((l) => CN_LANE_MAP[l.trim()])
          .filter((l): l is LaneId => Boolean(l));
    const safeLanes: LaneId[] = primaryLanes.length > 0 ? primaryLanes : ['baron'];

    const id = exclusive
      ? exclusive.id
      : ddKey
        ? toCanonicalId(ddKey)
        : toSlug(raw.alias || raw.heroId);
    const enSlug = exclusive
      ? exclusive.enSlug
      : ddKey
        ? toSlug(ddVi?.name ?? ddKey)
        : toSlug(raw.alias || raw.heroId);

    const rawNameVi = exclusive?.nameVi ?? ddVi?.name ?? raw.alias.toUpperCase();
    const rawTitleVi = exclusive?.titleVi ?? ddVi?.title ?? 'Tướng Tốc Chiến';
    const nameVi = containsChineseCharacters(rawNameVi) ? raw.alias.toUpperCase() : rawNameVi;
    const titleVi = containsChineseCharacters(rawTitleVi)
      ? 'Chiến Binh Tốc Chiến'
      : rawTitleVi.charAt(0).toUpperCase() + rawTitleVi.slice(1);

    const damageType = exclusive?.damageType ?? mapDamageType(ddVi, safeRoles);
    const usesMana = exclusive
      ? exclusive.usesMana
      : ddVi
        ? ddVi.partype.toLowerCase().includes('năng lượng') || ddVi.partype.toLowerCase().includes('mana')
        : safeRoles.includes('mage') || safeRoles.includes('support');

    const isFrontline = safeRoles.includes('tank') || (safeRoles.includes('fighter') && Number(raw.surviveL ?? 2) >= 2);
    const hasHardCC = safeRoles.includes('tank') || safeRoles.includes('support') || safeRoles.includes('mage') || Number(raw.assistL ?? 1) >= 2;
    const hasEngage = safeRoles.includes('tank') || (safeRoles.includes('fighter') && safeLanes.includes('jungle'));
    const hasHealOrShield = safeRoles.includes('support') || safeRoles.includes('tank') || safeRoles.includes('fighter');
    const isMobile = safeRoles.includes('assassin') || safeRoles.includes('fighter');
    const isBurst = safeRoles.includes('assassin') || safeRoles.includes('mage');
    const isScaling = safeRoles.includes('marksman') || safeRoles.includes('mage');
    const difficulty = mapDifficulty(ddVi?.info.difficulty, raw.difficultyL);
    const blindPickSafe = difficulty !== 'hard' && (isFrontline || safeRoles.includes('mage') || safeRoles.includes('support') || safeRoles.includes('marksman'));

    champions.push({
      id,
      cnId: raw.heroId,
      enSlug,
      nameVi,
      titleVi,
      avatarUrl: raw.avatar,
      posterUrl: raw.poster,
      primaryLanes: safeLanes,
      roles: safeRoles,
      damageType,
      difficulty,
      usesMana,
      tags: {
        hasHardCC,
        hasEngage,
        isFrontline,
        hasHealOrShield,
        isMobile,
        isBurst,
        isScaling,
        blindPickSafe,
      },
    });

    cnIdToCanonicalId.set(raw.heroId, id);
  }

  champions.sort((a, b) => a.nameVi.localeCompare(b.nameVi, 'vi'));

  // Parse live ranked stats across all 5 rank tiers × 5 lanes
  const rows: MetaStatRow[] = [];
  let latestDate = nowIso.slice(0, 10);

  for (const [tierKey, byPos] of Object.entries(cnRankRes.data ?? {})) {
    const rankTier = RANK_TIER_MAP[tierKey];
    if (!rankTier) continue;

    for (const [posKey, list] of Object.entries(byPos ?? {})) {
      const lane = POSITION_TO_LANE[posKey];
      if (!lane || !Array.isArray(list)) continue;

      for (const entry of list) {
        const championId = cnIdToCanonicalId.get(String(entry.hero_id));
        if (!championId) continue;

        if (entry.dtstatdate) {
          latestDate = formatDateYmd(entry.dtstatdate);
        }

        const winRate = entry.win_rate_percent
          ? Number(entry.win_rate_percent)
          : Math.round(Number(entry.win_rate) * 10000) / 100;
        const pickRate = entry.appear_rate_percent
          ? Number(entry.appear_rate_percent)
          : Math.round(Number(entry.appear_rate) * 10000) / 100;
        const banRate = entry.forbid_rate_percent
          ? Number(entry.forbid_rate_percent)
          : Math.round(Number(entry.forbid_rate) * 10000) / 100;

        // CN API win_rate_float thường là xếp hạng biến động (+/-), chuẩn hóa sang % nhẹ hợp lý
        const rawDelta = Number(entry.win_rate_float ?? 0);
        const dailyWinRateDelta =
          Math.abs(rawDelta) > 10
            ? Math.round((rawDelta / 25) * 100) / 100
            : Math.round((rawDelta * 0.25) * 100) / 100;
        const rawPickDelta = Number(entry.appear_rate_float ?? 0);
        const dailyPickRateDelta = Math.round((rawPickDelta * 0.15) * 100) / 100;

        rows.push({
          championId,
          lane,
          rankTier,
          tier: mapStrengthToTier(entry.strength_level, winRate),
          winRate: Number.isFinite(winRate) ? winRate : 50,
          pickRate: Number.isFinite(pickRate) ? pickRate : 1,
          banRate: Number.isFinite(banRate) ? banRate : 0,
          strengthScore: computeStrengthScore(entry.strength_level, winRate, pickRate),
          dailyWinRateDelta: Number.isFinite(dailyWinRateDelta) ? dailyWinRateDelta : 0,
          dailyPickRateDelta: Number.isFinite(dailyPickRateDelta) ? dailyPickRateDelta : 0,
        });
      }
    }
  }

  // Gắn icon Riot Data Dragon hoặc CN cho trang bị/ngọc/phép khi có sẵn
  const ddSpellIcons: Record<string, string> = {
    flash: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerFlash.png`,
    ignite: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerDot.png`,
    smite: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerSmite.png`,
    barrier: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerBarrier.png`,
    exhaust: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerExhaust.png`,
    ghost: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerHaste.png`,
    heal: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerHeal.png`,
    cleanse: `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/SummonerBoost.png`,
  };

  const spells = WR_SPELLS_VI.map((s) => ({
    ...s,
    iconUrl: ddSpellIcons[s.id] ?? cnSpellRes.skillList?.[0]?.iconPath,
  }));

  const dictionary: DictionaryData = {
    patch: patchHint,
    updatedAt: nowIso,
    champions,
    items: WR_ITEMS_VI,
    runes: WR_RUNES_VI,
    spells,
  };

  const metaCn: MetaCnData = {
    patch: patchHint,
    updatedAt: nowIso,
    latestDate,
    rows,
    history: [
      {
        date: latestDate,
        patch: patchHint,
        rows: rows.filter((r) => r.rankTier === 'diamond_plus' || r.rankTier === 'master_plus'),
      },
    ],
  };

  return { dictionary, metaCn };
}
