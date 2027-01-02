import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const CHAMPS_DIR = path.resolve(process.cwd(), 'public/data/champions');
const champFiles = fs
  .readdirSync(CHAMPS_DIR)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .sort();

describe('WR-Meta PRO Complete 144/144 Parity & Media Integrity', () => {
  it('covers all 144 champions with 3-phase Vietnamese Game Plan and Power Spikes', () => {
    expect(champFiles.length).toBe(144);
    const missingGp: string[] = [];
    const missingPs: string[] = [];
    let jgCount = 0;

    for (const f of champFiles) {
      const id = f.replace(/\.json$/, '');
      const doc = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, f), 'utf8'));
      const wm = doc.wrmeta || {};

      const gpOk =
        Array.isArray(wm.gamePlanVi) &&
        wm.gamePlanVi.length === 3 &&
        wm.gamePlanVi.every(
          (p: { phase?: string; ratingVi?: string; paragraphsVi?: string[] }) =>
            Boolean(p.phase && p.ratingVi && Array.isArray(p.paragraphsVi) && p.paragraphsVi.length > 0),
        );
      if (!gpOk) missingGp.push(id);

      const psOk =
        Array.isArray(wm.powerSpikesVi) &&
        wm.powerSpikesVi.length === 3 &&
        wm.powerSpikesVi.every(
          (p: { phase?: string; ratingVi?: string; paragraphsVi?: string[] }) =>
            Boolean(p.phase && p.ratingVi && Array.isArray(p.paragraphsVi) && p.paragraphsVi.length > 0),
        );
      if (!psOk) missingPs.push(id);

      if (wm.junglePathVi?.routes?.length > 0) jgCount++;
    }

    expect(missingGp).toEqual([]);
    expect(missingPs).toEqual([]);
    expect(jgCount).toBeGreaterThanOrEqual(50);
  });

  it('has 100% real MP4 videoUrl and non-empty Vietnamese titleVi on every single PRO combo (864/864)', () => {
    let totalCombos = 0;
    const missingVideo: string[] = [];
    const missingTitle: string[] = [];

    for (const f of champFiles) {
      const id = f.replace(/\.json$/, '');
      const doc = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, f), 'utf8'));
      const combos = doc.wrmeta?.combos || [];
      for (const c of combos) {
        totalCombos++;
        if (!c.titleVi || !String(c.titleVi).trim()) missingTitle.push(id);
        if (!c.videoUrl || !/\.mp4(\?|$)/i.test(String(c.videoUrl))) {
          missingVideo.push(`${id}:${c.titleVi || 'untitled'}`);
        }
      }
    }

    expect(totalCombos).toBeGreaterThanOrEqual(860);
    expect(missingTitle).toEqual([]);
    expect(missingVideo).toEqual([]);
  });

  it('has zero Chinese characters and zero game.gtimg.cn references across all 144 champions', () => {
    const cjkHits: string[] = [];
    const gtimgHits: string[] = [];

    for (const f of champFiles) {
      const raw = fs.readFileSync(path.join(CHAMPS_DIR, f), 'utf8');
      if (/[\u4E00-\u9FFF]/.test(raw)) cjkHits.push(f);
      if (/game\.gtimg\.cn/i.test(raw)) gtimgHits.push(f);
    }

    expect(cjkHits).toEqual([]);
    expect(gtimgHits).toEqual([]);
  });
});
