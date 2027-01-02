import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const CHAMPS_DIR = path.join(ROOT, 'public/data/champions');

const PRO_BATCH_1 = ['aatrox', 'ahri', 'jax', 'leesin', 'fiora', 'yasuo', 'zed', 'lux', 'jinx', 'pantheon'];

describe('54 — Nhóm B Lô 1: Dữ Liệu WR-Meta PRO Thật (85 Combo, Game Plan, Power Spikes, Jungle Path) Tiếng Việt 100% (Spec 040)', () => {
  it('C40.1: Đủ 10/10 tướng Lô 1 có gamePlanVi (3 giai đoạn) và powerSpikesVi (3 giai đoạn) thật từ WR-Meta PRO, 0 chữ Trung', () => {
    for (const id of PRO_BATCH_1) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      expect(d.wrmeta.gamePlanVi?.length).toBe(3);
      expect(d.wrmeta.powerSpikesVi?.length).toBe(3);
      const raw = JSON.stringify({ gp: d.wrmeta.gamePlanVi, ps: d.wrmeta.powerSpikesVi });
      expect(/[\u4E00-\u9FFF]/.test(raw)).toBe(false);
    }
  });

  it('C40.2: Các tướng có Combo PRO (Aatrox 12, Ahri 9, Jax 9, Lee Sin 11, Zed 12, Jinx 10, Pantheon 8) đủ >= 7 combo mỗi tướng', () => {
    for (const id of ['aatrox', 'ahri', 'jax', 'leesin', 'fiora', 'yasuo', 'zed', 'jinx', 'pantheon']) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      expect((d.wrmeta.combos || []).length).toBeGreaterThanOrEqual(7);
    }
  });

  it('C40.3: Các tướng Đi Rừng (Jax, Lee Sin, Zed, Pantheon) có junglePathVi thật từ WR-Meta PRO (>= 2 tuyến + pro tips)', () => {
    for (const id of ['jax', 'leesin', 'zed', 'pantheon']) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      expect(d.wrmeta.junglePathVi).toBeDefined();
      expect((d.wrmeta.junglePathVi.routes || []).length).toBeGreaterThanOrEqual(2);
      expect((d.wrmeta.junglePathVi.tipsVi || []).length).toBeGreaterThanOrEqual(3);
    }
  });
});
