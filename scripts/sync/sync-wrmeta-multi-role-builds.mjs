import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'public/data');
const CHAMPS_DIR = path.join(DATA_DIR, 'champions');
const WRMETA_ORIGIN = 'https://wr-meta.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const dict = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf8'));
const enc = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'game-encyclopedia.json'), 'utf8'));

function normKey(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function stripCn(s) {
  return String(s || '').replace(/[\u4E00-\u9FFF]+/g, '').replace(/\s+/g, ' ').trim();
}

function toAbsUrl(src) {
  if (!src) return '';
  const clean = String(src).trim();
  if (!clean || /^data:/i.test(clean) || /game\.gtimg\.cn/i.test(clean)) return '';
  if (/^https?:\/\//i.test(clean)) return clean;
  return `${WRMETA_ORIGIN}${clean.startsWith('/') ? '' : '/'}${clean}`;
}

function getImgSrc($el) {
  for (const attr of ['data-src', 'data-lazy-src', 'data-original', 'src']) {
    const v = $el.attr(attr);
    if (v && v.trim() && !/^data:/i.test(v.trim())) return toAbsUrl(v.trim());
  }
  return '';
}

// Build fast Vietnamese lookups from existing 144 champion JSONs + dictionary + encyclopedia
const itemLookup = new Map();
const runeLookup = new Map();
const spellLookup = new Map();

for (const it of [...(dict.items || []), ...(enc.items || [])]) {
  const id = it.id || it.itemId;
  for (const k of [it.nameEn, it.nameVi, id]) {
    if (k && !itemLookup.has(normKey(k))) {
      itemLookup.set(normKey(k), {
        itemId: id,
        nameVi: it.nameVi,
        iconUrl: it.iconUrl && !it.iconUrl.includes('game.gtimg.cn') ? it.iconUrl : '',
        cost: it.cost,
      });
    }
  }
}

for (const r of [...(dict.runes || []), ...(enc.runes || [])]) {
  for (const k of [r.nameEn, r.nameVi, r.id]) {
    if (k && !runeLookup.has(normKey(k))) {
      runeLookup.set(normKey(k), {
        runeId: r.id,
        nameVi: r.nameVi,
        iconUrl: r.iconUrl && !r.iconUrl.includes('game.gtimg.cn') ? r.iconUrl : '',
      });
    }
  }
}

const SPELL_VI = {
  flash: { spellId: 'flash', nameVi: 'Tốc Biến' },
  smite: { spellId: 'smite', nameVi: 'Trừng Phạt' },
  ignite: { spellId: 'ignite', nameVi: 'Thiêu Đốt' },
  exhaust: { spellId: 'exhaust', nameVi: 'Kiệt Sức' },
  barrier: { spellId: 'barrier', nameVi: 'Lá Chắn' },
  heal: { spellId: 'heal', nameVi: 'Hồi Máu' },
  ghost: { spellId: 'ghost', nameVi: 'Tốc Hành' },
  cleanse: { spellId: 'cleanse', nameVi: 'Thanh Tẩy' },
};

const EXTRA_ITEM_VI = {
  trinketwardingtotem: { nameVi: 'Mắt Vật Tổ (Phụ kiện)' },
  trinketcontrolward: { nameVi: 'Mắt Kiểm Soát (Phụ kiện)' },
  trinketoraclelens: { nameVi: 'Máy Quét Oracle (Phụ kiện)' },
  trinketsweepienglens: { nameVi: 'Máy Quét Oracle (Phụ kiện)' },
  trinketsweepinglens: { nameVi: 'Máy Quét Oracle (Phụ kiện)' },
  spellslingersshoes: { nameVi: 'Giày Pháp Sư T3', tierTag: 'T3' },
  armoredadvance: { nameVi: 'Giày Thép Gai T3', tierTag: 'T3' },
  chainlacedcrushers: { nameVi: 'Giày Thủy Ngân T3', tierTag: 'T3' },
  armorcrusherboots: { nameVi: 'Giày Phá Giáp T3', tierTag: 'T3' },
  crimsonlucidity: { nameVi: 'Giày Khai Sáng T3', tierTag: 'T3' },
  gunmetalgreaves: { nameVi: 'Giày Cuồng Nộ T3', tierTag: 'T3' },
  swiftmarch: { nameVi: 'Giày Bạc T3', tierTag: 'T3' },
  immortaltreds: { nameVi: 'Giày Bất Tử T3', tierTag: 'T3' },
};

// Seed even richer English→Vietnamese item/rune/spell names from ALL existing 144 champion JSONs!
const champFiles = fs.readdirSync(CHAMPS_DIR).filter((f) => f.endsWith('.json') && f !== 'index.json');
for (const f of champFiles) {
  const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, f), 'utf8'));
  const wm = d.wrmeta || {};
  for (const arr of [wm.startItems, wm.coreItems, wm.boots, wm.exampleFullBuild, wm.situationalItems]) {
    for (const it of arr || []) {
      if (it.nameEn && it.nameVi && !itemLookup.has(normKey(it.nameEn))) {
        itemLookup.set(normKey(it.nameEn), {
          itemId: it.itemId,
          nameVi: it.nameVi,
          iconUrl: it.iconUrl || '',
          cost: it.cost,
          tierTag: it.tierTag,
        });
      }
    }
  }
  for (const r of wm.runes || []) {
    if (r.nameEn && r.nameVi && !runeLookup.has(normKey(r.nameEn))) {
      runeLookup.set(normKey(r.nameEn), {
        runeId: r.runeId,
        nameVi: r.nameVi,
        iconUrl: r.iconUrl || '',
        treeVi: r.treeVi,
      });
    }
  }
  for (const sp of wm.summonerSpells || []) {
    if (sp.nameEn && sp.nameVi && !spellLookup.has(normKey(sp.nameEn))) {
      spellLookup.set(normKey(sp.nameEn), {
        spellId: sp.spellId,
        nameVi: sp.nameVi,
        iconUrl: sp.iconUrl || '',
      });
    }
  }
}

const ROLE_NUM_TO_LANE = {
  '1': { laneId: 'mid', laneTitleVi: 'Đường Giữa' },
  '2': { laneId: 'baron', laneTitleVi: 'Đường Baron' },
  '3': { laneId: 'dragon', laneTitleVi: 'Đường Rồng' },
  '4': { laneId: 'support', laneTitleVi: 'Hỗ Trợ' },
  '5': { laneId: 'jungle', laneTitleVi: 'Đi Rừng' },
};

const RUNE_TREE_VI = {
  domination: 'Áp Đảo',
  precision: 'Chuẩn Xác',
  resolve: 'Kiên Định',
  inspiration: 'Cảm Hứng',
  sorcery: 'Pháp Thuật',
};

function detectLane($sec) {
  const roleAttr = String($sec.attr('data-wrm2-legacy-role') || '').trim();
  if (ROLE_NUM_TO_LANE[roleAttr]) return ROLE_NUM_TO_LANE[roleAttr];
  const lbl = `${$sec.attr('data-wrm2-legacy-label') || ''} ${$sec.find('h3, h2').first().text()}`.toLowerCase();
  if (lbl.includes('jungle')) return { laneId: 'jungle', laneTitleVi: 'Đi Rừng' };
  if (lbl.includes('baron') || lbl.includes('solo') || lbl.includes('top')) return { laneId: 'baron', laneTitleVi: 'Đường Baron' };
  if (lbl.includes('mid')) return { laneId: 'mid', laneTitleVi: 'Đường Giữa' };
  if (lbl.includes('duo') || lbl.includes('adc') || lbl.includes('dragon')) return { laneId: 'dragon', laneTitleVi: 'Đường Rồng' };
  if (lbl.includes('support')) return { laneId: 'support', laneTitleVi: 'Hỗ Trợ' };
  return null;
}

function resolveSpell(nameEn, img) {
  const k = normKey(nameEn);
  const hit = spellLookup.get(k) || SPELL_VI[k];
  return {
    spellId: hit?.spellId,
    nameVi: hit?.nameVi || nameEn,
    nameEn,
    iconUrl: img || hit?.iconUrl || '',
  };
}

function resolveItem(nameEn, img, hasT3) {
  const k = normKey(nameEn);
  const extra = EXTRA_ITEM_VI[k];
  const hit = itemLookup.get(k);
  return {
    itemId: extra?.itemId || hit?.itemId,
    nameVi: extra?.nameVi || hit?.nameVi || nameEn,
    nameEn,
    iconUrl: img || hit?.iconUrl || '',
    ...(hasT3 || extra?.tierTag || hit?.tierTag ? { tierTag: 'T3' } : {}),
    ...(hit?.cost ? { cost: hit.cost } : {}),
  };
}

function resolveRune(nameEn, img, slotKind, treeVi) {
  const k = normKey(nameEn);
  const hit = runeLookup.get(k);
  return {
    runeId: hit?.runeId,
    nameVi: hit?.nameVi || nameEn,
    nameEn,
    iconUrl: img || hit?.iconUrl || '',
    slotKind,
    ...(treeVi || hit?.treeVi ? { treeVi: treeVi || hit?.treeVi } : {}),
  };
}

function parseLegacySection($, $sec) {
  const laneInfo = detectLane($sec);
  if (!laneInfo) return null;

  const summonerSpells = [];
  const startItems = [];
  const coreItems = [];
  const boots = [];
  const exampleFullBuild = [];
  const situationalItems = [];

  // Item alternatives scoped inside this section
  const itemAlts = new Map();
  $sec.find('.wrm2-legacy-item-choices').each((_, box) => {
    const m = $(box).text().match(/Instead of\s+([^→\n]+?)\s*→/i);
    if (!m) return;
    const targetKey = normKey(m[1]);
    const alts = [];
    const seen = new Set();
    $(box)
      .find('.wrm2-legacy-item-tip-heading')
      .each((__, h) => {
        const lbl = stripCn($(h).text()).replace(/\s+TIPS$/i, '').trim();
        if (!lbl || seen.has(normKey(lbl)) || normKey(lbl) === targetKey) return;
        seen.add(normKey(lbl));
        alts.push(resolveItem(lbl, getImgSrc($(h).find('img').first()), false));
      });
    if (alts.length > 0) itemAlts.set(targetKey, alts);
  });

  $sec.find('.wrm2-legacy-item-stage').each((_, stage) => {
    const title = $(stage)
      .find('.wrm2-legacy-item-stage-label, h3, h4, .title, strong')
      .first()
      .text()
      .trim()
      .toUpperCase();
    const icons = $(stage)
      .find('.wrm2-game-icon')
      .filter((__, ic) => $(ic).closest('.wrm2-legacy-item-choices').length === 0);

    if (title.includes('SUMMONER')) {
      icons.each((__, ic) => {
        const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        const img = getImgSrc($(ic).find('img').first());
        if (lbl) summonerSpells.push(resolveSpell(lbl, img));
      });
      return;
    }

    const pushTo = (arr, withAlts = false) => {
      icons.each((__, ic) => {
        const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
        if (!lbl) return;
        const img = getImgSrc($(ic).find('img').first());
        const hasT3 = $(ic).text().includes('T3') || $(ic).find('[class*="t3"]').length > 0;
        const ref = resolveItem(lbl, img, hasT3);
        if (withAlts) {
          const alts = itemAlts.get(normKey(lbl));
          if (alts && alts.length > 0) ref.alternatives = alts;
        }
        arr.push(ref);
      });
    };

    if (title.includes('START')) pushTo(startItems);
    else if (title.includes('CORE')) pushTo(coreItems);
    else if (title.includes('BOOT')) pushTo(boots);
    else if (title.includes('EXAMPLE') || title.includes('FULL')) pushTo(exampleFullBuild, true);
    else if (title.includes('SITUATIONAL') || title.includes('OPTION')) pushTo(situationalItems);
  });

  // Runes scoped inside this section
  const runeAlts = new Map();
  $sec.find('.champ-rune-switch-tray').each((_, tray) => {
    const m = ($(tray).attr('aria-label') || '').match(/Alternatives for\s+(.+)/i);
    if (!m) return;
    const tKey = normKey(m[1]);
    const alts = [];
    const seen = new Set();
    $(tray)
      .find('.champ-rune-switch-option')
      .each((__, btn) => {
        const lbl = ($(btn).attr('title') || $(btn).find('img').first().attr('alt') || '').trim();
        if (!lbl || seen.has(normKey(lbl))) return;
        seen.add(normKey(lbl));
        alts.push(resolveRune(lbl, getImgSrc($(btn).find('img').first()), 'secondary'));
      });
    if (alts.length > 0) runeAlts.set(tKey, alts);
  });

  const treeNames = [];
  $sec.find('.champ-rune-game-tree').each((_, tr) => {
    const cls = ($(tr).attr('class') || '').toLowerCase();
    for (const [k, vi] of Object.entries(RUNE_TREE_VI)) {
      if (cls.includes(k)) {
        treeNames.push(vi);
        break;
      }
    }
  });

  const runes = [];
  $sec
    .find('[id^="wrm2-rune-intro-"] .wrm2-rune-intro-piece')
    .slice(0, 5)
    .each((idx, el) => {
      const nameEn = $(el).find('b').first().text().trim();
      if (!nameEn) return;
      const slotKind = idx === 0 ? 'keystone' : idx <= 3 ? 'primary' : 'secondary';
      const treeVi = idx === 0 ? undefined : idx <= 3 ? treeNames[0] : treeNames[1];
      const ref = resolveRune(nameEn, getImgSrc($(el).find('img').first()), slotKind, treeVi);
      const alts = runeAlts.get(normKey(nameEn));
      if (alts && alts.length > 0) ref.alternatives = alts;
      runes.push(ref);
    });

  // Fallback đọc từ .champ-rune-keystone & .champ-rune-game-tree nếu intro thiếu ngọc
  if (runes.length < 5) {
    runes.length = 0;
    const ksEl = $sec.find('.champ-rune-keystone .wrm2-game-icon, [class*="keystone"] .wrm2-game-icon').first();
    if (ksEl.length > 0) {
      const lbl = ksEl.find('.wrm2-game-icon__label').first().text().trim();
      if (lbl) runes.push(resolveRune(lbl, getImgSrc(ksEl.find('img').first()), 'keystone'));
    }
    $sec.find('.champ-rune-game-tree').each((tIdx, tr) => {
      const tVi = treeNames[tIdx];
      const slotKind = tIdx === 0 ? 'primary' : 'secondary';
      const limit = tIdx === 0 ? 3 : 1;
      let added = 0;
      $(tr)
        .find('.wrm2-game-icon')
        .filter((__, ic) => $(ic).closest('.champ-rune-switch-tray').length === 0)
        .each((__, ic) => {
          if (added >= limit) return;
          const lbl = $(ic).find('.wrm2-game-icon__label').first().text().trim();
          if (lbl && !runes.some((r) => r.nameEn === lbl)) {
            runes.push(resolveRune(lbl, getImgSrc($(ic).find('img').first()), slotKind, tVi));
            added++;
          }
        });
    });
  }

  // Parse ma trận nâng chiêu 1..15 (.wrm2-legacy-skill-matrix) riêng của lane này
  const mat = $sec.find('.wrm2-legacy-skill-matrix').first();
  const keyToSlot = (k) => {
    const up = String(k || '').trim().toUpperCase();
    if (up === 'Q' || up === '1') return '1';
    if (up === 'W' || up === '2') return '2';
    if (up === 'E' || up === '3') return '3';
    return null;
  };
  const maxRaw = [];
  mat.find('.champ-max-order b').each((_, b) => {
    const s = keyToSlot($(b).text());
    if (s && !maxRaw.includes(s)) maxRaw.push(s);
  });
  const skillOrderMax = maxRaw.length === 3 ? maxRaw : ['1', '2', '3'];
  const grid = { '1': [], '2': [], '3': [], R: [] };
  const rowDefs = [
    { cls: '.champ-skill-row.skill-q', slot: '1' },
    { cls: '.champ-skill-row.skill-w', slot: '2' },
    { cls: '.champ-skill-row.skill-e', slot: '3' },
    { cls: '.champ-skill-row.skill-r', slot: 'R' },
  ];
  for (const { cls, slot } of rowDefs) {
    const row = mat.find(cls).first();
    if (row.length === 0) continue;
    row.children().slice(1).each((idx, cell) => {
      const level = idx + 1;
      if (level < 1 || level > 15) return;
      const cCls = $(cell).attr('class') || '';
      const cTxt = $(cell).text().trim();
      if (cCls.includes('active') || /^[QWER123]$/i.test(cTxt)) {
        grid[slot].push(level);
      }
    });
  }
  const allLv = [...grid['1'], ...grid['2'], ...grid['3'], ...grid.R].sort((a, b) => a - b);
  const isValid15 = allLv.length === 15 && allLv.every((v, idx) => v === idx + 1) && grid.R.length === 3;
  const fallbackGrid = { '1': [], '2': [], '3': [], R: [5, 9, 13] };
  fallbackGrid[skillOrderMax[0]] = [1, 4, 6, 7];
  fallbackGrid[skillOrderMax[1]] = [2, 8, 10, 11];
  fallbackGrid[skillOrderMax[2]] = [3, 12, 14, 15];
  const levelGrid = isValid15 ? grid : fallbackGrid;

  // Clean Vietnamese intros built from the actual lane items/runes
  const startNames = startItems.map((i) => i.nameVi).join(' + ');
  const coreNames = coreItems.map((i) => i.nameVi).join(' → ');
  const runeNames = runes.map((r) => r.nameVi);
  const itemStartTipVi = startNames
    ? `Khởi đầu ${laneInfo.laneTitleVi} với ${startNames}. Ưu tiên hoàn thành sớm Giày nâng cấp và mảnh trang bị lớn đầu tiên trước giao tranh mục tiêu.`
    : undefined;
  const itemCoreTipVi = coreNames
    ? `Bộ trang bị cốt lõi ${laneInfo.laneTitleVi}: ${coreNames} — tối ưu ngưỡng sức mạnh giữa trận chuẩn WR-Meta Patch 7.3I.`
    : undefined;
  const runeIntroVi =
    runeNames.length >= 5
      ? `Bảng ngọc ${laneInfo.laneTitleVi}: Ngọc siêu cấp ${runeNames[0]}, kết hợp nhánh chính (${runeNames.slice(1, 4).join(', ')}) và ngọc phụ ${runeNames[4]}.`
      : undefined;

  return {
    laneId: laneInfo.laneId,
    laneTitleVi: laneInfo.laneTitleVi,
    itemStartTipVi,
    itemCoreTipVi,
    runeIntroVi,
    summonerSpells: summonerSpells.slice(0, 2),
    startItems,
    coreItems,
    boots,
    exampleFullBuild,
    situationalItems,
    runes: runes.slice(0, 5),
    skillOrderMax,
    levelGrid,
  };
}

async function processChampion(file) {
  const fullPath = path.join(CHAMPS_DIR, file);
  const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const url = data?.sources?.wrmetaUrl;
  if (!url) return { file, roles: 0 };

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return { file, roles: 0, err: res.status };
    const html = await res.text();
    const $ = cheerio.load(html);
    const sections = $('#wrm2-guide-panel-build .wrm2-legacy-build');
    if (sections.length < 2) return { file, roles: sections.length };

    const roleBuilds = {};
    sections.each((_, sec) => {
      const parsed = parseLegacySection($, $(sec));
      if (parsed && !roleBuilds[parsed.laneId]) {
        roleBuilds[parsed.laneId] = parsed;
      }
    });

    const roleKeys = Object.keys(roleBuilds);
    if (roleKeys.length >= 2) {
      data.wrmeta.roleBuilds = roleBuilds;
      fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf8');
      return { file, roles: roleKeys.length, keys: roleKeys };
    }
    return { file, roles: roleKeys.length };
  } catch (e) {
    return { file, roles: 0, err: String(e.message || e) };
  }
}

const CONCURRENCY = 12;
let multiCount = 0;
let totalVariants = 0;
const errors = [];

for (let i = 0; i < champFiles.length; i += CONCURRENCY) {
  const batch = champFiles.slice(i, i + CONCURRENCY);
  const results = await Promise.all(batch.map(processChampion));
  for (const r of results) {
    if (r.roles >= 2) {
      multiCount++;
      totalVariants += r.roles;
    }
    if (r.err) errors.push(`${r.file}: ${r.err}`);
  }
}

console.log(`DONE! Multi-role champions updated: ${multiCount}/${champFiles.length} (${totalVariants} total role builds). Errors: ${errors.length}`);
if (errors.length > 0) console.log('Errors sample:', errors.slice(0, 10));
