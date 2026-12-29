import { createWorker, type Worker } from 'tesseract.js';
import type { Champion } from '../types/index.ts';
import type {
  GridCalibration,
  ItemVisualFingerprint,
  NormalizedBox,
  ScannedEnemyItemEntry,
  ScannedEnemyItemRow,
  ScreenshotScanResult,
} from '../types/scanner.ts';
import {
  createDefaultCalibration,
  detectPresetFromImageDimensions,
} from './layout-presets.ts';
import { buildScoreboardScanResultFromOcr } from './ocr-parser.ts';
import {
  computeAllyItemSlotBoxes,
  computeEnemyItemSlotBoxes,
  isEmptyItemSlot,
  matchItemRgbSamples,
  summarizeDetectedEnemyItems,
} from './item-matcher.ts';

let cachedWorkerPromise: Promise<Worker> | null = null;

function getOcrWorker(): Promise<Worker> {
  if (!cachedWorkerPromise) {
    cachedWorkerPromise = createWorker('eng').catch((err) => {
      cachedWorkerPromise = null;
      throw err;
    });
  }
  return cachedWorkerPromise;
}

function preprocessColumnCanvas(
  img: HTMLImageElement,
  x0Frac: number,
  x1Frac: number,
  y0Frac: number,
  y1Frac: number,
): HTMLCanvasElement {
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  const sx = Math.floor(origW * x0Frac);
  const sy = Math.floor(origH * y0Frac);
  const sw = Math.max(1, Math.floor(origW * (x1Frac - x0Frac)));
  const sh = Math.max(1, Math.floor(origH * (y1Frac - y0Frac)));

  // Chuẩn hóa chiều rộng cột chữ lên ~600px để Tesseract đọc sắc nét nhất trên cả ảnh iPad & điện thoại
  const scale = Math.max(1.5, Math.min(3, 620 / sw));
  const dw = Math.round(sw * scale);
  const dh = Math.round(sh * scale);

  const canvas = document.createElement('canvas');
  canvas.width = dw;
  canvas.height = dh;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D.');

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

  // Đảo ngược và đẩy tương phản mạnh: chữ tên tướng màu xám nhạt trên nền xanh tối -> chữ ĐEN ĐẬM trên nền TRẮNG TINH
  const imgData = ctx.getImageData(0, 0, dw, dh);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const inv = Math.max(0, Math.min(255, Math.round((165 - lum) * 3.0)));
    d[i] = inv;
    d[i + 1] = inv;
    d[i + 2] = inv;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function getTextColumnRanges(presetId: GridCalibration['presetId']): {
  tightAlly: [number, number];
  tightEnemy: [number, number];
  wideAlly: [number, number];
  wideEnemy: [number, number];
} {
  if (presetId === 'ipad_landscape') {
    return {
      tightAlly: [0.104, 0.242],
      tightEnemy: [0.562, 0.708],
      wideAlly: [0.08, 0.30],
      wideEnemy: [0.535, 0.76],
    };
  }
  if (presetId === 'wide_16_9') {
    return {
      tightAlly: [0.165, 0.295],
      tightEnemy: [0.575, 0.715],
      wideAlly: [0.12, 0.34],
      wideEnemy: [0.535, 0.77],
    };
  }
  return {
    tightAlly: [0.195, 0.32],
    tightEnemy: [0.575, 0.715],
    wideAlly: [0.15, 0.37],
    wideEnemy: [0.53, 0.77],
  };
}

const ITEM_INNER_CROP = 0.82;
const ITEM_GRID_SIZE = 8;

function extractSquareBoxRgb8x8(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  box: NormalizedBox,
): number[] {
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;

  const fullW = box.w * origW;
  const fullH = box.h * origH;
  const cropW = fullW * ITEM_INNER_CROP;
  const cropH = fullH * ITEM_INNER_CROP;
  const sx = box.x * origW + (fullW - cropW) / 2;
  const sy = box.y * origH + (fullH - cropH) / 2;

  ctx.clearRect(0, 0, ITEM_GRID_SIZE, ITEM_GRID_SIZE);
  ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, ITEM_GRID_SIZE, ITEM_GRID_SIZE);
  const data = ctx.getImageData(0, 0, ITEM_GRID_SIZE, ITEM_GRID_SIZE).data;

  const rgb: number[] = [];
  for (let i = 0; i < ITEM_GRID_SIZE * ITEM_GRID_SIZE; i++) {
    rgb.push(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
  }
  return rgb;
}

function scanTeamItemsOnScoreboard(params: {
  img: HTMLImageElement;
  grid: NormalizedBox[][];
  championIds: string[];
  itemFingerprints: ItemVisualFingerprint[];
}): {
  itemRows: ScannedEnemyItemRow[];
  detectedItemIds: string[];
  inferredThreats: NonNullable<ScreenshotScanResult['inferredEnemyItemThreats']>;
} {
  const { img, grid, championIds, itemFingerprints } = params;

  const tinyCanvas = document.createElement('canvas');
  tinyCanvas.width = ITEM_GRID_SIZE;
  tinyCanvas.height = ITEM_GRID_SIZE;
  const ctx = tinyCanvas.getContext('2d', { willReadFrequently: true });

  // Dịch vi mô ±2 pixel quanh tâm ô để chống lệch viền giữa các đời iPad / điện thoại
  const MICRO_SHIFTS: ReadonlyArray<[number, number]> = [
    [0, 0],
    [-0.0018, 0],
    [0.0018, 0],
    [0, -0.0024],
    [0, 0.0024],
    [-0.0018, -0.0024],
  ];

  const itemRows: ScannedEnemyItemRow[] = [];
  try {
    if (ctx && itemFingerprints.length > 0) {
      for (let r = 0; r < 5; r++) {
        const items: ScannedEnemyItemEntry[] = [];
        for (let s = 0; s < 6; s++) {
          const baseBox = grid[r][s];
          const centerRgb = extractSquareBoxRgb8x8(ctx, img, baseBox);
          if (isEmptyItemSlot(centerRgb)) continue;

          const samples: number[][] = [centerRgb];
          for (let k = 1; k < MICRO_SHIFTS.length; k++) {
            const [dx, dy] = MICRO_SHIFTS[k];
            samples.push(
              extractSquareBoxRgb8x8(ctx, img, {
                x: Math.max(0, Math.min(1 - baseBox.w, baseBox.x + dx)),
                y: Math.max(0, Math.min(1 - baseBox.h, baseBox.y + dy)),
                w: baseBox.w,
                h: baseBox.h,
              }),
            );
          }

          const matched = matchItemRgbSamples(samples, itemFingerprints, s);
          if (!matched.isEmpty && matched.itemId && matched.nameVi && matched.tier) {
            items.push({
              slotIndex: s,
              itemId: matched.itemId,
              nameVi: matched.nameVi,
              iconUrl: matched.iconUrl,
              tier: matched.tier,
              confidence: matched.confidence,
            });
          }
        }
        itemRows.push({
          enemySlotIndex: r,
          championId: championIds[r] ?? null,
          items,
        });
      }
    }
  } finally {
    tinyCanvas.width = 0;
    tinyCanvas.height = 0;
  }

  const summary = summarizeDetectedEnemyItems(itemRows, itemFingerprints);
  return {
    itemRows,
    detectedItemIds: summary.detectedItemIds,
    inferredThreats: summary.inferredThreats,
  };
}

export async function scanScoreboardWithLocalOcr(params: {
  file: Blob;
  champions: Champion[];
  itemFingerprints?: ItemVisualFingerprint[];
}): Promise<{ result: ScreenshotScanResult; usedCalibration: GridCalibration }> {
  const { file, champions, itemFingerprints = [] } = params;
  const url = URL.createObjectURL(file);

  const canvasesToFree: HTMLCanvasElement[] = [];

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp ảnh này trên trình duyệt.'));
      el.src = url;
    });

    const origW = img.naturalWidth || img.width;
    const origH = img.naturalHeight || img.height;
    const presetId = detectPresetFromImageDimensions(origW, origH);
    const usedCalibration = createDefaultCalibration(presetId, 'scoreboard');
    const ranges = getTextColumnRanges(presetId);

    const worker = await getOcrWorker();

    // Lượt 1: Cắt đúng cột tên tướng (loại bỏ ảnh đại diện & cột KDA/đồ gây nhiễu)
    const allyTightCanvas = preprocessColumnCanvas(
      img,
      ranges.tightAlly[0],
      ranges.tightAlly[1],
      0.25,
      0.86,
    );
    const enemyTightCanvas = preprocessColumnCanvas(
      img,
      ranges.tightEnemy[0],
      ranges.tightEnemy[1],
      0.25,
      0.86,
    );
    canvasesToFree.push(allyTightCanvas, enemyTightCanvas);

    const allyTightRes = await worker.recognize(allyTightCanvas);
    const enemyTightRes = await worker.recognize(enemyTightCanvas);

    let result = buildScoreboardScanResultFromOcr({
      allyOcrText: allyTightRes.data.text,
      enemyOcrText: enemyTightRes.data.text,
      champions,
      presetId,
      imageWidth: origW,
      imageHeight: origH,
    });

    // Lượt 2 dự phòng (chỉ chạy nếu bên nào chưa đủ 5 tướng, ví dụ iPad tỉ lệ lạ hoặc chia đôi màn hình)
    if (result.allyChampionIds.length < 5 || result.enemyChampionIds.length < 5) {
      let allyText = allyTightRes.data.text;
      let enemyText = enemyTightRes.data.text;

      if (result.allyChampionIds.length < 5) {
        const allyWideCanvas = preprocessColumnCanvas(
          img,
          ranges.wideAlly[0],
          ranges.wideAlly[1],
          0.24,
          0.88,
        );
        canvasesToFree.push(allyWideCanvas);
        const allyWideRes = await worker.recognize(allyWideCanvas);
        const wideOnly = buildScoreboardScanResultFromOcr({
          allyOcrText: allyWideRes.data.text,
          enemyOcrText: '',
          champions,
          presetId,
          imageWidth: origW,
          imageHeight: origH,
        });
        allyText =
          wideOnly.allyChampionIds.length > result.allyChampionIds.length
            ? allyWideRes.data.text
            : `${allyTightRes.data.text}\n${allyWideRes.data.text}`;
      }

      if (result.enemyChampionIds.length < 5) {
        const enemyWideCanvas = preprocessColumnCanvas(
          img,
          ranges.wideEnemy[0],
          ranges.wideEnemy[1],
          0.24,
          0.88,
        );
        canvasesToFree.push(enemyWideCanvas);
        const enemyWideRes = await worker.recognize(enemyWideCanvas);
        const wideOnly = buildScoreboardScanResultFromOcr({
          allyOcrText: '',
          enemyOcrText: enemyWideRes.data.text,
          champions,
          presetId,
          imageWidth: origW,
          imageHeight: origH,
        });
        enemyText =
          wideOnly.enemyChampionIds.length > result.enemyChampionIds.length
            ? enemyWideRes.data.text
            : `${enemyTightRes.data.text}\n${enemyWideRes.data.text}`;
      }

      result = buildScoreboardScanResultFromOcr({
        allyOcrText: allyText,
        enemyOcrText: enemyText,
        champions,
        presetId,
        imageWidth: origW,
        imageHeight: origH,
      });
    }

    // Đọc luôn 6 ô trang bị của CẢ 5 tướng Ta & 5 tướng Địch (60 ô, 0% AI)
    if (itemFingerprints.length > 0 && !result.isPortraitWarning) {
      const allyItemScan = scanTeamItemsOnScoreboard({
        img,
        grid: computeAllyItemSlotBoxes(presetId),
        championIds: result.allyChampionIds,
        itemFingerprints,
      });
      const enemyItemScan = scanTeamItemsOnScoreboard({
        img,
        grid: computeEnemyItemSlotBoxes(presetId),
        championIds: result.enemyChampionIds,
        itemFingerprints,
      });
      result = {
        ...result,
        allyItemRows: allyItemScan.itemRows,
        detectedAllyItemIds: allyItemScan.detectedItemIds,
        enemyItemRows: enemyItemScan.itemRows,
        detectedEnemyItemIds: enemyItemScan.detectedItemIds,
        inferredEnemyItemThreats: enemyItemScan.inferredThreats,
      };
    }

    return { result, usedCalibration };
  } finally {
    URL.revokeObjectURL(url);
    for (const c of canvasesToFree) {
      c.width = 0;
      c.height = 0;
    }
  }
}
