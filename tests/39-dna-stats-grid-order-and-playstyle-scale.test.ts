import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DictionaryData } from '../src/core/types/index.ts';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const CHAMPIONS_DIR = path.join(DATA_DIR, 'champions');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

const VIET_RE =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

const EXPECTED_10_ORDER = [
  ['attackdamage'],
  ['attackspeed'],
  ['heal', 'health'],
  ['healthregeneration'],
  ['mana'],
  ['manaregeneration'],
  ['armor'],
  ['magicresistance'],
  ['movementspeed'],
  ['criticalstrikechance', 'criticalstrikedamage'],
];

const normKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

describe('39 — Thứ Tự Lưới 2×5 Chỉ Số DNA, Thang 33/66/100 & Dọn Sạch 5 Lỗi Việt Hóa 144 Tướng (Spec 025)', () => {
  it('C25.1: sortDnaStatsForGrid sắp xếp đúng 5 cặp hàng (AD|AS, HP|HP REG, MANA|MP REG, ARMOR|MR, MS|CRIT) trên toàn bộ 144/144 tướng & ChampionWrMetaBuildSection sử dụng', async () => {
    const helperPath = path.join(SRC_DIR, 'core/guide-engine/dna-stats-order.ts');
    expect(fs.existsSync(helperPath), 'Thiếu src/core/guide-engine/dna-stats-order.ts').toBe(true);

    const mod = await import('../src/core/guide-engine/dna-stats-order.ts');
    expect(typeof mod.sortDnaStatsForGrid).toBe('function');

    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    const mismatches: string[] = [];

    for (const c of dict.champions) {
      const detail = JSON.parse(
        fs.readFileSync(path.join(CHAMPIONS_DIR, `${c.id}.json`), 'utf-8'),
      ) as ChampionDetailFile;
      const sorted = mod.sortDnaStatsForGrid(detail.wrmeta.dnaStats ?? []);
      if (sorted.length < 10) {
        mismatches.push(`${c.id}: chỉ có ${sorted.length} chỉ số DNA`);
        continue;
      }
      for (let i = 0; i < 10; i++) {
        const gotKey = normKey(sorted[i].keyEn);
        if (!EXPECTED_10_ORDER[i].includes(gotKey)) {
          mismatches.push(`${c.id}[${i}]: nhận "${sorted[i].keyEn}", cần ${EXPECTED_10_ORDER[i].join('/')}`);
          break;
        }
      }
    }
    expect(mismatches, `Sai thứ tự DNA:\n${mismatches.slice(0, 10).join('\n')}`).toEqual([]);

    const uiSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
      'utf-8',
    );
    expect(uiSrc).toContain('sortDnaStatsForGrid');
  });

  it('C25.2: playstyleRatingToPct100 trả đúng thang 0/33/66/100 (Annie Utility = 66, không ra 67) & ChampionWrMetaBuildSection sử dụng', async () => {
    const helperPath = path.join(SRC_DIR, 'core/guide-engine/dna-stats-order.ts');
    expect(fs.existsSync(helperPath), 'Thiếu src/core/guide-engine/dna-stats-order.ts').toBe(true);

    const mod = await import('../src/core/guide-engine/dna-stats-order.ts');
    expect(typeof mod.playstyleRatingToPct100).toBe('function');
    expect(mod.playstyleRatingToPct100(0)).toBe(0);
    expect(mod.playstyleRatingToPct100(1)).toBe(33);
    expect(mod.playstyleRatingToPct100(2)).toBe(66);
    expect(mod.playstyleRatingToPct100(3)).toBe(100);

    const uiSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
      'utf-8',
    );
    expect(uiSrc).toContain('playstyleRatingToPct100');
  });

  it('C25.3: 144/144 tướng sạch ngày DD/MM/YYYY, sạch 2 nhóm & 2 món Đồ Khắc Chế, 0 đồ build/giày/phụ kiện thiếu mô tả, 0 tiêu đề Build Cộng Đồng ngoại ngữ', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    const issues: string[] = [];

    for (const c of dict.champions) {
      const detail = JSON.parse(
        fs.readFileSync(path.join(CHAMPIONS_DIR, `${c.id}.json`), 'utf-8'),
      ) as ChampionDetailFile;
      const wm = detail.wrmeta;

      if (wm.updatedDateVi && /\b(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/i.test(wm.updatedDateVi)) {
        issues.push(`${c.id}: updatedDateVi còn tháng tiếng Anh ("${wm.updatedDateVi}")`);
      }

      for (const g of wm.counterItemGroups) {
        if (!VIET_RE.test(g.groupTitleVi)) {
          issues.push(`${c.id}: nhóm khắc chế còn tiếng Anh ("${g.groupTitleVi}")`);
        }
        if (g.groupDescVi && !VIET_RE.test(g.groupDescVi)) {
          issues.push(`${c.id}: mô tả nhóm khắc chế "${g.groupKeyEn}" còn tiếng Anh`);
        }
        for (const it of g.items) {
          if (it.nameVi === 'Ignite' || it.nameVi === 'Abyssal Mask') {
            issues.push(`${c.id}: món khắc chế "${it.nameVi}" chưa Việt hóa`);
          }
        }
      }

      for (const it of [...wm.startItems, ...wm.coreItems, ...wm.boots, ...wm.exampleFullBuild, ...wm.situationalItems]) {
        if (!it.shortEffectVi && !it.passiveVi && (!it.statsVi || it.statsVi.length === 0)) {
          issues.push(`${c.id}: trang bị "${it.nameEn}" thiếu mô tả công dụng`);
        }
      }

      for (const cb of wm.communityBuilds) {
        if (!VIET_RE.test(cb.titleVi)) {
          issues.push(`${c.id}: tiêu đề Build Cộng Đồng ngoại ngữ ("${cb.titleVi}")`);
        }
      }
    }

    expect(issues, `Phát hiện ${issues.length} lỗi Việt hóa trên 144 tướng:\n${issues.slice(0, 20).join('\n')}`).toEqual([]);
  });

  it('C25.4: Lịch sử Bản Vá trên 144/144 tướng sạch tag tiếng Anh ([New]/[Adjustment]/[Removed]) và thuật ngữ chỉ số cơ bản đã Việt hóa', () => {
    const dict = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8'),
    ) as DictionaryData;
    const rawPatchLeaks: string[] = [];
    const FORBIDDEN_PATCH_RE =
      /\[(?:New|Newly Added|Adjustment|Adjusted|Removed|Bug\s*Fix|Buff|Nerf)\]|^(?:Base Damage|Bonus damage|Damage Reduction|Turret damage ratio|Minion damage ratio|Damage ratio to minions|Critical Damage|Critical Strike Damage|Minimum damage|Maximum damage|Healing effect)/i;

    for (const c of dict.champions) {
      const detail = JSON.parse(
        fs.readFileSync(path.join(CHAMPIONS_DIR, `${c.id}.json`), 'utf-8'),
      ) as ChampionDetailFile;
      for (const p of detail.wrmeta.patchChanges) {
        for (const sec of p.sections) {
          for (const line of sec.linesVi) {
            if (FORBIDDEN_PATCH_RE.test(line.trim())) {
              rawPatchLeaks.push(`${c.id} (${p.patch}): ${line.slice(0, 75)}`);
            }
          }
        }
      }
    }

    expect(
      rawPatchLeaks,
      `Còn ${rawPatchLeaks.length} dòng bản vá chưa Việt hóa:\n${rawPatchLeaks.slice(0, 20).join('\n')}`,
    ).toEqual([]);
  });
});
