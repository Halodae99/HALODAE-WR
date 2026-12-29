import type { StorageLike } from './index.ts';
import type { FetchLike, TelemetrySyncSummary } from './github-telemetry-sync.ts';
import {
  loadTelemetryStore,
  markRecordSyncError,
  markRecordSynced,
} from './match-history.ts';

// Khóa Publishable chính thức của Supabase (chỉ có quyền INSERT theo RLS — an toàn khi nhúng trong web tĩnh)
export const DEFAULT_SUPABASE_URL = 'https://cthdbebaafbdugqqbiad.supabase.co';
export const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_kQh7XSUncpeRpYzpiCcpZg_RYOCJhCd';

async function postToSupabaseTable(params: {
  fetchImpl: FetchLike;
  supabaseUrl: string;
  publishableKey: string;
  table: 'match_telemetry_events' | 'post_match_feedback';
  row: Record<string, unknown>;
}): Promise<void> {
  const { fetchImpl, supabaseUrl, publishableKey, table, row } = params;
  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/${table}`;

  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      apikey: publishableKey,
      Authorization: `Bearer ${publishableKey}`,
      'Content-Type': 'application/json',
      // Bắt buộc dùng return=minimal vì chính sách RLS chỉ cho INSERT, cấm SELECT đọc lại
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
  });

  if (!res.ok) {
    throw new Error(`Server Supabase trả mã lỗi HTTP ${res.status}`);
  }
}

export async function flushPendingTelemetryToSupabase(params: {
  storage: StorageLike;
  supabaseUrl?: string;
  publishableKey?: string;
  fetchImpl?: FetchLike;
}): Promise<TelemetrySyncSummary> {
  const {
    storage,
    supabaseUrl = DEFAULT_SUPABASE_URL,
    publishableKey = DEFAULT_SUPABASE_PUBLISHABLE_KEY,
    fetchImpl = fetch as unknown as FetchLike,
  } = params;

  const store = loadTelemetryStore(storage);
  let pushedMatches = 0;
  let pushedFeedbacks = 0;
  let failedCount = 0;

  // 1. Đẩy các sự kiện trận đấu đang chờ (scan / correction / outcome)
  const pendingMatches = store.matches.filter((m) => m.syncState !== 'synced');
  for (const match of pendingMatches) {
    const eventType =
      match.matchOutcome !== 'unknown'
        ? 'outcome'
        : match.scanCorrections.length > 0
          ? 'correction'
          : 'scan';

    try {
      await postToSupabaseTable({
        fetchImpl,
        supabaseUrl,
        publishableKey,
        table: 'match_telemetry_events',
        row: {
          match_id: match.id,
          event_type: eventType,
          patch: match.patch,
          tester_name: match.testerName,
          device_kind: match.deviceKind,
          screen_resolution: match.screenResolution,
          screen_mode: match.screenMode,
          preset_id: match.calibration.presetId,
          calibration: match.calibration,
          raw_ally_ids: match.rawScannedAllyIds,
          raw_enemy_ids: match.rawScannedEnemyIds,
          ally_ids: match.allyChampionIds,
          enemy_ids: match.enemyChampionIds,
          enemy_item_ids: match.enemyItemIds,
          scan_corrections: match.scanCorrections,
          avg_scan_confidence: match.averageScanConfidence,
          scorecard: match.scorecard,
          match_outcome: match.matchOutcome,
          client_created_at: match.updatedAt || match.createdAt,
        },
      });
      markRecordSynced(storage, 'match', match.id, `supabase-${eventType}`);
      pushedMatches += 1;
    } catch (err) {
      failedCount += 1;
      const reason = err instanceof Error ? err.message : 'Mất kết nối mạng';
      markRecordSyncError(
        storage,
        'match',
        match.id,
        `Chưa gửi được về Server (${reason}) — sẽ tự gửi bù khi có mạng.`,
      );
    }
  }

  // 2. Đẩy toàn bộ góp ý cuối trận từ iPad & bạn bè
  const pendingFeedbacks = store.feedbacks.filter((f) => f.syncState !== 'synced');
  for (const fb of pendingFeedbacks) {
    try {
      await postToSupabaseTable({
        fetchImpl,
        supabaseUrl,
        publishableKey,
        table: 'post_match_feedback',
        row: {
          client_feedback_id: fb.id,
          match_id: fb.matchId ?? null,
          tester_name: fb.testerName,
          device_kind: fb.deviceKind,
          screen_resolution: fb.screenResolution,
          preset_id: fb.presetId,
          match_outcome: fb.matchOutcome,
          scan_accuracy_rating: fb.scanAccuracyRating ?? null,
          advice_helpful_rating: fb.adviceHelpfulRating ?? null,
          comment_vi: fb.commentVi,
          client_submitted_at: fb.submittedAt,
        },
      });
      markRecordSynced(storage, 'feedback', fb.id, 'supabase-ok');
      pushedFeedbacks += 1;
    } catch (err) {
      failedCount += 1;
      const reason = err instanceof Error ? err.message : 'Mất kết nối mạng';
      markRecordSyncError(
        storage,
        'feedback',
        fb.id,
        `Chưa gửi được góp ý về Server (${reason}) — sẽ tự gửi bù khi có mạng.`,
      );
    }
  }

  return {
    pushedMatches,
    pushedFeedbacks,
    failedCount,
    skippedNoToken: false,
  };
}
