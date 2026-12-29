import type {
  ChampionVisualFingerprint,
  DevicePresetId,
  ScannedSlotResult,
  ScanScreenMode,
  ScreenshotScanResult,
  SlotCandidate,
} from '../types/scanner.ts';

const EMPTY_VARIANCE_THRESHOLD = 11.5;
const LOW_CONFIDENCE_THRESHOLD = 45;

export function computeColorVariance(rgbVector: number[]): number {
  if (rgbVector.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < rgbVector.length; i++) {
    sum += rgbVector[i];
  }
  const mean = sum / rgbVector.length;
  let sqDiffSum = 0;
  for (let i = 0; i < rgbVector.length; i++) {
    const d = rgbVector[i] - mean;
    sqDiffSum += d * d;
  }
  return Math.sqrt(sqDiffSum / rgbVector.length);
}

export function isEmptySlotVector(rgbVector: number[]): boolean {
  if (rgbVector.length === 0) return true;
  return computeColorVariance(rgbVector) < EMPTY_VARIANCE_THRESHOLD;
}

export function computeVisualSimilarity(vecA: number[], vecB: number[]): number {
  const len = Math.min(vecA.length, vecB.length);
  if (len === 0) return 0;

  let meanA = 0;
  let meanB = 0;
  for (let i = 0; i < len; i++) {
    meanA += vecA[i];
    meanB += vecB[i];
  }
  meanA /= len;
  meanB /= len;

  // 1. Mean-centered Cosine Similarity (chống lệch độ sáng màn hình iPad / True Tone)
  let dot = 0;
  let normA = 0;
  let normB = 0;
  let absDiffSum = 0;

  for (let i = 0; i < len; i++) {
    const a = vecA[i] - meanA;
    const b = vecB[i] - meanB;
    dot += a * b;
    normA += a * a;
    normB += b * b;
    absDiffSum += Math.abs(vecA[i] - vecB[i]);
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  const cosine = denom > 0 ? dot / denom : 0; // -1 .. 1
  const cosineScore = Math.max(0, (cosine + 1) / 2); // 0 .. 1

  // 2. Color proximity (giữ phân biệt sắc độ tổng thể)
  const meanAbsDiff = absDiffSum / len; // 0 .. 255
  const colorScore = Math.max(0, 1 - meanAbsDiff / 140);

  const combined = 0.72 * cosineScore + 0.28 * colorScore;
  return Math.round(Math.max(0, Math.min(100, combined * 100)) * 10) / 10;
}

export function matchSlotFingerprint(
  slotVector: number[],
  fingerprints: ChampionVisualFingerprint[],
  topK = 3,
): SlotCandidate[] {
  const scored: SlotCandidate[] = fingerprints.map((fp) => ({
    championId: fp.championId,
    score: computeVisualSimilarity(slotVector, fp.rgb8x8),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

export function analyzeExtractedSlotVectors(params: {
  allyVectors: number[][];
  enemyVectors: number[][];
  fingerprints: ChampionVisualFingerprint[];
  screenMode: ScanScreenMode;
  presetId: DevicePresetId;
  imageWidth: number;
  imageHeight: number;
}): ScreenshotScanResult {
  const {
    allyVectors,
    enemyVectors,
    fingerprints,
    screenMode,
    presetId,
    imageWidth,
    imageHeight,
  } = params;

  const isPortraitWarning = imageWidth > 0 && imageHeight > 0 && imageWidth < imageHeight;

  interface RawSlotEval {
    team: 'ally' | 'enemy';
    slotIndex: number;
    isEmpty: boolean;
    candidates: SlotCandidate[];
  }

  const rawSlots: RawSlotEval[] = [];

  for (let i = 0; i < 5; i++) {
    const vec = allyVectors[i] ?? [];
    const empty = isEmptySlotVector(vec);
    rawSlots.push({
      team: 'ally',
      slotIndex: i,
      isEmpty: empty,
      candidates: empty ? [] : matchSlotFingerprint(vec, fingerprints, 6),
    });
  }

  for (let i = 0; i < 5; i++) {
    const vec = enemyVectors[i] ?? [];
    const empty = isEmptySlotVector(vec);
    rawSlots.push({
      team: 'enemy',
      slotIndex: i,
      isEmpty: empty,
      candidates: empty ? [] : matchSlotFingerprint(vec, fingerprints, 6),
    });
  }

  // Luật V3: Chống nhận trùng tướng #1 giữa các ô (ô điểm cao hơn giữ #1, ô sau lấy ứng viên tiếp theo chưa trùng)
  const nonEmptySorted = rawSlots
    .filter((s) => !s.isEmpty && s.candidates.length > 0)
    .sort((a, b) => (b.candidates[0]?.score ?? 0) - (a.candidates[0]?.score ?? 0));

  const assignedChampIds = new Set<string>();
  const resolvedMap = new Map<string, ScannedSlotResult>();

  for (const s of nonEmptySorted) {
    const chosen =
      s.candidates.find((c) => !assignedChampIds.has(c.championId)) ?? s.candidates[0];
    if (chosen) {
      assignedChampIds.add(chosen.championId);
    }
    const key = `${s.team}-${s.slotIndex}`;
    resolvedMap.set(key, {
      team: s.team,
      slotIndex: s.slotIndex,
      isEmpty: false,
      championId: chosen?.championId ?? null,
      confidence: chosen?.score ?? 0,
      topCandidates: s.candidates.slice(0, 3),
    });
  }

  const slots: ScannedSlotResult[] = rawSlots.map((s) => {
    const key = `${s.team}-${s.slotIndex}`;
    const resolved = resolvedMap.get(key);
    if (resolved) return resolved;
    return {
      team: s.team,
      slotIndex: s.slotIndex,
      isEmpty: true,
      championId: null,
      confidence: 0,
      topCandidates: [],
    };
  });

  const activeSlots = slots.filter((s) => !s.isEmpty && s.championId);
  const averageConfidence =
    activeSlots.length > 0
      ? Math.round(
          (activeSlots.reduce((acc, s) => acc + s.confidence, 0) / activeSlots.length) * 10,
        ) / 10
      : 0;

  const lowConfidenceWarning =
    activeSlots.length === 0 || averageConfidence < LOW_CONFIDENCE_THRESHOLD;

  let warningVi: string | undefined;
  if (isPortraitWarning) {
    warningVi =
      'Ảnh đang ở chiều dọc — hãy chụp ngang màn hình Tốc Chiến trên iPad/điện thoại rồi quét lại để khung cắt khớp chính xác.';
  } else if (lowConfidenceWarning) {
    warningVi =
      'Độ tin cậy nhận diện thấp (< 45%) — hãy kéo nhẹ thanh căn khung lưới cho khớp đúng mặt tướng trên ảnh rồi bấm Quét lại.';
  }

  const shouldAutoApply = !isPortraitWarning && !lowConfidenceWarning;

  const allyChampionIds = slots
    .filter((s) => s.team === 'ally' && s.championId)
    .map((s) => s.championId as string);
  const enemyChampionIds = slots
    .filter((s) => s.team === 'enemy' && s.championId)
    .map((s) => s.championId as string);

  return {
    screenMode,
    presetId,
    imageWidth,
    imageHeight,
    isPortraitWarning,
    lowConfidenceWarning,
    averageConfidence,
    ...(warningVi ? { warningVi } : {}),
    shouldAutoApply,
    slots,
    allyChampionIds,
    enemyChampionIds,
  };
}
