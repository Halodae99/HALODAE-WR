import type {
  ChampionVisualFingerprint,
  DevicePresetId,
  GridCalibration,
  ScanScreenMode,
  ScreenshotScanResult,
} from '../types/scanner.ts';
import {
  computeSlotBoxes,
  createDefaultCalibration,
  detectPresetFromImageDimensions,
} from './layout-presets.ts';
import { analyzeExtractedSlotVectors } from './index.ts';

const MAX_CANVAS_WIDTH = 1280;
const INNER_CROP_RATIO = 0.68; // Cắt vùng trung tâm 68% bỏ viền khung tròn của game
const GRID_SIZE = 8;

async function loadImageToCanvas(file: Blob): Promise<{
  canvas: HTMLCanvasElement;
  origWidth: number;
  origHeight: number;
}> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp ảnh này trên trình duyệt.'));
      el.src = url;
    });

    const origWidth = img.naturalWidth || img.width;
    const origHeight = img.naturalHeight || img.height;
    const scale = origWidth > MAX_CANVAS_WIDTH ? MAX_CANVAS_WIDTH / origWidth : 1;
    const drawW = Math.max(1, Math.round(origWidth * scale));
    const drawH = Math.max(1, Math.round(origHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = drawW;
    canvas.height = drawH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');
    ctx.drawImage(img, 0, 0, drawW, drawH);

    return { canvas, origWidth, origHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function extractCenterRgb8x8(
  sourceCanvas: HTMLCanvasElement,
  normBox: { x: number; y: number; w: number; h: number },
  sampleCanvas: HTMLCanvasElement,
  sampleCtx: CanvasRenderingContext2D,
): number[] {
  const sx = normBox.x * sourceCanvas.width;
  const sy = normBox.y * sourceCanvas.height;
  const sw = normBox.w * sourceCanvas.width;
  const sh = normBox.h * sourceCanvas.height;

  const padX = (sw * (1 - INNER_CROP_RATIO)) / 2;
  const padY = (sh * (1 - INNER_CROP_RATIO)) / 2;

  sampleCtx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);
  sampleCtx.drawImage(
    sourceCanvas,
    sx + padX,
    sy + padY,
    Math.max(1, sw * INNER_CROP_RATIO),
    Math.max(1, sh * INNER_CROP_RATIO),
    0,
    0,
    GRID_SIZE,
    GRID_SIZE,
  );

  const data = sampleCtx.getImageData(0, 0, GRID_SIZE, GRID_SIZE).data;
  const rgb: number[] = [];
  for (let i = 0; i < data.length; i += 4) {
    rgb.push(data[i], data[i + 1], data[i + 2]);
  }
  return rgb;
}

export async function scanScreenshotFileLocally(params: {
  file: Blob;
  calibration?: GridCalibration;
  screenMode?: ScanScreenMode;
  resolveSavedCalibration?: (
    presetId: DevicePresetId,
    screenMode: ScanScreenMode,
  ) => GridCalibration | null;
  fingerprints: ChampionVisualFingerprint[];
}): Promise<{ result: ScreenshotScanResult; usedCalibration: GridCalibration }> {
  const {
    file,
    calibration,
    screenMode = calibration?.screenMode ?? 'scoreboard',
    resolveSavedCalibration,
    fingerprints,
  } = params;
  const { canvas, origWidth, origHeight } = await loadImageToCanvas(file);

  const detectedPreset = detectPresetFromImageDimensions(origWidth, origHeight);
  const usedCalibration: GridCalibration =
    calibration ??
    resolveSavedCalibration?.(detectedPreset, screenMode) ??
    createDefaultCalibration(detectedPreset, screenMode);

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = GRID_SIZE;
  sampleCanvas.height = GRID_SIZE;
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!sampleCtx) {
    canvas.width = 0;
    canvas.height = 0;
    throw new Error('Không khởi tạo được bộ lấy mẫu ảnh.');
  }

  try {
    const layout = computeSlotBoxes(usedCalibration);
    const allyVectors = layout.allyBoxes.map((b) =>
      extractCenterRgb8x8(canvas, b, sampleCanvas, sampleCtx),
    );
    const enemyVectors = layout.enemyBoxes.map((b) =>
      extractCenterRgb8x8(canvas, b, sampleCanvas, sampleCtx),
    );

    const result = analyzeExtractedSlotVectors({
      allyVectors,
      enemyVectors,
      fingerprints,
      screenMode: usedCalibration.screenMode,
      presetId: usedCalibration.presetId,
      imageWidth: origWidth,
      imageHeight: origHeight,
    });

    return { result, usedCalibration };
  } finally {
    // Giải phóng RAM trên Safari iPadOS ngay lập tức (V4)
    canvas.width = 0;
    canvas.height = 0;
    sampleCanvas.width = 0;
    sampleCanvas.height = 0;
  }
}
