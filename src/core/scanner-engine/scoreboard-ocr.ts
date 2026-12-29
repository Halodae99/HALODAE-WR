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

  // Chuyển sang xám đảo ngược tăng tương phản (chữ sáng trên nền tối game -> chữ đen đậm trên nền trắng)
  const imgData = ctx.getImageData(0, 0, dw, dh);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const inv = Math.max(0, Math.min(255, Math.round((255 - lum - 20) * 1.35)));
    d[i] = inv;
    d[i + 1] = inv;
    d[i + 2] = inv;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export async function scanScoreboardWithLocalOcr(params: {
  file: Blob;
  champions: Champion[];
}): Promise<{ result: ScreenshotScanResult; usedCalibration: GridCalibration }> {
  const { file, champions } = params;
  const url = URL.createObjectURL(file);

  let allyCanvas: HTMLCanvasElement | null = null;
  let enemyCanvas: HTMLCanvasElement | null = null;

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

    // Dải cột tên tướng thích ứng cho cả iPad 4:3, 16:9 và điện thoại 20:9 mà không cần căn khung!
    const allyX0 = presetId === 'ipad_landscape' ? 0.095 : presetId === 'wide_16_9' ? 0.13 : 0.17;
    const allyX1 = presetId === 'ipad_landscape' ? 0.30 : presetId === 'wide_16_9' ? 0.34 : 0.38;
    const enemyX0 = presetId === 'ipad_landscape' ? 0.545 : 0.54;
    const enemyX1 = presetId === 'ipad_landscape' ? 0.76 : 0.77;

    allyCanvas = preprocessColumnCanvas(img, allyX0, allyX1, 0.25, 0.86);
    enemyCanvas = preprocessColumnCanvas(img, enemyX0, enemyX1, 0.25, 0.86);

    const worker = await getOcrWorker();
    const allyRes = await worker.recognize(allyCanvas);
    const enemyRes = await worker.recognize(enemyCanvas);

    const result = buildScoreboardScanResultFromOcr({
      allyOcrText: allyRes.data.text,
      enemyOcrText: enemyRes.data.text,
      champions,
      presetId,
      imageWidth: origW,
      imageHeight: origH,
    });

    return { result, usedCalibration };
  } finally {
    URL.revokeObjectURL(url);
    if (allyCanvas) {
      allyCanvas.width = 0;
      allyCanvas.height = 0;
    }
    if (enemyCanvas) {
      enemyCanvas.width = 0;
      enemyCanvas.height = 0;
    }
  }
}
