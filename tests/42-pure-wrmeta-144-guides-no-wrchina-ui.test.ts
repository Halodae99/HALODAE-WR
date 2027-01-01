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

function normSentence(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

describe('42 — Thuần 100% Nội Dung Gốc WR-Meta Cho Đủ 144/144 Tướng & Tách Sạch WRChina Khỏi Hướng Dẫn Tướng (Spec 028)', () => {
  it('C28.1: 144/144 tướng có Mẹo Chơi (tipsSections) & Mạnh/Yếu thuần 100% WR-Meta — 0 tiêu đề fallback WRChina, 0 đoạn chép nguyên văn từ wrchinaGuide', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    expect(dict.champions.length).toBeGreaterThanOrEqual(144);

    const issues: string[] = [];

    for (const c of dict.champions) {
      const data = JSON.parse(
        fs.readFileSync(path.join(CHAMPIONS_DIR, `${c.id}.json`), 'utf-8'),
      ) as ChampionDetailFile;
      const wm = data.wrmeta;
      const wrchina = data.wrchinaGuide;

      const wrchinaSet = new Set<string>(
        [
          ...(wrchina?.earlyGameVi ?? []),
          ...(wrchina?.midLateGameVi ?? []),
          ...(wrchina?.proTipsVi ?? []),
          ...(wrchina?.strengthsVi ?? []),
          ...(wrchina?.weaknessesVi ?? []),
          ...(wrchina?.combosVi ?? []),
        ]
          .map(normSentence)
          .filter((s) => s.length >= 40),
      );

      if (!wm.tipsSections || wm.tipsSections.length === 0) {
        issues.push(`${c.id}: thiếu wrmeta.tipsSections`);
      } else {
        for (const sec of wm.tipsSections) {
          if (/^Đi Đường & Giai Đoạn Đầu Trận|^Giao Tranh Tổng & Giai Đoạn Cuối Trận|^Mẹo Chơi Thực Chiến \(/i.test(sec.titleVi)) {
            issues.push(`${c.id}: tipsSections vẫn dùng tiêu đề fallback WRChina ("${sec.titleVi}")`);
          }
          for (const b of sec.bulletsVi) {
            if (wrchinaSet.has(normSentence(b))) {
              issues.push(`${c.id}: tipsSections vẫn chép nguyên văn từ wrchinaGuide`);
            }
            if (looksLikeRawEnglish(b)) issues.push(`${c.id}: tipsSections còn tiếng Anh thô`);
            if (containsChineseCharacters(b)) issues.push(`${c.id}: tipsSections dính chữ Trung`);
            if (/:[a-z0-9]+(?:-[a-z0-9]+){2,}:/i.test(b)) {
              issues.push(`${c.id}: tipsSections còn shortcode hỏng (${b.match(/:[a-z0-9-]+:/i)?.[0]})`);
            }
            if (/vương miện hậu vương tan vỡ|crown of the shattered queen/i.test(b)) {
              issues.push(`${c.id}: tipsSections nhắc món đã xóa Vương Miện Hậu Vương Tan Vỡ`);
            }
          }
        }
      }

      if (!wm.strengthsVi || wm.strengthsVi.length === 0) {
        issues.push(`${c.id}: thiếu wrmeta.strengthsVi`);
      }
      if (!wm.weaknessesVi || wm.weaknessesVi.length === 0) {
        issues.push(`${c.id}: thiếu wrmeta.weaknessesVi`);
      }
      for (const s of [...(wm.strengthsVi ?? []), ...(wm.weaknessesVi ?? [])]) {
        if (wrchinaSet.has(normSentence(s))) {
          issues.push(`${c.id}: strengths/weaknesses vẫn chép nguyên văn từ wrchinaGuide`);
        }
        if (looksLikeRawEnglish(s)) issues.push(`${c.id}: strengths/weaknesses còn tiếng Anh thô`);
        if (containsChineseCharacters(s)) issues.push(`${c.id}: strengths/weaknesses dính chữ Trung`);
      }
    }

    expect(
      issues,
      `Phát hiện ${issues.length} lỗi thuần WR-Meta Tips/Con:\n${issues.slice(0, 20).join('\n')}`,
    ).toEqual([]);

    // Kiểm tra mẫu trực tiếp trên Annie (tướng người dùng đối chiếu trực tiếp với wr-meta.com/45-annie.html)
    const annie = JSON.parse(
      fs.readFileSync(path.join(CHAMPIONS_DIR, 'annie.json'), 'utf-8'),
    ) as ChampionDetailFile;
    expect(annie.wrmeta.tipsSections?.length).toBe(3);
    expect(annie.wrmeta.tipsSections![0].titleVi).toMatch(/Đối Đầu.*Annie/i);
    expect(annie.wrmeta.tipsSections![1].titleVi).toMatch(/Chiến Thuật.*Annie/i);
    expect(annie.wrmeta.tipsSections![2].titleVi).toMatch(/Sức Mạnh.*Annie|Power/i);
  });

  it('C28.2: 108/108 combo công khai thuần WR-Meta — 0 câu mẫu tự ghép, 0 ghi chú WRChina, 0 tiếng Anh thô', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;

    const issues: string[] = [];
    let totalCombos = 0;

    for (const c of dict.champions) {
      const data = JSON.parse(
        fs.readFileSync(path.join(CHAMPIONS_DIR, `${c.id}.json`), 'utf-8'),
      ) as ChampionDetailFile;
      for (const cb of data.wrmeta.combos ?? []) {
        totalCombos += 1;
        const combined = `${cb.introVi ?? ''} ${cb.detailVi ?? ''}`;
        if (/Chuỗi combo thực chiến của .* theo thứ tự chuẩn WR-Meta/i.test(combined)) {
          issues.push(`${c.id}: combo vẫn dùng câu mẫu introVi tự ghép`);
        }
        if (/Thực hiện nối tiếp (?:chuẩn nhịp )?theo trình tự:|Ghi chú thực chiến:/i.test(combined)) {
          issues.push(`${c.id}: combo vẫn dùng câu mẫu detailVi tự ghép / chèn WRChina`);
        }
        if (looksLikeRawEnglish(cb.introVi) || looksLikeRawEnglish(cb.detailVi)) {
          issues.push(`${c.id}: combo còn tiếng Anh thô`);
        }
        if (containsChineseCharacters(combined)) {
          issues.push(`${c.id}: combo dính chữ Trung`);
        }
      }
    }

    expect(totalCombos).toBeGreaterThanOrEqual(100);
    expect(
      issues,
      `Phát hiện ${issues.length} lỗi Combo:\n${issues.slice(0, 20).join('\n')}`,
    ).toEqual([]);
  });

  it('C28.3: Mẹo Về Kỹ Năng (abilities[].tipsVi) trên 144/144 tướng thuần WR-Meta — 0 câu chép từ wrchinaGuide, đạt >= 650/720 ô kỹ năng', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;

    const issues: string[] = [];
    let totalSlots = 0;

    for (const c of dict.champions) {
      const data = JSON.parse(
        fs.readFileSync(path.join(CHAMPIONS_DIR, `${c.id}.json`), 'utf-8'),
      ) as ChampionDetailFile;
      const wrchina = data.wrchinaGuide;
      const wrchinaSet = new Set<string>(
        [
          ...(wrchina?.earlyGameVi ?? []),
          ...(wrchina?.midLateGameVi ?? []),
          ...(wrchina?.proTipsVi ?? []),
          ...(wrchina?.strengthsVi ?? []),
          ...(wrchina?.weaknessesVi ?? []),
          ...(wrchina?.combosVi ?? []),
          wrchina?.introVi ?? '',
        ]
          .map(normSentence)
          .filter((s) => s.length >= 40),
      );

      for (const ab of data.wrmeta.abilities) {
        if (ab.tipsVi && ab.tipsVi.length > 0) {
          totalSlots += 1;
          for (const tip of ab.tipsVi) {
            const nt = normSentence(tip);
            for (const wc of wrchinaSet) {
              if (nt.length >= 45 && wc.includes(nt)) {
                issues.push(`${c.id} (${ab.keyLabel}): tipsVi vẫn lấy câu từ wrchinaGuide`);
                break;
              }
            }
            if (looksLikeRawEnglish(tip)) issues.push(`${c.id} (${ab.keyLabel}): tipsVi còn tiếng Anh thô`);
            if (containsChineseCharacters(tip)) issues.push(`${c.id} (${ab.keyLabel}): tipsVi dính chữ Trung`);
          }
        }
      }
    }

    expect(totalSlots).toBeGreaterThanOrEqual(650);
    expect(
      issues,
      `Phát hiện ${issues.length} lỗi Mẹo Kỹ Năng:\n${issues.slice(0, 20).join('\n')}`,
    ).toEqual([]);
  });

  it('C28.4: ChampionDetailPage KHÔNG truyền wrchinaGuide lên giao diện Hướng dẫn tướng & Tab Mẹo Chơi dùng lưới 2 cột (01 trái | 02 phải) + 03 full width', () => {
    const detailSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx'),
      'utf-8',
    );
    expect(
      detailSrc,
      'ChampionDetailPage không được truyền wrchinaGuide vào ChampionGameplayGuideSection nữa',
    ).not.toMatch(/wrchinaGuide=\{championDetail\.wrchinaGuide\}/);

    const gameplaySrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
      'utf-8',
    );
    expect(
      gameplaySrc,
      'Tab Mẹo Chơi phải dùng lưới lg:grid-cols-2 giống ảnh gốc WR-Meta (01 | 02 song song)',
    ).toContain('lg:grid-cols-2');
    expect(
      gameplaySrc,
      'Thẻ 03 trong Tab Mẹo Chơi phải trải rộng lg:col-span-2 bên dưới giống WR-Meta',
    ).toContain('lg:col-span-2');
  });
});
