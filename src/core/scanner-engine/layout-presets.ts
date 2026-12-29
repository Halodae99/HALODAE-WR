import type {
  DevicePresetId,
  GridCalibration,
  NormalizedBox,
  ScanScreenMode,
} from '../types/scanner.ts';

export interface PresetSlotLayout {
  allyBoxes: [NormalizedBox, NormalizedBox, NormalizedBox, NormalizedBox, NormalizedBox];
  enemyBoxes: [NormalizedBox, NormalizedBox, NormalizedBox, NormalizedBox, NormalizedBox];
}

interface PresetBaseGeometry {
  allyX: number;
  enemyX: number;
  startY: number;
  stepY: number;
  boxW: number;
  boxH: number;
}

// Tọa độ chuẩn hóa (0..1) theo giao diện ngang của Tốc Chiến cho từng nhóm tỷ lệ màn hình
const BASE_GEOMETRY: Record<DevicePresetId, Record<ScanScreenMode, PresetBaseGeometry>> = {
  // iPad 4:3 / 10:7 ngang (đã đo chính xác từ ảnh thật iPad 2752x2064!)
  ipad_landscape: {
    scoreboard: {
      allyX: 0.056,
      enemyX: 0.514,
      startY: 0.312,
      stepY: 0.103,
      boxW: 0.055,
      boxH: 0.073,
    },
    champ_select: {
      allyX: 0.032,
      enemyX: 0.902,
      startY: 0.175,
      stepY: 0.145,
      boxW: 0.064,
      boxH: 0.086,
    },
  },
  // Màn hình 16:9 (PC / Giả lập / iPad rộng)
  wide_16_9: {
    scoreboard: {
      allyX: 0.13,
      enemyX: 0.54,
      startY: 0.235,
      stepY: 0.125,
      boxW: 0.048,
      boxH: 0.085,
    },
    champ_select: {
      allyX: 0.035,
      enemyX: 0.915,
      startY: 0.17,
      stepY: 0.148,
      boxW: 0.049,
      boxH: 0.088,
    },
  },
  // Điện thoại màn hình dài 19.5:9 – 20:9
  phone_tall: {
    scoreboard: {
      allyX: 0.16,
      enemyX: 0.535,
      startY: 0.225,
      stepY: 0.128,
      boxW: 0.04,
      boxH: 0.088,
    },
    champ_select: {
      allyX: 0.045,
      enemyX: 0.915,
      startY: 0.165,
      stepY: 0.15,
      boxW: 0.042,
      boxH: 0.09,
    },
  },
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function clampBox(box: NormalizedBox): NormalizedBox {
  const w = clamp(box.w, 0.02, 0.25);
  const h = clamp(box.h, 0.02, 0.25);
  const x = clamp(box.x, 0, 1 - w);
  const y = clamp(box.y, 0, 1 - h);
  return {
    x: Math.round(x * 10000) / 10000,
    y: Math.round(y * 10000) / 10000,
    w: Math.round(w * 10000) / 10000,
    h: Math.round(h * 10000) / 10000,
  };
}

export function detectPresetFromImageDimensions(
  width: number,
  height: number,
): DevicePresetId {
  if (width <= 0 || height <= 0) return 'ipad_landscape';
  const ratio = Math.max(width, height) / Math.min(width, height);
  // iPad 4:3 (1.33), iPad Air/Pro 10:7 (1.43), iPad Mini 3:2 (1.50)
  if (ratio <= 1.6) return 'ipad_landscape';
  // Màn hình 16:10 (1.60+) & 16:9 (1.78)
  if (ratio <= 1.92) return 'wide_16_9';
  // Điện thoại màn hình dài 19.5:9 (2.16), 20:9 (2.22), 21:9 (2.33)
  return 'phone_tall';
}

export function createDefaultCalibration(
  presetId: DevicePresetId,
  screenMode: ScanScreenMode,
): GridCalibration {
  return {
    presetId,
    screenMode,
    offsetX: 0,
    offsetY: 0,
    scaleX: 1,
    scaleY: 1,
  };
}

/**
 * Căn khung siêu dễ bằng đúng 2 lần chạm ngón tay:
 * - ally1Center: tâm ô Tướng Ta #1 (trên cùng bên trái)
 * - enemy5Center: tâm ô Tướng Địch #5 (dưới cùng bên phải)
 */
export function buildCalibrationFromTwoTaps(params: {
  ally1Center: { x: number; y: number };
  enemy5Center: { x: number; y: number };
  presetId: DevicePresetId;
  screenMode: ScanScreenMode;
}): GridCalibration {
  const { ally1Center, enemy5Center, presetId, screenMode } = params;
  const geom = BASE_GEOMETRY[presetId][screenMode];

  const desiredStepY = Math.max(0.05, (enemy5Center.y - ally1Center.y) / 4);
  const scaleY = clamp(desiredStepY / geom.stepY, 0.7, 1.3);
  const boxH = geom.boxH * scaleY;
  const boxW = geom.boxW;

  const offsetX = clamp(ally1Center.x - boxW / 2 - geom.allyX, -0.15, 0.15);
  const offsetY = clamp(ally1Center.y - boxH / 2 - geom.startY, -0.15, 0.15);

  return {
    presetId,
    screenMode,
    offsetX: Math.round(offsetX * 10000) / 10000,
    offsetY: Math.round(offsetY * 10000) / 10000,
    scaleX: 1,
    scaleY: Math.round(scaleY * 1000) / 1000,
  };
}

export function computeSlotBoxes(calibration: GridCalibration): PresetSlotLayout {
  const geom = BASE_GEOMETRY[calibration.presetId][calibration.screenMode];
  const scaleX = clamp(calibration.scaleX, 0.7, 1.3);
  const scaleY = clamp(calibration.scaleY, 0.7, 1.3);

  const w = geom.boxW * scaleX;
  const h = geom.boxH * scaleY;
  const stepY = geom.stepY * scaleY;

  const allyBoxes: NormalizedBox[] = [];
  const enemyBoxes: NormalizedBox[] = [];

  for (let i = 0; i < 5; i++) {
    const y = geom.startY + calibration.offsetY + i * stepY;
    allyBoxes.push(
      clampBox({
        x: geom.allyX + calibration.offsetX,
        y,
        w,
        h,
      }),
    );
    enemyBoxes.push(
      clampBox({
        x: geom.enemyX + calibration.offsetX,
        y,
        w,
        h,
      }),
    );
  }

  return {
    allyBoxes: allyBoxes as PresetSlotLayout['allyBoxes'],
    enemyBoxes: enemyBoxes as PresetSlotLayout['enemyBoxes'],
  };
}
