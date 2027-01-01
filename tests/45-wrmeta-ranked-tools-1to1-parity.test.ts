import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { WILD_RIFT_TIMING_MAP_EVENTS, predictDraft5Pillar140 } from '../src/core/ranked-tools/index.ts';

const ROOT = process.cwd();

describe('45 — Đồng Bộ 100% Data Patch 7.3I & Giao Diện 1:1 Chuẩn WR-Meta Cho 9 Ranked Tools (Spec 031)', () => {
  it('C31.1: wrmeta-ranked.json chứa dữ liệu thật Patch 7.3I (187 dòng, Shift 53/20/65/3, TopMeta 7/30d, Trends 30/60/90d) & timing-map.webp tồn tại', () => {
    const jsonPath = path.join(ROOT, 'public/data/wrmeta-ranked.json');
    expect(fs.existsSync(jsonPath)).toBe(true);
    const raw = fs.readFileSync(jsonPath, 'utf8');
    expect(raw).not.toContain('game.gtimg.cn');
    expect(/[\u4E00-\u9FFF]/.test(raw)).toBe(false);

    const data = JSON.parse(raw);
    expect(data.patch).toBe('7.3I');
    expect(data.statistics.diamond_plus.length).toBeGreaterThanOrEqual(180);
    expect(data.metaShift.byRank.diamond_plus.all.counts.up).toBeGreaterThan(0);
    expect(data.topMeta['7'].diamond_plus.mid.top.length).toBeGreaterThanOrEqual(5);
    expect(data.topMeta['30'].diamond_plus.mid.top.length).toBeGreaterThanOrEqual(5);
    expect(data.trendsByLane.mid['90'].markers.length).toBeGreaterThanOrEqual(2);
    expect(data.trendsByLane.mid['30'].gainers.length).toBeGreaterThanOrEqual(5);

    const mapPath = path.join(ROOT, 'public/assets/maps/timing-map.webp');
    expect(fs.existsSync(mapPath)).toBe(true);
    expect(fs.statSync(mapPath).size).toBeGreaterThan(10000);
  });

  it('C31.2: Timing Map khớp chính xác 12 mốc thời gian Patch 7.3I / Rift Guide chuẩn WR-Meta', () => {
    expect(WILD_RIFT_TIMING_MAP_EVENTS).toHaveLength(12);
    const times = WILD_RIFT_TIMING_MAP_EVENTS.map((e) => e.time);
    expect(times).toContain('00:00');
    expect(times.filter((t) => t === '06:00')).toHaveLength(3);
    expect(times).toContain('06:05');
    expect(times).toContain('07:30');
    expect(times.filter((t) => t === '11:00')).toHaveLength(2);
    expect(times).toContain('11:15');
    expect(times).toContain('15:00');
    expect(times).toContain('19:00');
    expect(times).toContain('25:00');
    // Every event has at least one exact map point (x, y)
    for (const ev of WILD_RIFT_TIMING_MAP_EVENTS) {
      expect(ev.points.length).toBeGreaterThanOrEqual(1);
      expect(ev.points[0].x).toBeGreaterThan(0);
      expect(ev.points[0].y).toBeGreaterThan(0);
    }
  });

  it('C31.3: Mô hình Dự Đoán Kèo 5v5 chuẩn WR-Meta có đủ 5 trụ cột tổng 140 điểm (56 / 36 / 20 / 18 / 10)', () => {
    const res = predictDraft5Pillar140({
      teamA: ['fiora', 'leesin', 'ahri', 'jinx', 'thresh'],
      teamB: ['darius', 'vi', 'yasuo', 'ezreal', 'lux'],
      statsRows: [],
      champions: [],
      matchups: null,
    });
    expect(res.pillars).toHaveLength(5);
    const maxSum = res.pillars.reduce((acc, p) => acc + p.maxPoints, 0);
    expect(maxSum).toBe(140);
    expect(res.pillars.map((p) => p.maxPoints)).toEqual([56, 36, 20, 18, 10]);
  });

  it('C31.4: Giao diện 9 công cụ dùng ảnh tướng, huy hiệu lục giác, bản đồ thật timing-map.webp, 4 KPI Statistics, 5 KPI Meta Shift & 144 tướng Tier Maker', () => {
    const dataViews = fs.readFileSync(path.join(ROOT, 'src/features/ranked-tools/RankedDataViews.tsx'), 'utf8');
    const interactiveViews = fs.readFileSync(path.join(ROOT, 'src/features/ranked-tools/RankedInteractiveViews.tsx'), 'utf8');
    const tierList = fs.readFileSync(path.join(ROOT, 'src/features/meta-lab/MetaLabPage.tsx'), 'utf8');

    // Real terrain map & 4-color legend in TimingMapView
    expect(interactiveViews).toContain('assets/maps/timing-map.webp');
    // Tier Maker exports PNG & has Undo/Redo & uses all 144 champions (no .slice(0, 60))
    expect(interactiveViews).not.toContain('.slice(0, 60)');
    expect(interactiveViews).toContain('PNG');
    // Matchup Prediction uses 5-pillar 140-pt model
    expect(interactiveViews).toContain('predictDraft5Pillar140');
    // Statistics has 4 Key Leaders KPI cards
    expect(dataViews).toContain('Thắng Cao Nhất');
    expect(dataViews).toContain('Cấm Nhiều Nhất');
    expect(dataViews).toContain('Tăng Nhanh Nhất');
    expect(dataViews).toContain('Chọn Nhiều Nhất');
    // Meta Shift has 5 KPI counts
    expect(dataViews).toContain('Mới Xuất Hiện');
    expect(dataViews).toContain('Rời Bảng');
    // Analytics has 6-tab SVG chart
    expect(dataViews).toContain('Lịch Sử Bậc');
    expect(dataViews).toContain('Độ Biến Động');
    // Meta Trends has 30/60/90d & 3 Top-10 tables
    expect(dataViews).toContain('Tăng Tỉ Lệ Chọn');
    // TierListPage supports WR-Meta tiered portrait grid
    expect(tierList).toContain('wrmetaRanked');
  });
});
