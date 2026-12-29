import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type {
  DictionaryData,
  QuickGuidesData,
} from '../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../src/core/types/encyclopedia.ts';
import {
  filterEncyclopediaItems,
  filterEncyclopediaRunes,
} from '../src/core/encyclopedia-engine/index.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';

const dataDir = path.resolve(process.cwd(), 'public/data');

describe('17 — Ảnh Kỹ Năng 100% Tướng & Bách Khoa Cơ Bản Game (Spec 005)', () => {
  it('100% tướng trong dictionary đều có đủ 5 kỹ năng kèm ảnh iconUrl hợp lệ trong quick-guides.json', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(dataDir, 'dictionary.json'), 'utf8'),
    ) as DictionaryData;
    const guides = JSON.parse(
      fs.readFileSync(path.join(dataDir, 'quick-guides.json'), 'utf8'),
    ) as QuickGuidesData;

    expect(dict.champions.length).toBeGreaterThanOrEqual(140);

    for (const champ of dict.champions) {
      const g = guides.guides[champ.id];
      expect(g, `Thiếu guide cho ${champ.id}`).toBeDefined();
      expect(g.skills).toHaveLength(5);
      for (const sk of g.skills) {
        expect(
          typeof sk.iconUrl === 'string' && /^https?:\/\//.test(sk.iconUrl),
          `Thiếu iconUrl kỹ năng ${sk.slot} của ${champ.nameVi} (${champ.id})`,
        ).toBe(true);
      }
    }
  });

  it('game-encyclopedia.json có đầy đủ Trang bị, 50+ Ngọc, 10+ Phép bổ trợ, Kiến thức cơ bản và 0 ký tự tiếng Trung', () => {
    const raw = fs.readFileSync(path.join(dataDir, 'game-encyclopedia.json'), 'utf8');
    expect(containsChineseCharacters(raw)).toBe(false);

    const enc = JSON.parse(raw) as GameEncyclopediaData;
    expect(enc.items.length).toBeGreaterThanOrEqual(170);
    expect(enc.runes.length).toBeGreaterThanOrEqual(50);
    expect(enc.spells.length).toBeGreaterThanOrEqual(10);
    expect(enc.basics.length).toBeGreaterThanOrEqual(3);

    for (const it of enc.items) {
      expect(/^https?:\/\//.test(it.iconUrl)).toBe(true);
    }
    for (const r of enc.runes) {
      expect(/^https?:\/\//.test(r.iconUrl)).toBe(true);
    }
    for (const sp of enc.spells) {
      expect(/^https?:\/\//.test(sp.iconUrl)).toBe(true);
    }
  });

  it('bộ lọc Bách Khoa tìm đúng trang bị và ngọc bằng tiếng Việt có dấu hoặc không dấu', () => {
    const enc = JSON.parse(
      fs.readFileSync(path.join(dataDir, 'game-encyclopedia.json'), 'utf8'),
    ) as GameEncyclopediaData;

    const boots = filterEncyclopediaItems(enc.items, { tier: 'boots', query: 'nang luong' });
    expect(boots.some((i) => i.itemId === 'boots-of-mana')).toBe(true);

    const physCompleted = filterEncyclopediaItems(enc.items, {
      tier: 'completed',
      group: 'physical',
      query: 'tam hop',
    });
    expect(physCompleted.some((i) => i.itemId === 'trinity-force')).toBe(true);

    const keystones = filterEncyclopediaRunes(enc.runes, {
      tree: 'keystone',
      query: 'chinh phuc',
    });
    expect(keystones.some((r) => r.id === 'conqueror')).toBe(true);
  });
});
