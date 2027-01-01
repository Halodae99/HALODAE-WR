import * as cheerio from 'cheerio';
import type { Champion } from '../../../src/core/types/index.ts';
import type { ChampionDetailWrChinaGuideBlock } from '../../../src/core/types/champion-detail-file.ts';
import { normalizeVietnamese } from '../../../src/core/search/index.ts';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

export function stripChineseCharsOnly(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw
    .replace(/[\u3000-\u303F\u4E00-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

export function resolveWrChinaSlug(champ: Champion): string {
  const special: Record<string, string> = {
    monkeyking: 'wukong',
    nunu: 'nunu-willump',
    leesin: 'lee-sin',
    drmundo: 'dr-mundo',
    masteryi: 'master-yi',
    xinzhao: 'xin-zhao',
    jarvaniv: 'jarvan-iv',
    aurelionsol: 'aurelion-sol',
    missfortune: 'miss-fortune',
    twistedfate: 'twisted-fate',
    tahmkench: 'tahm-kench',
    renata: 'renata-glasc',
    kaisa: 'kaisa',
    khazix: 'khazix',
    reksai: 'reksai',
    ksante: 'ksante',
    velkoz: 'velkoz',
    chogath: 'chogath',
    kogmaw: 'kogmaw',
    belveth: 'belveth',
  };
  return special[champ.id] ?? champ.enSlug.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
}

export function getWrChinaGuidaUrl(champ: Champion): string {
  return `https://wrchina.gg/vi/guida/${resolveWrChinaSlug(champ)}/`;
}

/**
 * CHỈ đọc phần Hướng dẫn chơi (`#guide`) từ `https://wrchina.gg/vi/guida/<slug>/`.
 * Tuyệt đối giữ NGUYÊN VĂN 100% tiếng Việt: không cắt câu, không tự bịa mục Ngưỡng sức mạnh,
 * không dùng regex đoán bước làm hỏng Combo.
 */
export function parseWrChinaGuidaHtml(html: string): ChampionDetailWrChinaGuideBlock {
  const $ = cheerio.load(html);
  const guideH2 = $('#guide');
  if (guideH2.length === 0) {
    return {
      available: false,
      introVi: '',
      strengthsVi: [],
      weaknessesVi: [],
      combosVi: [],
      skillOrderNoteVi: '',
      earlyGameVi: [],
      midLateGameVi: [],
      proTipsVi: [],
    };
  }

  let introVi = '';
  const strengthsVi: string[] = [];
  const weaknessesVi: string[] = [];
  const combosVi: string[] = [];
  let skillOrderNoteVi = '';
  const earlyGameVi: string[] = [];
  const midLateGameVi: string[] = [];
  const proTipsVi: string[] = [];

  let currentSection = '';
  guideH2.nextUntil('h2').each((_, el) => {
    const tag = String($(el).prop('tagName') ?? '').toLowerCase();
    const cls = $(el).attr('class') ?? '';

    if (tag === 'p' && cls.includes('g-over')) {
      introVi = stripChineseCharsOnly($(el).text());
      return;
    }

    if (cls.includes('g-sw') || $(el).find('.g-str, .g-wk').length > 0) {
      $(el)
        .find('.g-str li')
        .each((__, li) => {
          const t = stripChineseCharsOnly($(li).text());
          if (t) strengthsVi.push(t);
        });
      $(el)
        .find('.g-wk li')
        .each((__, li) => {
          const t = stripChineseCharsOnly($(li).text());
          if (t) weaknessesVi.push(t);
        });
      return;
    }

    if (tag === 'h3') {
      const h = normalizeVietnamese($(el).text());
      if (h.includes('combo')) currentSection = 'combo';
      else if (h.includes('dau game') || h.includes('early')) currentSection = 'early';
      else if (h.includes('giua') || h.includes('cuoi') || h.includes('giao tranh')) {
        currentSection = 'midlate';
      } else if (h.includes('meo') || h.includes('pro')) currentSection = 'protips';
      else currentSection = '';
      return;
    }

    if (tag === 'ul' && (cls.includes('g-combos') || currentSection === 'combo')) {
      $(el)
        .find('li')
        .each((__, li) => {
          const t = stripChineseCharsOnly($(li).text());
          if (t) combosVi.push(t);
        });
      return;
    }

    if (tag === 'p' && cls.includes('g-skill')) {
      const spanTxt = $(el).find('span').text().trim();
      skillOrderNoteVi = stripChineseCharsOnly(spanTxt || $(el).text().replace(/^Thứ tự lên kỹ năng:\s*/i, ''));
      return;
    }

    if (tag === 'p') {
      const txt = stripChineseCharsOnly($(el).text());
      if (!txt) return;
      if (/^thứ tự lên kỹ năng:/i.test(txt)) {
        skillOrderNoteVi = txt.replace(/^thứ tự lên kỹ năng:\s*/i, '').trim();
        return;
      }
      if (currentSection === 'early') earlyGameVi.push(txt);
      else if (currentSection === 'midlate') midLateGameVi.push(txt);
      else if (currentSection === 'protips') proTipsVi.push(txt);
      else if (!introVi) introVi = txt;
      return;
    }

    if (tag === 'ul') {
      $(el)
        .find('li')
        .each((__, li) => {
          const txt = stripChineseCharsOnly($(li).text());
          if (!txt) return;
          if (currentSection === 'protips' || cls.includes('g-tips')) proTipsVi.push(txt);
          else if (currentSection === 'early') earlyGameVi.push(txt);
          else if (currentSection === 'midlate') midLateGameVi.push(txt);
        });
    }
  });

  const available =
    introVi.length > 0 &&
    (strengthsVi.length > 0 || weaknessesVi.length > 0 || combosVi.length > 0);

  return {
    available,
    introVi,
    strengthsVi,
    weaknessesVi,
    combosVi,
    skillOrderNoteVi,
    earlyGameVi,
    midLateGameVi,
    proTipsVi,
  };
}

export async function fetchWrChinaGuidaOnly(champ: Champion): Promise<{
  url: string;
  guide: ChampionDetailWrChinaGuideBlock;
}> {
  const url = getWrChinaGuidaUrl(champ);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) {
        const html = await res.text();
        return { url, guide: parseWrChinaGuidaHtml(html) };
      }
      if (res.status === 404) break;
    } catch {
      // retry
    }
    if (attempt < 2) await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
  }

  return {
    url,
    guide: {
      available: false,
      introVi: '',
      strengthsVi: [],
      weaknessesVi: [],
      combosVi: [],
      skillOrderNoteVi: '',
      earlyGameVi: [],
      midLateGameVi: [],
      proTipsVi: [],
    },
  };
}
