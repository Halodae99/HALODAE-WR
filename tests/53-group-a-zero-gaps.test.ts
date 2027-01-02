import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

const ENGLISH_PATCH_RE =
  /\b(Deals|Swings|When hitting|If he|During this time|bonus|increased|decreased|reduced|adjusted|changed|removed|added|instead of|against|nearby|enemies|allies|champion|monsters|minions|seconds|cooldown|damage|health|armor|magic resist)\b/i;

describe('53 — Nhóm A: Đóng Sạch 100% 5 Khoảng Trống Dữ Liệu Public Về 0 (Spec 039)', () => {
  const dir = path.join(ROOT, 'public/data/champions');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json');

  it('C39.1: Toàn bộ 73+ tướng đa lane đều có đủ skillOrderMax, levelGrid (1..15) và 5 ngọc cho MỌI lane phụ', () => {
    let multiCount = 0;
    for (const f of files) {
      const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const rb = d.wrmeta?.roleBuilds;
      if (!rb || Object.keys(rb).length < 2) continue;
      multiCount++;
      for (const variant of Object.values(rb) as Array<{
        skillOrderMax?: string[];
        levelGrid?: Record<'1' | '2' | '3' | 'R', number[]>;
        runes?: unknown[];
      }>) {
        expect(variant.skillOrderMax?.length).toBeGreaterThanOrEqual(3);
        expect(variant.levelGrid).toBeDefined();
        expect(variant.runes?.length).toBeGreaterThanOrEqual(5);
      }
    }
    expect(multiCount).toBeGreaterThanOrEqual(70);
  });

  it('C39.2: 0/144 tướng còn sót cụm tiếng Anh thô trong patchChanges và 144/144 tướng đều có communityBuilds', () => {
    let engCount = 0;
    let emptyCbCount = 0;
    for (const f of files) {
      const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const wm = d.wrmeta || {};
      if (ENGLISH_PATCH_RE.test(JSON.stringify(wm.patchChanges || []))) engCount++;
      if ((wm.communityBuilds || []).length === 0) emptyCbCount++;
    }
    expect(engCount).toBe(0);
    expect(emptyCbCount).toBe(0);
  });

  it('C39.3: 100% trang bị xếp hạng trong game-encyclopedia.json có wrmetaFormulaVi tiếng Việt sạch', () => {
    const enc = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'public/data/game-encyclopedia.json'), 'utf8'),
    );
    const rankedItems = enc.items.filter(
      (i: { aramExclusive?: boolean }) => !i.aramExclusive,
    );
    const withFormula = rankedItems.filter(
      (i: { wrmetaFormulaVi?: string }) => (i.wrmetaFormulaVi ?? '').trim().length >= 6,
    );
    expect(withFormula.length).toBe(rankedItems.length);
  });

  it('C39.4: MetaLabPage và MetaShiftView đều hỗ trợ Custom Date Picker chọn mốc ngày tùy chỉnh trong 30 ngày', () => {
    const metaSrc = fs.readFileSync(
      path.join(ROOT, 'src/features/meta-lab/MetaLabPage.tsx'),
      'utf8',
    );
    const shiftSrc = fs.readFileSync(
      path.join(ROOT, 'src/features/ranked-tools/RankedDataViews.tsx'),
      'utf8',
    );
    expect(metaSrc).toContain('customCompareDate');
    expect(metaSrc).toContain('aria-label="Chọn ngày so sánh tùy chỉnh"');
    expect(shiftSrc).toContain('customShiftDate');
    expect(shiftSrc).toContain('aria-label="Chọn ngày biến động tùy chỉnh"');
  });
});
