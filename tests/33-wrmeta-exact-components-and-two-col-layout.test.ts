import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_DIR, relPath), 'utf-8');
}

describe('33 — Khớp Chi Tiết 8 Ảnh Đối Chiếu WR-Meta: Sidebar Thu Gọn + 6 Vai Trò, Hero Lục Giác Rỗng, Bố Cục 2 Cột & Bảng Skill Kín Ô (Spec 019)', () => {
  it('C19.1: WrMetaIcons.tsx đủ 6 icon vai trò & 5 icon đường; Layout.tsx có Mini Sidebar từ md: (768px+), nút thu gọn & menu con 6 vai trò đồng bộ ChampionCatalogPage', () => {
    const iconsPath = path.join(SRC_DIR, 'shared/WrMetaIcons.tsx');
    expect(fs.existsSync(iconsPath)).toBe(true);
    const iconsSrc = readSrc('shared/WrMetaIcons.tsx');
    expect(iconsSrc).toContain('RoleIconSvg');
    expect(iconsSrc).toContain('LaneIconSvg');
    expect(iconsSrc).toContain('TierHexOutlineSvg');

    const layoutSrc = readSrc('shared/Layout.tsx');
    expect(layoutSrc).toContain('RoleIconSvg');
    expect(layoutSrc).toContain('sidebarCollapsed');
    expect(layoutSrc).toContain('md:flex');
    for (const roleLabel of ['Sát Thủ', 'Đấu Sĩ', 'Pháp Sư', 'Xạ Thủ', 'Hỗ Trợ', 'Đỡ Đòn']) {
      expect(layoutSrc, `Sidebar thiếu vai trò ${roleLabel}`).toContain(roleLabel);
    }
    expect(layoutSrc).toContain('/tuong?role=');

    const catalogSrc = readSrc('features/champion-guide/ChampionCatalogPage.tsx');
    expect(catalogSrc).toContain('useSearchParams');
    expect(catalogSrc).toMatch(/searchParams\.get\(['"]role['"]\)/);
  });

  it('C19.2: Hero Header có RoleIconSvg trước tên, mô tả chuẩn WR-Meta, TierHexOutlineSvg viền rỗng, 6 KPI 1 hàng (md:grid-cols-6) khi chia đôi & thanh 5 đường dưới Hero', () => {
    const detailSrc = readSrc('features/champion-guide/ChampionDetailPage.tsx');
    expect(detailSrc).toContain('RoleIconSvg');
    expect(detailSrc).toContain('LaneIconSvg');
    expect(detailSrc).toContain('TierHexOutlineSvg');
    expect(detailSrc).toContain('Liên Minh Huyền Thoại: Tốc Chiến');
    expect(detailSrc).toContain('md:grid-cols-6');
    expect(detailSrc).toContain('wrm2-community-builds');
    expect(detailSrc).not.toMatch(/0%\s*AI/i);
  });

  it('C19.3: Bố cục Desktop 2 cột song song (xl:grid-cols-12), góc vát .wrm2-bevel & bảng cộng skill kéo dài kín 100% ô (grid-cols-[48px_repeat(15,minmax(0,1fr))])', () => {
    const cssSrc = readSrc('index.css');
    expect(cssSrc).toContain('.wrm2-bevel');

    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    expect(buildSrc).toContain('xl:grid-cols-12');
    expect(buildSrc).toContain('xl:col-span-6');
    expect(buildSrc).toContain('wrm2-bevel');
    expect(buildSrc).toContain('grid-cols-[48px_repeat(15,minmax(0,1fr))]');
    // Bỏ badge #1..#6 che góc icon trong Lộ trình 6 món
    expect(buildSrc).not.toContain('badgeText={`#${i + 1}`}');
    expect(buildSrc).not.toMatch(/0%\s*AI/i);
  });

  it('C19.4: Khối Bộ Trang Bị Cộng Đồng chuẩn header lưới 24px & đủ 4 nhóm ngang (Trang Bị Đầy Đủ, 5 vòng tròn Bảng Ngọc, 2 Phép Bổ Trợ, 3 Ưu Tiên Kỹ Năng)', () => {
    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    expect(buildSrc).toContain('id="wrm2-community-builds"');
    expect(buildSrc).toContain('HƯỚNG DẪN TƯỚNG / BỘ TRANG BỊ CỘNG ĐỒNG');
    expect(buildSrc).toContain('TRANG BỊ ĐẦY ĐỦ');
    expect(buildSrc).toContain('BẢNG NGỌC');
    expect(buildSrc).toContain('PHÉP BỔ TRỢ');
    expect(buildSrc).toContain('ƯU TIÊN KỸ NĂNG');
  });
});
