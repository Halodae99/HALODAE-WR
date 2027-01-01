import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { DictionaryData } from '../src/core/types/index.ts';
import type {
  ChampionDetailFile,
  ChampionDetailIndex,
} from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const CHAMPIONS_DIR = path.join(DATA_DIR, 'champions');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

const VIET_DIACRITIC_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const ENGLISH_PROSE_WORDS_RE =
  /\b(?:the|your|you|with|this|that|when|enemy|enemies|champion|abilities|ability|damage|combo|lane|teamfight|early|late|game|into|from|will|can|use|using|before|after|should|their|them|against)\b/gi;

function looksLikeRawEnglishProse(text: string): boolean {
  const s = text.trim();
  if (s.length < 45) return false;
  if (VIET_DIACRITIC_RE.test(s)) return false;
  const hits = s.match(ENGLISH_PROSE_WORDS_RE) ?? [];
  return hits.length >= 4;
}

describe('38 — Icon Kiếm Phát Sáng eAA & Phủ Chuẩn Toàn Bộ 144/144 Tướng (Spec 024)', () => {
  it('C24.1: Đòn đánh cường hóa eAA dùng đúng icon kiếm phát sáng eaa.webp, viền phát sáng #60f0ff, ô 64px (h-16 w-16) và hỗ trợ stepIcons từng bước combo', () => {
    const typeSrc = fs.readFileSync(
      path.join(SRC_DIR, 'core/types/champion-detail-file.ts'),
      'utf-8',
    );
    expect(typeSrc, 'ChampionDetailComboEntry thiếu trường stepIcons?: string[]').toContain(
      'stepIcons?: string[]',
    );

    const gameplaySrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf-8',
    );
    expect(gameplaySrc, 'Thiếu hằng URL icon kiếm phát sáng eaa.webp của wr-meta.com').toContain(
      'https://wr-meta.com/uploads/eaa.webp',
    );
    expect(gameplaySrc, 'Thiếu URL icon kiếm đánh thường aa.png').toContain(
      'https://wr-meta.com/uploads/aa.png',
    );
    expect(gameplaySrc, 'Chưa tách riêng nhánh eAA dùng EAA_SWORD_ICON_URL').toContain(
      'EAA_SWORD_ICON_URL',
    );
    expect(gameplaySrc, 'Ô bước combo chưa nâng lên 64px (h-16 w-16) chuẩn WR-Meta').toContain(
      'h-16 w-16',
    );
    expect(gameplaySrc, 'Chưa ưu tiên ảnh từng bước cb.stepIcons từ WR-Meta').toContain(
      'stepIcons',
    );
    expect(gameplaySrc, 'Chưa dùng RichSkillText tô sáng chỉ số ở Combo/Mẹo/Mạnh-Yếu').toContain(
      'RichSkillText',
    );
    expect(gameplaySrc, 'Cấm chuỗi 0% AI').not.toMatch(/0%\s*AI/i);

    const fiora = JSON.parse(
      fs.readFileSync(path.join(CHAMPIONS_DIR, 'fiora.json'), 'utf-8'),
    ) as ChampionDetailFile;
    expect(
      (fiora.wrmeta.combos ?? []).some((cb) => cb.steps.some((st) => st.toUpperCase() === 'EAA')),
      'fiora.json phải có bước đòn đánh cường hóa eAA trong combo',
    ).toBe(true);
  });

  it('C24.2: Phủ đủ 144/144 tệp public/data/champions/<id>.json + index.json (totalCompleted === 144), 0 chữ Trung Quốc, 0 game.gtimg.cn, 0 rác GET PRO/UNLOCK', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    expect(dict.champions.length).toBeGreaterThanOrEqual(144);

    const indexPath = path.join(CHAMPIONS_DIR, 'index.json');
    expect(fs.existsSync(indexPath)).toBe(true);
    const indexRaw = fs.readFileSync(indexPath, 'utf-8');
    expect(containsChineseCharacters(indexRaw)).toBe(false);

    const indexData = JSON.parse(indexRaw) as ChampionDetailIndex;
    expect(
      indexData.totalCompleted,
      `index.json mới có ${indexData.totalCompleted}/${dict.champions.length} tướng`,
    ).toBe(dict.champions.length);
    expect(Object.keys(indexData.champions).length).toBe(dict.champions.length);

    const missingFiles: string[] = [];
    const badContent: string[] = [];

    for (const champ of dict.champions) {
      const fp = path.join(CHAMPIONS_DIR, `${champ.id}.json`);
      if (!fs.existsSync(fp)) {
        missingFiles.push(champ.id);
        continue;
      }
      if (!indexData.champions[champ.id]) {
        badContent.push(`${champ.id}: thiếu trong index.json`);
      }
      const raw = fs.readFileSync(fp, 'utf-8');
      if (containsChineseCharacters(raw)) badContent.push(`${champ.id}: dính chữ Trung Quốc`);
      if (raw.includes('game.gtimg.cn')) badContent.push(`${champ.id}: dính URL game.gtimg.cn`);
      if (/UNLOCK CHAMPION COUNTERS|UNLOCK COMBOS|GET PRO|GUIDE NOT AVAILABLE/i.test(raw)) {
        badContent.push(`${champ.id}: dính rác khóa PRO của WR-Meta`);
      }
    }

    expect(missingFiles, `Thiếu tệp chi tiết cho các tướng: ${missingFiles.slice(0, 15).join(', ')}`).toEqual([]);
    expect(badContent, `Vi phạm chất lượng dữ liệu: ${badContent.slice(0, 15).join(' ; ')}`).toEqual([]);
  });

  it('C24.3: Toàn bộ 144/144 tướng đạt đủ chuẩn Specs 018–023 (Build, 5 Ngọc đủ shortTagVi & shortDescVi, 3 đoạn intro có Giày Thường, Ma trận 1..15, 5 Kỹ năng không cắt cụt, DNA Stats >= 8)', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    const issues: string[] = [];

    for (const champ of dict.champions) {
      const fp = path.join(CHAMPIONS_DIR, `${champ.id}.json`);
      if (!fs.existsSync(fp)) {
        issues.push(`${champ.id}: không tồn tại tệp JSON`);
        continue;
      }
      const data = JSON.parse(fs.readFileSync(fp, 'utf-8')) as ChampionDetailFile;
      const wm = data.wrmeta;

      if (data.championId !== champ.id) issues.push(`${champ.id}: sai championId`);
      if (!/^https:\/\/wr-meta\.com\/\d+-[a-z0-9-]+\.html$/i.test(data.sources.wrmetaUrl)) {
        issues.push(`${champ.id}: sai wrmetaUrl`);
      }
      if (wm.summonerSpells.length < 2) issues.push(`${champ.id}: thiếu phép bổ trợ`);
      if (wm.startItems.length < 1) issues.push(`${champ.id}: thiếu trang bị khởi đầu`);
      if (wm.coreItems.length < 2) issues.push(`${champ.id}: thiếu trang bị cốt lõi`);
      if (wm.exampleFullBuild.length < 5) issues.push(`${champ.id}: thiếu lộ trình full build`);
      if (wm.runes.length !== 5) {
        issues.push(`${champ.id}: số ngọc không bằng 5 (${wm.runes.length})`);
      } else {
        for (const r of wm.runes) {
          if (!r.shortTagVi || r.shortTagVi.trim().length < 3) {
            issues.push(`${champ.id}: ngọc "${r.nameEn}" thiếu shortTagVi tiếng Việt`);
          }
          if (!r.shortDescVi || r.shortDescVi.trim().length < 10) {
            issues.push(`${champ.id}: ngọc "${r.nameEn}" thiếu shortDescVi tiếng Việt`);
          }
        }
      }

      const allLv = [
        ...wm.levelGrid['1'],
        ...wm.levelGrid['2'],
        ...wm.levelGrid['3'],
        ...wm.levelGrid.R,
      ].sort((a, b) => a - b);
      if (allLv.length !== 15 || !allLv.every((v, idx) => v === idx + 1)) {
        issues.push(`${champ.id}: lưới nâng chiêu không phủ đủ 1..15`);
      }

      if (wm.abilities.length !== 5) {
        issues.push(`${champ.id}: thiếu 5 kỹ năng`);
      } else {
        for (const ab of wm.abilities) {
          if (!ab.nameVi?.trim() || !ab.cooldownText?.trim()) {
            issues.push(`${champ.id} (${ab.keyLabel}): thiếu tên hoặc hồi chiêu`);
          }
          if (!ab.descriptionVi || ab.descriptionVi.trim().length < 15 || ab.descriptionVi.trim().endsWith('...')) {
            issues.push(`${champ.id} (${ab.keyLabel}): mô tả ngắn hoặc bị cắt cụt "..."`);
          }
        }
      }

      if (!wm.dnaStats || wm.dnaStats.length < 8) {
        issues.push(`${champ.id}: thiếu dnaStats (>= 8 chỉ số cho Radar 5 vòng & 14 icon)`);
      }
      if (!wm.itemStartTipVi || !wm.itemStartTipVi.includes('Giày Thường')) {
        issues.push(`${champ.id}: thiếu itemStartTipVi có Giày Thường`);
      }
      if (!wm.itemCoreTipVi || wm.itemCoreTipVi.trim().length < 25) {
        issues.push(`${champ.id}: thiếu itemCoreTipVi`);
      }
      if (!wm.runeIntroVi || wm.runeIntroVi.trim().length < 25) {
        issues.push(`${champ.id}: thiếu runeIntroVi`);
      }
    }

    expect(issues, `Phát hiện ${issues.length} lỗi cấu trúc trên 144 tướng:\n${issues.slice(0, 20).join('\n')}`).toEqual([]);
  });

  it('C24.4: Sạch 100% tiếng Việt (0 đoạn văn tiếng Anh thô) ở Combo, Mẹo Chơi, Mạnh/Yếu & Mẹo Kỹ Năng trên toàn bộ 144/144 tướng; ChampionDetailPage bỏ thông báo chỉ mới hoàn thiện Lô 0', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    const rawEnglishLeaks: string[] = [];

    for (const champ of dict.champions) {
      const fp = path.join(CHAMPIONS_DIR, `${champ.id}.json`);
      if (!fs.existsSync(fp)) {
        rawEnglishLeaks.push(`${champ.id}: thiếu tệp`);
        continue;
      }
      const data = JSON.parse(fs.readFileSync(fp, 'utf-8')) as ChampionDetailFile;
      const wm = data.wrmeta;

      for (const cb of wm.combos ?? []) {
        if (looksLikeRawEnglishProse(cb.titleVi) || looksLikeRawEnglishProse(cb.introVi) || looksLikeRawEnglishProse(cb.detailVi)) {
          rawEnglishLeaks.push(`${champ.id}: combo còn tiếng Anh thô ("${cb.detailVi.slice(0, 50)}")`);
        }
        if (cb.stepIcons && cb.stepIcons.length === cb.steps.length) {
          cb.steps.forEach((st, idx) => {
            if (st.toUpperCase() === 'EAA' && !cb.stepIcons![idx].includes('eaa.webp')) {
              rawEnglishLeaks.push(`${champ.id}: stepIcons của eAA chưa dùng eaa.webp`);
            }
          });
        }
      }

      for (const sec of wm.tipsSections ?? []) {
        if (looksLikeRawEnglishProse(sec.titleVi)) {
          rawEnglishLeaks.push(`${champ.id}: tiêu đề mẹo còn tiếng Anh thô ("${sec.titleVi}")`);
        }
        for (const b of sec.bulletsVi) {
          if (looksLikeRawEnglishProse(b)) {
            rawEnglishLeaks.push(`${champ.id}: mẹo chơi còn tiếng Anh thô ("${b.slice(0, 50)}")`);
          }
        }
      }

      for (const s of [...(wm.strengthsVi ?? []), ...(wm.weaknessesVi ?? [])]) {
        if (looksLikeRawEnglishProse(s)) {
          rawEnglishLeaks.push(`${champ.id}: mạnh/yếu còn tiếng Anh thô ("${s.slice(0, 50)}")`);
        }
      }

      for (const ab of wm.abilities) {
        for (const tip of ab.tipsVi ?? []) {
          if (looksLikeRawEnglishProse(tip)) {
            rawEnglishLeaks.push(`${champ.id} (${ab.keyLabel}): mẹo kỹ năng còn tiếng Anh thô ("${tip.slice(0, 50)}")`);
          }
        }
      }
    }

    expect(
      rawEnglishLeaks,
      `Còn ${rawEnglishLeaks.length} đoạn tiếng Anh thô / lỗi eAA:\n${rawEnglishLeaks.slice(0, 20).join('\n')}`,
    ).toEqual([]);

    const detailSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx'),
      'utf-8',
    );
    expect(detailSrc).not.toContain('hiện đã hoàn thiện chuẩn mẫu Ahri và Lô 0');
  });
});
