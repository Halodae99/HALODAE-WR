import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ENC_PATH = path.join(ROOT, 'public/data/game-encyclopedia.json');
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#039;|’/g, "'")
    .replace(/&#58;/g, ':')
    .replace(/&nbsp;/g, ' ');
}

function htmlToLines(html) {
  let s = String(html || '');
  s = s.replace(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi, (_, src) => {
    const file = path.basename(src);
    if (file === 'perlevel.webp') return ' (/cấp)';
    if (file === 'ad.webp') return ' SMCK';
    if (file === 'ap.webp') return ' SMPT';
    if (file === 'hp.webp' || file === 'Heal_power_icon.webp') return ' Máu';
    if (file === 'ar.webp') return ' Giáp';
    if (file === 'mres.webp') return ' Kháng Phép';
    if (file === 'as.webp') return ' Tốc Độ Đánh';
    if (file === 'ms.webp') return ' Tốc Độ Di Chuyển';
    if (file === 'cdr.webp') return ' Điểm Hồi Kỹ Năng';
    if (file === 'Mana.webp') return ' Năng Lượng';
    if (file === 'csc.webp') return ' Chí Mạng';
    if (/gold|coin/i.test(src)) return 'GOLD:';
    return '';
  });
  s = s.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(?:p|div|li|h\d)>/gi, '\n');
  s = s.replace(/<[^>]+>/g, '');
  return decodeEntities(s)
    .split('\n')
    .map((line) => line.replace(/\(\s*\(\/cấp\)\s*\)/g, '(/cấp)').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function translateStatLine(raw) {
  let s = String(raw || '').trim();
  const reps = [
    [/\bMax Health\b/gi, 'Máu Tối Đa'],
    [/\bMaximum Health\b/gi, 'Máu Tối Đa'],
    [/\bBonus Health\b/gi, 'Máu Cộng Thêm'],
    [/\bAttack Damage\b/gi, 'SMCK'],
    [/\bAbility Power\b/gi, 'SMPT'],
    [/\bAbility Haste\b/gi, 'Điểm Hồi Kỹ Năng'],
    [/\bAttack Speed\b/gi, 'Tốc Độ Đánh'],
    [/\bCritical Rate\b/gi, 'Tỉ Lệ Chí Mạng'],
    [/\bCritical Strike Chance\b/gi, 'Tỉ Lệ Chí Mạng'],
    [/\bCritical Damage\b/gi, 'Sát Thương Chí Mạng'],
    [/\bMovement Speed\b/gi, 'Tốc Độ Di Chuyển'],
    [/\bMove Speed\b/gi, 'Tốc Độ Di Chuyển'],
    [/\bMagic Resistance\b/gi, 'Kháng Phép'],
    [/\bMagic Resist\b/gi, 'Kháng Phép'],
    [/\bMagic Penetration\b/gi, 'Xuyên Kháng Phép'],
    [/\bArmor Penetration\b/gi, 'Xuyên Giáp'],
    [/\bPhysical Vamp\b/gi, 'Hút Máu Vật Lý'],
    [/\bMagical Vamp\b/gi, 'Hút Máu Phép'],
    [/\bOmnivamp\b/gi, 'Hút Máu Toàn Phần'],
    [/\bLife Steal\b/gi, 'Hút Máu'],
    [/\bBase Health Regen\b/gi, 'Hồi Máu Cơ Bản'],
    [/\bHealth Regen\b/gi, 'Hồi Máu'],
    [/\bMana Regen\b/gi, 'Hồi Năng Lượng'],
    [/\bMax Mana\b/gi, 'Năng Lượng Tối Đa'],
    [/\bHeal and Shield Power\b/gi, 'Sức Mạnh Hồi Máu & Lá Chắn'],
    [/\bArmor\b/gi, 'Giáp'],
    [/\bHealth\b/gi, 'Máu'],
    [/\bMana\b/gi, 'Năng Lượng'],
    // Remove duplicated leading icon word before +number
    [/^(?:Máu|SMCK|SMPT|Giáp|Kháng Phép|Điểm Hồi Kỹ Năng|Tốc Độ Đánh|Tốc Độ Di Chuyển|Năng Lượng|Chí Mạng)\s+(?=\+)/i, ''],
  ];
  for (const [re, rep] of reps) s = s.replace(re, rep);
  return s.replace(/\s+/g, ' ').trim();
}

/**
 * Trích xuất các thông số định lượng thật (sát thương, hồi chiêu, % cận chiến/đánh xa, thời gian)
 * theo định dạng Tiếng Việt gọn sạch, không bao giờ để lẫn câu tiếng Anh nửa vời.
 */
function extractCleanFormulaVi(lines) {
  const out = [];
  for (const ln of lines) {
    if (/^(?:Damage value|Damage|Bonus Damage|True Damage|Magic Damage|Physical Damage|Heal|Shield|Cooldown|Duration|Slow|Attack Speed|Movement Speed|Range|Max Stacks|Stacks):/i.test(ln)) {
      let cleaned = ln
        .replace(/^Damage value:/i, 'Sát thương:')
        .replace(/^Bonus Damage:/i, 'Sát thương cộng thêm:')
        .replace(/^True Damage:/i, 'Sát thương chuẩn:')
        .replace(/^Magic Damage:/i, 'Sát thương phép:')
        .replace(/^Physical Damage:/i, 'Sát thương vật lý:')
        .replace(/^Damage:/i, 'Sát thương:')
        .replace(/^Heal:/i, 'Hồi máu:')
        .replace(/^Shield:/i, 'Lá chắn:')
        .replace(/^Cooldown:/i, 'Hồi chiêu:')
        .replace(/^Duration:/i, 'Thời gian:')
        .replace(/^Slow:/i, 'Làm chậm:')
        .replace(/^Attack Speed:/i, 'Tốc độ đánh:')
        .replace(/^Movement Speed:/i, 'Tốc độ di chuyển:')
        .replace(/^Max Stacks:/i, 'Tối đa cộng dồn:')
        .replace(/^Stacks:/i, 'Cộng dồn:')
        .replace(/\bextra\b/gi, 'cộng thêm')
        .replace(/\bbonus\b/gi, 'cộng thêm')
        .replace(/\bmelee\b/gi, 'cận chiến')
        .replace(/\branged\b/gi, 'đánh xa')
        .replace(/\bseconds?\b/gi, 'giây')
        .replace(/\bof max(?:imum)? health\b/gi, 'Máu tối đa')
        .replace(/\bof missing health\b/gi, 'Máu đã mất')
        .replace(/\bbase AD\b/gi, 'SMCK cơ bản')
        .replace(/\bAD\b/g, 'SMCK')
        .replace(/\bAP\b/g, 'SMPT')
        .replace(/\bHP\b/g, 'Máu')
        .replace(/\s+/g, ' ')
        .trim();
      out.push(cleaned);
    }
  }
  // If no explicit "Label:" lines, extract parenthesized numeric specs like "(10% melee / 7% ranged)", "(1.5s Cooldown)", "(60-210 + ...)"
  if (!out.length) {
    const joined = lines.join(' ');
    const chunks = [];
    const pctPairs = [...joined.matchAll(/(\d+(?:\.\d+)?%?\s*(?:melee|ranged)\s*\/\s*\d+(?:\.\d+)?%?\s*(?:melee|ranged))/gi)].map((m) =>
      m[1].replace(/\bmelee\b/gi, 'cận chiến').replace(/\branged\b/gi, 'đánh xa'),
    );
    const cds = [...joined.matchAll(/(\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?\s*s(?:ec(?:ond)?s?)?)\s*cooldown/gi)].map((m) => `Hồi chiêu: ${m[1]}`);
    const cds2 = [...joined.matchAll(/cooldown[:\s]+(\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?\s*s(?:ec(?:ond)?s?)?)/gi)].map((m) => `Hồi chiêu: ${m[1]}`);
    for (const p of pctPairs.slice(0, 2)) chunks.push(p);
    for (const c of [...cds, ...cds2].slice(0, 1)) chunks.push(c);
    if (chunks.length) out.push(chunks.join(' · '));
  }
  return out.join(' · ');
}

function normKey(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

const RUNE_ALIAS = {
  aery: 'summonaery',
  summonaery: 'aery',
  iceoverlord: 'glacialaugment',
  empowerment: 'presstheattack',
  markoftheweak: 'markoftheweak',
  psychicwave: 'psychicwave',
  eyeballcollector: 'eyeballcollector',
  ingenioushunter: 'ingenioushunter',
  zombie_ward: 'zombieward',
  giant_slayer: 'giantslayer',
  last_stand: 'laststand',
  coup_de_grace: 'coupdegrace',
  legend_alacrity: 'legendalacrity',
  legend_bloodline: 'legendbloodline',
  legend_tenacity: 'legendtenacity',
  second_wind: 'secondwind',
  bone_plating: 'boneplating',
  font_of_life: 'fontoflife',
  courage_of_the_colossus: 'courageofthecolossus',
  manaflow_band: 'manaflowband',
  nimbus_cloak: 'nimbuscloak',
  future_market: 'futuresmarket',
  sweet_tooth: 'sweettooth',
  hextech_flashtraption: 'hextechflashtraption',
  item_crafting: 'itemcrafting',
};

async function run() {
  const html = await (await fetch('https://wr-meta.com/items/', { headers: HEADERS })).text();
  const cards = [...html.matchAll(/<article class="wrm2-equip-card([^"]*)"[^>]*>([\s\S]*?)<\/article>/gi)];

  const parsedItems = new Map();
  const parsedRunes = new Map();

  for (const [, cls, body] of cards) {
    const nameM = body.match(/class="wrm2-game-icon__label[^"]*">([^<]+)</i);
    const tipM =
      body.match(/<div class="wrm2-game-tooltip-content">([\s\S]*?)<\/div>\s*<\/div>/i) ||
      body.match(/<div class="wrm2-game-tooltip-content">([\s\S]*?)<\/div>/i);
    if (!nameM || !tipM) continue;
    const nameEn = decodeEntities(nameM[1]).trim();
    const lines = htmlToLines(tipM[1]);
    const isRune = cls.includes('--rune');
    const isSpell = cls.includes('--spell');
    if (isSpell) continue;

    const statLines = [];
    const bodyLines = [];
    let price = null;
    let inTips = false;

    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (/^GOLD:\s*(\d+)/i.test(ln)) {
        price = parseInt(ln.replace(/^GOLD:\s*/i, ''), 10);
        continue;
      }
      if (/^\d{3,4}$/.test(ln) && !isRune && price === null) {
        price = parseInt(ln, 10);
        continue;
      }
      if (/TIPS:/i.test(ln)) {
        inTips = true;
        continue;
      }
      if (inTips) continue;
      if (i === 0 && !/^\+/.test(ln) && ln.length < 48 && !/\d/.test(ln)) continue;

      if (!isRune && /^(?:Máu|SMCK|SMPT|Giáp|Kháng Phép|Điểm Hồi Kỹ Năng|Tốc Độ Đánh|Tốc Độ Di Chuyển|Năng Lượng|Chí Mạng)?\s*\+\d/.test(ln)) {
        statLines.push(translateStatLine(ln));
      } else {
        bodyLines.push(ln);
      }
    }

    const entry = {
      nameEn,
      cost: price,
      statsVi: statLines.join(', '),
      formulaVi: extractCleanFormulaVi(bodyLines),
    };

    const k = normKey(nameEn);
    if (isRune) parsedRunes.set(k, entry);
    else parsedItems.set(k, entry);
  }

  const enc = JSON.parse(fs.readFileSync(ENC_PATH, 'utf8'));
  let updatedItems = 0;
  let updatedRunes = 0;

  for (const item of enc.items) {
    const candidates = [normKey(item.nameEn), normKey(item.itemId), normKey(item.id)];
    const hit = candidates.map((k) => parsedItems.get(k)).find(Boolean);
    if (hit) {
      if (hit.cost && hit.cost >= 200) item.cost = hit.cost;
      if (hit.statsVi) item.statsSummaryVi = hit.statsVi;
      if (hit.formulaVi) item.wrmetaFormulaVi = hit.formulaVi;
      updatedItems++;
    }
  }

  for (const rune of enc.runes) {
    const k1 = normKey(rune.id);
    const k2 = normKey(RUNE_ALIAS[k1] || '');
    const hit = parsedRunes.get(k1) || parsedRunes.get(k2);
    if (hit && hit.formulaVi) {
      rune.wrmetaFormulaVi = hit.formulaVi;
      updatedRunes++;
    }
  }

  fs.writeFileSync(ENC_PATH, JSON.stringify(enc, null, 2));
  console.log(`Updated ${updatedItems}/${enc.items.length} items & ${updatedRunes}/${enc.runes.length} runes`);
  console.log('Divine Sunderer:', enc.items.find((i) => i.itemId === 'divine-sunderer'));
  console.log('Electrocute:', enc.runes.find((r) => r.id === 'electrocute'));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
