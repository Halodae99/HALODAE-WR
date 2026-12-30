import type { Champion } from '../../../src/core/types/index.ts';
import { cleanRiotSkillTextVi } from '../../../src/core/guide-engine/index.ts';
import { containsChineseCharacters } from '../../../src/core/search/index.ts';

export interface RiotSkillDetailVi {
  slot: 'P' | '1' | '2' | '3' | 'R';
  nameVi: string;
  descriptionVi: string;
  cooldownText: string;
}

export interface RiotChampionDetailVi {
  championId: string;
  ddKey: string;
  baseStats: {
    hp: number;
    ad: number;
    armor: number;
    mr: number;
    moveSpeed: number;
  };
  skills: RiotSkillDetailVi[];
  allyTipsVi: string[];
  enemyTipsVi: string[];
}

interface DDragonChampIndexEntry {
  id: string;
  name: string;
  stats: {
    hp: number;
    attackdamage: number;
    armor: number;
    spellblock: number;
    movespeed: number;
  };
}

interface DDragonChampFullEntry {
  id: string;
  name: string;
  allytips?: string[];
  enemytips?: string[];
  stats: {
    hp: number;
    attackdamage: number;
    armor: number;
    spellblock: number;
    movespeed: number;
  };
  passive: {
    name: string;
    description: string;
  };
  spells: Array<{
    name: string;
    description: string;
    cooldownBurn?: string;
  }>;
}

// Dữ liệu tiếng Việt chính xác 100% cho tướng độc quyền Tốc Chiến chưa có trên PC (E1: Norra)
const WR_EXCLUSIVE_DETAILS_VI: Record<string, RiotChampionDetailVi> = {
  norra: {
    championId: 'norra',
    ddKey: 'Norra',
    baseStats: { hp: 570, ad: 52, armor: 30, mr: 32, moveSpeed: 340 },
    skills: [
      {
        slot: 'P',
        nameVi: 'Mở Lối Cổng Không Gian',
        descriptionVi:
          'Norra tích tụ ma thuật không gian khi tung kỹ năng trúng tướng, cường hóa đòn đánh kế tiếp gây thêm sát thương phép và tăng tốc chạy thoáng chốc để thả diều.',
        cooldownText: 'Nội tại',
      },
      {
        slot: '1',
        nameVi: 'Tia Sáng Cổng Trời',
        descriptionVi:
          'Bắn luồng ma thuật tầm xa theo đường thẳng gây sát thương phép lên kẻ địch đầu tiên trúng phải và lan sát thương ra mục tiêu xung quanh.',
        cooldownText: '7 / 6.5 / 6 / 5.5 giây',
      },
      {
        slot: '2',
        nameVi: 'Hộ Vệ Cổng Không Gian',
        descriptionVi:
          'Tạo lá chắn ma thuật bảo vệ bản thân hoặc đồng minh gần nhất, đồng thời tăng tốc độ di chuyển để né chiêu và giữ vị trí giao tranh.',
        cooldownText: '11 / 10 / 9 / 8 giây',
      },
      {
        slot: '3',
        nameVi: 'Vòng Xoáy Dịch Chuyển',
        descriptionVi:
          'Mở một vòng xoáy ma thuật tại vị trí chỉ định làm chậm và khống chế kẻ địch đi qua, giúp cắt nhịp lao vào của Sát thủ và Đấu sĩ đối phương.',
        cooldownText: '13 / 12 / 11 / 10 giây',
      },
      {
        slot: 'R',
        nameVi: 'Đại Cổng Ma Thuật',
        descriptionVi:
          'Khai mở cổng không gian quy mô lớn trong giao tranh, gây sát thương phép diện rộng lên kẻ địch và tạo lợi thế đảo góc cực mạnh cho toàn đội.',
        cooldownText: '85 / 75 / 65 giây',
      },
    ],
    allyTipsVi: [
      'Luôn đứng phía sau tuyến đầu và cấu rỉa liên tục bằng Chiêu 1 trước khi giao tranh mục tiêu nổ ra.',
      'Giữ Chiêu 3 Vòng Xoáy Dịch Chuyển để cắt pha lao vào của Sát thủ địch thay vì xả bừa lên lính.',
      'Canh lúc đồng minh mở giao tranh đẹp để đặt Chiêu cuối Đại Cổng Ma Thuật ép góc chủ lực địch.',
    ],
    enemyTipsVi: [
      'Norra rất mỏng manh khi đã xả hết Chiêu 2 tạo khiên và Chiêu 3 khống chế — hãy cảnh giác giữ khoảng cách an toàn.',
      'Tránh đứng chụm lại ở đường hẹp hang Rồng/Baron để không bị trúng sát thương diện rộng từ bộ chiêu cổng không gian.',
    ],
  },
};

function normKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export async function fetchRiotChampionDetailsVi(
  champions: Champion[],
): Promise<Record<string, RiotChampionDetailVi>> {
  const out: Record<string, RiotChampionDetailVi> = {};

  for (const [id, detail] of Object.entries(WR_EXCLUSIVE_DETAILS_VI)) {
    out[id] = detail;
  }

  let ddVer = '16.24.1';
  let indexMap = new Map<string, DDragonChampIndexEntry>();
  try {
    const versions = (await fetch(
      'https://ddragon.leagueoflegends.com/api/versions.json',
    ).then((r) => r.json())) as string[];
    if (versions[0]) ddVer = versions[0];

    const listJson = (await fetch(
      `https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/champion.json`,
    ).then((r) => r.json())) as { data: Record<string, DDragonChampIndexEntry> };

    for (const entry of Object.values(listJson.data ?? {})) {
      indexMap.set(normKey(entry.id), entry);
      indexMap.set(normKey(entry.name), entry);
    }
  } catch {
    return out;
  }

  // Ánh xạ đặc biệt nếu tên id khác ddKey
  const ALIAS_DD_KEY: Record<string, string> = {
    wukong: 'monkeyking',
    monkeyking: 'monkeyking',
    nunu: 'nunu',
    fiddlesticks: 'fiddlesticks',
    renata: 'renata',
  };

  const targets: Array<{ champ: Champion; ddKey: string }> = [];
  for (const champ of champions) {
    if (out[champ.id]) continue;
    const hit =
      indexMap.get(ALIAS_DD_KEY[champ.id] ?? normKey(champ.id)) ??
      indexMap.get(normKey(champ.enSlug)) ??
      indexMap.get(normKey(champ.nameVi));
    if (hit) {
      targets.push({ champ, ddKey: hit.id });
    }
  }

  const CONCURRENCY = 12;
  for (let i = 0; i < targets.length; i += CONCURRENCY) {
    const slice = targets.slice(i, i + CONCURRENCY);
    await Promise.all(
      slice.map(async ({ champ, ddKey }) => {
        try {
          const url = `https://ddragon.leagueoflegends.com/cdn/${ddVer}/data/vi_VN/champion/${ddKey}.json`;
          const json = (await fetch(url).then((r) => r.json())) as {
            data?: Record<string, DDragonChampFullEntry>;
          };
          const full = json.data?.[ddKey];
          if (!full) return;

          const slots: Array<'1' | '2' | '3' | 'R'> = ['1', '2', '3', 'R'];
          const skills: RiotSkillDetailVi[] = [
            {
              slot: 'P',
              nameVi: cleanRiotSkillTextVi(full.passive.name) || `Nội tại ${champ.nameVi}`,
              descriptionVi: cleanRiotSkillTextVi(full.passive.description),
              cooldownText: 'Nội tại',
            },
            ...slots.map((slot, idx) => {
              const sp = full.spells[idx];
              const cd = sp?.cooldownBurn ? `${sp.cooldownBurn} giây` : '6–12 giây';
              return {
                slot,
                nameVi: cleanRiotSkillTextVi(sp?.name ?? '') || `Kỹ năng ${slot}`,
                descriptionVi: cleanRiotSkillTextVi(sp?.description ?? ''),
                cooldownText: cd,
              };
            }),
          ];

          const allyTipsVi = (full.allytips ?? [])
            .map((t) => cleanRiotSkillTextVi(t))
            .filter((t) => t.length >= 15 && !containsChineseCharacters(t));
          const enemyTipsVi = (full.enemytips ?? [])
            .map((t) => cleanRiotSkillTextVi(t))
            .filter((t) => t.length >= 15 && !containsChineseCharacters(t));

          out[champ.id] = {
            championId: champ.id,
            ddKey,
            baseStats: {
              hp: Math.round(full.stats.hp),
              ad: Math.round(full.stats.attackdamage),
              armor: Math.round(full.stats.armor),
              mr: Math.round(full.stats.spellblock),
              moveSpeed: Math.round(full.stats.movespeed),
            },
            skills,
            allyTipsVi,
            enemyTipsVi,
          };
        } catch {
          // Bỏ qua lỗi mạng lẻ 1 tướng
        }
      }),
    );
  }

  return out;
}
