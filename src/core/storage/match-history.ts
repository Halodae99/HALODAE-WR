import type { StorageLike } from './index.ts';
import type {
  DeviceKind,
  DevicePresetId,
  GridCalibration,
  MatchTelemetryRecord,
  PostMatchFeedback,
  ScanCorrectionEntry,
  ScanScreenMode,
  TelemetrySummaryForAntigravity,
} from '../types/scanner.ts';

export interface TelemetryStoreState {
  testerName: string;
  calibrations: Record<string, GridCalibration>;
  matches: MatchTelemetryRecord[];
  feedbacks: PostMatchFeedback[];
}

const TELEMETRY_STORAGE_KEY = 'halodae_wr_match_history_v1';
const DEFAULT_MAX_RECORDS = 500;

function emptyStore(): TelemetryStoreState {
  return {
    testerName: 'HaloDae',
    calibrations: {},
    matches: [],
    feedbacks: [],
  };
}

function calibrationKey(presetId: DevicePresetId, screenMode: ScanScreenMode): string {
  return `${presetId}::${screenMode}`;
}

function persistStore(storage: StorageLike, store: TelemetryStoreState): void {
  storage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(store));
}

export function detectDeviceKind(userAgent: string, maxTouchPoints = 0): DeviceKind {
  const ua = userAgent.toLowerCase();
  if (ua.includes('ipad')) return 'ipad';
  // Safari trên iPadOS gửi User-Agent giống Macintosh nhưng có cảm ứng đa điểm
  if (ua.includes('macintosh') && maxTouchPoints > 1) return 'ipad';
  if (ua.includes('iphone') || ua.includes('ipod')) return 'iphone';
  if (ua.includes('android')) return 'android';
  return 'desktop';
}

export function loadTelemetryStore(storage: StorageLike): TelemetryStoreState {
  const raw = storage.getItem(TELEMETRY_STORAGE_KEY);
  if (!raw) return emptyStore();
  try {
    const parsed = JSON.parse(raw) as Partial<TelemetryStoreState>;
    return {
      testerName:
        typeof parsed.testerName === 'string' && parsed.testerName.trim()
          ? parsed.testerName
          : 'HaloDae',
      calibrations:
        parsed.calibrations && typeof parsed.calibrations === 'object'
          ? parsed.calibrations
          : {},
      matches: Array.isArray(parsed.matches) ? parsed.matches : [],
      feedbacks: Array.isArray(parsed.feedbacks) ? parsed.feedbacks : [],
    };
  } catch {
    return emptyStore();
  }
}

export function saveTesterName(storage: StorageLike, name: string): TelemetryStoreState {
  const store = loadTelemetryStore(storage);
  const next: TelemetryStoreState = {
    ...store,
    testerName: name.trim() || 'HaloDae',
  };
  persistStore(storage, next);
  return next;
}

export function saveDeviceCalibration(
  storage: StorageLike,
  calibration: GridCalibration,
): TelemetryStoreState {
  const store = loadTelemetryStore(storage);
  const next: TelemetryStoreState = {
    ...store,
    calibrations: {
      ...store.calibrations,
      [calibrationKey(calibration.presetId, calibration.screenMode)]: calibration,
    },
  };
  persistStore(storage, next);
  return next;
}

export function getSavedCalibration(
  storage: StorageLike,
  presetId: DevicePresetId,
  screenMode: ScanScreenMode,
): GridCalibration | null {
  const store = loadTelemetryStore(storage);
  return store.calibrations[calibrationKey(presetId, screenMode)] ?? null;
}

function trimMatchesPreservingPending(
  matches: MatchTelemetryRecord[],
  maxRecords: number,
): MatchTelemetryRecord[] {
  const list = [...matches];
  while (list.length > maxRecords) {
    // Luật V9: Ưu tiên dọn bản ghi cũ nhất ĐÃ đồng bộ an toàn lên GitHub trước
    const oldestSyncedIdx = list.findIndex((m) => m.syncState === 'synced');
    if (oldestSyncedIdx >= 0) {
      list.splice(oldestSyncedIdx, 1);
    } else {
      // Nếu tất cả đều pending, bỏ bản ghi cũ nhất để tránh tràn bộ nhớ Safari
      list.shift();
    }
  }
  return list;
}

export function upsertMatchTelemetry(
  storage: StorageLike,
  record: MatchTelemetryRecord,
  maxRecords = DEFAULT_MAX_RECORDS,
): TelemetryStoreState {
  const store = loadTelemetryStore(storage);
  const nextMatches = [...store.matches];
  const idx = nextMatches.findIndex((m) => m.id === record.id);
  if (idx >= 0) {
    nextMatches[idx] = {
      ...record,
      remoteSha: record.remoteSha ?? nextMatches[idx].remoteSha,
    };
  } else {
    nextMatches.push(record);
  }
  const trimmed = trimMatchesPreservingPending(nextMatches, maxRecords);
  const next: TelemetryStoreState = { ...store, matches: trimmed };
  persistStore(storage, next);
  return next;
}

export function applyMatchCorrection(
  storage: StorageLike,
  matchId: string,
  correction: ScanCorrectionEntry,
): MatchTelemetryRecord | null {
  const store = loadTelemetryStore(storage);
  const idx = store.matches.findIndex((m) => m.id === matchId);
  if (idx < 0) return null;

  const current = store.matches[idx];
  const allyIds = [...current.allyChampionIds];
  const enemyIds = [...current.enemyChampionIds];

  if (correction.team === 'ally') {
    if (correction.toChampionId) {
      allyIds[correction.slotIndex] = correction.toChampionId;
    } else {
      allyIds.splice(correction.slotIndex, 1);
    }
  } else {
    if (correction.toChampionId) {
      enemyIds[correction.slotIndex] = correction.toChampionId;
    } else {
      enemyIds.splice(correction.slotIndex, 1);
    }
  }

  const updated: MatchTelemetryRecord = {
    ...current,
    allyChampionIds: allyIds.filter(Boolean),
    enemyChampionIds: enemyIds.filter(Boolean),
    scanCorrections: [...current.scanCorrections, correction],
    updatedAt: new Date().toISOString(),
    syncState: 'pending',
  };

  const nextMatches = [...store.matches];
  nextMatches[idx] = updated;
  persistStore(storage, { ...store, matches: nextMatches });
  return updated;
}

export function submitPostMatchFeedback(
  storage: StorageLike,
  input: Omit<PostMatchFeedback, 'id' | 'submittedAt' | 'syncState'>,
): { ok: boolean; errorVi?: string; feedback?: PostMatchFeedback } {
  const hasOutcome = input.matchOutcome === 'win' || input.matchOutcome === 'loss';
  const hasRating =
    typeof input.scanAccuracyRating === 'number' ||
    typeof input.adviceHelpfulRating === 'number';
  const hasComment = input.commentVi.trim().length > 0;

  // Luật V8: Chỉ cần chọn Thắng/Thua hoặc chấm sao hoặc gõ góp ý là gửi được ngay
  if (!hasOutcome && !hasRating && !hasComment) {
    return {
      ok: false,
      errorVi: 'Hãy chọn kết quả Thắng/Thua, chấm sao hoặc nhập vài chữ góp ý trước khi gửi nhé.',
    };
  }

  const nowIso = new Date().toISOString();
  const feedback: PostMatchFeedback = {
    ...input,
    id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    testerName: input.testerName.trim() || 'Người test',
    commentVi: input.commentVi.trim(),
    submittedAt: nowIso,
    syncState: 'pending',
  };

  const store = loadTelemetryStore(storage);
  const nextMatches = [...store.matches];
  if (input.matchId) {
    const mIdx = nextMatches.findIndex((m) => m.id === input.matchId);
    if (mIdx >= 0) {
      const { syncState: _s, remoteSha: _r, lastSyncErrorVi: _e, ...fbSummary } = feedback;
      nextMatches[mIdx] = {
        ...nextMatches[mIdx],
        matchOutcome: hasOutcome ? input.matchOutcome : nextMatches[mIdx].matchOutcome,
        feedback: fbSummary,
        updatedAt: nowIso,
        syncState: 'pending',
      };
    }
  }

  const nextStore: TelemetryStoreState = {
    ...store,
    testerName: feedback.testerName,
    matches: nextMatches,
    feedbacks: [...store.feedbacks, feedback],
  };
  persistStore(storage, nextStore);
  return { ok: true, feedback };
}

export function markRecordSynced(
  storage: StorageLike,
  kind: 'match' | 'feedback',
  id: string,
  remoteSha: string,
): TelemetryStoreState {
  const store = loadTelemetryStore(storage);
  const next: TelemetryStoreState = {
    ...store,
    matches:
      kind === 'match'
        ? store.matches.map((m) =>
            m.id === id
              ? { ...m, syncState: 'synced', remoteSha, lastSyncErrorVi: undefined }
              : m,
          )
        : store.matches,
    feedbacks:
      kind === 'feedback'
        ? store.feedbacks.map((f) =>
            f.id === id
              ? { ...f, syncState: 'synced', remoteSha, lastSyncErrorVi: undefined }
              : f,
          )
        : store.feedbacks,
  };
  persistStore(storage, next);
  return next;
}

export function markRecordSyncError(
  storage: StorageLike,
  kind: 'match' | 'feedback',
  id: string,
  errorVi: string,
): TelemetryStoreState {
  const store = loadTelemetryStore(storage);
  const next: TelemetryStoreState = {
    ...store,
    matches:
      kind === 'match'
        ? store.matches.map((m) =>
            m.id === id ? { ...m, syncState: 'error', lastSyncErrorVi: errorVi } : m,
          )
        : store.matches,
    feedbacks:
      kind === 'feedback'
        ? store.feedbacks.map((f) =>
            f.id === id ? { ...f, syncState: 'error', lastSyncErrorVi: errorVi } : f,
          )
        : store.feedbacks,
  };
  persistStore(storage, next);
  return next;
}

export function buildTelemetrySummary(
  store: TelemetryStoreState,
): TelemetrySummaryForAntigravity {
  let scannedSlotsTotal = 0;
  let correctedSlotsTotal = 0;
  const correctionCounts = new Map<string, number>();

  let favorableMatches = 0;
  let favorableWins = 0;
  let unfavorableMatches = 0;
  let unfavorableWins = 0;

  for (const m of store.matches) {
    scannedSlotsTotal += m.rawScannedAllyIds.length + m.rawScannedEnemyIds.length;
    correctedSlotsTotal += m.scanCorrections.length;

    for (const c of m.scanCorrections) {
      if (c.fromChampionId) {
        correctionCounts.set(c.fromChampionId, (correctionCounts.get(c.fromChampionId) ?? 0) + 1);
      }
    }

    if (m.scorecard?.isReady && (m.matchOutcome === 'win' || m.matchOutcome === 'loss')) {
      if (m.scorecard.advantageDelta >= 0) {
        favorableMatches += 1;
        if (m.matchOutcome === 'win') favorableWins += 1;
      } else {
        unfavorableMatches += 1;
        if (m.matchOutcome === 'win') unfavorableWins += 1;
      }
    }
  }

  const estimatedScanAccuracyPercent =
    scannedSlotsTotal > 0
      ? Math.max(
          0,
          Math.round(((scannedSlotsTotal - correctedSlotsTotal) / scannedSlotsTotal) * 1000) / 10,
        )
      : 100;

  const mostCorrectedChampions = Array.from(correctionCounts.entries())
    .map(([championId, count]) => ({ championId, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    totalMatches: store.matches.length,
    totalFeedbacks: store.feedbacks.length,
    scannedSlotsTotal,
    correctedSlotsTotal,
    estimatedScanAccuracyPercent,
    mostCorrectedChampions,
    predictedAdvantageWinRate: {
      favorableMatches,
      favorableWins,
      unfavorableMatches,
      unfavorableWins,
    },
  };
}

export function formatFeedbackShareTextVi(feedback: PostMatchFeedback): string {
  const outcomeVi =
    feedback.matchOutcome === 'win'
      ? 'Thắng'
      : feedback.matchOutcome === 'loss'
        ? 'Thua'
        : 'Chưa ghi';
  const lines = [
    `[GÓP Ý HALODAE WR]`,
    `- Người test: ${feedback.testerName} (${feedback.deviceKind.toUpperCase()} · ${feedback.screenResolution})`,
    `- Kết quả trận: ${outcomeVi}`,
  ];
  if (feedback.scanAccuracyRating) {
    lines.push(`- Độ chuẩn quét ảnh: ${feedback.scanAccuracyRating}/5★`);
  }
  if (feedback.adviceHelpfulRating) {
    lines.push(`- Lời khuyên tĩnh hữu ích: ${feedback.adviceHelpfulRating}/5★`);
  }
  if (feedback.commentVi) {
    lines.push(`- Góp ý: ${feedback.commentVi}`);
  }
  return lines.join('\n');
}
