import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_DIR, relPath), 'utf-8');
}

describe('37 — Radar DNA 5 Vòng, 14 Icon Chỉ Số Gốc, Nổi Bật Mô Tả Kỹ Năng & SVG Nhánh Ngọc Gốc WR-Meta (Spec 023)', () => {
  it('C23.1: Cả 2 biểu đồ Radar DNA (DnaBaseStatsRadarSvg & DnaPlaystyleRadarSvg) có đủ 5 vòng đồng tâm [0.2, 0.4, 0.6, 0.8, 1]', () => {
    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    const fiveRingMatches = buildSrc.match(/\[\s*0\.2\s*,\s*0\.4\s*,\s*0\.6\s*,\s*0\.8\s*,\s*1(?:\.0)?\s*\]/g) ?? [];
    expect(fiveRingMatches.length).toBeGreaterThanOrEqual(2);
    expect(buildSrc).not.toMatch(/\[\s*0\.25\s*,\s*0\.5\s*,\s*0\.75\s*,\s*1\s*\]/);
  });

  it('C23.2: WrMetaIcons xuất đủ 13 URL icon chỉ số gốc wr-meta.com + PlaystyleAxisIconSvg (4 icon); Tab DNA hiển thị đủ icon cho 10 chỉ số & 4 trục Lối Chơi', () => {
    const iconsSrc = readSrc('shared/WrMetaIcons.tsx');
    expect(iconsSrc).toContain('WRMETA_STAT_ICON_URLS');
    expect(iconsSrc).toContain('PlaystyleAxisIconSvg');
    for (const file of [
      'ad.webp',
      'ap.webp',
      'Heal_power_icon.webp',
      'hpreg.webp',
      'as.webp',
      'Mana.webp',
      'mpreg.webp',
      'ms.webp',
      'ar.webp',
      'mres.webp',
      'csc.webp',
      'perlevel.webp',
      'cdr.webp',
    ]) {
      expect(iconsSrc, `Thiếu icon chỉ số gốc ${file}`).toContain(file);
    }

    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    expect(buildSrc).toContain('WRMETA_STAT_ICON_URLS');
    expect(buildSrc).toContain('PlaystyleAxisIconSvg');
  });

  it('C23.3: InlineSkillText xuất RichSkillText tô màu & chèn icon chỉ số gốc (ap.webp, ad.webp, Heal_power_icon.webp, perlevel.webp) và được dùng trong Mô Tả + Mẹo Kỹ Năng', () => {
    const skillTextSrc = readSrc('shared/InlineSkillText.tsx');
    expect(skillTextSrc).toContain('RichSkillText');
    expect(skillTextSrc).toContain('WRMETA_STAT_ICON_URLS');
    expect(skillTextSrc).toContain('#a56cff');
    expect(skillTextSrc).toContain('#ff9138');
    expect(skillTextSrc).toContain('#2bff65');

    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    expect(buildSrc).toContain('RichSkillText');
    expect(buildSrc).not.toMatch(/0%\s*AI/i);
  });

  it('C23.4: RuneTreeIconSvg nhúng đúng 4 đường nét SVG gốc từ wr-meta.com (Sorcery, Precision, Resolve, Domination) với vòng đầu nhánh đơn dày h-6 w-6', () => {
    const iconsSrc = readSrc('shared/WrMetaIcons.tsx');
    // Kiểm tra chữ ký hình học chính xác từ 4 file SVG gốc của wr-meta.com
    expect(iconsSrc).toContain('viewBox="0 0 77 78"'); // rune-sorcery.svg
    expect(iconsSrc).toContain('viewBox="0 0 930.560 1078.560"'); // rune-precision.svg
    expect(iconsSrc).toContain('viewBox="0 0 779.169 1112.243"'); // rune-resolve.svg
    expect(iconsSrc).toContain('viewBox="0 0 1005.051 1078.560"'); // rune-domination.svg

    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    expect(buildSrc).toContain('<RuneTreeIconSvg tree={primaryTheme.treeKey} className="h-6 w-6"');
    expect(buildSrc).toContain('<RuneTreeIconSvg tree={secondaryTheme.treeKey} className="h-6 w-6"');
  });
});
