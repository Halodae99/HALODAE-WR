import { describe, expect, it } from 'vitest';
import {
  analyzeExtractedSlotVectors,
  computeVisualSimilarity,
  isEmptySlotVector,
  matchSlotFingerprint,
} from '../src/core/scanner-engine/index.ts';
import {
  computeSlotBoxes,
  createDefaultCalibration,
} from '../src/core/scanner-engine/layout-presets.ts';
import type { ChampionVisualFingerprint } from '../src/core/types/scanner.ts';

function makePatternVector(seed: number, brightnessShift = 0): number[] {
  const vec: number[] = [];
  for (let i = 0; i < 64; i++) {
    const r = Math.max(0, Math.min(255, ((i * 19 + seed * 53) % 200) + 25 + brightnessShift));
    const g = Math.max(0, Math.min(255, ((i * 37 + seed * 97) % 200) + 25 + brightnessShift));
    const b = Math.max(0, Math.min(255, ((i * 71 + seed * 29) % 200) + 25 + brightnessShift));
    vec.push(r, g, b);
  }
  return vec;
}

function makeFlatVector(r: number, g: number, b: number): number[] {
  const vec: number[] = [];
  for (let i = 0; i < 64; i++) vec.push(r, g, b);
  return vec;
}

const SAMPLE_FINGERPRINTS: ChampionVisualFingerprint[] = [
  { championId: 'garen', rgb8x8: makePatternVector(1) },
  { championId: 'ahri', rgb8x8: makePatternVector(2) },
  { championId: 'malphite', rgb8x8: makePatternVector(3) },
  { championId: 'leesin', rgb8x8: makePatternVector(4) },
  { championId: 'jinx', rgb8x8: makePatternVector(5) },
  { championId: 'lulu', rgb8x8: makePatternVector(6) },
];

describe('09 — Bộ Quét Ảnh Cục Bộ Không AI & Khung Lưới iPad (S2.1, V1-V4)', () => {
  it('Preset iPad ngang tạo đủ 5 ô Ta + 5 ô Địch hợp lệ trong [0..1] và phản hồi đúng thanh căn chỉnh', () => {
    const cal = createDefaultCalibration('ipad_landscape', 'scoreboard');
    const baseLayout = computeSlotBoxes(cal);

    expect(baseLayout.allyBoxes).toHaveLength(5);
    expect(baseLayout.enemyBoxes).toHaveLength(5);
    for (const box of [...baseLayout.allyBoxes, ...baseLayout.enemyBoxes]) {
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.w).toBeLessThanOrEqual(1);
      expect(box.y + box.h).toBeLessThanOrEqual(1);
    }

    const shifted = computeSlotBoxes({ ...cal, offsetX: 0.03, offsetY: -0.02 });
    expect(shifted.allyBoxes[0].x).toBeGreaterThan(baseLayout.allyBoxes[0].x);
    expect(shifted.allyBoxes[0].y).toBeLessThan(baseLayout.allyBoxes[0].y);
  });

  it('nhận diện chính xác ô trống tối đồng nhất ở Cấm/Chọn và không nhầm với ảnh tướng (V2)', () => {
    expect(isEmptySlotVector(makeFlatVector(15, 20, 28))).toBe(true);
    expect(isEmptySlotVector(makePatternVector(1))).toBe(false);
  });

  it('so khớp dấu vân tay bền vững với thay đổi độ sáng màn hình iPad (True Tone / Night Shift)', () => {
    const garenBase = SAMPLE_FINGERPRINTS[0].rgb8x8;
    const garenBrighter = makePatternVector(1, 20);

    expect(computeVisualSimilarity(garenBase, garenBase)).toBeGreaterThanOrEqual(99);
    expect(computeVisualSimilarity(garenBase, garenBrighter)).toBeGreaterThanOrEqual(80);

    const top3 = matchSlotFingerprint(garenBrighter, SAMPLE_FINGERPRINTS, 3);
    expect(top3).toHaveLength(3);
    expect(top3[0].championId).toBe('garen');
  });

  it('chống nhận trùng tướng #1 giữa 2 ô trên cùng ảnh: ô khớp cao hơn giữ #1, ô kia tự lấy ứng viên #2 chưa trùng (V3)', () => {
    const garenExact = makePatternVector(1, 0);
    // Tạo vector pha 75% Garen + 25% Ahri (vẫn giống Garen nhất nhưng thấp điểm hơn garenExact)
    const garenMixedAhri = garenExact.map((v, i) =>
      Math.round(v * 0.72 + SAMPLE_FINGERPRINTS[1].rgb8x8[i] * 0.28),
    );
    const empty = makeFlatVector(12, 16, 22);

    const result = analyzeExtractedSlotVectors({
      allyVectors: [garenExact, garenMixedAhri, empty, empty, empty],
      enemyVectors: [SAMPLE_FINGERPRINTS[2].rgb8x8, empty, empty, empty, empty],
      fingerprints: SAMPLE_FINGERPRINTS,
      screenMode: 'champ_select',
      presetId: 'ipad_landscape',
      imageWidth: 1280,
      imageHeight: 960,
    });

    expect(result.isPortraitWarning).toBe(false);
    expect(result.allyChampionIds).toHaveLength(2);
    expect(result.allyChampionIds[0]).toBe('garen');
    expect(result.allyChampionIds[1]).not.toBe('garen');
    expect(new Set([...result.allyChampionIds, ...result.enemyChampionIds]).size).toBe(3);
  });

  it('cảnh báo ảnh xoay dọc (Portrait) và không tự ghi đè đội hình khi ảnh sai hướng (V1)', () => {
    const empty = makeFlatVector(12, 16, 22);
    const res = analyzeExtractedSlotVectors({
      allyVectors: [SAMPLE_FINGERPRINTS[0].rgb8x8, empty, empty, empty, empty],
      enemyVectors: [SAMPLE_FINGERPRINTS[1].rgb8x8, empty, empty, empty, empty],
      fingerprints: SAMPLE_FINGERPRINTS,
      screenMode: 'scoreboard',
      presetId: 'ipad_landscape',
      imageWidth: 750,
      imageHeight: 1334,
    });

    expect(res.isPortraitWarning).toBe(true);
    expect(res.shouldAutoApply).toBe(false);
    expect(res.warningVi).toBeTruthy();
  });
});
