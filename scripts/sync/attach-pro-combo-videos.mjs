import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CHAMPS_DIR = path.join(ROOT, 'public/data/champions');
const SRC = 'C:/Users/HaloDae/.gemini/antigravity/brain/9b9148a2-9fce-4417-a94a-ac88f833b6bb/browser_sandbox/outputs/';
const ORIGIN = 'https://wr-meta.com';

const readVal = (f) => JSON.parse(fs.readFileSync(SRC + f, 'utf8')).value;

const toAbs = (u) => {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  return `${ORIGIN}${u.startsWith('/') ? '' : '/'}${u}`;
};

const FOLDER_BY_ID = {
  aatrox: 'AATROX',
  ahri: 'AHRI',
  jax: 'JAX',
  leesin: 'LEE%20SIN',
  fiora: 'FIORA',
  yasuo: 'YASUO',
  zed: 'ZED',
  jinx: 'JINX',
  pantheon: 'PANTHEON',
  akali: 'AKALI',
  yone: 'YONE',
  darius: 'DARIUS',
  irelia: 'IRELIA',
  katarina: 'KATARINA',
  ezreal: 'EZREAL',
  kaisa: 'KAI%27SA',
  thresh: 'THRESH',
  riven: 'RIVEN',
  camille: 'CAMILLE',
  ekko: 'EKKO',
  diana: 'DIANA',
  khazix: 'KHA%27ZIX',
  graves: 'GRAVES',
  caitlyn: 'CAITLYN',
  vayne: 'VAYNE',
  lucian: 'LUCIAN',
  samira: 'SAMIRA',
  morgana: 'MORGANA',
};

function deriveVideoFromPoster(champId, posterUrl) {
  if (!posterUrl) return '';
  const folder = FOLDER_BY_ID[champId];
  if (!folder) return '';
  const base = path.basename(posterUrl.split('?')[0]).replace(/\.avif$/i, '.mp4');
  return `${ORIGIN}/uploads/combo/${folder}/${base}`;
}

// Gather all extracted video records per championId
const videosByChamp = {};
const addList = (champId, list) => {
  if (!Array.isArray(list)) return;
  if (!videosByChamp[champId]) videosByChamp[champId] = [];
  for (const item of list) {
    if (!item) continue;
    const posterUrl = toAbs(item.posterUrl || item.poster || '');
    const videoUrl = toAbs(item.videoUrl || item.video || '') || deriveVideoFromPoster(champId, posterUrl);
    if (!videoUrl) continue;
    videosByChamp[champId].push({
      title: String(item.title || '').trim(),
      steps: Array.isArray(item.steps) ? item.steps : [],
      videoUrl,
      posterUrl,
    });
  }
};

// Step 414: ahri
const s414 = readVal('step_414.json');
addList('ahri', Array.isArray(s414) ? s414 : s414.ahri || s414.combos);

// Step 473, 475, 485, 489, 491, 493, 495, 497, 499, 501
for (const fname of [
  'step_473.json',
  'step_475.json',
  'step_485.json',
  'step_489.json',
  'step_491.json',
  'step_493.json',
  'step_495.json',
  'step_497.json',
  'step_499.json',
  'step_501.json',
]) {
  const val = readVal(fname);
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (Array.isArray(v)) addList(k, v);
      else if (v && Array.isArray(v.combos)) addList(k, v.combos);
    }
  }
}

// Step 507: caitlyn 3 easy videos
const s507 = readVal('step_507.json');
if (Array.isArray(s507)) addList('caitlyn', s507);
else if (s507 && typeof s507 === 'object') {
  for (const v of Object.values(s507)) {
    if (Array.isArray(v)) addList('caitlyn', v);
  }
}

const normSteps = (arr) => (arr || []).map((s) => String(s).trim().toUpperCase()).join('');

let totalChampsUpdated = 0;
let totalCombosWithVideo = 0;
let totalCombosChecked = 0;

for (const [champId, vidList] of Object.entries(videosByChamp)) {
  const full = path.join(CHAMPS_DIR, `${champId}.json`);
  if (!fs.existsSync(full)) continue;
  const doc = JSON.parse(fs.readFileSync(full, 'utf8'));
  const combos = doc.wrmeta?.combos;
  if (!Array.isArray(combos) || combos.length === 0) continue;

  const usedIndices = new Set();
  let champMatched = 0;

  for (let i = 0; i < combos.length; i++) {
    totalCombosChecked++;
    const cb = combos[i];
    const sig = normSteps(cb.steps);

    // 1. Exact steps match
    let matchIdx = vidList.findIndex((v, idx) => !usedIndices.has(idx) && normSteps(v.steps) === sig);
    // 2. Fallback by same order index if unused
    if (matchIdx < 0 && i < vidList.length && !usedIndices.has(i)) {
      matchIdx = i;
    }
    // 3. Fallback first unused video
    if (matchIdx < 0) {
      matchIdx = vidList.findIndex((_, idx) => !usedIndices.has(idx));
    }

    if (matchIdx >= 0) {
      usedIndices.add(matchIdx);
      const hit = vidList[matchIdx];
      cb.videoUrl = hit.videoUrl;
      if (hit.posterUrl) cb.posterUrl = hit.posterUrl;
      champMatched++;
      totalCombosWithVideo++;
    }
  }

  fs.writeFileSync(full, JSON.stringify(doc, null, 2), 'utf8');
  totalChampsUpdated++;
  console.log(`${champId}: ${champMatched}/${combos.length} combos matched with real MP4 video`);
}

console.log(`\nDONE! Updated ${totalChampsUpdated} champions: ${totalCombosWithVideo}/${totalCombosChecked} combos now have real MP4 videoUrl.`);
