import { describe, expect, it } from 'vitest';
import type { StorageLike } from '../src/core/storage/index.ts';
import {
  applyMatchCorrection,
  buildTelemetrySummary,
  detectDeviceKind,
  formatFeedbackShareTextVi,
  getSavedCalibration,
  loadTelemetryStore,
  markRecordSynced,
  saveDeviceCalibration,
  submitPostMatchFeedback,
  upsertMatchTelemetry,
} from '../src/core/storage/match-history.ts';
import {
  flushPendingTelemetryToGitHub,
  type FetchLike,
} from '../src/core/storage/github-telemetry-sync.ts';
import type { MatchTelemetryRecord } from '../src/core/types/scanner.ts';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function makeMatch(id: string, overrides: Partial<MatchTelemetryRecord> = {}): MatchTelemetryRecord {
  return {
    id,
    createdAt: '2026-12-29T12:00:00Z',
    updatedAt: '2026-12-29T12:00:00Z',
    patch: '7.0c',
    testerName: 'HaloDae',
    deviceKind: 'ipad',
    screenResolution: '1180x820',
    screenMode: 'scoreboard',
    calibration: {
      presetId: 'ipad_landscape',
      screenMode: 'scoreboard',
      offsetX: 0,
      offsetY: 0,
      scaleX: 1,
      scaleY: 1,
    },
    rawScannedAllyIds: ['garen', 'leesin', 'ahri', 'jinx', 'lulu'],
    rawScannedEnemyIds: ['aatrox', 'malphite', 'yasuo', 'orianna', 'ambessa'],
    allyChampionIds: ['garen', 'leesin', 'ahri', 'jinx', 'lulu'],
    enemyChampionIds: ['aatrox', 'malphite', 'yasuo', 'orianna', 'ambessa'],
    enemyItemIds: [],
    scanCorrections: [],
    averageScanConfidence: 88,
    scorecard: null,
    matchOutcome: 'unknown',
    syncState: 'pending',
    ...overrides,
  };
}

describe('11 — Lưu Trữ Telemetry iPad, Góp Ý Cuối Trận & Tự Đẩy Ngầm GitHub Private (S2.3-S2.4, V6-V9)', () => {
  it('nhận diện chính xác thiết bị iPad (kể cả Safari iPadOS báo Macintosh + cảm ứng), iPhone, Android và Desktop', () => {
    expect(
      detectDeviceKind(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
        5,
      ),
    ).toBe('ipad');
    expect(detectDeviceKind('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 5)).toBe('ipad');
    expect(detectDeviceKind('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 5)).toBe('iphone');
    expect(detectDeviceKind('Mozilla/5.0 (Linux; Android 14; Pixel 8)', 5)).toBe('android');
    expect(detectDeviceKind('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0)).toBe('desktop');
  });

  it('lưu & khôi phục khung căn chỉnh iPad theo từng chế độ màn hình', () => {
    const storage = createMemoryStorage();
    saveDeviceCalibration(storage, {
      presetId: 'ipad_landscape',
      screenMode: 'scoreboard',
      offsetX: 0.02,
      offsetY: -0.01,
      scaleX: 1.04,
      scaleY: 0.98,
    });

    const loaded = getSavedCalibration(storage, 'ipad_landscape', 'scoreboard');
    expect(loaded?.offsetX).toBe(0.02);
    expect(getSavedCalibration(storage, 'ipad_landscape', 'champ_select')).toBeNull();
  });

  it('ghi nhận sửa tay quét ảnh và tổng hợp đúng thống kê Telemetry cho Antigravity', () => {
    const storage = createMemoryStorage();
    upsertMatchTelemetry(storage, makeMatch('m1', { matchOutcome: 'win' }));

    const updated = applyMatchCorrection(storage, 'm1', {
      team: 'enemy',
      slotIndex: 0,
      fromChampionId: 'aatrox',
      toChampionId: 'garen',
    });

    expect(updated?.enemyChampionIds[0]).toBe('garen');
    expect(updated?.scanCorrections).toHaveLength(1);
    expect(updated?.syncState).toBe('pending');

    const summary = buildTelemetrySummary(loadTelemetryStore(storage));
    expect(summary.totalMatches).toBe(1);
    expect(summary.correctedSlotsTotal).toBe(1);
    expect(summary.mostCorrectedChampions[0]?.championId).toBe('aatrox');
  });

  it('giới hạn số trận xoay vòng ưu tiên dọn trận cũ ĐÃ synced và luôn bảo toàn trận pending chưa đẩy (V9)', () => {
    const storage = createMemoryStorage();
    upsertMatchTelemetry(storage, makeMatch('m-pending-old', { syncState: 'pending' }), 3);
    upsertMatchTelemetry(storage, makeMatch('m-synced-1', { syncState: 'synced' }), 3);
    upsertMatchTelemetry(storage, makeMatch('m-synced-2', { syncState: 'synced' }), 3);
    upsertMatchTelemetry(storage, makeMatch('m-new-4', { syncState: 'pending' }), 3);

    const ids = loadTelemetryStore(storage).matches.map((m) => m.id);
    expect(ids).toHaveLength(3);
    expect(ids).toContain('m-pending-old');
    expect(ids).toContain('m-new-4');
    expect(ids).not.toContain('m-synced-1');
  });

  it('ô góp ý cuối trận cho phép gửi chỉ với Thắng/Thua hoặc chấm sao mà không bắt buộc gõ chữ (V8)', () => {
    const storage = createMemoryStorage();
    const okRes = submitPostMatchFeedback(storage, {
      testerName: 'Bạn A',
      deviceKind: 'iphone',
      screenResolution: '390x844',
      presetId: 'phone_tall',
      matchOutcome: 'win',
      scanAccuracyRating: 4,
      adviceHelpfulRating: 5,
      commentVi: '',
    });

    expect(okRes.ok).toBe(true);
    expect(okRes.feedback?.syncState).toBe('pending');
    expect(formatFeedbackShareTextVi(okRes.feedback!)).toContain('Bạn A');

    const emptyRes = submitPostMatchFeedback(storage, {
      testerName: 'Bạn A',
      deviceKind: 'iphone',
      screenResolution: '390x844',
      presetId: 'phone_tall',
      matchOutcome: 'unknown',
      commentVi: '   ',
    });
    expect(emptyRes.ok).toBe(false);
    expect(emptyRes.errorVi).toBeTruthy();
  });

  it('tự động đẩy ngầm lên kho Private GitHub, dùng sha để cập nhật đè đúng 1 file (V7) và chịu lỗi khi rớt mạng (V6)', async () => {
    const storage = createMemoryStorage();
    upsertMatchTelemetry(storage, makeMatch('m-sync-1'));
    submitPostMatchFeedback(storage, {
      matchId: 'm-sync-1',
      testerName: 'HaloDae',
      deviceKind: 'ipad',
      screenResolution: '1180x820',
      presetId: 'ipad_landscape',
      matchOutcome: 'win',
      scanAccuracyRating: 5,
      commentVi: 'Khung iPad khớp rất chuẩn!',
    });

    const putCalls: Array<{ url: string; body: Record<string, unknown> }> = [];
    const mockFetchOk: FetchLike = async (url, init) => {
      if (init?.method === 'PUT') {
        putCalls.push({ url, body: JSON.parse(String(init.body)) });
        return {
          ok: true,
          status: 201,
          json: async () => ({ content: { sha: 'sha-lan-1' } }),
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    };

    const res1 = await flushPendingTelemetryToGitHub({
      storage,
      token: 'fake-token',
      fetchImpl: mockFetchOk,
    });
    expect(res1.pushedMatches).toBe(1);
    expect(res1.pushedFeedbacks).toBe(1);
    expect(res1.failedCount).toBe(0);

    const after1 = loadTelemetryStore(storage);
    expect(after1.matches[0].syncState).toBe('synced');
    expect(after1.matches[0].remoteSha).toBe('sha-lan-1');

    // Sửa tay trận đã đồng bộ → đẩy lần 2 bắt buộc gửi kèm sha cũ (V7)
    applyMatchCorrection(storage, 'm-sync-1', {
      team: 'ally',
      slotIndex: 0,
      fromChampionId: 'garen',
      toChampionId: 'malphite',
    });

    putCalls.length = 0;
    const res2 = await flushPendingTelemetryToGitHub({
      storage,
      token: 'fake-token',
      fetchImpl: mockFetchOk,
    });
    expect(res2.pushedMatches).toBe(1);
    expect(putCalls[0].body.sha).toBe('sha-lan-1');

    // Mô phỏng rớt mạng (V6): giữ nguyên dữ liệu, ghi nhận lỗi an toàn
    markRecordSynced(storage, 'match', 'm-sync-1', 'sha-lan-2');
    upsertMatchTelemetry(storage, makeMatch('m-offline'));
    const mockFetchFail: FetchLike = async () => {
      throw new Error('Network offline');
    };
    const resFail = await flushPendingTelemetryToGitHub({
      storage,
      token: 'fake-token',
      fetchImpl: mockFetchFail,
    });
    expect(resFail.failedCount).toBe(1);
    const offlineRec = loadTelemetryStore(storage).matches.find((m) => m.id === 'm-offline');
    expect(offlineRec?.syncState).toBe('error');
    expect(offlineRec?.lastSyncErrorVi).toBeTruthy();
  });
});
