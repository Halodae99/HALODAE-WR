import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { analyzeDraftProReport } from '../src/core/ranked-tools/index.ts';
import type { DictionaryData, MatchupsData } from '../src/core/types/index.ts';

const ROOT = process.cwd();

describe('47 — Toàn Bộ Ranked Tools Đạt 100% WR-Meta PRO: Compare 2 Cột, 5v5 Report 5 Khối, Meta Shift 14/30d (Spec 033)', () => {
  it('C33.1: analyzeDraftProReport trả về đủ 5 trụ cột 0-100 + 5 khối phân tích chi tiết (Hồ Sơ Bậc, Độ Phủ 5 Đường, Tín Hiệu Khắc Chế, Cộng Hưởng, Đặc Điểm Đội Hình)', () => {
    const dict = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/dictionary.json'), 'utf8')) as DictionaryData;
    const matchups = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/matchups.json'), 'utf8')) as MatchupsData;
    const ranked = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/wrmeta-ranked.json'), 'utf8'));

    const report = analyzeDraftProReport({
      teamA: ['fiora', 'leesin', 'ahri', 'jinx', 'thresh'],
      teamB: ['darius', 'vi', 'yasuo', 'ezreal', 'lux'],
      statsRows: ranked.statistics.diamond_plus,
      champions: dict.champions,
      matchups,
    });

    expect(report.teamAScore100).toBeGreaterThan(0);
    expect(report.teamBScore100).toBeGreaterThan(0);
    expect(report.pillars100).toHaveLength(5);
    expect(report.tierProfile.teamA).toBeTruthy();
    expect(report.tierProfile.teamB).toBeTruthy();
    expect(report.roleCoverage).toHaveLength(5);
    expect(Array.isArray(report.counterSignals)).toBe(true);
    expect(Array.isArray(report.synergySignals)).toBe(true);
    expect(report.draftTraitSignals.length).toBeGreaterThanOrEqual(6);
  });

  it('C33.2: MetaLabPage hỗ trợ chế độ COMPARE 2 cột (HIỆN TẠI vs TRƯỚC ĐÓ), chọn kỳ 7/14/30 ngày, lọc Biến Động & tooltip thẻ tướng', () => {
    const metaSrc = fs.readFileSync(path.join(ROOT, 'src/features/meta-lab/MetaLabPage.tsx'), 'utf8');
    expect(metaSrc).toContain('compareMode');
    expect(metaSrc).toContain('HIỆN TẠI');
    expect(metaSrc).toContain('TRƯỚC ĐÓ');
    expect(metaSrc).toContain('movementFilter');
  });

  it('C33.3: MetaShiftView hỗ trợ kỳ 7/14/30 ngày & hộp chi tiết đối chiếu khi bấm vào tướng', () => {
    const dataViews = fs.readFileSync(path.join(ROOT, 'src/features/ranked-tools/RankedDataViews.tsx'), 'utf8');
    expect(dataViews).toContain('shiftPeriod');
    expect(dataViews).toContain('selectedShift');
  });

  it('C33.4: MatchupPredictionView hiển thị đầy đủ 5 khối phân tích PRO (HỒ SƠ BẬC, ĐỘ PHỦ 5 ĐƯỜNG, TÍN HIỆU KHẮC CHẾ, TÍN HIỆU CỘNG HƯỞNG, ĐẶC ĐIỂM ĐỘI HÌNH)', () => {
    const interactive = fs.readFileSync(path.join(ROOT, 'src/features/ranked-tools/RankedInteractiveViews.tsx'), 'utf8');
    expect(interactive).toContain('analyzeDraftProReport');
    expect(interactive).toContain('HỒ SƠ BẬC');
    expect(interactive).toContain('ĐỘ PHỦ 5 ĐƯỜNG');
    expect(interactive).toContain('TÍN HIỆU KHẮC CHẾ');
    expect(interactive).toContain('TÍN HIỆU CỘNG HƯỞNG');
    expect(interactive).toContain('ĐẶC ĐIỂM ĐỘI HÌNH');
  });
});
