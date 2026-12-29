import { describe, expect, it } from 'vitest';
import type { StorageLike } from '../src/core/storage/index.ts';
import type { FetchLike } from '../src/core/storage/github-telemetry-sync.ts';
import {
  applyMatchCorrection,
  loadTelemetryStore,
  submitPostMatchFeedback,
  upsertMatchTelemetry,
} from '../src/core/storage/match-history.ts';
import { flushPendingTelemetryToSupabase } from '../src/core/storage/supabase-telemetry-sync.ts';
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

function makeSampleMatch(id: string): MatchTelemetryRecord {
  return {
    id,
    createdAt: '2026-12-29T15:00:00Z',
    updatedAt: '2026-12-29T15:00:00Z',
    patch: '7.0c',
    testerName: 'Bạn B',
    deviceKind: 'iphone',
    screenResolution: '390x844',
    screenMode: 'scoreboard',
    calibration: {
      presetId: 'phone_tall',
      screenMode: 'scoreboard',
      offsetX: 0,
      offsetY: 0,
      scaleX: 1,
      scaleY: 1,
    },
    rawScannedAllyIds: ['garen', 'ahri'],
    rawScannedEnemyIds: ['aatrox', 'yasuo'],
    allyChampionIds: ['garen', 'ahri'],
    enemyChampionIds: ['aatrox', 'yasuo'],
    enemyItemIds: [],
    scanCorrections: [],
    averageScanConfidence: 82,
    scorecard: null,
    matchOutcome: 'unknown',
    syncState: 'pending',
  };
}

describe('12 — Cầu Nối Server Web Supabase Không Cần Token (Spec 003)', () => {
  it('tự động đẩy trận đấu và góp ý cuối trận từ mọi thiết bị bằng Prefer: return=minimal (0 cần Token)', async () => {
    const storage = createMemoryStorage();
    upsertMatchTelemetry(storage, makeSampleMatch('m-sb-1'));
    submitPostMatchFeedback(storage, {
      matchId: 'm-sb-1',
      testerName: 'Bạn B',
      deviceKind: 'iphone',
      screenResolution: '390x844',
      presetId: 'phone_tall',
      matchOutcome: 'win',
      scanAccuracyRating: 5,
      adviceHelpfulRating: 4,
      commentVi: 'Mở web là gửi được ngay không cần cài gì!',
    });

    const calls: Array<{ url: string; headers: Record<string, string>; body: Record<string, unknown> }> = [];
    const mockFetch: FetchLike = async (url, init) => {
      calls.push({
        url,
        headers: (init?.headers ?? {}) as Record<string, string>,
        body: JSON.parse(String(init?.body)),
      });
      return { ok: true, status: 201, json: async () => ({}) };
    };

    const res = await flushPendingTelemetryToSupabase({
      storage,
      fetchImpl: mockFetch,
    });

    expect(res.skippedNoToken).toBe(false);
    expect(res.pushedMatches).toBe(1);
    expect(res.pushedFeedbacks).toBe(1);
    expect(res.failedCount).toBe(0);
    expect(calls).toHaveLength(2);
    expect(calls[0].url).toContain('/rest/v1/match_telemetry_events');
    expect(calls[0].headers.Prefer).toBe('return=minimal');
    expect(calls[1].url).toContain('/rest/v1/post_match_feedback');
    expect(calls[1].body.tester_name).toBe('Bạn B');

    const store = loadTelemetryStore(storage);
    expect(store.matches[0].syncState).toBe('synced');
    expect(store.feedbacks[0].syncState).toBe('synced');
  });

  it('khi người dùng sửa tay 1 ô tướng sau khi đã đồng bộ, tự động đẩy thêm sự kiện correction lên Supabase', async () => {
    const storage = createMemoryStorage();
    upsertMatchTelemetry(storage, makeSampleMatch('m-sb-2'));

    const payloads: Record<string, unknown>[] = [];
    const mockFetch: FetchLike = async (_url, init) => {
      payloads.push(JSON.parse(String(init?.body)));
      return { ok: true, status: 201, json: async () => ({}) };
    };

    await flushPendingTelemetryToSupabase({ storage, fetchImpl: mockFetch });
    applyMatchCorrection(storage, 'm-sb-2', {
      team: 'enemy',
      slotIndex: 0,
      fromChampionId: 'aatrox',
      toChampionId: 'malphite',
    });

    payloads.length = 0;
    const res2 = await flushPendingTelemetryToSupabase({ storage, fetchImpl: mockFetch });
    expect(res2.pushedMatches).toBe(1);
    expect(payloads[0].event_type).toBe('correction');
  });

  it('khi thiết bị mất mạng: giữ an toàn trong hàng đợi Outbox để tự gửi bù sau', async () => {
    const storage = createMemoryStorage();
    upsertMatchTelemetry(storage, makeSampleMatch('m-sb-offline'));

    const mockOffline: FetchLike = async () => {
      throw new Error('Failed to fetch');
    };

    const res = await flushPendingTelemetryToSupabase({
      storage,
      fetchImpl: mockOffline,
    });
    expect(res.failedCount).toBe(1);
    const rec = loadTelemetryStore(storage).matches[0];
    expect(rec.syncState).toBe('error');
    expect(rec.lastSyncErrorVi).toContain('tự gửi bù');
  });
});
