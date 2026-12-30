import type { ThreatTag } from '../types/index.ts';
import type {
  DevicePresetId,
  ItemFingerprintTier,
  ItemVisualFingerprint,
  NormalizedBox,
  ScannedEnemyItemRow,
} from '../types/scanner.ts';

interface EnemyItemGridGeometry {
  startX: number;
  stepX: number;
  boxW: number;
  boxH: number;
  startY: number;
  stepY: number;
}

// Tọa độ chuẩn hóa (0..1) 5 hàng × 6 ô vuông trang bị Địch (đo trực tiếp trên ảnh iPad thật 2752×2064)
const ENEMY_ITEM_GRID: Record<DevicePresetId, EnemyItemGridGeometry> = {
  ipad_landscape: {
    startX: 0.7155,
    stepX: 0.0273,
    boxW: 0.0242,
    boxH: 0.0322,
    startY: 0.3345,
    stepY: 0.1025,
  },
  wide_16_9: {
    startX: 0.706,
    stepX: 0.0245,
    boxW: 0.0218,
    boxH: 0.0385,
    startY: 0.268,
    stepY: 0.125,
  },
  phone_tall: {
    startX: 0.688,
    stepX: 0.0212,
    boxW: 0.0188,
    boxH: 0.041,
    startY: 0.262,
    stepY: 0.128,
  },
};

// Tọa độ chuẩn hóa (0..1) 5 hàng × 6 ô vuông trang bị Đội Ta (đo trực tiếp trên ảnh iPad thật 2752×2064)
const ALLY_ITEM_GRID: Record<DevicePresetId, EnemyItemGridGeometry> = {
  ipad_landscape: {
    startX: 0.244,
    stepX: 0.0273,
    boxW: 0.0242,
    boxH: 0.0322,
    startY: 0.3345,
    stepY: 0.1025,
  },
  wide_16_9: {
    startX: 0.285,
    stepX: 0.0245,
    boxW: 0.0218,
    boxH: 0.0385,
    startY: 0.268,
    stepY: 0.125,
  },
  phone_tall: {
    startX: 0.312,
    stepX: 0.0212,
    boxW: 0.0188,
    boxH: 0.041,
    startY: 0.262,
    stepY: 0.128,
  },
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function buildGridBoxes(
  g: EnemyItemGridGeometry,
  rowYOverrides?: Array<number | null | undefined>,
): NormalizedBox[][] {
  const rows: NormalizedBox[][] = [];

  for (let r = 0; r < 5; r++) {
    const customY = rowYOverrides?.[r];
    const y = clamp(
      typeof customY === 'number' && Number.isFinite(customY)
        ? customY
        : g.startY + r * g.stepY,
      0,
      1 - g.boxH,
    );
    const cols: NormalizedBox[] = [];
    for (let s = 0; s < 6; s++) {
      const x = clamp(g.startX + s * g.stepX, 0, 1 - g.boxW);
      cols.push({
        x: Math.round(x * 10000) / 10000,
        y: Math.round(y * 10000) / 10000,
        w: g.boxW,
        h: g.boxH,
      });
    }
    rows.push(cols);
  }

  return rows;
}

export function computeAllyItemSlotBoxes(
  presetId: DevicePresetId,
  rowYOverrides?: Array<number | null | undefined>,
): NormalizedBox[][] {
  return buildGridBoxes(ALLY_ITEM_GRID[presetId], rowYOverrides);
}

export function computeEnemyItemSlotBoxes(
  presetId: DevicePresetId,
  rowYOverrides?: Array<number | null | undefined>,
): NormalizedBox[][] {
  return buildGridBoxes(ENEMY_ITEM_GRID[presetId], rowYOverrides);
}

export function isEmptyItemSlot(rgb8x8: number[]): boolean {
  if (rgb8x8.length < 192) return true;

  const pixels = Math.floor(rgb8x8.length / 3);
  let sumLum = 0;
  let sumChroma = 0;
  const lums: number[] = new Array(pixels);

  for (let i = 0; i < pixels; i++) {
    const r = rgb8x8[i * 3];
    const g = rgb8x8[i * 3 + 1];
    const b = rgb8x8[i * 3 + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    lums[i] = lum;
    sumLum += lum;
    sumChroma += Math.max(r, g, b) - Math.min(r, g, b);
  }

  const meanLum = sumLum / pixels;
  const meanChroma = sumChroma / pixels;

  let varSum = 0;
  for (let i = 0; i < pixels; i++) {
    const diff = lums[i] - meanLum;
    varSum += diff * diff;
  }
  const stdLum = Math.sqrt(varSum / pixels);

  // Ô trống bảng điểm Tốc Chiến rất phẳng (stdLum < 8.5 kể cả trên hàng xanh sáng của bản thân)
  // hoặc tối mờ không có chi tiết/sắc độ
  return stdLum < 8.5 || (meanLum < 56 && stdLum < 11 && meanChroma < 18);
}

function isDesaturatedGrayscale(rgb8x8: number[]): boolean {
  const pixels = Math.floor(rgb8x8.length / 3);
  if (pixels === 0) return false;
  let sumChroma = 0;
  for (let i = 0; i < pixels; i++) {
    const r = rgb8x8[i * 3];
    const g = rgb8x8[i * 3 + 1];
    const b = rgb8x8[i * 3 + 2];
    sumChroma += Math.max(r, g, b) - Math.min(r, g, b);
  }
  return sumChroma / pixels < 11;
}

function scoreGrayscaleLuminanceSimilarity(a: number[], b: number[]): number {
  const pixels = Math.floor(Math.min(a.length, b.length) / 3);
  if (pixels < 4) return 0;

  const la = new Array<number>(pixels);
  const lb = new Array<number>(pixels);
  let rawSumA = 0;
  let sumB = 0;

  for (let i = 0; i < pixels; i++) {
    const va = 0.299 * a[i * 3] + 0.587 * a[i * 3 + 1] + 0.114 * a[i * 3 + 2];
    const vb = 0.299 * b[i * 3] + 0.587 * b[i * 3 + 1] + 0.114 * b[i * 3 + 2];
    la[i] = va;
    lb[i] = vb;
    rawSumA += va;
    sumB += vb;
  }

  const gain = clamp(sumB / pixels / Math.max(10, rawSumA / pixels), 0.55, 2.4);
  let sumA = 0;
  let l1Sum = 0;
  for (let i = 0; i < pixels; i++) {
    la[i] = Math.min(255, la[i] * gain);
    sumA += la[i];
    l1Sum += Math.abs(la[i] - lb[i]);
  }

  const avgA = sumA / pixels;
  const avgB = sumB / pixels;
  let cov = 0;
  let varA = 0;
  let varB = 0;
  for (let i = 0; i < pixels; i++) {
    const da = la[i] - avgA;
    const db = lb[i] - avgB;
    cov += da * db;
    varA += da * da;
    varB += db * db;
  }

  const denom = Math.sqrt(varA * varB);
  const zncc = denom > 1e-6 ? cov / denom : 0;
  const znccScore = clamp((zncc + 1) * 50, 0, 100);
  const l1Score = clamp((1 - l1Sum / (pixels * 255)) * 100, 0, 100);
  return 0.7 * znccScore + 0.3 * l1Score;
}

function scoreRgbSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len < 12) return 0;

  // Nếu tướng đang lên bảng đếm số (ảnh đồ bị khử màu xám đen trắng), tự chuyển sang so khớp độ sáng ZNCC!
  if (isDesaturatedGrayscale(a)) {
    return scoreGrayscaleLuminanceSimilarity(a, b);
  }

  let rawSumA = 0;
  let sumB = 0;
  for (let i = 0; i < len; i++) {
    rawSumA += a[i];
    sumB += b[i];
  }

  // Bù sáng tự động cho tướng địch đang đứng trong Sương Mù (Fog of War làm mờ tối icon ~35%)
  const rawMeanA = rawSumA / len;
  const meanB = sumB / len;
  const gain = clamp(meanB / Math.max(10, rawMeanA), 0.55, 2.2);

  let sumA = 0;
  let l1Sum = 0;
  let meanRa = 0;
  let meanGa = 0;
  let meanBa = 0;
  let meanRb = 0;
  let meanGb = 0;
  let meanBb = 0;

  const adjA = new Array<number>(len);
  for (let i = 0; i < len; i++) {
    const va = Math.min(255, a[i] * gain);
    const vb = b[i];
    adjA[i] = va;
    sumA += va;
    l1Sum += Math.abs(va - vb);
  }

  const pixels = Math.floor(len / 3);
  for (let p = 0; p < pixels; p++) {
    meanRa += adjA[p * 3];
    meanGa += adjA[p * 3 + 1];
    meanBa += adjA[p * 3 + 2];
    meanRb += b[p * 3];
    meanGb += b[p * 3 + 1];
    meanBb += b[p * 3 + 2];
  }
  meanRa /= pixels;
  meanGa /= pixels;
  meanBa /= pixels;
  meanRb /= pixels;
  meanGb /= pixels;
  meanBb /= pixels;

  const avgA = sumA / len;
  const avgB = meanB;

  let cov = 0;
  let varA = 0;
  let varB = 0;
  for (let i = 0; i < len; i++) {
    const da = adjA[i] - avgA;
    const db = b[i] - avgB;
    cov += da * db;
    varA += da * da;
    varB += db * db;
  }

  const denom = Math.sqrt(varA * varB);
  const zncc = denom > 1e-6 ? cov / denom : 0; // -1..1
  const znccScore = clamp((zncc + 1) * 50, 0, 100);
  const rawRgbScore = clamp((1 - l1Sum / (len * 255)) * 100, 0, 100);
  const meanColorDiff =
    (Math.abs(meanRa - meanRb) + Math.abs(meanGa - meanGb) + Math.abs(meanBa - meanBb)) /
    3;
  const meanColorScore = clamp((1 - meanColorDiff / 255) * 100, 0, 100);

  return 0.6 * znccScore + 0.3 * rawRgbScore + 0.1 * meanColorScore;
}

export interface ItemSlotMatchResult {
  isEmpty: boolean;
  itemId: string | null;
  nameVi: string | null;
  iconUrl?: string;
  tier: ItemFingerprintTier | null;
  confidence: number;
  topCandidates: Array<{ itemId: string; nameVi: string; score: number }>;
}

export function matchItemRgbSamples(
  samples: number[][],
  fingerprints: ItemVisualFingerprint[],
  slotIndex: number,
  minConfidence = 54,
): ItemSlotMatchResult {
  if (samples.length === 0 || isEmptyItemSlot(samples[0]) || fingerprints.length === 0) {
    return {
      isEmpty: true,
      itemId: null,
      nameVi: null,
      tier: null,
      confidence: 0,
      topCandidates: [],
    };
  }

  const scored = fingerprints.map((fp) => {
    let score = 0;
    for (const smp of samples) {
      const s = scoreRgbSimilarity(smp, fp.rgb8x8);
      if (s > score) score = s;
    }
    // Quy tắc UI Tốc Chiến (0% AI): Ô thứ 6 (index 5) CHỈ chứa Giày hoặc Phù Phép; ô 0..4 là trang bị thường
    if (slotIndex === 5) {
      if (fp.tier === 'boots') score += 10;
      else if (fp.tier === 'enchant') score += 5;
      else score -= 15;
    } else if (fp.tier === 'boots') {
      score -= 10;
    }
    return {
      fp,
      score: Math.round(clamp(score, 0, 100) * 10) / 10,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const best = scored[0];
  const topCandidates = scored.slice(0, 3).map((s) => ({
    itemId: s.fp.itemId,
    nameVi: s.fp.nameVi,
    score: s.score,
  }));

  if (!best || best.score < minConfidence) {
    return {
      isEmpty: false,
      itemId: null,
      nameVi: null,
      tier: null,
      confidence: best?.score ?? 0,
      topCandidates,
    };
  }

  return {
    isEmpty: false,
    itemId: best.fp.itemId,
    nameVi: best.fp.nameVi,
    iconUrl: best.fp.iconUrl,
    tier: best.fp.tier,
    confidence: best.score,
    topCandidates,
  };
}

export function filterItemFingerprintsByMode(
  fingerprints: ItemVisualFingerprint[],
  mode: 'ranked' | 'aram' = 'ranked',
): ItemVisualFingerprint[] {
  return fingerprints.filter((fp) => {
    const modes = fp.gameModes;
    if (!modes || modes.length === 0) {
      return mode === 'ranked' ? !fp.aramExclusive : true;
    }
    if (mode === 'ranked') {
      return modes.includes('ranked') && fp.aramExclusive !== true;
    }
    return modes.includes('aram');
  });
}

export function matchItemRgbVector(
  sampleRgb: number[],
  fingerprints: ItemVisualFingerprint[],
  slotIndex: number,
  minConfidence = 54,
): ItemSlotMatchResult {
  return matchItemRgbSamples([sampleRgb], fingerprints, slotIndex, minConfidence);
}

export function summarizeDetectedEnemyItems(
  rows: ScannedEnemyItemRow[],
  fingerprints: ItemVisualFingerprint[],
): {
  detectedItemIds: string[];
  inferredThreats: ThreatTag[];
} {
  const fpMap = new Map(fingerprints.map((fp) => [fp.itemId, fp]));
  const seenItems = new Set<string>();
  const detectedItemIds: string[] = [];
  const threats = new Set<ThreatTag>();

  for (const row of rows) {
    for (const entry of row.items) {
      if (!seenItems.has(entry.itemId)) {
        seenItems.add(entry.itemId);
        detectedItemIds.push(entry.itemId);
      }
      const fp = fpMap.get(entry.itemId);
      if (fp?.enemyThreatSignals) {
        for (const t of fp.enemyThreatSignals) {
          threats.add(t);
        }
      }
    }
  }

  return {
    detectedItemIds,
    inferredThreats: Array.from(threats),
  };
}
