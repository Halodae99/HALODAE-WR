import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

describe('46 — Thông Số Thật Trang Bị & Ngọc 7.3i, Đủ 8 Nhóm Khắc Chế/Cộng Hợp & Chân Trang Hướng Dẫn Đọc (Spec 032)', () => {
  it('C32.1: game-encyclopedia.json cập nhật giá & chỉ số chuẩn WR-Meta 7.3i (Búa Rìu Sát Thần 3300g/+425 Máu, Sốc Điện có công thức 60-210) và EncyclopediaPage hiển thị wrmetaFormulaVi', () => {
    const enc = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/game-encyclopedia.json'), 'utf8'));
    const divine = enc.items.find((i: { itemId: string }) => i.itemId === 'divine-sunderer');
    expect(divine).toBeTruthy();
    expect(divine.cost).toBe(3300);
    expect(divine.statsSummaryVi).toContain('+425');
    expect(divine.wrmetaFormulaVi).toContain('10%');

    const electrocute = enc.runes.find((r: { id: string }) => r.id === 'electrocute');
    expect(electrocute).toBeTruthy();
    expect(electrocute.wrmetaFormulaVi).toContain('60-210');

    const encPage = fs.readFileSync(path.join(ROOT, 'src/features/encyclopedia/EncyclopediaPage.tsx'), 'utf8');
    expect(encPage).toContain('wrmetaFormulaVi');
  });

  it('C32.2: ChampionCounterAndSynergySection mở đủ 8 nhóm Khắc Chế & Cộng Hợp (0 màn hình khóa PRO) dùng dữ liệu matchups 144 tướng', () => {
    const counterSrc = fs.readFileSync(
      path.join(ROOT, 'src/features/champion-guide/ChampionCounterAndSynergySection.tsx'),
      'utf8',
    );
    expect(counterSrc).not.toContain('const activeThreatIsPro = threatTab === \'major\'');
    expect(counterSrc).not.toContain('const activeSynIsPro = synergyTab === \'strong\'');
    expect(counterSrc).toContain('matchups');
  });

  it('C32.3: RankedToolFooterGuide có đủ 8 trang hướng dẫn 4 bước (01–04) Tiếng Việt và gắn vào MetaLabPage + RankedToolsPage', () => {
    const footerPath = path.join(ROOT, 'src/features/ranked-tools/RankedToolFooterGuide.tsx');
    expect(fs.existsSync(footerPath)).toBe(true);
    const footerSrc = fs.readFileSync(footerPath, 'utf8');
    for (const k of ['meta', 'meta-trends', 'meta-shift', 'matchup-prediction', 'analytics', 'statistics', 'top-meta', 'timing-map']) {
      expect(footerSrc).toContain(k);
    }
    expect(/[\u4E00-\u9FFF]/.test(footerSrc)).toBe(false);

    const rankedPage = fs.readFileSync(path.join(ROOT, 'src/features/ranked-tools/RankedToolsPage.tsx'), 'utf8');
    const metaPage = fs.readFileSync(path.join(ROOT, 'src/features/meta-lab/MetaLabPage.tsx'), 'utf8');
    expect(rankedPage).toContain('RankedToolFooterGuide');
    expect(metaPage).toContain('RankedToolFooterGuide');
  });
});
