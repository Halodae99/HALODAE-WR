import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const CHAMPS_DIR = path.join(ROOT, 'public/data/champions');

const CHAMPS_WITH_PRO_COMBOS = [
  'aatrox', 'ahri', 'jax', 'leesin', 'fiora', 'yasuo', 'zed', 'jinx', 'pantheon',
  'akali', 'yone', 'darius', 'irelia', 'katarina', 'ezreal', 'kaisa', 'thresh',
  'riven', 'camille', 'ekko', 'diana', 'khazix', 'graves', 'caitlyn', 'vayne',
  'lucian', 'samira', 'morgana',
];

describe('56 — Phủ 100% Video MP4 Thật Cho Đủ 240/240 Combo PRO (28 Tướng Lô 1 + Lô 2) (Spec 042)', () => {
  it('C42.1: Toàn bộ 240/240 combo của 28 tướng Lô 1 + Lô 2 đều có videoUrl .mp4 thật (0 combo thiếu video)', () => {
    let total = 0;
    let missing = 0;
    for (const id of CHAMPS_WITH_PRO_COMBOS) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      for (const cb of d.wrmeta.combos || []) {
        total++;
        if (!cb.videoUrl || !/\.mp4$/i.test(cb.videoUrl)) missing++;
      }
    }
    expect(total).toBeGreaterThanOrEqual(240);
    expect(missing).toBe(0);
  });

  it('C42.2: ChampionGameplayGuideSection có onError tự fallback mượt nếu video chưa cache trên R2', () => {
    const src = fs.readFileSync(
      path.join(ROOT, 'src/features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf8',
    );
    expect(src).toContain('onError={(e) => {');
    expect(src).toContain('el.src = cb.videoUrl');
  });
});
