import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { DictionaryData } from '../src/core/types/index.ts';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const CHAMPIONS_DIR = path.join(DATA_DIR, 'champions');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

const VIET_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const ENGLISH_PROSE_RE =
  /\b(?:the|your|you|with|this|that|when|enemy|enemies|champion|abilities|ability|damage|combo|lane|teamfight|early|late|game|into|from|will|can|use|using|before|after|should|their|them|against)\b/gi;

function looksLikeRawEnglish(text: string): boolean {
  const s = text.trim();
  if (s.length < 45 || VIET_RE.test(s)) return false;
  return (s.match(ENGLISH_PROSE_RE) ?? []).length >= 4;
}

describe('40 — Chuẩn 3 Lớp Inline (Trang Bị · Kỹ Năng · Hiệu Ứng) Khắp 8 Vùng & Mẹo Kỹ Năng 144 Tướng (Spec 026)', () => {
  it('C26.1: Có buildGuideInlineEntities & RichSkillText hỗ trợ đủ 3 lớp (entities Trang bị/Ngọc/Phép, Recast Q3/R1 + AA/eAA + tên Việt khi gặp tên Anh, và đủ bộ Hiệu ứng CC/Chỉ số)', () => {
    const entityHelperPath = path.join(SRC_DIR, 'shared/guide-entities.ts');
    expect(fs.existsSync(entityHelperPath), 'Thiếu src/shared/guide-entities.ts').toBe(true);
    const entityHelperSrc = fs.readFileSync(entityHelperPath, 'utf-8');
    expect(entityHelperSrc).toContain('export function buildGuideInlineEntities');
    expect(entityHelperSrc).toContain('Giày Thường');
    expect(entityHelperSrc).toContain('getRuneVisualTheme');

    const richSrc = fs.readFileSync(path.join(SRC_DIR, 'shared/InlineSkillText.tsx'), 'utf-8');
    expect(richSrc, 'RichSkillText phải hỗ trợ prop entities?: InlineEntityRef[]').toContain(
      'entities?: InlineEntityRef[]',
    );
    expect(richSrc, 'RichSkillText phải gắn icon kiếm phát sáng eaa.webp cho eAA').toContain(
      'https://wr-meta.com/uploads/eaa.webp',
    );
    expect(richSrc, 'RichSkillText phải gắn icon kiếm thường aa.png cho AA').toContain(
      'https://wr-meta.com/uploads/aa.png',
    );
    expect(richSrc, 'RichSkillText phải nhận phím recast (Q1-3/W1-3/E1-3/R1-3)').toMatch(
      /Q\[123\]|\[QWER\]\[123\]|\[PQWER\]\[123\]/,
    );
    // Đầy đủ hiệu ứng CC/chiến đấu mới bổ sung
    for (const kw of ['câm lặng', 'khiêu khích', 'hoảng sợ', 'vết thương sâu', 'tàng hình', 'xuyên giáp', 'hồi chiêu']) {
      expect(richSrc.toLowerCase(), `RichSkillText thiếu từ khóa hiệu ứng "${kw}"`).toContain(kw);
    }
    expect(richSrc).not.toMatch(/0%\s*AI/i);
  });

  it('C26.2: Cả 8 khu vực hướng dẫn (Hero xem nhanh, Chi tiết Đồ/Ngọc, Kỹ năng/Mẹo, Tab Bản Vá, Combo, Mẹo Chơi, Mạnh/Yếu) đều dùng RichSkillText truyền đủ entities', () => {
    const detailSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx'),
      'utf-8',
    );
    expect(detailSrc, 'ChampionDetailPage phải dựng guideEntities qua buildGuideInlineEntities').toContain(
      'buildGuideInlineEntities',
    );
    expect(detailSrc, 'ChampionDetailPage phải dùng RichSkillText cho Hero xem nhanh & Tab Bản Vá').toContain(
      'RichSkillText',
    );
    // Tab Bản Vá không còn in chữ trơn `<li>• {line}</li>`
    expect(detailSrc).not.toContain('<li>• {line}</li>');
    expect(detailSrc).not.toContain('<li key={lIdx}>• {line}</li>');

    const buildSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
      'utf-8',
    );
    expect(buildSrc, 'ChampionWrMetaBuildSection phải nhận guideEntities').toContain('guideEntities');
    expect(buildSrc, 'ChampionWrMetaBuildSection phải truyền entities vào RichSkillText').toContain(
      'entities={',
    );

    const gameplaySrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf-8',
    );
    expect(gameplaySrc, 'ChampionGameplayGuideSection phải nhận guideEntities').toContain('guideEntities');
    expect(gameplaySrc, 'ChampionGameplayGuideSection phải truyền entities vào RichSkillText').toContain(
      'entities={',
    );
  });

  it('C26.3: Phủ MẸO VỀ KỸ NĂNG (abilities[].tipsVi) tiếng Việt thật cho đủ 144/144 tướng (>= 650/720 ô kỹ năng), 0 tiếng Anh thô, 0 chữ Trung, 0 gtimg', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    expect(dict.champions.length).toBeGreaterThanOrEqual(144);

    let champsWithTips = 0;
    let totalSlotsWithTips = 0;
    const badTips: string[] = [];

    for (const c of dict.champions) {
      const detail = JSON.parse(
        fs.readFileSync(path.join(CHAMPIONS_DIR, `${c.id}.json`), 'utf-8'),
      ) as ChampionDetailFile;

      let champHas = false;
      for (const ab of detail.wrmeta.abilities) {
        if (ab.tipsVi && ab.tipsVi.length > 0) {
          champHas = true;
          totalSlotsWithTips += 1;
          for (const tip of ab.tipsVi) {
            if (containsChineseCharacters(tip)) badTips.push(`${c.id} (${ab.keyLabel}): dính chữ Trung`);
            if (tip.includes('game.gtimg.cn')) badTips.push(`${c.id} (${ab.keyLabel}): dính gtimg`);
            if (looksLikeRawEnglish(tip)) badTips.push(`${c.id} (${ab.keyLabel}): còn tiếng Anh thô`);
            if (tip.trim().endsWith('...')) badTips.push(`${c.id} (${ab.keyLabel}): bị cắt cụt "..."`);
          }
        }
      }
      if (champHas) champsWithTips += 1;
      else badTips.push(`${c.id}: chưa có MẸO VỀ KỸ NĂNG ở bất kỳ chiêu nào`);
    }

    expect(champsWithTips, `Mới có ${champsWithTips}/144 tướng có Mẹo Kỹ Năng`).toBe(dict.champions.length);
    expect(
      totalSlotsWithTips,
      `Tổng số ô kỹ năng có Mẹo Kỹ Năng mới đạt ${totalSlotsWithTips}/720 (yêu cầu >= 650)`,
    ).toBeGreaterThanOrEqual(650);
    expect(badTips, `Lỗi Mẹo Kỹ Năng:\n${badTips.slice(0, 15).join('\n')}`).toEqual([]);
  });
});
