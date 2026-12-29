import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { DictionaryData } from '../src/core/types/index.ts';
import {
  buildScoreboardScanResultFromOcr,
  extractChampionsFromOcrText,
} from '../src/core/scanner-engine/ocr-parser.ts';
import {
  buildCalibrationFromTwoTaps,
  computeSlotBoxes,
} from '../src/core/scanner-engine/layout-presets.ts';

const dictPath = path.resolve(process.cwd(), 'public/data/dictionary.json');
const REAL_CHAMPIONS = (JSON.parse(fs.readFileSync(dictPath, 'utf8')) as DictionaryData).champions;

describe('14 — Đọc Bảng Điểm Bằng OCR Cục Bộ (Không Cần Căn Khung) & Chạm 2 Điểm', () => {
  it('đọc chuẩn xác 10 tướng từ ảnh Bảng Điểm iPad thật (kể cả khi tên bị mờ nhẹ 1 chữ cái & dính tên người chơi)', () => {
    const allyOcrReal = `
      CánhBạcGi... 1/4/0
      | Tryndamere =
      So D Usopp 1/2/0
      | Evelynn LY
      RùaDJ 0/1/1
      ] Sivir :
      PlayValora... 0/4/0
      Yone
      Dazaii 0/3/1
      5 aster Yi DS
    `;
    const enemyOcrReal = `
      GaMayHoa... 6/0/0
      > Syndra
      #321
      FAINT... 3/0/0
      _ , Shyvana
      J nai gia 2/0/2
      Lucian
      mam Edn 1/1/3
      Blitzcrank
      DifthKillah 2/1/0
      ) Aatrox
    `;

    const res = buildScoreboardScanResultFromOcr({
      allyOcrText: allyOcrReal,
      enemyOcrText: enemyOcrReal,
      champions: REAL_CHAMPIONS,
      presetId: 'ipad_landscape',
      imageWidth: 2752,
      imageHeight: 2064,
    });

    expect(res.shouldAutoApply).toBe(true);
    expect(res.allyChampionIds).toEqual(['tryndamere', 'evelynn', 'sivir', 'yone', 'masteryi']);
    expect(res.enemyChampionIds).toEqual(['syndra', 'shyvana', 'lucian', 'blitzcrank', 'aatrox']);
    expect(res.averageConfidence).toBeGreaterThanOrEqual(85);
  });

  it('không nhận nhầm tên tướng ngắn (Vi) bên trong tên tướng khác (Sivir) hoặc tên người chơi', () => {
    const found = extractChampionsFromOcrText('PlayValora\nSivir\nDavidPro', REAL_CHAMPIONS);
    expect(found.map((f) => f.championId)).toEqual(['sivir']);
  });

  it('ưu tiên 5 tên tướng khớp chuẩn thay vì tên người chơi gần giống (khớp mờ) khi có hơn 5 dòng ứng viên', () => {
    const noisyColumn = [
      'Janna1', // khớp mờ Janna (86%), chỉ là tên người chơi!
      'Tryndamere',
      'Evelynn',
      'Sivir',
      'Yone',
      'Aatrox',
    ].join('\n');
    const found = extractChampionsFromOcrText(noisyColumn, REAL_CHAMPIONS);
    expect(found.map((f) => f.championId)).toEqual([
      'tryndamere',
      'evelynn',
      'sivir',
      'yone',
      'aatrox',
    ]);
  });

  it('căn khung bằng 2 lần chạm (Ta #1 & Địch #5) tạo tọa độ hợp lệ khớp đúng tâm điểm chạm', () => {
    const cal = buildCalibrationFromTwoTaps({
      ally1Center: { x: 0.08, y: 0.34 },
      enemy5Center: { x: 0.54, y: 0.75 },
      presetId: 'ipad_landscape',
      screenMode: 'scoreboard',
    });
    const layout = computeSlotBoxes(cal);
    const a0 = layout.allyBoxes[0];
    const centerY = a0.y + a0.h / 2;
    expect(Math.abs(centerY - 0.34)).toBeLessThan(0.02);
  });
});
