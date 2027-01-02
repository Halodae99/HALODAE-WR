import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CHAMPS_DIR = path.join(ROOT, 'public/data/champions');
const inputFiles = process.argv.slice(2);

if (inputFiles.length === 0) {
  console.error('Usage: node import-wrmeta-pro-batch.mjs <vi-json-1> [vi-json-2 ...]');
  process.exit(1);
}

const merged = {};
for (const f of inputFiles) {
  Object.assign(merged, JSON.parse(fs.readFileSync(f, 'utf8')));
}

const DIFF_VI = {
  'VERY HARD': 'RẤT KHÓ',
  SEVERE: 'RẤT KHÓ',
  HARD: 'KHÓ',
  MEDIUM: 'TRUNG BÌNH',
  EASY: 'DỄ',
};

const RATING_VI = {
  STRONG: 'MẠNH',
  AVERAGE: 'TRUNG BÌNH',
  WEAK: 'YẾU',
};

const normPhaseKey = (p) => {
  const s = String(p || '').toLowerCase();
  if (s.includes('early')) return 'early';
  if (s.includes('mid')) return 'mid';
  if (s.includes('late')) return 'late';
  return s || 'early';
};

const normPhaseList = (arr) =>
  (arr || []).map((p) => {
    const rawRating = String(p.ratingVi || p.rating || 'AVERAGE').trim().toUpperCase();
    return {
      phase: normPhaseKey(p.phase),
      ratingVi: RATING_VI[rawRating] || p.ratingVi || 'TRUNG BÌNH',
      paragraphsVi: p.paragraphsVi || p.paragraphs || [],
    };
  });

const normJunglePath = (jg) => {
  if (!jg || !Array.isArray(jg.routes) || jg.routes.length === 0) return null;
  return {
    routes: jg.routes.map((r) => ({
      titleVi: r.titleVi ?? r.title ?? '',
      summaryVi: r.summaryVi ?? r.summary ?? '',
      stepsVi: r.stepsVi ?? r.steps ?? [],
    })),
    tipsVi: jg.tipsVi ?? jg.tips ?? [],
  };
};

let updated = 0;
let totalCombos = 0;

for (const [champId, proData] of Object.entries(merged)) {
  const filePath = path.join(CHAMPS_DIR, `${champId}.json`);
  if (!fs.existsSync(filePath)) continue;
  const doc = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const wm = doc.wrmeta;
  if (!wm) continue;

  const existingCombos = wm.combos || [];
  const primaryVideo = existingCombos.find((c) => c.videoUrl);

  if (Array.isArray(proData.combos) && proData.combos.length > 0) {
    const tierCounter = { 'VERY HARD': 0, SEVERE: 0, HARD: 0, MEDIUM: 0, EASY: 0 };
    const mappedCombos = proData.combos.map((c, idx) => {
      const diff = (c.difficulty || 'HARD').toUpperCase();
      const key = DIFF_VI[diff] ? diff : 'HARD';
      const counterKey = key === 'VERY HARD' ? 'SEVERE' : key;
      tierCounter[counterKey]++;
      const stepSig = (c.steps || []).join('').toUpperCase();
      const matchedExisting = existingCombos.find(
        (ex) => (ex.steps || []).join('').toUpperCase() === stepSig,
      );
      const useVideo = matchedExisting || (idx === 0 && primaryVideo ? primaryVideo : null);
      const finalVideoUrl = c.videoUrl || useVideo?.videoUrl;
      const finalPosterUrl = c.posterUrl || useVideo?.posterUrl;
      return {
        tierVi: `Combo ${tierCounter[counterKey]} / ${DIFF_VI[key]}`,
        titleVi: c.titleVi ?? c.title ?? '',
        steps: c.steps || [],
        ...(matchedExisting?.stepIcons ? { stepIcons: matchedExisting.stepIcons } : {}),
        introVi: c.introVi ?? c.intro ?? '',
        detailVi: c.detailVi ?? c.detail ?? '',
        ...(finalVideoUrl ? { videoUrl: finalVideoUrl } : {}),
        ...(finalPosterUrl ? { posterUrl: finalPosterUrl } : {}),
      };
    });
    wm.combos = mappedCombos;
    totalCombos += mappedCombos.length;
  }

  const rawGp = proData.gamePlanVi || proData.gamePlan;
  if (Array.isArray(rawGp) && rawGp.length >= 3) {
    wm.gamePlanVi = normPhaseList(rawGp);
  }
  const rawPs = proData.powerSpikesVi || proData.powerSpikes;
  if (Array.isArray(rawPs) && rawPs.length >= 3) {
    wm.powerSpikesVi = normPhaseList(rawPs);
  }
  const rawJg = proData.junglePathVi || proData.junglePath;
  const normJg = normJunglePath(rawJg);
  if (normJg) {
    wm.junglePathVi = normJg;
  }

  fs.writeFileSync(filePath, JSON.stringify(doc, null, 2), 'utf8');
  updated++;
}

console.log(`Imported WR-Meta PRO Vietnamese batch into ${updated} champions (${totalCombos} real PRO combos).`);
