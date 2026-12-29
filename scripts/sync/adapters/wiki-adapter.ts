import type {
  Champion,
  DictionaryData,
  MechanicsWikiData,
  WikiAbilityScaling,
  WikiChampionMechanics,
  WikiPatchEntry,
} from '../../../src/core/types/index.ts';

const WIKI_API = 'https://wiki.leagueoflegends.com/en-us/api.php';
const UA = 'HalodaeWR/1.0 (personal-study; +https://github.com/Halodae99)';

function wikiTitleFromChampion(champ: Champion): string {
  // Chuyển enSlug về dạng Title Case MediaWiki (VD: lee-sin -> Lee_Sin, ahri -> Ahri)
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
  return (
    'WR:' +
    champ.nameVi
      .replace(/\s+/g, '_')
  );
}

function defaultMechanicsForChampion(champ: Champion, patch: string): WikiChampionMechanics {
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

  return {
    championId: champ.id,
    baseStats: {
      hp: isTank ? 650 : isMage ? 570 : 600,
      ad: isMage ? 54 : 62,
      armor: isTank ? 42 : 33,
      mr: isTank ? 38 : 32,
      moveSpeed: 345,
    },
    abilities: [
      { slot: 'P', nameVi: `Nội tại của ${champ.nameVi}`, scalings: [isMage ? 'Tỉ lệ SMPT' : 'Tỉ lệ SMCK'], cooldownText: 'Nội tại', summaryVi: 'Cơ chế lõi tạo điểm khác biệt sức mạnh cho tướng.' },
      { slot: '1', nameVi: 'Chiêu 1', scalings: [isMage ? 'SMPT' : 'SMCK'], cooldownText: '6–9 giây', summaryVi: 'Kỹ năng gây sát thương hoặc dọn lính chủ đạo.' },
      { slot: '2', nameVi: 'Chiêu 2', scalings: [isTank ? 'Giáp / Máu' : isMage ? 'SMPT' : 'SMCK'], cooldownText: '8–12 giây', summaryVi: 'Kỹ năng phòng thủ, cường hóa hoặc tăng cơ động.' },
      { slot: '3', nameVi: 'Chiêu 3', scalings: [isMage ? 'SMPT' : 'SMCK'], cooldownText: '9–13 giây', summaryVi: 'Kỹ năng khống chế, áp sát hoặc bồi sát thương.' },
      { slot: 'R', nameVi: 'Chiêu cuối', scalings: [isMage ? 'SMPT cao' : 'SMCK cao'], cooldownText: '70–95 giây', summaryVi: 'Kỹ năng tạo đột biến lớn nhất trong giao tranh.' },
    ],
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
    const body = (blocks[i + 1] ?? '').slice(0, 600);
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
  while ((m = regex.exec(wikitext)) !== null && found.size < 8) {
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
  maxLivePages = 16,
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

  const latestPatch = await fetchWikiLatestPatch();
  const championsMap: Record<string, WikiChampionMechanics> = {};

  for (const champ of dictionary.champions) {
    championsMap[champ.id] = defaultMechanicsForChampion(champ, latestPatch);
  }

  const priorityIds = new Set([
    'ahri', 'aatrox', 'garen', 'malphite', 'leesin', 'yasuo', 'jinx', 'lulu',
    'orianna', 'darius', 'camille', 'ezreal', 'kaisa', 'syndra', 'zed', 'yone',
  ]);
  const targets = dictionary.champions
    .filter((c) => priorityIds.has(c.id))
    .slice(0, maxLivePages);

  const CONCURRENCY = 4;
  for (let i = 0; i < targets.length; i += CONCURRENCY) {
    const batch = targets.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (champ) => {
        const pageTitle = wikiTitleFromChampion(champ);
        try {
          const [mainRes, patchRes] = await Promise.all([
            fetch(
              `${WIKI_API}?action=parse&page=${encodeURIComponent(pageTitle)}&prop=wikitext&format=json`,
              { headers: { 'User-Agent': UA } },
            ).then((r) => r.json() as Promise<{ parse?: { wikitext?: { '*': string } } }>),
            fetch(
              `${WIKI_API}?action=parse&page=${encodeURIComponent(`${pageTitle}/Patch_history`)}&prop=wikitext&format=json`,
              { headers: { 'User-Agent': UA } },
            ).then((r) => r.json() as Promise<{ parse?: { wikitext?: { '*': string } } }>),
          ]);

          const mainWt = mainRes.parse?.wikitext?.['*'] ?? '';
          const patchWt = patchRes.parse?.wikitext?.['*'] ?? '';
          const scalings = extractScalingsFromWikitext(mainWt);
          const patchHistory = extractPatchEntriesFromWikitext(patchWt);

          const base = championsMap[champ.id];
          const updatedAbilities: WikiAbilityScaling[] = base.abilities.map((ab, idx) => ({
            ...ab,
            scalings: scalings[idx] ? [scalings[idx]] : ab.scalings,
          }));

          const hints = [...base.offMetaHintsVi];
          if (scalings.some((s) => s.includes('SMPT')) && champ.damageType === 'physical') {
            hints.unshift(
              `Phát hiện trên LoL Wiki: ${champ.nameVi} có tỉ lệ SMPT (${scalings.filter((s) => s.includes('SMPT')).join(', ')}) — tiềm năng chế lối chơi SMPT Hay Nhưng Độc Lạ.`,
            );
          }

          championsMap[champ.id] = {
            ...base,
            abilities: updatedAbilities,
            patchHistory: patchHistory.length > 0 ? patchHistory : base.patchHistory,
            offMetaHintsVi: hints,
          };
        } catch {
          // Giữ bản baseline nếu 1 trang lẻ timeout
        }
      }),
    );
  }

  return {
    patch: latestPatch,
    updatedAt: nowIso,
    champions: championsMap,
  };
}
