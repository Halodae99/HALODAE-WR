import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('48 — Hướng Dẫn Tướng Chuẩn WR-Meta PRO 11 Tab & Hero Tương Tác (Spec 034)', () => {
  it('C34.1: ChampionDetailPage có đủ 11 tab chuẩn WR-Meta PRO, in-page Role Switcher, dropdown 5 bậc rank Việt và modal 6 chỉ số Hero', () => {
    const src = fs.readFileSync(
      path.join(ROOT, 'src/features/champion-guide/ChampionDetailPage.tsx'),
      'utf8',
    );
    // 11 tabs including 3 new PRO tabs
    expect(src).toContain("'game-plan'");
    expect(src).toContain("'power-spikes'");
    expect(src).toContain("'jungle-path'");
    expect(src).toContain('Kế Hoạch');
    expect(src).toContain('Bùng Nổ');
    expect(src).toContain('Vòng Rừng');

    // Live 5 Vietnamese rank brackets dropdown + in-page role switch
    expect(src).toContain('selectedRank');
    expect(src).toContain('selectedLane');
    expect(src).toContain('aria-label="Chọn bậc xếp hạng"');
    expect(src).toContain('aria-label="Chọn đường của tướng"');

    // 6 clickable Hero stat modals (7-day sparkline & Champion Score explanation)
    expect(src).toContain('heroStatModal');
    expect(src).toContain('LỊCH SỬ 7 NGÀY');
    expect(src).toContain('Độ tin cậy');
    expect(src).toContain('Tín hiệu');
  });

  it('C34.2: Tab Bản Vá tích hợp biểu đồ hiệu suất WR/PR/BR kèm 6 mốc bản vá 7.3B → 7.3I', () => {
    const proTabsPath = path.join(ROOT, 'src/features/champion-guide/ChampionProGuideTabs.tsx');
    expect(fs.existsSync(proTabsPath)).toBe(true);
    const proSrc = fs.readFileSync(proTabsPath, 'utf8');
    expect(proSrc).toContain('PatchPerformanceChart');
    expect(proSrc).toContain('7.3B');
    expect(proSrc).toContain('7.3D');
    expect(proSrc).toContain('7.3F');
    expect(proSrc).toContain('7.3G');
    expect(proSrc).toContain('7.3H');
    expect(proSrc).toContain('7.3I');
    expect(proSrc).toContain('TỈ LỆ THẮNG');
    expect(proSrc).toContain('TỈ LỆ CHỌN');
    expect(proSrc).toContain('TỈ LỆ CẤM');
  });

  it('C34.3: Tab Combo nâng cấp 4 khung gập (accordion) theo độ khó RẤT KHÓ / KHÓ / TRUNG BÌNH / DỄ', () => {
    const src = fs.readFileSync(
      path.join(ROOT, 'src/features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf8',
    );
    expect(src).toContain('RẤT KHÓ');
    expect(src).toContain('KHÓ');
    expect(src).toContain('TRUNG BÌNH');
    expect(src).toContain('DỄ');
    expect(src).toContain('openDifficulties');
  });

  it('C34.4: ChampionProGuideTabs cung cấp đủ 3 tab PRO (Game Plan, Power Spikes, Jungle Path 3 tuyến + bản đồ timing-map.webp) không chữ Trung / không gtimg', () => {
    const proTabsPath = path.join(ROOT, 'src/features/champion-guide/ChampionProGuideTabs.tsx');
    const proSrc = fs.readFileSync(proTabsPath, 'utf8');
    expect(proSrc).toContain('GamePlanTabView');
    expect(proSrc).toContain('PowerSpikesTabView');
    expect(proSrc).toContain('JunglePathTabView');
    expect(proSrc).toContain('ĐẦU TRẬN');
    expect(proSrc).toContain('GIỮA TRẬN');
    expect(proSrc).toContain('CUỐI TRẬN');
    expect(proSrc).toContain('ROUTE 01');
    expect(proSrc).toContain('ROUTE 02');
    expect(proSrc).toContain('ROUTE 03');
    expect(proSrc).toContain('timing-map.webp');
    expect(proSrc).toContain('GANK');
    expect(/[\u4E00-\u9FFF]/.test(proSrc)).toBe(false);
    expect(proSrc).not.toContain('game.gtimg.cn');
  });
});
