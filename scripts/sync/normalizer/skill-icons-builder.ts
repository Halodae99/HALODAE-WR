import type {
  Champion,
  MechanicsWikiData,
  QuickGuidesData,
  QuickGuideSkill,
} from '../../../src/core/types/index.ts';
import { containsChineseCharacters } from '../../../src/core/search/index.ts';

type SkillSlot = QuickGuideSkill['slot'];

interface CnHeroDetailSpell {
  spellKey?: string;
  name?: string;
  abilityIconPath?: string;
}

interface CnHeroDetailResponse {
  spells?: CnHeroDetailSpell[];
}

interface DDragonDetailSpell {
  name?: string;
  image?: { full?: string };
}

interface DDragonChampDetailResponse {
  data?: Record<
    string,
    {
      passive?: { name?: string; image?: { full?: string } };
      spells?: DDragonDetailSpell[];
    }
  >;
}

export interface ChampionSkillMeta {
  icons: Partial<Record<SkillSlot, string>>;
  namesVi: Partial<Record<SkillSlot, string>>;
}

const SLOTS: SkillSlot[] = ['P', '1', '2', '3', 'R'];

function isGenericSkillName(name: string): boolean {
  const n = name.trim().toLowerCase();
  return (
    !n ||
    n === 'chiêu 1' ||
    n === 'chiêu 2' ||
    n === 'chiêu 3' ||
    n === 'chiêu cuối' ||
    n.startsWith('nội tại của ')
  );
}

export async function fetchAllChampionSkillMeta(params: {
  champions: Champion[];
  previousGuides?: QuickGuidesData | null;
}): Promise<Record<string, ChampionSkillMeta>> {
  const { champions, previousGuides = null } = params;
  const result: Record<string, ChampionSkillMeta> = {};

  // Lấy bản đồ tên tiếng Việt kỹ năng & fallback icon từ Riot Data Dragon vi_VN
  let ddVer = '16.24.1';
  const ddKeyByCanonicalId = new Map<string, string>();
  try {
    const versions = (await fetch(
      'https://ddragon.leagueoflegends.com/api/versions.json',
    ).then((r) => r.json())) as string[];
    if (versions[0]) ddVer = versions[0];
    const viChampList = (await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/champion.json`,
    ).then((r) => r.json())) as { data: Record<string, { id: string }> };
    for (const key of Object.keys(viChampList.data ?? {})) {
      ddKeyByCanonicalId.set(key.toLowerCase().replace(/[^a-z0-9]/g, ''), key);
    }
  } catch {
    // Không chặn đồng bộ nếu DDragon tạm lỗi
  }

  const CONCURRENCY = 12;
  for (let i = 0; i < champions.length; i += CONCURRENCY) {
    const slice = champions.slice(i, i + CONCURRENCY);
    const batch = await Promise.all(
      slice.map(async (champ): Promise<[string, ChampionSkillMeta]> => {
        const icons: Partial<Record<SkillSlot, string>> = {};
        const namesVi: Partial<Record<SkillSlot, string>> = {};

        // 1. Lấy 5 ảnh kỹ năng chính hãng Tốc Chiến từ hero/{cnId}.js (hỗ trợ cả tướng độc quyền như Norra)
        try {
          const res = await fetch(
            `https://game.gtimg.cn/images/lgamem/act/lrlib/js/hero/${champ.cnId}.js`,
          );
          if (res.ok) {
            const detail = (await res.json()) as CnHeroDetailResponse;
            const spells = Array.isArray(detail.spells) ? detail.spells : [];
            const passive = spells.find((s) => s.spellKey === 'passive') ?? spells[0];
            const actives = spells.filter((s) => s !== passive);

            if (passive?.abilityIconPath) icons.P = passive.abilityIconPath;
            if (actives[0]?.abilityIconPath) icons['1'] = actives[0].abilityIconPath;
            if (actives[1]?.abilityIconPath) icons['2'] = actives[1].abilityIconPath;
            if (actives[2]?.abilityIconPath) icons['3'] = actives[2].abilityIconPath;
            if (actives[3]?.abilityIconPath) icons.R = actives[3].abilityIconPath;
          }
        } catch {
          // Tiếp tục sang nguồn dự phòng bên dưới
        }

        // 2. Lấy tên kỹ năng Tiếng Việt chính thức + ảnh dự phòng từ Riot Data Dragon vi_VN
        const ddKey = ddKeyByCanonicalId.get(champ.id);
        if (ddKey) {
          try {
            const res = await fetch(
              `https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/champion/${ddKey}.json`,
            );
            if (res.ok) {
              const json = (await res.json()) as DDragonChampDetailResponse;
              const entry = json.data?.[ddKey];
              if (entry) {
                if (entry.passive?.name && !containsChineseCharacters(entry.passive.name)) {
                  namesVi.P = entry.passive.name.trim();
                }
                if (!icons.P && entry.passive?.image?.full) {
                  icons.P = `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/passive/${entry.passive.image.full}`;
                }
                const ddSlots: Array<'1' | '2' | '3' | 'R'> = ['1', '2', '3', 'R'];
                (entry.spells ?? []).slice(0, 4).forEach((sp, idx) => {
                  const slot = ddSlots[idx];
                  if (sp.name && !containsChineseCharacters(sp.name)) {
                    namesVi[slot] = sp.name.trim();
                  }
                  if (!icons[slot] && sp.image?.full) {
                    icons[slot] = `https://ddragon.leagueoflegends.com/cdn/${ddVer}/img/spell/${sp.image.full}`;
                  }
                });
              }
            }
          } catch {
            // Bỏ qua nếu DDragon lỗi mạng cục bộ
          }
        }

        // 3. Dự phòng cuối cùng: giữ lại icon cũ hoặc ảnh tướng để đảm bảo 100% không bao giờ trống
        const prevSkills = previousGuides?.guides[champ.id]?.skills ?? [];
        for (const slot of SLOTS) {
          if (!icons[slot]) {
            const prevIcon = prevSkills.find((s) => s.slot === slot)?.iconUrl;
            icons[slot] = prevIcon || champ.avatarUrl;
          }
        }

        return [champ.id, { icons, namesVi }];
      }),
    );

    for (const [id, meta] of batch) {
      result[id] = meta;
    }
  }

  return result;
}

export function applySkillMetaToGuidesAndMechanics(params: {
  quickGuides: QuickGuidesData;
  mechanics: MechanicsWikiData;
  skillMetaByChamp: Record<string, ChampionSkillMeta>;
}): { quickGuides: QuickGuidesData; mechanics: MechanicsWikiData } {
  const { quickGuides, mechanics, skillMetaByChamp } = params;

  const nextGuides: QuickGuidesData['guides'] = {};
  for (const [champId, guide] of Object.entries(quickGuides.guides)) {
    const meta = skillMetaByChamp[champId];
    nextGuides[champId] = {
      ...guide,
      skills: guide.skills.map((sk) => {
        const iconUrl = meta?.icons[sk.slot] ?? sk.iconUrl;
        const ddName = meta?.namesVi[sk.slot];
        const nameVi =
          isGenericSkillName(sk.nameVi) && ddName && !containsChineseCharacters(ddName)
            ? ddName
            : sk.nameVi;
        return {
          ...sk,
          nameVi,
          ...(iconUrl ? { iconUrl } : {}),
        };
      }),
    };
  }

  const nextMechChamps: MechanicsWikiData['champions'] = {};
  for (const [champId, mech] of Object.entries(mechanics.champions)) {
    const meta = skillMetaByChamp[champId];
    nextMechChamps[champId] = {
      ...mech,
      abilities: mech.abilities.map((ab) => {
        const iconUrl = meta?.icons[ab.slot] ?? ab.iconUrl;
        const ddName = meta?.namesVi[ab.slot];
        const nameVi =
          isGenericSkillName(ab.nameVi) && ddName && !containsChineseCharacters(ddName)
            ? ddName
            : ab.nameVi;
        return {
          ...ab,
          nameVi,
          ...(iconUrl ? { iconUrl } : {}),
        };
      }),
    };
  }

  return {
    quickGuides: { ...quickGuides, guides: nextGuides },
    mechanics: { ...mechanics, champions: nextMechChamps },
  };
}
