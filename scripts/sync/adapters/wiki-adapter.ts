import type {
  Champion,
  DictionaryData,
  MechanicsWikiData,
  WikiAbilityScaling,
  WikiChampionMechanics,
  WikiPatchEntry,
} from '../../../src/core/types/index.ts';
import type { RiotChampionDetailVi } from './ddragon-detail-adapter.ts';

const WIKI_API = 'https://wiki.leagueoflegends.com/en-us/api.php';
const UA = 'HalodaeWR/1.0 (personal-study; +https://github.com/Halodae99)';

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

function defaultMechanicsForChampion(
  champ: Champion,
  patch: string,
  ddDetail?: RiotChampionDetailVi,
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

  const baseStats = ddDetail?.baseStats ?? {
    hp: isTank ? 650 : isMage ? 570 : 600,
    ad: isMage ? 54 : 62,
    armor: isTank ? 42 : 33,
    mr: isTank ? 38 : 32,
    moveSpeed: 345,
  };

  const abilities: WikiAbilityScaling[] = ddDetail?.skills?.length === 5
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

      // Lần ngược chuỗi normalized + redirects để trả đúng theo title gốc đã yêu cầu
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

  const latestPatch = await fetchWikiLatestPatch();
  const championsMap: Record<string, WikiChampionMechanics> = {};

  for (const champ of dictionary.champions) {
    championsMap[champ.id] = defaultMechanicsForChampion(
      champ,
      latestPatch,
      ddDetails?.[champ.id],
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

      championsMap[champ.id] = {
        ...base,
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
