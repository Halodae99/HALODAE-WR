import { PNG } from 'pngjs';
import type { Champion } from '../../../src/core/types/index.ts';
import type {
  ChampionVisualFingerprint,
  VisualFingerprintsData,
} from '../../../src/core/types/scanner.ts';

const INNER_CROP_RATIO = 0.68;
const GRID_SIZE = 8;

function extractRgb8x8FromPng(buffer: Buffer): number[] {
  const png = PNG.sync.read(buffer);
  const { width, height, data } = png;

  const cropW = width * INNER_CROP_RATIO;
  const cropH = height * INNER_CROP_RATIO;
  const startX = (width - cropW) / 2;
  const startY = (height - cropH) / 2;
  const cellW = cropW / GRID_SIZE;
  const cellH = cropH / GRID_SIZE;

  const rgb: number[] = [];
  for (let gy = 0; gy < GRID_SIZE; gy++) {
    const y0 = Math.max(0, Math.floor(startY + gy * cellH));
    const y1 = Math.min(height, Math.max(y0 + 1, Math.floor(startY + (gy + 1) * cellH)));

    for (let gx = 0; gx < GRID_SIZE; gx++) {
      const x0 = Math.max(0, Math.floor(startX + gx * cellW));
      const x1 = Math.min(width, Math.max(x0 + 1, Math.floor(startX + (gx + 1) * cellW)));

      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (y * width + x) * 4;
          rSum += data[idx];
          gSum += data[idx + 1];
          bSum += data[idx + 2];
          count += 1;
        }
      }

      if (count === 0) {
        rgb.push(0, 0, 0);
      } else {
        rgb.push(
          Math.round(rSum / count),
          Math.round(gSum / count),
          Math.round(bSum / count),
        );
      }
    }
  }
  return rgb;
}

export async function buildChampionVisualFingerprints(params: {
  champions: Champion[];
  patch: string;
  previous?: VisualFingerprintsData | null;
}): Promise<VisualFingerprintsData> {
  const { champions, patch, previous = null } = params;
  const prevMap = new Map(
    (previous?.champions ?? []).map((fp) => [fp.championId, fp]),
  );

  const results: ChampionVisualFingerprint[] = [];
  const CONCURRENCY = 8;

  for (let i = 0; i < champions.length; i += CONCURRENCY) {
    const slice = champions.slice(i, i + CONCURRENCY);
    const batch = await Promise.all(
      slice.map(async (champ): Promise<ChampionVisualFingerprint | null> => {
        try {
          const res = await fetch(champ.avatarUrl);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const buf = Buffer.from(await res.arrayBuffer());
          const rgb8x8 = extractRgb8x8FromPng(buf);
          return { championId: champ.id, rgb8x8 };
        } catch {
          return prevMap.get(champ.id) ?? null;
        }
      }),
    );

    for (const fp of batch) {
      if (fp) results.push(fp);
    }
  }

  return {
    version: 1,
    patch,
    updatedAt: new Date().toISOString(),
    gridSize: 8,
    champions: results,
  };
}
