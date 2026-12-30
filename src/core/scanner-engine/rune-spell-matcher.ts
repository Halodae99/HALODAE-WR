import type { DevicePresetId, NormalizedBox } from '../types/scanner.ts';
import type { RuneSpellVisualFingerprint } from '../types/tactics.ts';
import { isEmptyItemSlot } from './item-matcher.ts';

export interface ScoreboardTelemetryGeometry {
  clockBox: NormalizedBox;
  headerAllyKillsBox: NormalizedBox;
  headerEnemyKillsBox: NormalizedBox;
  headerAllyGoldBox: NormalizedBox;
  headerEnemyGoldBox: NormalizedBox;
  hudAllyKillsBox: NormalizedBox;
  hudEnemyKillsBox: NormalizedBox;
  startY: number;
  stepY: number;
  allySpellX: number;
  enemySpellX: number;
  spellYOffset1: number;
  spellYOffset2: number;
  spellW: number;
  spellH: number;
  allyLevelX: number;
  enemyLevelX: number;
  levelYOffset: number;
  levelW: number;
  levelH: number;
  allyKdaX: number;
  enemyKdaX: number;
  kdaYOffset: number;
  kdaW: number;
  kdaH: number;
  allyGoldX: number;
  enemyGoldX: number;
  goldYOffset: number;
  goldW: number;
  goldH: number;
  allyKeystoneX: number;
  enemyKeystoneX: number;
  keystoneYOffset: number;
  keystoneW: number;
  keystoneH: number;
}

// Đo chính xác từng pixel từ ảnh thật iPad 2752×2064 (đã kiểm tra overlay 62 ô!)
const TELEMETRY_GEOMETRY: Record<DevicePresetId, ScoreboardTelemetryGeometry> = {
  ipad_landscape: {
    clockBox: { x: 0.745, y: 0.031, w: 0.048, h: 0.026 },
    headerAllyKillsBox: { x: 0.425, y: 0.214, w: 0.025, h: 0.025 },
    headerEnemyKillsBox: { x: 0.495, y: 0.214, w: 0.036, h: 0.025 },
    headerAllyGoldBox: { x: 0.408, y: 0.238, w: 0.056, h: 0.024 },
    headerEnemyGoldBox: { x: 0.488, y: 0.238, w: 0.056, h: 0.024 },
    hudAllyKillsBox: { x: 0.735, y: 0.008, w: 0.028, h: 0.024 },
    hudEnemyKillsBox: { x: 0.785, y: 0.008, w: 0.032, h: 0.024 },
    startY: 0.3345,
    stepY: 0.1025,
    allySpellX: 0.0205,
    enemySpellX: 0.4915,
    spellYOffset1: -0.041,
    spellYOffset2: -0.004,
    spellW: 0.0235,
    spellH: 0.031,
    allyLevelX: 0.055,
    enemyLevelX: 0.525,
    levelYOffset: 0.007,
    levelW: 0.018,
    levelH: 0.019,
    allyKdaX: 0.238,
    enemyKdaX: 0.708,
    kdaYOffset: -0.041,
    kdaW: 0.072,
    kdaH: 0.032,
    allyGoldX: 0.35,
    enemyGoldX: 0.822,
    goldYOffset: -0.038,
    goldW: 0.06,
    goldH: 0.03,
    allyKeystoneX: 0.412,
    enemyKeystoneX: 0.883,
    keystoneYOffset: -0.034,
    keystoneW: 0.024,
    keystoneH: 0.032,
  },
  wide_16_9: {
    clockBox: { x: 0.77, y: 0.03, w: 0.048, h: 0.032 },
    headerAllyKillsBox: { x: 0.435, y: 0.132, w: 0.03, h: 0.032 },
    headerEnemyKillsBox: { x: 0.498, y: 0.132, w: 0.034, h: 0.032 },
    headerAllyGoldBox: { x: 0.42, y: 0.164, w: 0.052, h: 0.03 },
    headerEnemyGoldBox: { x: 0.492, y: 0.164, w: 0.052, h: 0.03 },
    hudAllyKillsBox: { x: 0.76, y: 0.006, w: 0.026, h: 0.028 },
    hudEnemyKillsBox: { x: 0.806, y: 0.006, w: 0.03, h: 0.028 },
    startY: 0.268,
    stepY: 0.125,
    allySpellX: 0.102,
    enemySpellX: 0.512,
    spellYOffset1: -0.048,
    spellYOffset2: -0.004,
    spellW: 0.02,
    spellH: 0.036,
    allyLevelX: 0.126,
    enemyLevelX: 0.536,
    levelYOffset: 0.008,
    levelW: 0.02,
    levelH: 0.032,
    allyKdaX: 0.28,
    enemyKdaX: 0.7,
    kdaYOffset: -0.044,
    kdaW: 0.066,
    kdaH: 0.034,
    allyGoldX: 0.376,
    enemyGoldX: 0.796,
    goldYOffset: -0.044,
    goldW: 0.056,
    goldH: 0.034,
    allyKeystoneX: 0.435,
    enemyKeystoneX: 0.856,
    keystoneYOffset: -0.04,
    keystoneW: 0.021,
    keystoneH: 0.038,
  },
  phone_tall: {
    clockBox: { x: 0.78, y: 0.03, w: 0.045, h: 0.035 },
    headerAllyKillsBox: { x: 0.442, y: 0.128, w: 0.028, h: 0.034 },
    headerEnemyKillsBox: { x: 0.498, y: 0.128, w: 0.032, h: 0.034 },
    headerAllyGoldBox: { x: 0.428, y: 0.162, w: 0.048, h: 0.03 },
    headerEnemyGoldBox: { x: 0.492, y: 0.162, w: 0.048, h: 0.03 },
    hudAllyKillsBox: { x: 0.77, y: 0.006, w: 0.025, h: 0.03 },
    hudEnemyKillsBox: { x: 0.812, y: 0.006, w: 0.028, h: 0.03 },
    startY: 0.262,
    stepY: 0.128,
    allySpellX: 0.135,
    enemySpellX: 0.51,
    spellYOffset1: -0.05,
    spellYOffset2: -0.004,
    spellW: 0.0175,
    spellH: 0.038,
    allyLevelX: 0.156,
    enemyLevelX: 0.532,
    levelYOffset: 0.008,
    levelW: 0.018,
    levelH: 0.034,
    allyKdaX: 0.308,
    enemyKdaX: 0.684,
    kdaYOffset: -0.046,
    kdaW: 0.06,
    kdaH: 0.036,
    allyGoldX: 0.39,
    enemyGoldX: 0.766,
    goldYOffset: -0.046,
    goldW: 0.052,
    goldH: 0.036,
    allyKeystoneX: 0.442,
    enemyKeystoneX: 0.818,
    keystoneYOffset: -0.042,
    keystoneW: 0.0185,
    keystoneH: 0.04,
  },
};

export function getScoreboardTelemetryGeometry(
  presetId: DevicePresetId,
): ScoreboardTelemetryGeometry {
  return TELEMETRY_GEOMETRY[presetId];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function isDesaturated(rgb: number[]): boolean {
  const px = Math.floor(rgb.length / 3);
  if (px === 0) return false;
  let sum = 0;
  for (let i = 0; i < px; i++) {
    const r = rgb[i * 3];
    const g = rgb[i * 3 + 1];
    const b = rgb[i * 3 + 2];
    sum += Math.max(r, g, b) - Math.min(r, g, b);
  }
  return sum / px < 11;
}

function scoreVisualIconPair(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len < 12) return 0;

  if (isDesaturated(a)) {
    const px = Math.floor(len / 3);
    const la = new Array<number>(px);
    const lb = new Array<number>(px);
    let rawA = 0;
    let sumB = 0;
    for (let i = 0; i < px; i++) {
      la[i] = 0.299 * a[i * 3] + 0.587 * a[i * 3 + 1] + 0.114 * a[i * 3 + 2];
      lb[i] = 0.299 * b[i * 3] + 0.587 * b[i * 3 + 1] + 0.114 * b[i * 3 + 2];
      rawA += la[i];
      sumB += lb[i];
    }
    const gain = clamp(sumB / px / Math.max(10, rawA / px), 0.55, 2.4);
    let sumA = 0;
    let l1 = 0;
    for (let i = 0; i < px; i++) {
      la[i] = Math.min(255, la[i] * gain);
      sumA += la[i];
      l1 += Math.abs(la[i] - lb[i]);
    }
    const avgA = sumA / px;
    const avgB = sumB / px;
    let cov = 0;
    let vA = 0;
    let vB = 0;
    for (let i = 0; i < px; i++) {
      const da = la[i] - avgA;
      const db = lb[i] - avgB;
      cov += da * db;
      vA += da * da;
      vB += db * db;
    }
    const zncc = Math.sqrt(vA * vB) > 1e-6 ? cov / Math.sqrt(vA * vB) : 0;
    return 0.7 * clamp((zncc + 1) * 50, 0, 100) + 0.3 * clamp((1 - l1 / (px * 255)) * 100, 0, 100);
  }

  let rawSumA = 0;
  let sumB = 0;
  for (let i = 0; i < len; i++) {
    rawSumA += a[i];
    sumB += b[i];
  }
  const gain = clamp(sumB / len / Math.max(10, rawSumA / len), 0.55, 2.2);

  const adjA = new Array<number>(len);
  let sumA = 0;
  let l1 = 0;
  for (let i = 0; i < len; i++) {
    adjA[i] = Math.min(255, a[i] * gain);
    sumA += adjA[i];
    l1 += Math.abs(adjA[i] - b[i]);
  }

  const avgA = sumA / len;
  const avgB = sumB / len;
  let cov = 0;
  let vA = 0;
  let vB = 0;
  for (let i = 0; i < len; i++) {
    const da = adjA[i] - avgA;
    const db = b[i] - avgB;
    cov += da * db;
    vA += da * da;
    vB += db * db;
  }
  const zncc = Math.sqrt(vA * vB) > 1e-6 ? cov / Math.sqrt(vA * vB) : 0;
  const znccScore = clamp((zncc + 1) * 50, 0, 100);
  const rgbScore = clamp((1 - l1 / (len * 255)) * 100, 0, 100);
  return 0.65 * znccScore + 0.35 * rgbScore;
}

export function matchRuneOrSpellSamples(
  samples: number[][],
  fingerprints: RuneSpellVisualFingerprint[],
  minConfidence = 56,
  excludeIds?: Set<string>,
): { id: string | null; confidence: number } {
  if (samples.length === 0 || isEmptyItemSlot(samples[0]) || fingerprints.length === 0) {
    return { id: null, confidence: 0 };
  }

  let bestId: string | null = null;
  let bestScore = 0;
  for (const fp of fingerprints) {
    if (excludeIds?.has(fp.id)) continue;
    let sc = 0;
    for (const smp of samples) {
      const s = scoreVisualIconPair(smp, fp.rgb8x8);
      if (s > sc) sc = s;
    }
    if (sc > bestScore) {
      bestScore = sc;
      bestId = fp.id;
    }
  }

  const rounded = Math.round(bestScore * 10) / 10;
  if (!bestId || rounded < minConfidence) {
    return { id: null, confidence: rounded };
  }
  return { id: bestId, confidence: rounded };
}
