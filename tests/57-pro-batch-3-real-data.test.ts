import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const CHAMPS_DIR = path.join(ROOT, 'public/data/champions');

const PRO_BATCH_3 = [
  'garen', 'malphite', 'sett', 'mordekaiser', 'gwen',
  'shen', 'renekton', 'volibear', 'warwick', 'vi',
  'masteryi', 'monkeyking', 'jarvaniv', 'evelynn', 'kayn',
  'syndra', 'orianna', 'viktor', 'fizz', 'kassadin',
];

const JUNGLE_BATCH_3 = [
  'mordekaiser', 'gwen', 'shen', 'volibear', 'warwick', 'vi',
  'masteryi', 'monkeyking', 'jarvaniv', 'evelynn', 'kayn', 'fizz',
];

describe('57 — Nhóm B Lô 3: 20 Tướng PRO Tiếp Theo (50/144 Tướng PRO · 155/155 Video MP4) (Spec 043)', () => {
  it('C43.1: Đủ 20/20 tướng Lô 3 có gamePlanVi & powerSpikesVi thật từ WR-Meta PRO, 0 chữ Trung', () => {
    for (const id of PRO_BATCH_3) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      expect(d.wrmeta.gamePlanVi?.length).toBe(3);
      expect(d.wrmeta.powerSpikesVi?.length).toBe(3);
      const raw = JSON.stringify({ gp: d.wrmeta.gamePlanVi, ps: d.wrmeta.powerSpikesVi });
      expect(/[\u4E00-\u9FFF]/.test(raw)).toBe(false);
    }
  });

  it('C43.2: Toàn bộ 155/155 combo PRO của 17 tướng có Combo trong Lô 3 đều có videoUrl .mp4 thật (0 thiếu video)', () => {
    let total = 0;
    let missing = 0;
    for (const id of PRO_BATCH_3) {
      if (id === 'mordekaiser' || id === 'syndra' || id === 'viktor') continue;
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      for (const cb of d.wrmeta.combos || []) {
        total++;
        if (!cb.videoUrl || !/\.mp4$/i.test(cb.videoUrl)) missing++;
      }
    }
    expect(total).toBeGreaterThanOrEqual(155);
    expect(missing).toBe(0);
  });

  it('C43.3: Đủ 12/12 tướng có vai trò Rừng trong Lô 3 có junglePathVi thật từ WR-Meta PRO (>= 2 tuyến)', () => {
    for (const id of JUNGLE_BATCH_3) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      expect(d.wrmeta.junglePathVi).toBeDefined();
      expect((d.wrmeta.junglePathVi.routes || []).length).toBeGreaterThanOrEqual(2);
    }
  });
});
