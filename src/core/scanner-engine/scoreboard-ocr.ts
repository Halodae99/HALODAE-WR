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
import type {
  LiveMatchState,
  RuneSpellFingerprintsData,
  ScannedPlayerStats,
} from '../types/tactics.ts';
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
import {
  getScoreboardTelemetryGeometry,
  matchRuneOrSpellSamples,
} from './rune-spell-matcher.ts';
import {
  determineGamePhase,
  formatClockFromSeconds,
  parseCompactTeamGold,
  parseGoldValue,
  parseKdaString,
  parseLevelValue,
  parseMatchClockSeconds,
  parseTeamKillCount,
  reconcileScoreboardTotals,
} from '../tactics-engine/live-state-parser.ts';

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

type CellChannelMode = 'luma' | 'adaptive_luma' | 'blue_channel' | 'red_channel' | 'adaptive_maxrgb';

/**
 * Cắt 1 ô đơn lẻ ra canvas riêng có viền trắng đệm rộng để nhận diện bằng PSM 7 (1 dòng) hoặc PSM 8 (1 từ),
 * khắc phục triệt để lỗi Tesseract PSM 3 tự bỏ rơi dòng tướng đang chết/tối màu khi ghép nhiều hàng (Spec 010).
 */
function renderSingleCellCanvas(params: {
  img: HTMLImageElement;
  box: NormalizedBox;
  targetH: number;
  mode: CellChannelMode;
  threshold?: number;
  contrastMult?: number;
  maskCircle?: boolean;
}): HTMLCanvasElement {
  const {
    img,
    box,
    targetH,
    mode,
    threshold = 150,
    contrastMult = 3.2,
    maskCircle = false,
  } = params;
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  const sx = Math.max(0, Math.floor(box.x * origW));
  const sy = Math.max(0, Math.floor(box.y * origH));
  const sw = Math.max(1, Math.floor(box.w * origW));
  const sh = Math.max(1, Math.floor(box.h * origH));
  const dw = Math.max(1, Math.round(sw * (targetH / sh)));
  const pad = 18;

  const tmp = document.createElement('canvas');
  tmp.width = dw;
  tmp.height = targetH;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });

  const out = document.createElement('canvas');
  out.width = dw + pad * 2;
  out.height = targetH + pad * 2;
  const octx = out.getContext('2d', { willReadFrequently: true });
  if (!tctx || !octx) {
    tmp.width = 0;
    tmp.height = 0;
    return out;
  }

  octx.fillStyle = '#ffffff';
  octx.fillRect(0, 0, out.width, out.height);

  tctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, targetH);
  const imgData = tctx.getImageData(0, 0, dw, targetH);
  const d = imgData.data;

  const vals = new Float32Array(dw * targetH);
  for (let i = 0; i < vals.length; i++) {
    const r = d[i * 4];
    const g = d[i * 4 + 1];
    const b = d[i * 4 + 2];
    if (mode === 'blue_channel') vals[i] = Math.max(b, g);
    else if (mode === 'red_channel') vals[i] = r;
    else if (mode === 'adaptive_maxrgb') vals[i] = Math.max(r, g, b);
    else vals[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  let effThresh = threshold;
  let effMult = contrastMult;
  if (mode === 'adaptive_luma' || mode === 'adaptive_maxrgb') {
    const sorted = Array.from(vals).sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length * 0.5)] ?? 40;
    const p96 = sorted[Math.floor(sorted.length * 0.96)] ?? 160;
    effThresh = p50 + (p96 - p50) * 0.48;
    effMult = 255 / Math.max(16, (p96 - p50) * 0.42);
  }

  const cx = (dw - 1) / 2;
  const cy = (targetH - 1) / 2;
  const maxR = Math.min(dw, targetH) * 0.44;
  const maxR2 = maxR * maxR;

  for (let y = 0; y < targetH; y++) {
    for (let x = 0; x < dw; x++) {
      const idx = y * dw + x;
      let v: number;
      if (maskCircle && (x - cx) * (x - cx) + (y - cy) * (y - cy) > maxR2) {
        // K2: Xóa sạch viền vòng tròn ở 4 góc ô Cấp độ để tránh dính nét thành "81"
        v = 255;
      } else {
        v = Math.max(0, Math.min(255, Math.round((effThresh - vals[idx]) * effMult)));
      }
      const p = idx * 4;
      d[p] = v;
      d[p + 1] = v;
      d[p + 2] = v;
      d[p + 3] = 255;
    }
  }

  tctx.putImageData(imgData, 0, 0);
  octx.drawImage(tmp, pad, pad);
  tmp.width = 0;
  tmp.height = 0;
  return out;
}

async function recognizeSingleCell(params: {
  img: HTMLImageElement;
  worker: Worker;
  box: NormalizedBox;
  targetH: number;
  mode: CellChannelMode;
  threshold?: number;
  contrastMult?: number;
  maskCircle?: boolean;
}): Promise<string> {
  const canvas = renderSingleCellCanvas(params);
  try {
    const res = await params.worker.recognize(canvas);
    return res.data.text.trim();
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function scanLiveMatchStateFromScoreboard(params: {
  img: HTMLImageElement;
  worker: Worker;
  presetId: GridCalibration['presetId'];
  allyChampionIds: string[];
  enemyChampionIds: string[];
  allyItemRows?: ScannedEnemyItemRow[];
  enemyItemRows?: ScannedEnemyItemRow[];
  runeSpellFingerprints?: RuneSpellFingerprintsData | null;
}): Promise<LiveMatchState> {
  const {
    img,
    worker,
    presetId,
    allyChampionIds,
    enemyChampionIds,
    allyItemRows = [],
    enemyItemRows = [],
    runeSpellFingerprints,
  } = params;

  const geom = getScoreboardTelemetryGeometry(presetId);

  let matchTimeSec: number | null = null;
  let headerAllyKills: number | null = null;
  let headerEnemyKills: number | null = null;
  let hudAllyKills: number | null = null;
  let hudEnemyKills: number | null = null;
  let headerAllyGold: number | null = null;
  let headerEnemyGold: number | null = null;

  const rowStatsByTag = new Map<
    string,
    { level: number | null; kda: { kills: number; deaths: number; assists: number } | null; gold: number | null }
  >();
  const ensureTag = (tag: string) => {
    let entry = rowStatsByTag.get(tag);
    if (!entry) {
      entry = { level: null, kda: null, gold: null };
      rowStatsByTag.set(tag, entry);
    }
    return entry;
  };

  // 1. Đọc đơn ô PSM 7 / PSM 8 kèm ngưỡng thích ứng dự phòng (K1, K2, K4, K6)
  try {
    // 1a. Đồng hồ trận (PSM 7)
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789:',
      tessedit_pageseg_mode: '7' as never,
    });
    const clockRaw = await recognizeSingleCell({
      img,
      worker,
      box: geom.clockBox,
      targetH: 52,
      mode: 'luma',
      threshold: 150,
      contrastMult: 3.2,
    });
    matchTimeSec = parseMatchClockSeconds(clockRaw);
    if (matchTimeSec === null) {
      const clockAd = await recognizeSingleCell({
        img,
        worker,
        box: geom.clockBox,
        targetH: 52,
        mode: 'adaptive_luma',
      });
      matchTimeSec = parseMatchClockSeconds(clockAd);
    }

    // 1b. 10 ô K/D/A (PSM 7 — ưu tiên luma chuẩn 150/3.0, fallback adaptive_luma cho hàng chết/tối màu)
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789/ ',
      tessedit_pageseg_mode: '7' as never,
    });
    for (let r = 0; r < 5; r++) {
      const rowY = geom.startY + r * geom.stepY;
      for (const side of ['ally', 'enemy'] as const) {
        const tag = `${side === 'ally' ? 'A' : 'E'}${r + 1}`;
        const box: NormalizedBox = {
          x: side === 'ally' ? geom.allyKdaX : geom.enemyKdaX,
          y: rowY + geom.kdaYOffset,
          w: geom.kdaW,
          h: geom.kdaH,
        };
        const raw1 = await recognizeSingleCell({
          img,
          worker,
          box,
          targetH: 52,
          mode: 'luma',
          threshold: 150,
          contrastMult: 3.0,
        });
        let kda = parseKdaString(raw1);
        if (!kda) {
          const raw2 = await recognizeSingleCell({
            img,
            worker,
            box,
            targetH: 52,
            mode: 'adaptive_luma',
          });
          kda = parseKdaString(raw2);
        }
        ensureTag(tag).kda = kda;
      }
    }

    // 1c. 10 ô Vàng từng tướng (PSM 7 — fallback adaptive_luma cứu 100% hàng tướng đang chết như Tryndamere 6.355g)
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789., ',
      tessedit_pageseg_mode: '7' as never,
    });
    for (let r = 0; r < 5; r++) {
      const rowY = geom.startY + r * geom.stepY;
      for (const side of ['ally', 'enemy'] as const) {
        const tag = `${side === 'ally' ? 'A' : 'E'}${r + 1}`;
        const box: NormalizedBox = {
          x: side === 'ally' ? geom.allyGoldX : geom.enemyGoldX,
          y: rowY + geom.goldYOffset,
          w: geom.goldW,
          h: geom.goldH,
        };
        const raw1 = await recognizeSingleCell({
          img,
          worker,
          box,
          targetH: 52,
          mode: 'luma',
          threshold: 130,
          contrastMult: 3.4,
        });
        let gold = parseGoldValue(raw1);
        if (gold === null) {
          const raw2 = await recognizeSingleCell({
            img,
            worker,
            box,
            targetH: 52,
            mode: 'adaptive_luma',
          });
          gold = parseGoldValue(raw2);
        }
        ensureTag(tag).gold = gold;
      }
    }

    // 1d. Tổng Vàng Thanh Tiêu Đề Bảng Điểm (22,8K vs 26,9K — PSM 7 + adaptive_maxrgb)
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789.,Kk',
      tessedit_pageseg_mode: '7' as never,
    });
    const hAllyGoldRaw = await recognizeSingleCell({
      img,
      worker,
      box: geom.headerAllyGoldBox,
      targetH: 54,
      mode: 'adaptive_maxrgb',
    });
    headerAllyGold = parseCompactTeamGold(hAllyGoldRaw);

    const hEnemyGoldRaw = await recognizeSingleCell({
      img,
      worker,
      box: geom.headerEnemyGoldBox,
      targetH: 54,
      mode: 'adaptive_maxrgb',
    });
    headerEnemyGold = parseCompactTeamGold(hEnemyGoldRaw);

    // 1e. 10 ô Cấp độ (PSM 8 + maskCircle chống dính viền tròn) & 4 ô Tỉ số mạng Tiêu đề + HUD (tách kênh Xanh/Đỏ)
    await worker.setParameters({
      tessedit_char_whitelist: '0123456789',
      tessedit_pageseg_mode: '8' as never,
    });
    for (let r = 0; r < 5; r++) {
      const rowY = geom.startY + r * geom.stepY;
      for (const side of ['ally', 'enemy'] as const) {
        const tag = `${side === 'ally' ? 'A' : 'E'}${r + 1}`;
        const box: NormalizedBox = {
          x: side === 'ally' ? geom.allyLevelX : geom.enemyLevelX,
          y: rowY + geom.levelYOffset,
          w: geom.levelW,
          h: geom.levelH,
        };
        const raw1 = await recognizeSingleCell({
          img,
          worker,
          box,
          targetH: 56,
          mode: 'luma',
          threshold: 155,
          contrastMult: 3.2,
          maskCircle: true,
        });
        let lv = parseLevelValue(raw1);
        if (lv === null) {
          const raw2 = await recognizeSingleCell({
            img,
            worker,
            box,
            targetH: 56,
            mode: 'adaptive_luma',
            maskCircle: true,
          });
          lv = parseLevelValue(raw2);
        }
        ensureTag(tag).level = lv;
      }
    }

    headerAllyKills = parseTeamKillCount(
      await recognizeSingleCell({
        img,
        worker,
        box: geom.headerAllyKillsBox,
        targetH: 56,
        mode: 'blue_channel',
        threshold: 155,
        contrastMult: 3.2,
      }),
    );
    headerEnemyKills = parseTeamKillCount(
      await recognizeSingleCell({
        img,
        worker,
        box: geom.headerEnemyKillsBox,
        targetH: 56,
        mode: 'red_channel',
        threshold: 155,
        contrastMult: 3.2,
      }),
    );
    hudAllyKills = parseTeamKillCount(
      await recognizeSingleCell({
        img,
        worker,
        box: geom.hudAllyKillsBox,
        targetH: 56,
        mode: 'blue_channel',
        threshold: 155,
        contrastMult: 3.2,
      }),
    );
    hudEnemyKills = parseTeamKillCount(
      await recognizeSingleCell({
        img,
        worker,
        box: geom.hudEnemyKillsBox,
        targetH: 56,
        mode: 'red_channel',
        threshold: 155,
        contrastMult: 3.2,
      }),
    );
  } catch {
    // Bỏ qua lỗi OCR phụ để vẫn giữ kết quả từng ô đã đọc thành công
  } finally {
    // K6: Luôn khôi phục tham số Tesseract mặc định cho lần quét tên tướng tiếp theo
    try {
      await worker.setParameters({
        tessedit_char_whitelist: '',
        tessedit_pageseg_mode: '3' as never,
      });
    } catch {
      // Bỏ qua lỗi reset phụ
    }
  }

  // 2. Quét 10 Ngọc Siêu Cấp + 20 Phép Bổ Trợ bằng dấu vân tay hình ảnh (< 4ms, 0% AI!)
  const tiny = document.createElement('canvas');
  tiny.width = ITEM_GRID_SIZE;
  tiny.height = ITEM_GRID_SIZE;
  const tctx = tiny.getContext('2d', { willReadFrequently: true });

  const SHIFTS: ReadonlyArray<[number, number]> = [
    [0, 0],
    [-0.0016, 0],
    [0.0016, 0],
    [0, -0.0022],
    [0, 0.0022],
  ];

  const extractSamples = (box: NormalizedBox): number[][] => {
    if (!tctx) return [];
    return SHIFTS.map(([dx, dy]) =>
      extractSquareBoxRgb8x8(tctx, img, {
        x: Math.max(0, Math.min(1 - box.w, box.x + dx)),
        y: Math.max(0, Math.min(1 - box.h, box.y + dy)),
        w: box.w,
        h: box.h,
      }),
    );
  };

  const players: ScannedPlayerStats[] = [];
  try {
    const keystones = runeSpellFingerprints?.keystones ?? [];
    const spells = runeSpellFingerprints?.spells ?? [];

    for (const team of ['ally', 'enemy'] as const) {
      const champList = team === 'ally' ? allyChampionIds : enemyChampionIds;
      const itemRows = team === 'ally' ? allyItemRows : enemyItemRows;
      const kx = team === 'ally' ? geom.allyKeystoneX : geom.enemyKeystoneX;
      const spX = team === 'ally' ? geom.allySpellX : geom.enemySpellX;

      for (let r = 0; r < 5; r++) {
        const tag = `${team === 'ally' ? 'A' : 'E'}${r + 1}`;
        const parsed = rowStatsByTag.get(tag);
        const rowY = geom.startY + r * geom.stepY;

        let keystoneId: string | null = null;
        const spellIds: string[] = [];

        if (keystones.length > 0) {
          const ksRes = matchRuneOrSpellSamples(
            extractSamples({
              x: kx,
              y: rowY + geom.keystoneYOffset,
              w: geom.keystoneW,
              h: geom.keystoneH,
            }),
            keystones,
          );
          keystoneId = ksRes.id;
        }

        if (spells.length > 0) {
          const s1 = matchRuneOrSpellSamples(
            extractSamples({
              x: spX,
              y: rowY + geom.spellYOffset1,
              w: geom.spellW,
              h: geom.spellH,
            }),
            spells,
          );
          if (s1.id) spellIds.push(s1.id);

          const s2 = matchRuneOrSpellSamples(
            extractSamples({
              x: spX,
              y: rowY + geom.spellYOffset2,
              w: geom.spellW,
              h: geom.spellH,
            }),
            spells,
            56,
            s1.id ? new Set([s1.id]) : undefined,
          );
          if (s2.id) spellIds.push(s2.id);
        }

        const rowItemIds =
          itemRows.find((ir) => ir.enemySlotIndex === r)?.items.map((it) => it.itemId) ?? [];

        players.push({
          team,
          slotIndex: r,
          championId: champList[r] ?? null,
          level: parsed?.level ?? null,
          kills: parsed?.kda?.kills ?? null,
          deaths: parsed?.kda?.deaths ?? null,
          assists: parsed?.kda?.assists ?? null,
          gold: parsed?.gold ?? null,
          keystoneId,
          spellIds,
          itemIds: rowItemIds,
        });
      }
    }
  } finally {
    tiny.width = 0;
    tiny.height = 0;
  }

  const reconciled = reconcileScoreboardTotals({
    players,
    headerAllyKills,
    headerEnemyKills,
    hudAllyKills,
    hudEnemyKills,
    headerAllyGold,
    headerEnemyGold,
  });

  const knownLevels = reconciled.players
    .map((p) => p.level)
    .filter((x): x is number => x !== null);
  const avgLv =
    knownLevels.length > 0
      ? knownLevels.reduce((s, x) => s + x, 0) / knownLevels.length
      : null;
  const knownGolds = reconciled.players
    .map((p) => p.gold)
    .filter((x): x is number => x !== null);
  const avgGold =
    knownGolds.length > 0
      ? knownGolds.reduce((s, x) => s + x, 0) / knownGolds.length
      : null;

  const phaseInfo = determineGamePhase(matchTimeSec, avgLv, avgGold);

  return {
    matchTimeSec,
    matchTimeText: formatClockFromSeconds(matchTimeSec),
    phase: phaseInfo.phase,
    phaseLabelVi: phaseInfo.phaseLabelVi,
    allyTotalKills: reconciled.allyTotalKills,
    enemyTotalKills: reconciled.enemyTotalKills,
    allyTotalGold: reconciled.allyTotalGold,
    enemyTotalGold: reconciled.enemyTotalGold,
    goldDiff: reconciled.goldDiff,
    players: reconciled.players,
  };
}

export async function scanScoreboardWithLocalOcr(params: {
  file: Blob;
  champions: Champion[];
  itemFingerprints?: ItemVisualFingerprint[];
  runeSpellFingerprints?: RuneSpellFingerprintsData | null;
}): Promise<{ result: ScreenshotScanResult; usedCalibration: GridCalibration }> {
  const { file, champions, itemFingerprints = [], runeSpellFingerprints = null } = params;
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

    // Đọc Hiện Trạng Trận Đấu: Thời gian, KDA, Vàng, Cấp độ, Ngọc Siêu Cấp & 2 Phép Bổ Trợ (0% AI)
    if (!result.isPortraitWarning && result.shouldAutoApply) {
      const liveState = await scanLiveMatchStateFromScoreboard({
        img,
        worker,
        presetId,
        allyChampionIds: result.allyChampionIds,
        enemyChampionIds: result.enemyChampionIds,
        allyItemRows: result.allyItemRows,
        enemyItemRows: result.enemyItemRows,
        runeSpellFingerprints,
      });
      result = { ...result, liveState };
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
