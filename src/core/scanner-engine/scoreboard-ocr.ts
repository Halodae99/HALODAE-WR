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
  parseGoldValue,
  parseKdaString,
  parseLevelValue,
  parseMatchClockSeconds,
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

function drawInvertedCropOntoSheet(
  sheetCtx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  box: NormalizedBox,
  destX: number,
  destY: number,
  targetH: number,
  threshold: number,
  contrastMult = 3.4,
): number {
  const origW = img.naturalWidth || img.width;
  const origH = img.naturalHeight || img.height;
  const sx = Math.max(0, Math.floor(box.x * origW));
  const sy = Math.max(0, Math.floor(box.y * origH));
  const sw = Math.max(1, Math.floor(box.w * origW));
  const sh = Math.max(1, Math.floor(box.h * origH));
  const dw = Math.max(1, Math.round(sw * (targetH / sh)));

  const tmp = document.createElement('canvas');
  tmp.width = dw;
  tmp.height = targetH;
  const tctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!tctx) return dw;

  tctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, targetH);
  const imgData = tctx.getImageData(0, 0, dw, targetH);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, Math.round((threshold - lum) * contrastMult)));
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  tctx.putImageData(imgData, 0, 0);
  sheetCtx.drawImage(tmp, destX, destY);
  tmp.width = 0;
  tmp.height = 0;
  return dw;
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

  // C14: Tách làm 2 bảng sạch riêng biệt để đạt 10/10 KDA, 10/10 Cấp độ & 10/10 Vàng (~0.45s):
  // - Bảng 1: Thời gian + Cấp độ (khung cắt gọn trong vòng tròn cấp) + Vàng
  // - Bảng 2: Riêng 10 ô KDA với ngưỡng mềm (150, mult 3.0) giữ sắc nét dấu '/'
  const mainSheet = document.createElement('canvas');
  mainSheet.width = 620;
  mainSheet.height = 11 * 68;
  const mctx = mainSheet.getContext('2d', { willReadFrequently: true });

  const kdaSheet = document.createElement('canvas');
  kdaSheet.width = 460;
  kdaSheet.height = 10 * 70;
  const kctx = kdaSheet.getContext('2d', { willReadFrequently: true });

  let mainOcrText = '';
  let kdaOcrText = '';
  try {
    if (mctx) {
      mctx.fillStyle = '#ffffff';
      mctx.fillRect(0, 0, mainSheet.width, mainSheet.height);
      mctx.fillStyle = '#000000';
      mctx.font = 'bold 32px Arial, sans-serif';
      mctx.textBaseline = 'top';

      const drawMainRow = (
        rowIdx: number,
        tag: string,
        boxes: Array<{ box: NormalizedBox; thresh: number; mult: number }>,
      ) => {
        const y = rowIdx * 68 + 12;
        mctx.fillText(tag, 14, y + 4);
        let curX = 110;
        for (const item of boxes) {
          const w = drawInvertedCropOntoSheet(
            mctx,
            img,
            item.box,
            curX,
            y,
            44,
            item.thresh,
            item.mult,
          );
          curX += w + 54;
        }
      };

      drawMainRow(0, 'T', [{ box: geom.clockBox, thresh: 150, mult: 3.2 }]);
      for (let r = 0; r < 5; r++) {
        const rowY = geom.startY + r * geom.stepY;
        drawMainRow(1 + r, `A${r + 1}`, [
          {
            box: { x: geom.allyLevelX, y: rowY + geom.levelYOffset, w: geom.levelW, h: geom.levelH },
            thresh: 155,
            mult: 3.2,
          },
          {
            box: { x: geom.allyGoldX, y: rowY + geom.goldYOffset, w: geom.goldW, h: geom.goldH },
            thresh: 130,
            mult: 3.4,
          },
        ]);
        drawMainRow(6 + r, `E${r + 1}`, [
          {
            box: { x: geom.enemyLevelX, y: rowY + geom.levelYOffset, w: geom.levelW, h: geom.levelH },
            thresh: 155,
            mult: 3.2,
          },
          {
            box: { x: geom.enemyGoldX, y: rowY + geom.goldYOffset, w: geom.goldW, h: geom.goldH },
            thresh: 130,
            mult: 3.4,
          },
        ]);
      }

      await worker.setParameters({
        tessedit_char_whitelist: '0123456789:.AET ',
      });
      const recMain = await worker.recognize(mainSheet);
      mainOcrText = recMain.data.text;
    }

    if (kctx) {
      kctx.fillStyle = '#ffffff';
      kctx.fillRect(0, 0, kdaSheet.width, kdaSheet.height);
      kctx.fillStyle = '#000000';
      kctx.font = 'bold 32px Arial, sans-serif';
      kctx.textBaseline = 'top';

      for (let r = 0; r < 5; r++) {
        const rowY = geom.startY + r * geom.stepY;
        const ay = r * 70 + 12;
        kctx.fillText(`A${r + 1}`, 14, ay + 4);
        drawInvertedCropOntoSheet(
          kctx,
          img,
          { x: geom.allyKdaX, y: rowY + geom.kdaYOffset, w: geom.kdaW, h: geom.kdaH },
          110,
          ay,
          46,
          150,
          3.0,
        );

        const ey = (5 + r) * 70 + 12;
        kctx.fillText(`E${r + 1}`, 14, ey + 4);
        drawInvertedCropOntoSheet(
          kctx,
          img,
          { x: geom.enemyKdaX, y: rowY + geom.kdaYOffset, w: geom.kdaW, h: geom.kdaH },
          110,
          ey,
          46,
          150,
          3.0,
        );
      }

      await worker.setParameters({
        tessedit_char_whitelist: '0123456789/AE ',
      });
      const recKda = await worker.recognize(kdaSheet);
      kdaOcrText = recKda.data.text;
    }

    // Khôi phục whitelist rỗng để lần quét tên tướng tiếp theo đọc đủ chữ cái A-Z
    await worker.setParameters({ tessedit_char_whitelist: '' });
  } catch {
    try {
      await worker.setParameters({ tessedit_char_whitelist: '' });
    } catch {
      // Bỏ qua lỗi phụ
    }
  } finally {
    mainSheet.width = 0;
    mainSheet.height = 0;
    kdaSheet.width = 0;
    kdaSheet.height = 0;
  }

  let matchTimeSec: number | null = null;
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

  for (const line of mainOcrText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith('T') && matchTimeSec === null) {
      matchTimeSec = parseMatchClockSeconds(line.slice(1));
      continue;
    }
    const tagMatch = line.match(/^([AE])\s*([1-5])\s+(.+)$/);
    if (!tagMatch) continue;
    const entry = ensureTag(`${tagMatch[1]}${tagMatch[2]}`);
    const rest = tagMatch[3];
    entry.gold = parseGoldValue(rest);
    const firstToken = rest.split(/\s+/)[0] ?? '';
    entry.level = firstToken.includes('.') || firstToken.length > 2 ? null : parseLevelValue(firstToken);
  }

  for (const line of kdaOcrText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const tagMatch = line.match(/^([AE])\s*([1-5])\s+(.+)$/);
    if (!tagMatch) continue;
    const entry = ensureTag(`${tagMatch[1]}${tagMatch[2]}`);
    entry.kda = parseKdaString(tagMatch[3]);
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

  const allies = players.filter((p) => p.team === 'ally');
  const enemies = players.filter((p) => p.team === 'enemy');

  const allyTotalGold = allies.reduce((s, p) => s + (p.gold ?? 0), 0);
  const enemyTotalGold = enemies.reduce((s, p) => s + (p.gold ?? 0), 0);
  const allyTotalKills = allies.reduce((s, p) => s + (p.kills ?? 0), 0);
  const enemyTotalKills = enemies.reduce((s, p) => s + (p.kills ?? 0), 0);

  const knownLevels = players.map((p) => p.level).filter((x): x is number => x !== null);
  const avgLv =
    knownLevels.length > 0
      ? knownLevels.reduce((s, x) => s + x, 0) / knownLevels.length
      : null;
  const knownGolds = players.map((p) => p.gold).filter((x): x is number => x !== null);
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
    allyTotalKills,
    enemyTotalKills,
    allyTotalGold,
    enemyTotalGold,
    goldDiff: allyTotalGold - enemyTotalGold,
    players,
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
