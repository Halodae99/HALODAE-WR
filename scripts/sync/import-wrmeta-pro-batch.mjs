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
  SEVERE: 'RẤT KHÓ',
  HARD: 'KHÓ',
  MEDIUM: 'TRUNG BÌNH',
  EASY: 'DỄ',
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
    const tierCounter = { SEVERE: 0, HARD: 0, MEDIUM: 0, EASY: 0 };
    const mappedCombos = proData.combos.map((c, idx) => {
      const diff = (c.difficulty || 'HARD').toUpperCase();
      const key = DIFF_VI[diff] ? diff : 'HARD';
      tierCounter[key]++;
      const stepSig = (c.steps || []).join('').toUpperCase();
      const matchedExisting = existingCombos.find(
        (ex) => (ex.steps || []).join('').toUpperCase() === stepSig,
      );
      const useVideo = matchedExisting || (idx === 0 && primaryVideo ? primaryVideo : null);
      const finalVideoUrl = c.videoUrl || useVideo?.videoUrl;
      const finalPosterUrl = c.posterUrl || useVideo?.posterUrl;
      return {
        tierVi: `Combo ${tierCounter[key]} / ${DIFF_VI[key]}`,
        titleVi: c.titleVi,
        steps: c.steps || [],
        ...(matchedExisting?.stepIcons ? { stepIcons: matchedExisting.stepIcons } : {}),
        introVi: c.introVi || '',
        detailVi: c.detailVi || '',
        ...(finalVideoUrl ? { videoUrl: finalVideoUrl } : {}),
        ...(finalPosterUrl ? { posterUrl: finalPosterUrl } : {}),
      };
    });
    wm.combos = mappedCombos;
    totalCombos += mappedCombos.length;
  }

  if (Array.isArray(proData.gamePlanVi) && proData.gamePlanVi.length >= 3) {
    wm.gamePlanVi = proData.gamePlanVi;
  }
  if (Array.isArray(proData.powerSpikesVi) && proData.powerSpikesVi.length >= 3) {
    wm.powerSpikesVi = proData.powerSpikesVi;
  }
  if (proData.junglePathVi && (proData.junglePathVi.routes?.length || 0) > 0) {
    wm.junglePathVi = proData.junglePathVi;
  }

  fs.writeFileSync(filePath, JSON.stringify(doc, null, 2), 'utf8');
  updated++;
}

console.log(`Imported WR-Meta PRO Vietnamese batch into ${updated} champions (${totalCombos} real PRO combos).`);
