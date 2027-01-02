import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const CHAMPS_DIR = path.join(ROOT, 'public/data/champions');

const PRO_BATCH_2 = [
  'akali', 'yone', 'darius', 'irelia', 'katarina',
  'ezreal', 'kaisa', 'thresh', 'viego', 'riven',
  'camille', 'ekko', 'diana', 'khazix', 'graves',
  'caitlyn', 'vayne', 'lucian', 'samira', 'morgana',
];

const JUNGLE_BATCH_2 = ['yone', 'darius', 'viego', 'riven', 'camille', 'ekko', 'diana', 'khazix', 'graves', 'morgana'];

describe('55 — Nhóm B Lô 2: Dữ Liệu WR-Meta PRO Thật Cho 20 Tướng Tiếp Theo (30/144 Tướng PRO) (Spec 041)', () => {
  it('C41.1: Đủ 20/20 tướng Lô 2 có gamePlanVi (3 giai đoạn) và powerSpikesVi (3 giai đoạn) thật từ WR-Meta PRO, 0 chữ Trung', () => {
    for (const id of PRO_BATCH_2) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      expect(d.wrmeta.gamePlanVi?.length).toBe(3);
      expect(d.wrmeta.powerSpikesVi?.length).toBe(3);
      const raw = JSON.stringify({ gp: d.wrmeta.gamePlanVi, ps: d.wrmeta.powerSpikesVi });
      expect(/[\u4E00-\u9FFF]/.test(raw)).toBe(false);
    }
  });

  it('C41.2: Tổng số Combo PRO thật trong 20 tướng Lô 2 đạt >= 150 combo (Riven 15, Ekko 15, Camille 14, Thresh 13, Akali 10...)', () => {
    let sum = 0;
    for (const id of PRO_BATCH_2) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      sum += (d.wrmeta.combos || []).length;
    }
    expect(sum).toBeGreaterThanOrEqual(150);
  });

  it('C41.3: Đủ 10/10 tướng có vai trò Rừng trong Lô 2 có junglePathVi thật từ WR-Meta PRO (>= 2 tuyến)', () => {
    for (const id of JUNGLE_BATCH_2) {
      const d = JSON.parse(fs.readFileSync(path.join(CHAMPS_DIR, `${id}.json`), 'utf8'));
      expect(d.wrmeta.junglePathVi).toBeDefined();
      expect((d.wrmeta.junglePathVi.routes || []).length).toBeGreaterThanOrEqual(2);
    }
  });
});
