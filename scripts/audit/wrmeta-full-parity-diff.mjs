import fs from 'node:fs';
import path from 'node:path';
import * as cheerio from 'cheerio';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'public/data');
const CHAMPS_DIR = path.join(DATA_DIR, 'champions');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

const champFiles = fs.readdirSync(CHAMPS_DIR).filter((f) => f.endsWith('.json') && f !== 'index.json');
const enc = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'game-encyclopedia.json'), 'utf8'));
const ranked = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'wrmeta-ranked.json'), 'utf8'));
const hist = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'wrmeta-history-30d.json'), 'utf8'));

// 1. Audit all 144 champion JSONs
const stats = {
  totalChamps: champFiles.length,
  multiRoleChamps: 0,
  multiRoleMissingSkillOrder: 0,
  multiRoleMissingLevelGrid: 0,
  multiRoleMissingRunes: 0,
  multiRoleEmptyIcons: 0,
  champsWithOnly1Combo: 0,
  champsWith0Combos: 0,
  champsWith0PatchChanges: 0,
  champsWithEnglishInPatchChanges: 0,
  champsWithEnglishInItemsOrRunes: 0,
  champsWithEmptyIconUrls: 0,
  champsWithNoCommunityBuilds: 0,
  champsWithNoCounterItemGroups: 0,
  champsWithRealGamePlanData: 0,
  champsWithRealPowerSpikesData: 0,
  champsWithRealJunglePathData: 0,
};

const ENGLISH_PATCH_RE = /\b(Deals|Swings|When hitting|If he|During this time|bonus|increased|decreased|reduced|adjusted|changed|removed|added|instead of|against|nearby|enemies|allies|champion|monsters|minions|seconds|cooldown|damage|health|armor|magic resist)\b/i;

const sampleEnglishPatches = [];
const sampleEmptyIcons = [];

for (const f of champFiles) {
  const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, f), 'utf8'));
  const wm = d.wrmeta || {};

  if ((wm.combos || []).length === 0) stats.champsWith0Combos++;
  else if ((wm.combos || []).length === 1) stats.champsWithOnly1Combo++;

  if ((wm.patchChanges || []).length === 0) stats.champsWith0PatchChanges++;
  else {
    const pText = JSON.stringify(wm.patchChanges);
    if (ENGLISH_PATCH_RE.test(pText)) {
      stats.champsWithEnglishInPatchChanges++;
      if (sampleEnglishPatches.length < 5) {
        const m = pText.match(ENGLISH_PATCH_RE);
        sampleEnglishPatches.push(`${d.championId}: "${m?.[0]}"`);
      }
    }
  }

  if ((wm.communityBuilds || []).length === 0) stats.champsWithNoCommunityBuilds++;
  if ((wm.counterItemGroups || []).length === 0) stats.champsWithNoCounterItemGroups++;
  if (wm.gamePlan) stats.champsWithRealGamePlanData++;
  if (wm.powerSpikes) stats.champsWithRealPowerSpikesData++;
  if (wm.junglePath) stats.champsWithRealJunglePathData++;

  // Check empty iconUrl in primary build + roleBuilds
  let hasEmptyIcon = false;
  const checkArr = (arr) => {
    for (const x of arr || []) {
      if (!x.iconUrl || !x.iconUrl.trim()) hasEmptyIcon = true;
    }
  };
  checkArr(wm.summonerSpells);
  checkArr(wm.startItems);
  checkArr(wm.coreItems);
  checkArr(wm.boots);
  checkArr(wm.exampleFullBuild);
  checkArr(wm.situationalItems);
  checkArr(wm.runes);

  if (wm.roleBuilds && Object.keys(wm.roleBuilds).length >= 2) {
    stats.multiRoleChamps++;
    let missSkill = false;
    let missGrid = false;
    let missRunes = false;
    let rbEmptyIcon = false;
    for (const rb of Object.values(wm.roleBuilds)) {
      if (!rb.skillOrderMax || rb.skillOrderMax.length < 3) missSkill = true;
      if (!rb.levelGrid) missGrid = true;
      if (!rb.runes || rb.runes.length < 5) missRunes = true;
      for (const arr of [rb.summonerSpells, rb.startItems, rb.coreItems, rb.boots, rb.exampleFullBuild, rb.situationalItems, rb.runes]) {
        for (const x of arr || []) {
          if (!x.iconUrl || !x.iconUrl.trim()) rbEmptyIcon = true;
        }
      }
    }
    if (missSkill) stats.multiRoleMissingSkillOrder++;
    if (missGrid) stats.multiRoleMissingLevelGrid++;
    if (missRunes) stats.multiRoleMissingRunes++;
    if (rbEmptyIcon) stats.multiRoleEmptyIcons++;
  }

  if (hasEmptyIcon) {
    stats.champsWithEmptyIconUrls++;
    if (sampleEmptyIcons.length < 5) sampleEmptyIcons.push(d.championId);
  }
}

// 2. Live compare 3 WR-Meta pages (Aatrox, Ahri, Jax) to see what public HTML has that we didn't extract
const liveChecks = [];
for (const [id, url] of [
  ['aatrox', 'https://wr-meta.com/332-aatrox.html'],
  ['ahri', 'https://wr-meta.com/1-ahri.html'],
  ['jax', 'https://wr-meta.com/15-jax.html'],
]) {
  const html = await fetch(url, { headers: { 'User-Agent': UA } }).then((r) => r.text());
  const $ = cheerio.load(html);
  const legacySections = $('#wrm2-guide-panel-build .wrm2-legacy-build');
  const skillMatrices = $('#wrm2-guide-panel-build .champ-skill-matrix-scroll').length;
  const publicCombos = $('#wrm2-guide-panel-combo .wrm2-combo-card, #wrm2-guide-panel-combo article').length;
  const proGateCount = (html.match(/PRO Standard|Unlock with PRO|GET PRO/gi) || []).length;
  liveChecks.push({
    id,
    legacyBuildSections: legacySections.length,
    skillMatricesInBuildPanel: skillMatrices,
    publicComboCardsInHtml: publicCombos,
    proGateMentionsInPublicHtml: proGateCount,
  });
}

// 3. Encyclopedia & Ranked Tools audit
const encAudit = {
  totalItems: enc.items.length,
  itemsWithExactWrMetaFormula: enc.items.filter((i) => i.wrmetaFormulaVi).length,
  itemsWithTips: enc.items.filter((i) => i.wrmetaTipsVi).length,
  itemsWithEmptyIcon: enc.items.filter((i) => !i.iconUrl).length,
  totalRunes: enc.runes.length,
  runesWithFormula: enc.runes.filter((r) => r.wrmetaFormulaVi).length,
  totalSpells: (enc.spells || []).length,
  totalTrinkets: (enc.trinkets || []).length,
};

const rankedAudit = {
  patch: ranked.patch,
  latestDate: ranked.latestDate,
  previousDate: ranked.previousDate,
  historyDatesCount: (hist.dates || []).length,
  historySeriesCount: Object.keys(hist.series || {}).length,
  diamondStatRows: (ranked.statistics?.diamond_plus || []).length,
};

console.log(JSON.stringify({ stats, sampleEnglishPatches, sampleEmptyIcons, liveChecks, encAudit, rankedAudit }, null, 2));
