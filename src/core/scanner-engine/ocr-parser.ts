import type { Champion } from '../types/index.ts';
import type {
  DevicePresetId,
  ScannedSlotResult,
  ScreenshotScanResult,
} from '../types/scanner.ts';
import { normalizeVietnamese } from '../search/index.ts';

function cleanOcrLine(line: string): string {
  return normalizeVietnamese(line)
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

interface ChampMatchKey {
  champion: Champion;
  key: string; // normalized spaced name, e.g. "master yi", "tryndamere", "kai sa"
  compact: string; // no spaces, e.g. "masteryi", "kaisa"
}

function buildChampionKeys(champions: Champion[]): ChampMatchKey[] {
  const keys: ChampMatchKey[] = [];
  for (const champion of champions) {
    const candidates = new Set<string>([
      cleanOcrLine(champion.nameVi),
      cleanOcrLine(champion.enSlug.replace(/-/g, ' ')),
    ]);
    for (const key of candidates) {
      if (!key) continue;
      keys.push({
        champion,
        key,
        compact: key.replace(/\s+/g, ''),
      });
    }
  }
  // Ưu tiên khớp tên dài trước (VD: "master yi" trước "yi", "miss fortune" trước tên ngắn)
  keys.sort((a, b) => b.compact.length - a.compact.length);
  return keys;
}

function matchLineToChampion(
  rawLine: string,
  keys: ChampMatchKey[],
  usedIds: Set<string>,
): { championId: string; confidence: number } | null {
  const cleaned = cleanOcrLine(rawLine);
  if (cleaned.length < 2) return null;

  const words = cleaned.split(' ').filter(Boolean);
  const compactLine = cleaned.replace(/\s+/g, '');

  // 1. Khớp chính xác theo ranh giới từ (tránh "sivir" bị khớp nhầm thành "vi")
  for (const item of keys) {
    if (usedIds.has(item.champion.id)) continue;
    const keyWords = item.key.split(' ');
    if (keyWords.length === 1) {
      if (words.includes(item.key)) {
        return { championId: item.champion.id, confidence: 98 };
      }
    } else {
      const paddedLine = ` ${cleaned} `;
      if (paddedLine.includes(` ${item.key} `)) {
        return { championId: item.champion.id, confidence: 98 };
      }
    }
  }

  // 2. Khớp chứa chuỗi cho tên tướng dài (>= 5 ký tự) đề phòng OCR dính ký tự rác 2 đầu
  for (const item of keys) {
    if (usedIds.has(item.champion.id)) continue;
    if (item.compact.length >= 5 && compactLine.includes(item.compact)) {
      return { championId: item.champion.id, confidence: 93 };
    }
  }

  // 3. Khớp mờ Levenshtein cho lỗi OCR nhẹ (VD: "aster yi" -> "master yi", "tryndamre" -> "tryndamere")
  let bestFuzzy: { championId: string; confidence: number; dist: number } | null = null;

  // Thử so từng cửa sổ từ (1 từ hoặc 2 từ liên tiếp)
  const windows: string[] = [...words];
  for (let i = 0; i < words.length - 1; i++) {
    windows.push(`${words[i]} ${words[i + 1]}`);
  }

  for (const win of windows) {
    const winCompact = win.replace(/\s+/g, '');
    if (winCompact.length < 4) continue;

    for (const item of keys) {
      if (usedIds.has(item.champion.id)) continue;
      if (item.compact.length < 5) continue;
      const lenDiff = Math.abs(winCompact.length - item.compact.length);
      const maxDist = item.compact.length >= 8 ? 2 : 1;
      if (lenDiff > maxDist) continue;

      const dist = levenshtein(winCompact, item.compact);
      if (dist <= maxDist) {
        const conf = dist === 1 ? 86 : 78;
        if (!bestFuzzy || dist < bestFuzzy.dist || conf > bestFuzzy.confidence) {
          bestFuzzy = { championId: item.champion.id, confidence: conf, dist };
        }
      }
    }
  }

  return bestFuzzy ? { championId: bestFuzzy.championId, confidence: bestFuzzy.confidence } : null;
}

export function extractChampionsFromOcrText(
  ocrText: string,
  champions: Champion[],
  excludeIds: Set<string> = new Set(),
): Array<{ championId: string; confidence: number }> {
  const keys = buildChampionKeys(champions);
  const used = new Set<string>(excludeIds);
  const allMatches: Array<{ lineIndex: number; championId: string; confidence: number }> = [];

  const lines = ocrText.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = matchLineToChampion(lines[i], keys, used);
    if (m) {
      used.add(m.championId);
      allMatches.push({ lineIndex: i, ...m });
    }
  }

  // Nếu có nhiều hơn 5 dòng khớp (ví dụ tên người chơi giống gần tên tướng), ưu tiên dòng khớp chuẩn (98/93%) hơn khớp mờ rồi giữ đúng thứ tự trên xuống dưới
  if (allMatches.length > 5) {
    const picked = [...allMatches]
      .sort((a, b) => b.confidence - a.confidence || a.lineIndex - b.lineIndex)
      .slice(0, 5)
      .sort((a, b) => a.lineIndex - b.lineIndex);
    return picked.map(({ championId, confidence }) => ({ championId, confidence }));
  }

  return allMatches.map(({ championId, confidence }) => ({ championId, confidence }));
}

export function buildScoreboardScanResultFromOcr(params: {
  allyOcrText: string;
  enemyOcrText: string;
  champions: Champion[];
  presetId: DevicePresetId;
  imageWidth: number;
  imageHeight: number;
}): ScreenshotScanResult {
  const { allyOcrText, enemyOcrText, champions, presetId, imageWidth, imageHeight } = params;
  const isPortraitWarning = imageWidth > 0 && imageHeight > 0 && imageWidth < imageHeight;

  const allyMatches = extractChampionsFromOcrText(allyOcrText, champions);
  const usedSet = new Set(allyMatches.map((m) => m.championId));
  const enemyMatches = extractChampionsFromOcrText(enemyOcrText, champions, usedSet);

  const slots: ScannedSlotResult[] = [];
  for (let i = 0; i < 5; i++) {
    const m = allyMatches[i];
    slots.push({
      team: 'ally',
      slotIndex: i,
      isEmpty: !m,
      championId: m?.championId ?? null,
      confidence: m?.confidence ?? 0,
      topCandidates: m ? [{ championId: m.championId, score: m.confidence }] : [],
    });
  }
  for (let i = 0; i < 5; i++) {
    const m = enemyMatches[i];
    slots.push({
      team: 'enemy',
      slotIndex: i,
      isEmpty: !m,
      championId: m?.championId ?? null,
      confidence: m?.confidence ?? 0,
      topCandidates: m ? [{ championId: m.championId, score: m.confidence }] : [],
    });
  }

  const foundAll = [...allyMatches, ...enemyMatches];
  const averageConfidence =
    foundAll.length > 0
      ? Math.round((foundAll.reduce((s, m) => s + m.confidence, 0) / foundAll.length) * 10) / 10
      : 0;

  const lowConfidenceWarning = foundAll.length < 2;
  let warningVi: string | undefined;
  if (isPortraitWarning) {
    warningVi = 'Ảnh đang ở chiều dọc — hãy gửi ảnh chụp ngang Bảng Điểm Tốc Chiến để đọc đủ 10 tướng.';
  } else if (lowConfidenceWarning) {
    warningVi =
      'Chưa đọc được rõ tên tướng trên ảnh — hãy đảm bảo ảnh chụp là Bảng Điểm Trong Trận (có hiện tên tướng) hoặc chuyển sang chế độ Màn Hình Cấm/Chọn.';
  }

  return {
    screenMode: 'scoreboard',
    presetId,
    imageWidth,
    imageHeight,
    isPortraitWarning,
    lowConfidenceWarning,
    averageConfidence,
    ...(warningVi ? { warningVi } : {}),
    shouldAutoApply: !isPortraitWarning && !lowConfidenceWarning,
    slots,
    allyChampionIds: allyMatches.map((m) => m.championId),
    enemyChampionIds: enemyMatches.map((m) => m.championId),
  };
}
