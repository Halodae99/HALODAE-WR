import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { GameEncyclopediaData } from '../src/core/types/encyclopedia.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';

const encPath = path.resolve(process.cwd(), 'public/data/game-encyclopedia.json');

describe('18 — Phân Loại Chuẩn Hệ Trang Bị, Công Thức Ghép & Mô Tả Chi Tiết', () => {
  it('không có bất kỳ trang bị thuần SMPT nào bị xếp nhầm vào hệ Vật lý (SMCK) — kể cả Vọng Âm Helia', () => {
    const enc = JSON.parse(fs.readFileSync(encPath, 'utf8')) as GameEncyclopediaData;
    const wrongApInPhys = enc.items.filter(
      (it) =>
        it.group === 'physical' &&
        /SMPT/.test(it.statsSummaryVi) &&
        !/SMCK/.test(it.statsSummaryVi),
    );
    expect(wrongApInPhys).toEqual([]);

    const helia = enc.items.find((i) => i.itemId === 'echoes-of-helia');
    expect(helia).toBeDefined();
    expect(helia?.group).toBe('support');
  });

  it('trang bị lớn có công thức ghép từ mảnh (buildFromIds) và mảnh cơ bản có danh sách ghép lên (buildsIntoIds)', () => {
    const enc = JSON.parse(fs.readFileSync(encPath, 'utf8')) as GameEncyclopediaData;
    const byId = new Map(enc.items.map((i) => [i.itemId, i]));

    const luden = byId.get('ludens-echo');
    const trinity = byId.get('trinity-force');
    const ruby = byId.get('ruby-crystal');

    expect(luden?.buildFromIds.length).toBeGreaterThanOrEqual(2);
    expect(trinity?.buildFromIds.length).toBeGreaterThanOrEqual(2);
    expect(ruby?.buildsIntoIds.length).toBeGreaterThanOrEqual(5);
  });

  it('100% trang bị đều có mô tả nội tại/chi tiết tiếng Việt sạch (0 thẻ HTML, 0 ký tự tiếng Trung)', () => {
    const enc = JSON.parse(fs.readFileSync(encPath, 'utf8')) as GameEncyclopediaData;
    for (const it of enc.items) {
      expect(it.passivesVi.length, `Thiếu passivesVi cho ${it.itemId}`).toBeGreaterThanOrEqual(1);
      for (const line of it.passivesVi) {
        expect(line).not.toMatch(/<[a-z/]+/i);
        expect(containsChineseCharacters(line)).toBe(false);
      }
    }
  });
});
