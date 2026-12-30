import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const AHRI_PATH = path.resolve(ROOT_DIR, 'public/data/champions/ahri.json');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function readAhri(): ChampionDetailFile {
  return JSON.parse(fs.readFileSync(AHRI_PATH, 'utf-8')) as ChampionDetailFile;
}

describe('29 — Bê Nguyên Bản 100% Trang wr-meta.com/1-ahri.html + Phong Cách WR-Meta Tactical Dark (Spec 015)', () => {
  it('W1 & W2: Trang bị Ahri đủ TIPS khởi đầu/cốt lõi, công dụng từng món, đồ thay thế ⇄ ở ô 5 & 6; Bảng ngọc đủ 3 tầng công dụng + ngọc thay thế ⇄', () => {
    const raw = fs.readFileSync(AHRI_PATH, 'utf-8');
    expect(containsChineseCharacters(raw)).toBe(false);

    const ahri = readAhri();
    const wm = ahri.wrmeta;

    // W1: TIPS lên đồ & công dụng từng món + đồ thay thế
    expect((wm.itemStartTipVi ?? '').length).toBeGreaterThanOrEqual(60);
    expect((wm.itemCoreTipVi ?? '').length).toBeGreaterThanOrEqual(120);

    for (const it of wm.exampleFullBuild) {
      expect(
        Boolean(it.shortEffectVi || it.tipsVi || (it.statsVi && it.statsVi.length > 0)),
        `Thiếu công dụng/chỉ số cho món ${it.nameVi}`,
      ).toBe(true);
    }

    const zhonyaSlot = wm.exampleFullBuild.find((i) => i.nameEn.toLowerCase().includes('zhonya'));
    const voidSlot = wm.exampleFullBuild.find((i) => i.nameEn.toLowerCase().includes('void staff'));
    expect(zhonyaSlot?.alternatives?.length ?? 0).toBeGreaterThanOrEqual(4);
    expect(voidSlot?.alternatives?.length ?? 0).toBeGreaterThanOrEqual(2);
    for (const alt of [...(zhonyaSlot?.alternatives ?? []), ...(voidSlot?.alternatives ?? [])]) {
      expect((alt.tipsVi ?? '').length).toBeGreaterThanOrEqual(40);
    }

    // W2: Bảng ngọc 3 tầng công dụng + ngọc thay thế
    expect((wm.runeIntroVi ?? '').length).toBeGreaterThanOrEqual(100);
    expect(wm.runes.length).toBe(5);
    for (const rn of wm.runes) {
      expect((rn.shortTagVi ?? '').length).toBeGreaterThanOrEqual(5);
      expect((rn.shortDescVi ?? '').length).toBeGreaterThanOrEqual(20);
      expect((rn.detailDescVi ?? '').length).toBeGreaterThanOrEqual(20);
    }
    expect(wm.runes[0].alternatives?.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(wm.runes[4].alternatives?.length ?? 0).toBeGreaterThanOrEqual(2);
  });

  it('W3, W4, W5 & W6: 5 kỹ năng đúng cơ chế Tốc Chiến (hết lỗi PC "hạ 9 lính") + Mẹo + Video MP4, Kèo/Đồng minh đủ 8 tab counts, Đồ khắc chế có TIPS, Combo + Tips 3 phần + Điểm mạnh/yếu, 10 chỉ số DNA & 8 bản vá sạch tiếng Việt', () => {
    const ahri = readAhri();
    const wm = ahri.wrmeta;

    // W3: 5 chiêu Tốc Chiến thật + Mẹo + Poster/Video
    expect(wm.abilities.length).toBe(5);
    expect(wm.abilities[0].descriptionVi).not.toMatch(/hạ 9 lính/i);
    expect(wm.abilities[0].descriptionVi).toMatch(/3\s*(?:điểm\s*)?cộng dồn/i);
    for (const ab of wm.abilities) {
      expect(ab.tipsVi?.length ?? 0).toBeGreaterThanOrEqual(1);
      expect(ab.posterUrl ?? '').toMatch(/^https:\/\/wr-meta\.com\/uploads\/skill-cadr\//i);
      expect(ab.videoUrl ?? '').toMatch(/^https:\/\/wr-meta\.com\/uploads\/skills-video\/.+\.mp4$/i);
    }

    // W4: Kèo & Đồng minh đủ bộ đếm 8 tab + Đồ khắc chế có mô tả nhóm & công dụng từng món
    expect(wm.publicMatchups.counts).toEqual({
      minor: 7,
      even: 15,
      major: 14,
      extreme: 3,
      low: 3,
      ok: 3,
      strong: 7,
      ideal: 7,
    });
    expect(wm.publicMatchups.minorThreats.length).toBe(7);
    expect(wm.publicMatchups.evenMatchups.length).toBe(15);
    expect(wm.counterItemGroups.length).toBe(3);
    for (const grp of wm.counterItemGroups) {
      expect((grp.groupDescVi ?? '').length).toBeGreaterThanOrEqual(15);
      for (const it of grp.items) {
        expect(Boolean(it.shortEffectVi || it.passiveVi || it.tipsVi)).toBe(true);
      }
    }

    // W5: Combo + Tips 3 mục + Điểm mạnh & Điểm yếu WR-Meta
    expect(wm.combos?.length ?? 0).toBeGreaterThanOrEqual(1);
    expect(wm.combos![0].steps.length).toBeGreaterThanOrEqual(8);
    expect(wm.combos![0].detailVi.length).toBeGreaterThanOrEqual(50);

    expect(wm.tipsSections?.length ?? 0).toBe(3);
    for (const sec of wm.tipsSections!) {
      expect(sec.bulletsVi.length).toBeGreaterThanOrEqual(2);
    }
    expect(wm.strengthsVi?.length ?? 0).toBe(3);
    expect(wm.weaknessesVi?.length ?? 0).toBe(3);

    // W6: 10 chỉ số DNA + 8 bản vá sạch tiếng Việt (không sót câu tiếng Anh dài)
    expect(wm.dnaStats?.length ?? 0).toBe(10);
    expect(wm.patchChanges.length).toBe(8);
    for (const p of wm.patchChanges) {
      for (const sec of p.sections) {
        for (const line of sec.linesVi) {
          expect(line).not.toMatch(/Optimized the targeting logic|Damage of release the orb|Regeneration from takedowns/i);
        }
      }
    }
  });

  it('W7: Giao diện áp dụng phong cách WR-Meta Tactical Dark (#0a0e13, #34f5a1, #ff3b6b), có Video MP4 kỹ năng, có nút đổi ⇄, có ngăn gập phụ WRChina (Q1=B) và 0 chuỗi "0% AI"', () => {
    const buildSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
      'utf-8',
    );
    const guideSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf-8',
    );
    const counterSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionCounterAndSynergySection.tsx'),
      'utf-8',
    );
    const detailSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx'),
      'utf-8',
    );

    for (const src of [buildSrc, guideSrc, counterSrc, detailSrc]) {
      expect(src).not.toMatch(/0%\s*AI/i);
    }

    // Phong cách WR-Meta Tactical Dark + tương tác Video & đổi ⇄
    expect(buildSrc).toContain('#34f5a1');
    expect(buildSrc).toContain('<video');
    expect(buildSrc).toContain('alternatives');

    // Q1 = B: Tab 2 có phần chính WR-Meta (combos / tipsSections) + ngăn gập <details> cho WRChina Guida
    expect(guideSrc).toContain('tipsSections');
    expect(guideSrc).toContain('<details');
    expect(guideSrc).toContain('InlineSkillText');

    // Tab 3 có 2 cột MỐI ĐE DỌA (#ff3b6b) & SỰ CỘNG HỢP (#34f5a1) dạng thẻ lớn
    expect(counterSrc).toContain('#ff3b6b');
    expect(counterSrc).toContain('#34f5a1');
  });
});
