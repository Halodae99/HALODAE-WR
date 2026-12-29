import { createWorker, type Worker } from 'tesseract.js';
import type { Champion } from '../types/index.ts';
import type { GridCalibration, ScreenshotScanResult } from '../types/scanner.ts';
import {
  createDefaultCalibration,
  detectPresetFromImageDimensions,
} from './layout-presets.ts';
import { buildScoreboardScanResultFromOcr } from './ocr-parser.ts';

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

export async function scanScoreboardWithLocalOcr(params: {
  file: Blob;
  champions: Champion[];
}): Promise<{ result: ScreenshotScanResult; usedCalibration: GridCalibration }> {
  const { file, champions } = params;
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

    return { result, usedCalibration };
  } finally {
    URL.revokeObjectURL(url);
    for (const c of canvasesToFree) {
      c.width = 0;
      c.height = 0;
    }
  }
}
