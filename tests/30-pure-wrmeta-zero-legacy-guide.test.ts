import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const AHRI_PATH = path.resolve(ROOT_DIR, 'public/data/champions/ahri.json');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_DIR, relPath), 'utf-8');
}

function readAhri(): ChampionDetailFile {
  return JSON.parse(fs.readFileSync(AHRI_PATH, 'utf-8')) as ChampionDetailFile;
}

describe('30 — Dọn Sạch 100% Thông Tin Cũ Tự Làm & Bê Y Hệt Cấu Trúc WR-Meta (Spec 016)', () => {
  it('P1–P4: Trang hướng dẫn tướng xóa sạch 100% khối cũ tự làm (ChampionFullStatsPanel, Giáo Án Độc Lạ, Ghi Chú Cá Nhân, Công thức mảnh ghép kho cũ)', () => {
    const detailSrc = readSrc('features/champion-guide/ChampionDetailPage.tsx');
    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    const guideSrc = readSrc('features/champion-guide/ChampionGameplayGuideSection.tsx');
    const counterSrc = readSrc('features/champion-guide/ChampionCounterAndSynergySection.tsx');

    // P1 & P2 & P4: Không còn khối LoL Wiki cũ, Giáo Án Độc Lạ, nút/nhãn tự đặt
    expect(detailSrc).not.toContain('ChampionFullStatsPanel');
    expect(detailSrc).not.toContain('Hay Nhưng Độc Lạ');
    expect(detailSrc).not.toContain('showOffForm');
    expect(detailSrc).not.toContain('handleCreateOffMeta');
    expect(detailSrc).not.toContain('Đưa sang Trợ lý Trong Trận');
    expect(detailSrc).not.toContain('Đủ 10/10 mục WR-Meta');

    // P3: Không còn hộp Ghi Chú Cá Nhân tự làm
    expect(guideSrc).not.toContain('Ghi Chú Cá Nhân');
    expect(guideSrc).not.toContain('Viết / Sửa ghi chú');
    expect(guideSrc).not.toContain('Khôi phục gốc');

    // P4: Không còn hộp Công thức mảnh ghép trộn từ kho encyclopedia cũ
    expect(buildSrc).not.toContain('Công thức mảnh ghép');
    expect(buildSrc).not.toContain('resolveEquippedItemTooltipData');
    expect(counterSrc).not.toContain('Mảnh ghép (+');
    expect(counterSrc).not.toContain('resolveEquippedItemTooltipData');
  });

  it('P5 & P6: Hero Header chuẩn WR-Meta (heroSplashUrl + 5 kỹ năng nhanh) và thanh 8 tab ngang đúng thứ tự wr-meta.com/1-ahri.html', () => {
    const detailSrc = readSrc('features/champion-guide/ChampionDetailPage.tsx');
    expect(detailSrc).toContain('heroSplashUrl');

    // Đủ 8 tab công khai y hệt wr-meta.com/1-ahri.html
    for (const tabKey of [
      "'build'",
      "'dna'",
      "'patch'",
      "'counters'",
      "'counter-items'",
      "'combo'",
      "'tips'",
      "'con'",
    ]) {
      expect(detailSrc, `Thiếu tab WR-Meta ${tabKey} trong ChampionDetailPage.tsx`).toContain(tabKey);
    }

    const ahri = readAhri();
    expect(ahri.wrmeta.heroSplashUrl ?? '').toMatch(/^https:\/\/wr-meta\.com\/uploads\//i);
    expect((ahri.wrmeta.wrmetaPatchLabel ?? '').trim().length).toBeGreaterThanOrEqual(2);
    expect(ahri.wrmeta.communityBuilds.length).toBeGreaterThanOrEqual(1);
    expect(ahri.wrmeta.communityBuilds[0].titleVi).not.toContain('Bộ trang bị cộng đồng WR-Meta #1');
  });

  it('P7 & P8: Dữ liệu đồ Ahri sạch 100% lỗi kho cũ & vỏ web (Layout, ChampionCatalogPage) đồng bộ WR-Meta Tactical Dark sạch chữ cũ', () => {
    const ahriRaw = fs.readFileSync(AHRI_PATH, 'utf-8');
    expect(containsChineseCharacters(ahriRaw)).toBe(false);
    // Hết lỗi bug "0 Tốc Độ Di Chuyển" từ encyclopedia cũ
    expect(ahriRaw).not.toContain('cho 0 Tốc Độ Di Chuyển');

    const ahri = readAhri();
    const voidStaff = ahri.wrmeta.exampleFullBuild.find((i) =>
      i.nameEn.toLowerCase().includes('void staff'),
    );
    expect(voidStaff).toBeDefined();
    expect(voidStaff?.passiveVi ?? '').not.toContain('35% Kháng Phép');

    const zhonyaSlot = ahri.wrmeta.exampleFullBuild.find((i) =>
      i.nameEn.toLowerCase().includes('zhonya'),
    );
    const rocketbelt = zhonyaSlot?.alternatives?.find((a) =>
      a.nameEn.toLowerCase().includes('hextech'),
    );
    expect(rocketbelt).toBeDefined();
    expect(rocketbelt?.cost).not.toBe(500);

    const stormsurge = ahri.wrmeta.communityBuilds[0]?.fullBuild.find((i) =>
      i.nameEn.toLowerCase().includes('stormsurge'),
    );
    expect(stormsurge).toBeDefined();
    expect(Boolean(stormsurge?.shortEffectVi || stormsurge?.tipsVi)).toBe(true);

    // P8: Layout & ChampionCatalogPage chuyển WR-Meta Tactical Dark + xóa chữ cũ tự đặt
    const layoutSrc = readSrc('shared/Layout.tsx');
    const catalogSrc = readSrc('features/champion-guide/ChampionCatalogPage.tsx');
    for (const [name, src] of [
      ['Layout.tsx', layoutSrc],
      ['ChampionCatalogPage.tsx', catalogSrc],
    ] as const) {
      expect(src, `${name} vẫn còn chuỗi "0% AI"`).not.toMatch(/0%\s*AI/i);
      expect(src, `${name} vẫn còn chữ cũ "Dạy Chơi 30 Giây"`).not.toContain('Dạy Chơi 30 Giây');
      expect(src, `${name} vẫn còn chữ cũ "dạy chơi 30 giây"`).not.toContain('dạy chơi 30 giây');
      expect(src, `${name} vẫn còn chữ cũ "phân tích 3 nguồn"`).not.toContain('phân tích 3 nguồn');
      expect(src, `${name} chưa dùng nền WR-Meta #0a0e13`).toContain('#0a0e13');
      expect(src, `${name} chưa dùng màu nhấn WR-Meta #34f5a1`).toContain('#34f5a1');
    }
    expect(layoutSrc).not.toContain('Nghiên cứu sâu Meta');
    expect(catalogSrc).not.toContain('Đã ghi chú');
  });
});
