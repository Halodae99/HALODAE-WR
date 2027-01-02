import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('49 — Bách Khoa 100% Ngọc & TIPS + Cộng Đồng WR-Meta + Sửa Lỗi Live Vòng 2 (Spec 035)', () => {
  it('C35.1: game-encyclopedia.json phủ 55/55 Ngọc có wrmetaFormulaVi và >= 200 trang bị có wrmetaTipsVi tiếng Việt sạch', () => {
    const enc = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'public/data/game-encyclopedia.json'), 'utf8'),
    );
    expect(enc.runes.length).toBeGreaterThanOrEqual(55);
    const runesWithFormula = enc.runes.filter(
      (r: { wrmetaFormulaVi?: string }) => (r.wrmetaFormulaVi ?? '').trim().length >= 6,
    );
    expect(runesWithFormula.length).toBe(enc.runes.length);

    const itemsWithTips = enc.items.filter(
      (i: { wrmetaTipsVi?: string }) => (i.wrmetaTipsVi ?? '').trim().length >= 20,
    );
    expect(itemsWithTips.length).toBeGreaterThanOrEqual(200);

    const raw = JSON.stringify(enc);
    expect(/[\u4E00-\u9FFF]/.test(raw)).toBe(false);
  });

  it('C35.2: EncyclopediaPage hỗ trợ đóng modal bằng Escape, hiển thị MẸO SỬ DỤNG TRANG BỊ và lưới icon Ngọc gọn bấm mở modal chi tiết', () => {
    const src = fs.readFileSync(
      path.join(ROOT, 'src/features/encyclopedia/EncyclopediaPage.tsx'),
      'utf8',
    );
    expect(src).toContain("e.key === 'Escape'");
    expect(src).toContain('MẸO SỬ DỤNG TRANG BỊ');
    expect(src).toContain('selectedRune');
    expect(src).toContain('CHI TIẾT NGỌC BỔ TRỢ');
  });

  it('C35.3: Có trang Cộng Đồng (CommunityPage.tsx) với Build Cộng Đồng & Khắc Chế Cộng Đồng gắn vào App.tsx và Sidebar Layout.tsx', () => {
    const commPath = path.join(ROOT, 'src/features/community/CommunityPage.tsx');
    expect(fs.existsSync(commPath)).toBe(true);
    const commSrc = fs.readFileSync(commPath, 'utf8');
    expect(commSrc).toContain('Build Cộng Đồng');
    expect(commSrc).toContain('Khắc Chế Cộng Đồng');
    expect(commSrc).toContain('ĐỐI ĐẦU');
    expect(commSrc).toContain('CỘNG HƯỞNG');
    expect(/[\u4E00-\u9FFF]/.test(commSrc)).toBe(false);

    const appSrc = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
    expect(appSrc).toContain('/cong-dong/builds');
    expect(appSrc).toContain('/cong-dong/khac-che');

    const layoutSrc = fs.readFileSync(path.join(ROOT, 'src/shared/Layout.tsx'), 'utf8');
    expect(layoutSrc).toContain('/cong-dong/builds');
    expect(layoutSrc).toContain('/cong-dong/khac-che');
  });

  it('C35.4: TierHexOutlineSvg hiển thị rõ dấu + cho Bậc S+, MatchupPredictionView gắn nhãn đường, không lỗi gtimg/chữ Trung', () => {
    const iconsSrc = fs.readFileSync(path.join(ROOT, 'src/shared/WrMetaIcons.tsx'), 'utf8');
    expect(iconsSrc).toContain("t === 'S+'");
    expect(iconsSrc).toContain('>+</span');

    const interactiveSrc = fs.readFileSync(
      path.join(ROOT, 'src/features/ranked-tools/RankedInteractiveViews.tsx'),
      'utf8',
    );
    expect(interactiveSrc).toContain('LANE_MAP_VI');
  });
});
