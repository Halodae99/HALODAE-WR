import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { GameEncyclopediaData, WrMetaItemCategory } from '../src/core/types/encyclopedia.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

const ALL_10_WRMETA_CATEGORIES: WrMetaItemCategory[] = [
  'fighter',
  'assassin',
  'marksman',
  'magic',
  'defense',
  'support',
  'boots_t2',
  'boots_t3',
  'mid_tier',
  'basic',
];

describe('43 — Nâng Cấp Toàn Diện Bách Khoa (#/bach-khoa) Chuẩn wr-meta.com/items/ (Spec 029)', () => {
  it('C29.1: game-encyclopedia.json có 0 URL game.gtimg.cn toàn file (cả Ranked + ARAM + Runes + Spells + Trinkets), 0 chữ Trung, 0 món đã xóa, đủ 7 Giày T3 & 3 Phụ Kiện (trinkets) tiếng Việt', () => {
    const raw = fs.readFileSync(path.join(DATA_DIR, 'game-encyclopedia.json'), 'utf-8');
    expect(raw, 'game-encyclopedia.json vẫn còn URL game.gtimg.cn bị chặn ORB').not.toContain(
      'game.gtimg.cn',
    );
    expect(containsChineseCharacters(raw), 'game-encyclopedia.json còn chữ Trung Quốc').toBe(false);
    expect(raw, 'Không được chứa món đã xóa Vương Miện Hậu Vương Tan Vỡ').not.toMatch(
      /Vương Miện Hậu Vương Tan Vỡ|Crown of the Shattered Queen/i,
    );

    const enc = JSON.parse(raw) as GameEncyclopediaData;
    const wrmetaItemIcons = enc.items.filter((i) => i.iconUrl.includes('wr-meta.com/uploads/')).length;
    const wrmetaRuneIcons = enc.runes.filter((r) => r.iconUrl.includes('wr-meta.com/uploads/')).length;
    const wrmetaSpellIcons = enc.spells.filter((s) => s.iconUrl.includes('wr-meta.com/uploads/')).length;

    expect(wrmetaItemIcons, 'Đa số trang bị phải đồng bộ ảnh .avif/.webp gốc WR-Meta').toBeGreaterThanOrEqual(150);
    expect(wrmetaRuneIcons, 'Ngọc bổ trợ phải đồng bộ ảnh .avif gốc WR-Meta').toBeGreaterThanOrEqual(45);
    expect(wrmetaSpellIcons, 'Phép bổ trợ phải đồng bộ ảnh .avif gốc WR-Meta').toBeGreaterThanOrEqual(8);

    const bootsT3 = enc.items.filter((i) => i.wrmetaCategory === 'boots_t3');
    expect(bootsT3.length, 'Phải có đủ 7 đôi Giày Bậc 3 (T3) chuẩn wr-meta.com/items/').toBeGreaterThanOrEqual(7);

    const trinkets = enc.trinkets ?? [];
    expect(trinkets.length, 'Phải có đủ 3 Phụ Kiện (trinkets) chuẩn wr-meta.com/items/').toBe(3);
    for (const tr of trinkets) {
      expect(tr.nameVi.trim().length).toBeGreaterThanOrEqual(4);
      expect(tr.iconUrl).toMatch(/^https:\/\/wr-meta\.com\/uploads\//);
      expect(tr.cooldownVi.trim().length).toBeGreaterThanOrEqual(2);
      expect(tr.descriptionVi.trim().length).toBeGreaterThanOrEqual(20);
      expect(containsChineseCharacters(tr.descriptionVi)).toBe(false);
    }
  });

  it('C29.2: Trang bị Xếp Hạng gắn đủ 10 nhóm wrmetaCategory chuẩn wr-meta.com/items/ (fighter, assassin, marksman, magic, defense, support, boots_t2, boots_t3, mid_tier, basic)', () => {
    const enc = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'game-encyclopedia.json'), 'utf-8'),
    ) as GameEncyclopediaData;

    const counts: Record<string, number> = {};
    for (const it of enc.items) {
      if (it.wrmetaCategory) {
        counts[it.wrmetaCategory] = (counts[it.wrmetaCategory] ?? 0) + 1;
      }
    }

    for (const cat of ALL_10_WRMETA_CATEGORIES) {
      expect(
        counts[cat] ?? 0,
        `Nhóm WR-Meta "${cat}" trong game-encyclopedia.json chưa có trang bị nào`,
      ).toBeGreaterThanOrEqual(5);
    }
  });

  it('C29.3: EncyclopediaPage.tsx có đủ Tab Phụ Kiện (trinkets), 10 nhóm trang bị WR-Meta, 5 nhóm nhánh ngọc kèm RuneTreeIconSvg, chi tiết dùng RichSkillText, giữ nguyên ARAM & cây ghép đồ, 0 chuỗi "0% AI"', () => {
    const src = fs.readFileSync(
      path.join(SRC_DIR, 'features/encyclopedia/EncyclopediaPage.tsx'),
      'utf-8',
    );
    expect(src).not.toMatch(/0%\s*AI/i);
    expect(src, 'EncyclopediaPage phải có tab Phụ Kiện (trinkets)').toContain('trinkets');
    expect(src, 'EncyclopediaPage phải hiển thị nhóm Giày Bậc 3 (boots_t3)').toContain('boots_t3');
    expect(src, 'EncyclopediaPage phải dùng RuneTreeIconSvg cho 5 nhánh ngọc chuẩn WR-Meta').toContain(
      'RuneTreeIconSvg',
    );
    expect(src, 'EncyclopediaPage phải dùng RichSkillText gắn 13 icon chỉ số .webp & tô màu hiệu ứng').toContain(
      'RichSkillText',
    );
    expect(src, 'EncyclopediaPage phải giữ chế độ lọc ARAM').toContain('aram');
    expect(src, 'EncyclopediaPage phải giữ cây công thức mảnh ghép buildFrom/buildInto').toContain(
      'buildFrom',
    );
  });
});
