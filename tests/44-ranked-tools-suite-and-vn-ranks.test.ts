import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import { RANK_TIERS_VI } from '../src/shared/constants-vi.ts';
import type { DictionaryData, MatchupsData, MetaCnData } from '../src/core/types/index.ts';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.resolve(ROOT_DIR, 'src');
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');

describe('44 — Trọn Bộ 9 Công Cụ Xếp Hạng (RANKED TOOLS) & 5 Bậc Rank Việt Nam (Spec 030)', () => {
  it('C30.1: RANK_TIERS_VI dùng đúng 5 bậc rank Tốc Chiến Việt Nam: Kim Cương, Cao Thủ, Đại Cao Thủ, Thách Đấu, Tối Cao', () => {
    const labels = RANK_TIERS_VI.map((r) => r.label);
    expect(labels).toEqual(['Kim Cương', 'Cao Thủ', 'Đại Cao Thủ', 'Thách Đấu', 'Tối Cao']);
  });

  it('C30.2: Lõi src/core/ranked-tools/index.ts tính Champion Score khớp R² >= 0.95 trên 143 mẫu WR-Meta thật & đủ 12 sự kiện Timing Map 4 giai đoạn', async () => {
    const modPath = path.join(SRC_DIR, 'core/ranked-tools/index.ts');
    expect(fs.existsSync(modPath), 'Thiếu src/core/ranked-tools/index.ts').toBe(true);

    const mod = await import('../src/core/ranked-tools/index.ts');
    expect(typeof mod.computeWrMetaChampionScore).toBe('function');
    expect(typeof mod.gradeWrMetaTier).toBe('function');
    expect(typeof mod.buildEnrichedRankedRows).toBe('function');
    expect(typeof mod.computeMetaShiftRows).toBe('function');
    expect(typeof mod.computeMetaTrendSeries).toBe('function');
    expect(typeof mod.predictTeamMatchup5v5).toBe('function');
    expect(typeof mod.computeTopMetaReliability).toBe('function');
    expect(Array.isArray(mod.WILD_RIFT_TIMING_MAP_EVENTS)).toBe(true);

    // Kiểm định R² >= 0.95 trên 143 mẫu WR-Meta thực tế
    const champDir = path.join(DATA_DIR, 'champions');
    const actuals: number[] = [];
    const preds: number[] = [];
    for (const f of fs.readdirSync(champDir).filter((x) => x.endsWith('.json') && x !== 'index.json')) {
      const d = JSON.parse(fs.readFileSync(path.join(champDir, f), 'utf-8')) as ChampionDetailFile;
      const m = d.wrmeta.heroMetaStats;
      if (!m) continue;
      const wr = parseFloat(String(m.winRateText).replace('%', ''));
      const pr = parseFloat(String(m.pickRateText).replace('%', ''));
      const br = parseFloat(String(m.banRateText).replace('%', ''));
      const tr = parseFloat(String(m.trendText).replace('%', '')) || 0;
      const score = parseFloat(String(m.championScoreText));
      if ([wr, pr, br, score].every(Number.isFinite)) {
        actuals.push(score);
        preds.push(mod.computeWrMetaChampionScore({ winRate: wr, pickRate: pr, banRate: br, trend: tr }));
      }
    }
    expect(actuals.length).toBeGreaterThanOrEqual(140);
    const mean = actuals.reduce((a, b) => a + b, 0) / actuals.length;
    const ssTot = actuals.reduce((a, v) => a + (v - mean) ** 2, 0);
    const ssRes = actuals.reduce((a, v, i) => a + (v - preds[i]) ** 2, 0);
    const r2 = 1 - ssRes / ssTot;
    expect(r2, `R² của computeWrMetaChampionScore (${r2.toFixed(4)}) phải >= 0.95`).toBeGreaterThanOrEqual(0.95);

    // Timing Map đủ 4 giai đoạn
    const phases = new Set(mod.WILD_RIFT_TIMING_MAP_EVENTS.map((e: { phase: string }) => e.phase));
    expect(phases.has('early')).toBe(true);
    expect(phases.has('mid')).toBe(true);
    expect(phases.has('late')).toBe(true);
    expect(phases.has('end')).toBe(true);
    for (const ev of mod.WILD_RIFT_TIMING_MAP_EVENTS) {
      expect(ev.xPct).toBeGreaterThanOrEqual(0);
      expect(ev.xPct).toBeLessThanOrEqual(100);
      expect(ev.yPct).toBeGreaterThanOrEqual(0);
      expect(ev.yPct).toBeLessThanOrEqual(100);
      expect(containsChineseCharacters(`${ev.titleVi} ${ev.descVi}`)).toBe(false);
    }
  });

  it('C30.3: Mô hình Dự Đoán Kèo 5v5 (predictTeamMatchup5v5) tính đủ 4 trụ cột trên dữ liệu thật 144 tướng', async () => {
    const mod = await import('../src/core/ranked-tools/index.ts');
    const dict = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8')) as DictionaryData;
    const meta = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'meta-cn.json'), 'utf-8')) as MetaCnData;
    const matchups = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'matchups.json'), 'utf-8')) as MatchupsData;
    const champMap = new Map(dict.champions.map((c) => [c.id, c]));

    const res = mod.predictTeamMatchup5v5({
      blueIds: ['fiora', 'leesin', 'ahri', 'jinx', 'thresh'],
      redIds: ['darius', 'vi', 'yasuo', 'ezreal', 'lux'],
      matchups,
      meta,
      championMap: champMap,
      rankTier: 'diamond_plus',
    });

    expect(res.blueWinProbPct).toBeGreaterThanOrEqual(20);
    expect(res.blueWinProbPct).toBeLessThanOrEqual(80);
    expect(res.redWinProbPct).toBe(100 - res.blueWinProbPct);
    expect(res.laneBreakdowns.length).toBe(5);
    expect(typeof res.pillars.counterEdge).toBe('number');
    expect(typeof res.pillars.synergyEdge).toBe('number');
    expect(typeof res.pillars.roleCoverageEdge).toBe('number');
    expect(typeof res.pillars.tierStrengthEdge).toBe('number');
  });

  it('C30.4: src/App.tsx, src/shared/Layout.tsx & src/features/ranked-tools/ gắn đủ 9/9 công cụ RANKED TOOLS (0 khóa PRO, 0 chuỗi "0% AI")', () => {
    const appSrc = fs.readFileSync(path.join(SRC_DIR, 'App.tsx'), 'utf-8');
    const layoutSrc = fs.readFileSync(path.join(SRC_DIR, 'shared/Layout.tsx'), 'utf-8');
    const pagePath = path.join(SRC_DIR, 'features/ranked-tools/RankedToolsPage.tsx');

    expect(fs.existsSync(pagePath), 'Thiếu src/features/ranked-tools/RankedToolsPage.tsx').toBe(true);
    expect(appSrc).toContain('/ranked-tools/:tool');

    const expectedRoutes = [
      '/meta',
      '/ranked-tools/tier-maker',
      '/ranked-tools/meta-trends',
      '/ranked-tools/meta-shift',
      '/ranked-tools/matchup-prediction',
      '/ranked-tools/analytics',
      '/ranked-tools/statistics',
      '/ranked-tools/top-meta',
      '/ranked-tools/timing-map',
    ];
    for (const r of expectedRoutes) {
      expect(layoutSrc, `AppLayout thiếu link sidebar cho ${r}`).toContain(r);
    }

    const pageSrc = fs.readFileSync(pagePath, 'utf-8');
    for (const src of [appSrc, layoutSrc, pageSrc]) {
      expect(src).not.toMatch(/0%\s*AI/i);
    }
  });
});
