import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { ChampionDetailFile, ChampionDetailIndex } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const CHAMPIONS_DATA_DIR = path.resolve(ROOT_DIR, 'public/data/champions');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

const BATCH_0_IDS = ['ahri', 'fiora', 'leesin', 'jinx', 'thresh'] as const;

const FORBIDDEN_FABRICATED_PATTERNS = [
  /tối ưu cảm giác tung chiêu/i,
  /Ngưỡng sức mạnh bùng nổ đầu tiên/i,
  /UNLOCK CHAMPION COUNTERS/i,
  /GET PRO/i,
  /Chiêu cuối \(R\)\s*→\s*Chiêu cuối \(R\)/i,
];

function readChampFile(id: string): ChampionDetailFile {
  const fp = path.join(CHAMPIONS_DATA_DIR, `${id}.json`);
  return JSON.parse(fs.readFileSync(fp, 'utf-8')) as ChampionDetailFile;
}

describe('28 — Chia Nhỏ Từng Tướng 100% Dữ Liệu Thật Từ WR-Meta + Hướng Dẫn WRChina (Spec 014 — Lô 0)', () => {
  it('M1, M2, M3 & M4: Đủ 5 tệp riêng Lô 0 (Ahri, Fiora, Lee Sin, Jinx, Thresh) + index.json, 100% dữ liệu thật từ 2 nguồn, 0 bịa đặt, 0 cắt cụt, 0 chữ Trung', () => {
    const indexPath = path.join(CHAMPIONS_DATA_DIR, 'index.json');
    expect(fs.existsSync(indexPath), 'Thiếu public/data/champions/index.json').toBe(true);

    const indexRaw = fs.readFileSync(indexPath, 'utf-8');
    expect(containsChineseCharacters(indexRaw)).toBe(false);
    const indexData = JSON.parse(indexRaw) as ChampionDetailIndex;

    for (const id of BATCH_0_IDS) {
      expect(indexData.champions[id], `index.json thiếu ${id}`).toBeDefined();
      const fp = path.join(CHAMPIONS_DATA_DIR, `${id}.json`);
      expect(fs.existsSync(fp), `Thiếu tệp riêng public/data/champions/${id}.json`).toBe(true);

      const raw = fs.readFileSync(fp, 'utf-8');
      expect(containsChineseCharacters(raw), `${id}.json chứa ký tự tiếng Trung`).toBe(false);
      for (const badRe of FORBIDDEN_FABRICATED_PATTERNS) {
        expect(raw, `${id}.json chứa chuỗi bịa đặt hoặc rác PRO: ${badRe}`).not.toMatch(badRe);
      }

      const data = JSON.parse(raw) as ChampionDetailFile;
      expect(data.championId).toBe(id);
      expect(data.sources.wrmetaUrl).toMatch(/^https:\/\/wr-meta\.com\/\d+-[a-z0-9-]+\.html$/i);
      expect(data.sources.wrchinaGuideUrl).toMatch(/^https:\/\/wrchina\.gg\/vi\/guida\/[a-z0-9-]+\/$/i);

      // M2: Đủ dữ liệu kỹ thuật thật từ wr-meta.com
      const wm = data.wrmeta;
      expect(wm.summonerSpells.length).toBeGreaterThanOrEqual(2);
      expect(wm.startItems.length).toBeGreaterThanOrEqual(1);
      expect(wm.coreItems.length).toBeGreaterThanOrEqual(2);
      expect(wm.boots.length).toBeGreaterThanOrEqual(1);
      expect(wm.exampleFullBuild.length).toBeGreaterThanOrEqual(5);
      expect(wm.runes.length).toBe(5);

      // Ma trận nâng chiêu 1..15 thật
      expect(wm.levelGrid.R).toEqual([5, 9, 13]);
      const allLv = [
        ...wm.levelGrid['1'],
        ...wm.levelGrid['2'],
        ...wm.levelGrid['3'],
        ...wm.levelGrid.R,
      ].sort((a, b) => a - b);
      expect(allLv).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);

      // 5 kỹ năng Tốc Chiến thật (không cắt cụt "...")
      expect(wm.abilities.length).toBe(5);
      for (const ab of wm.abilities) {
        expect(ab.nameVi.trim().length).toBeGreaterThan(0);
        expect(ab.cooldownText.trim().length).toBeGreaterThan(0);
        expect(ab.descriptionVi.trim().length).toBeGreaterThanOrEqual(20);
        expect(ab.descriptionVi.trim().endsWith('...')).toBe(false);
      }

      // Đồ khắc chế & lịch sử bản vá thật từ wr-meta.com
      expect(wm.counterItemGroups.length).toBeGreaterThanOrEqual(2);
      expect(wm.patchChanges.length).toBeGreaterThanOrEqual(1);
      for (const p of wm.patchChanges) {
        expect(p.patch.trim().length).toBeGreaterThan(0);
        expect(p.dateText.trim().length).toBeGreaterThan(0);
        expect(p.sections.length).toBeGreaterThanOrEqual(1);
        expect(p.sections[0].linesVi.length).toBeGreaterThanOrEqual(1);
      }

      // M3: Hướng dẫn 100% nguyên văn từ wrchina.gg/vi/guida/<slug>/
      const g = data.wrchinaGuide;
      expect(g.available).toBe(true);
      expect(g.introVi.length).toBeGreaterThanOrEqual(100);
      expect(g.strengthsVi.length).toBeGreaterThanOrEqual(3);
      expect(g.weaknessesVi.length).toBeGreaterThanOrEqual(3);
      expect(g.combosVi.length).toBeGreaterThanOrEqual(2);
      expect(g.earlyGameVi.length).toBeGreaterThanOrEqual(1);
      expect(g.midLateGameVi.length).toBeGreaterThanOrEqual(1);
      expect(g.proTipsVi.length).toBeGreaterThanOrEqual(2);

      // Không có bất kỳ đoạn nào bị cắt cụt "..." hoặc cắt cụt giữa từ kiểu Spec 013 cũ
      const allGuideTexts = [
        g.introVi,
        ...g.strengthsVi,
        ...g.weaknessesVi,
        ...g.combosVi,
        ...g.earlyGameVi,
        ...g.midLateGameVi,
        ...g.proTipsVi,
      ];
      for (const t of allGuideTexts) {
        expect(t.trim().endsWith('...')).toBe(false);
        expect(t.trim()).not.toMatch(/\b(và đừng bao|đáp thẳng xuống chỗ|ghi thẳng trong trang của|trừng phạt thời)\.?$/i);
      }
    }
  });

  it('M5: Đối chiếu 1-1 thực tế trên Ahri & Fiora khớp hoàn toàn với wr-meta.com và wrchina.gg/vi/guida/', () => {
    const ahri = readChampFile('ahri');
    expect(ahri.sources.wrmetaUrl).toBe('https://wr-meta.com/1-ahri.html');
    expect(ahri.sources.wrchinaGuideUrl).toBe('https://wrchina.gg/vi/guida/ahri/');
    expect(ahri.wrmeta.summonerSpells.map((s) => s.spellId)).toEqual(['flash', 'ignite']);
    expect(ahri.wrmeta.skillOrderMax).toEqual(['1', '2', '3']);
    // Hồi chiêu thật 4 cấp Tốc Chiến của Ahri trên WR-Meta
    expect(ahri.wrmeta.abilities[1].cooldownText).toContain('7');
    expect(ahri.wrmeta.abilities[2].cooldownText).toContain('8/7/6/5');
    expect(ahri.wrmeta.abilities[3].cooldownText).toContain('12');
    expect(ahri.wrmeta.abilities[4].cooldownText).toContain('75/65/55');
    // Bản vá thật có 7.3 & 7.0C
    const ahriPatches = ahri.wrmeta.patchChanges.map((p) => p.patch.toUpperCase());
    expect(ahriPatches.some((p) => p.includes('7.3'))).toBe(true);
    expect(ahriPatches.some((p) => p.includes('7.0C'))).toBe(true);
    // Hướng dẫn nguyên văn Ahri khớp ảnh mẫu: 4 Điểm mạnh, 4 Điểm yếu, 4 Combo
    expect(ahri.wrchinaGuide.strengthsVi.length).toBe(4);
    expect(ahri.wrchinaGuide.weaknessesVi.length).toBe(4);
    expect(ahri.wrchinaGuide.combosVi.length).toBe(4);

    const fiora = readChampFile('fiora');
    expect(fiora.sources.wrmetaUrl).toBe('https://wr-meta.com/9-fiora.html');
    expect(fiora.sources.wrchinaGuideUrl).toBe('https://wrchina.gg/vi/guida/fiora/');
    expect(fiora.wrmeta.summonerSpells.map((s) => s.spellId)).toEqual(['flash', 'barrier']);
    expect(fiora.wrmeta.skillOrderMax).toEqual(['1', '3', '2']);
    expect(fiora.wrmeta.coreItems.map((i) => i.itemId)).toContain('trinity-force');
    expect(fiora.wrmeta.coreItems.map((i) => i.itemId)).toContain('hullbreaker');
    expect(fiora.wrmeta.exampleFullBuild.map((i) => i.itemId)).not.toContain('warmogs-armor');
  });

  it('M6: Giao diện 4 Tab chuẩn 2 nguồn (Q1=A), có InlineSkillText gắn icon chiêu trong dòng, ẩn khối rank CN/Top 30 CN, xóa hộp Ngưỡng sức mạnh bịa & 0 chuỗi "0% AI"', () => {
    const requiredFiles = [
      'shared/InlineSkillText.tsx',
      'features/champion-guide/useChampionDetailFile.ts',
      'features/champion-guide/ChampionWrMetaBuildSection.tsx',
      'features/champion-guide/ChampionGameplayGuideSection.tsx',
      'features/champion-guide/ChampionCounterAndSynergySection.tsx',
      'features/champion-guide/ChampionDetailPage.tsx',
    ];

    for (const rel of requiredFiles) {
      const fp = path.join(SRC_DIR, rel);
      expect(fs.existsSync(fp), `Thiếu tệp UI ${rel}`).toBe(true);
      const src = fs.readFileSync(fp, 'utf-8');
      expect(src).not.toMatch(/0%\s*AI/i);
    }

    const detailSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx'),
      'utf-8',
    );
    expect(detailSrc).toContain('ChampionWrMetaBuildSection');
    expect(detailSrc).toContain('useChampionDetailFile');
    // Q1 = A: Trang chi tiết tướng không còn hiển thị ChampionDeepBuildSection (khối bảng rank CN & Top 30 CN cũ)
    expect(detailSrc).not.toContain('<ChampionDeepBuildSection');

    const guideSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf-8',
    );
    expect(guideSrc).toContain('InlineSkillText');
    // Xóa hộp bịa Ngưỡng Sức Mạnh
    expect(guideSrc).not.toContain('Ngưỡng Sức Mạnh (Power Spikes)');
  });
});
