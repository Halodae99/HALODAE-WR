import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.resolve(ROOT_DIR, 'src');
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');

const SAMPLE_5_CHAMPIONS = ['ahri', 'fiora', 'jinx', 'leesin', 'thresh'] as const;

function readText(absPath: string): string {
  return fs.readFileSync(absPath, 'utf-8');
}

function readDetail(cid: string): ChampionDetailFile {
  return JSON.parse(readText(path.join(DATA_DIR, `champions/${cid}.json`))) as ChampionDetailFile;
}

describe('36 — Biểu Đồ Radar DNA, Phóng To Item/Ngọc, Sửa Video Fullscreen & Đầy Đủ 100% Kỹ Năng + Mẹo (Spec 022)', () => {
  it('C22.1: Có ảnh Giày Thường (Boots of Speed) trong InlineEntityText; 3 đoạn giới thiệu Trang Bị & Ngọc của cả 5 tướng 100% tiếng Việt (0 câu mẫu tiếng Anh)', () => {
    const buildSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
    );
    expect(buildSrc).toContain('Giày Thường');
    expect(buildSrc).toContain('1753390529_boots-of-speed.avif');

    const englishIntroRe =
      /Start your build with|For runes, you should pick|Finally, for your items|Next, you should pay attention/i;

    for (const cid of SAMPLE_5_CHAMPIONS) {
      const wm = readDetail(cid).wrmeta;
      expect(wm.itemStartTipVi, `${cid} thiếu itemStartTipVi`).toBeTruthy();
      expect(wm.itemCoreTipVi, `${cid} thiếu itemCoreTipVi`).toBeTruthy();
      expect(wm.runeIntroVi, `${cid} thiếu runeIntroVi`).toBeTruthy();
      expect(wm.itemStartTipVi, `${cid} itemStartTipVi còn tiếng Anh`).not.toMatch(englishIntroRe);
      expect(wm.itemCoreTipVi, `${cid} itemCoreTipVi còn tiếng Anh`).not.toMatch(englishIntroRe);
      expect(wm.runeIntroVi, `${cid} runeIntroVi còn tiếng Anh`).not.toMatch(englishIntroRe);
    }
  });

  it('C22.2: Phóng to ô Trang Bị (64px h-16 w-16) & vòng Ngọc (64px/56px với object-cover đầy khít vòng đôi)', () => {
    const buildSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
    );
    expect(buildSrc).toContain('h-16 w-16');
    expect(buildSrc).toContain('h-14 w-14');
    // Ảnh trong vòng tròn ngọc dùng object-cover (không còn object-contain bị thu nhỏ tạo viền đen trống)
    expect(buildSrc).toMatch(/rounded-full\s+object-cover/);
  });

  it('C22.3: Tab DNA & Kỹ Năng có đủ 2 biểu đồ Radar mạng nhện SVG (DnaBaseStatsRadarSvg 10 trục & DnaPlaystyleRadarSvg 4 trục)', () => {
    const buildSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
    );
    expect(buildSrc).toContain('DnaBaseStatsRadarSvg');
    expect(buildSrc).toContain('DnaPlaystyleRadarSvg');
    expect(buildSrc).toContain('<polygon');
    expect(buildSrc).toContain('<circle');
  });

  it('C22.4: Toàn bộ <video> Combo và Kỹ Năng dùng object-contain (0 object-cover trên <video> gây cắt hình khi Fullscreen)', () => {
    const files = [
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
    ];
    for (const f of files) {
      const src = readText(f);
      const videoBlocks = src.match(/<video[\s\S]*?\/>/g) ?? [];
      expect(videoBlocks.length, `Thiếu thẻ <video> trong ${path.basename(f)}`).toBeGreaterThanOrEqual(1);
      for (const block of videoBlocks) {
        expect(block, `<video> trong ${path.basename(f)} phải dùng object-contain`).toContain(
          'object-contain',
        );
        expect(block, `<video> trong ${path.basename(f)} không được dùng object-cover`).not.toContain(
          'object-cover',
        );
      }
    }
  });

  it('C22.5: 100% Kỹ Năng (5x5 = 25 chiêu) của 5 tướng mẫu đầy đủ thông số Tốc Chiến & Mẹo tiếng Việt tách đoạn rõ ràng, render bằng InlineSkillText', () => {
    const buildSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
    );
    expect(buildSrc).toContain('InlineSkillText');

    const rawEnglishSkillRe =
      /Per Level|Fiora reveals Vitals|Lunges in a direction|Parries all incoming|Empowers the next|Swaps weapons|Fires a shock blast|Tosses out three|Fires a mega-rocket|Sonic Wave:|Safeguard:|Throws out a scythe|Creates a prison|deals physical damage|magic damage|bonus attack speed|Striking a Vital|When Jinx gets a takedown|Lee Sin fires|Thresh throws/i;

    for (const cid of SAMPLE_5_CHAMPIONS) {
      const wm = readDetail(cid).wrmeta;
      expect(wm.abilities).toHaveLength(5);
      for (const ab of wm.abilities) {
        expect(
          ab.descriptionVi.trim().length,
          `${cid} ${ab.keyLabel} mô tả quá ngắn/thiếu thông số`,
        ).toBeGreaterThanOrEqual(60);
        expect(ab.descriptionVi, `${cid} ${ab.keyLabel} descriptionVi còn tiếng Anh`).not.toMatch(
          rawEnglishSkillRe,
        );
        expect(ab.wrStatsLineVi ?? '', `${cid} ${ab.keyLabel} wrStatsLineVi còn Per Level`).not.toMatch(
          /Per Level/i,
        );
        expect(
          ab.tipsVi?.length ?? 0,
          `${cid} ${ab.keyLabel} thiếu tipsVi`,
        ).toBeGreaterThanOrEqual(1);
        for (const tip of ab.tipsVi ?? []) {
          expect(tip, `${cid} ${ab.keyLabel} tip còn tiếng Anh`).not.toMatch(rawEnglishSkillRe);
        }
      }
    }

    // Kiểm chứng từng thông số cốt lõi của Fiora Nội tại (P) khớp 100% Ảnh 7 WR-Meta
    const fioraP = readDetail('fiora').wrmeta.abilities.find((a) => a.slot === 'P')!;
    expect(fioraP.descriptionVi).toContain('2 giây');
    expect(fioraP.descriptionVi).toContain('4%');
    expect(fioraP.descriptionVi).toContain('0.055%');
    expect(fioraP.descriptionVi).toContain('45');
    expect(fioraP.descriptionVi).toContain('30%');
    expect(fioraP.descriptionVi).toContain('1.75');
    expect(fioraP.descriptionVi).toContain('16.75');
    expect(fioraP.tipsVi?.length ?? 0).toBeGreaterThanOrEqual(3);
  });
});
