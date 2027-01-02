import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('50 — Vòng 3: Đóng Sạch 5 Kẽ Hở Cuối Toàn Site (Spec 036)', () => {
  it('C36.1: public/assets/tiers/SP.svg vẽ trực tiếp dấu + để Bậc S+ khác hẳn Bậc S ở mọi trang', () => {
    const svg = fs.readFileSync(path.join(ROOT, 'public/assets/tiers/SP.svg'), 'utf8');
    expect(svg).toContain('id="s-plus-mark"');
  });

  it('C36.2: CommunityPage ghép đủ nguồn trang bị (coreItemIds + situationalItemIds) và Layout.tsx có breadcrumb chuẩn cho /cong-dong/*', () => {
    const commSrc = fs.readFileSync(
      path.join(ROOT, 'src/features/community/CommunityPage.tsx'),
      'utf8',
    );
    expect(commSrc).toContain('situationalItemIds');
    expect(commSrc).toContain('enchantId');

    const layoutSrc = fs.readFileSync(path.join(ROOT, 'src/shared/Layout.tsx'), 'utf8');
    expect(layoutSrc).toContain('BUILD CỘNG ĐỒNG');
    expect(layoutSrc).toContain('KHẮC CHẾ CỘNG ĐỒNG');
  });

  it('C36.3: RankedShared ChampPortrait có onError fallback về avatar tướng khi ảnh ngoài lỗi tải', () => {
    const sharedSrc = fs.readFileSync(
      path.join(ROOT, 'src/features/ranked-tools/RankedShared.tsx'),
      'utf8',
    );
    expect(sharedSrc).toContain('onError');
    expect(sharedSrc).toContain('imgError');
  });

  it('C36.4: public/data/champions/jax.json sạch các cụm tiếng Anh sót trong patchChanges và 0 chữ Trung', () => {
    const jax = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'public/data/champions/jax.json'), 'utf8'),
    );
    const patchText = JSON.stringify(jax.wrmeta.patchChanges ?? []);
    expect(patchText).not.toMatch(/\bMagic Resist\b/i);
    expect(patchText).not.toMatch(/\bPassive Sát thương\b/i);
    expect(patchText).not.toMatch(/\bActive Sát thương\b/i);
    expect(patchText).not.toMatch(/\bJump speed increased\b/i);
    expect(/[\u4E00-\u9FFF]/.test(patchText)).toBe(false);
  });
});
