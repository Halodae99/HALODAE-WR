import { describe, expect, it } from 'vitest';
import {
  containsChineseCharacters,
  normalizeVietnamese,
  searchChampions,
  searchItems,
  validateVietnameseDictionary,
} from '../src/core/search/index.ts';
import { FIXTURE_CHAMPIONS, FIXTURE_DICTIONARY, FIXTURE_ITEMS } from './fixtures.ts';

describe('01 — Từ điển 100% Tiếng Việt & Tìm kiếm thông minh (F0.1, A6, Luật 2)', () => {
  it('chuẩn hóa tiếng Việt có dấu và không dấu về cùng dạng so khớp', () => {
    expect(normalizeVietnamese('Lời Nhắc Tử Vong')).toBe('loi nhac tu vong');
    expect(normalizeVietnamese('Đường Giữa')).toBe('duong giua');
    expect(normalizeVietnamese('  Mũ Phù Thủy  ')).toBe('mu phu thuy');
  });

  it('tìm trang bị bằng tiếng Việt có dấu, không dấu và khớp một phần', () => {
    const byAccented = searchItems(FIXTURE_ITEMS, 'Lời Nhắc');
    const byAscii = searchItems(FIXTURE_ITEMS, 'loi nhac');
    const byPartial = searchItems(FIXTURE_ITEMS, 'phu thuy');

    expect(byAccented.map((i) => i.id)).toContain('mortal-reminder');
    expect(byAscii.map((i) => i.id)).toContain('mortal-reminder');
    expect(byPartial.map((i) => i.id)).toContain('rabadon-deathcap');
  });

  it('tìm tướng không phân biệt hoa thường và trả mảng rỗng sạch khi không khớp', () => {
    expect(searchChampions(FIXTURE_CHAMPIONS, 'YASUO').map((c) => c.id)).toEqual(['yasuo']);
    expect(searchChampions(FIXTURE_CHAMPIONS, 'khong-ton-tai-xyz')).toEqual([]);
  });

  it('phát hiện chính xác ký tự tiếng Trung để chặn rò rỉ ra giao diện (Luật 2 / A6)', () => {
    expect(containsChineseCharacters('Garen - Sức Mạnh Của Demacia')).toBe(false);
    expect(containsChineseCharacters('盖伦')).toBe(true);
    expect(containsChineseCharacters('Garen 盖伦')).toBe(true);
  });

  it('kiểm định từ điển hợp lệ đạt chuẩn và từ chối ngay nếu lọt ký tự tiếng Trung hoặc thiếu tên Việt', () => {
    const cleanCheck = validateVietnameseDictionary(FIXTURE_DICTIONARY);
    expect(cleanCheck.valid).toBe(true);
    expect(cleanCheck.errorsVi).toHaveLength(0);

    const polluted = {
      ...FIXTURE_DICTIONARY,
      champions: [
        ...FIXTURE_DICTIONARY.champions,
        {
          ...FIXTURE_CHAMPIONS[0],
          id: 'bad-cn',
          nameVi: '盖伦',
        },
      ],
    };
    const badCheck = validateVietnameseDictionary(polluted);
    expect(badCheck.valid).toBe(false);
    expect(badCheck.errorsVi.length).toBeGreaterThan(0);
  });
});
