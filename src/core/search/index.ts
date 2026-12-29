import type { Champion, DictionaryData, Item } from '../types/index.ts';

const CHINESE_CHAR_REGEX = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;

export function normalizeVietnamese(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export function containsChineseCharacters(text: string): boolean {
  return CHINESE_CHAR_REGEX.test(text);
}

export function searchChampions(champions: Champion[], query: string): Champion[] {
  const q = normalizeVietnamese(query);
  if (!q) return champions;

  return champions.filter((champ) => {
    const haystack = [champ.nameVi, champ.titleVi, champ.enSlug, champ.id]
      .map(normalizeVietnamese)
      .join(' ');
    return haystack.includes(q);
  });
}

export function searchItems(items: Item[], query: string): Item[] {
  const q = normalizeVietnamese(query);
  if (!q) return items;

  return items.filter((item) => {
    const haystack = [item.nameVi, item.statsSummaryVi, item.enSlug ?? '', item.id]
      .map(normalizeVietnamese)
      .join(' ');
    return haystack.includes(q);
  });
}

export interface DictionaryValidationResult {
  valid: boolean;
  errorsVi: string[];
}

export function validateVietnameseDictionary(
  dictionary: DictionaryData,
): DictionaryValidationResult {
  const errorsVi: string[] = [];

  for (const champ of dictionary.champions) {
    if (!champ.nameVi?.trim()) {
      errorsVi.push(`Tướng "${champ.id}" đang thiếu tên hiển thị tiếng Việt.`);
    }
    if (containsChineseCharacters(champ.nameVi) || containsChineseCharacters(champ.titleVi)) {
      errorsVi.push(`Tướng "${champ.id}" bị rò rỉ ký tự tiếng Trung ra tên hoặc danh hiệu.`);
    }
  }

  for (const item of dictionary.items) {
    if (!item.nameVi?.trim()) {
      errorsVi.push(`Trang bị "${item.id}" đang thiếu tên hiển thị tiếng Việt.`);
    }
    if (containsChineseCharacters(item.nameVi) || containsChineseCharacters(item.statsSummaryVi)) {
      errorsVi.push(`Trang bị "${item.id}" bị rò rỉ ký tự tiếng Trung.`);
    }
  }

  for (const rune of dictionary.runes) {
    if (!rune.nameVi?.trim()) {
      errorsVi.push(`Bảng ngọc "${rune.id}" đang thiếu tên tiếng Việt.`);
    }
    if (containsChineseCharacters(rune.nameVi) || containsChineseCharacters(rune.summaryVi)) {
      errorsVi.push(`Bảng ngọc "${rune.id}" bị rò rỉ ký tự tiếng Trung.`);
    }
  }

  for (const spell of dictionary.spells) {
    if (!spell.nameVi?.trim()) {
      errorsVi.push(`Phép bổ trợ "${spell.id}" đang thiếu tên tiếng Việt.`);
    }
    if (containsChineseCharacters(spell.nameVi) || containsChineseCharacters(spell.summaryVi)) {
      errorsVi.push(`Phép bổ trợ "${spell.id}" bị rò rỉ ký tự tiếng Trung.`);
    }
  }

  return {
    valid: errorsVi.length === 0,
    errorsVi,
  };
}
