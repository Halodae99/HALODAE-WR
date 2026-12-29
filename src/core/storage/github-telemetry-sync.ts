import type { StorageLike } from './index.ts';
import {
  loadTelemetryStore,
  markRecordSyncError,
  markRecordSynced,
} from './match-history.ts';

export interface TelemetrySyncSummary {
  pushedMatches: number;
  pushedFeedbacks: number;
  failedCount: number;
  skippedNoToken: boolean;
}

export type FetchLike = (
  input: string,
  init?: RequestInit,
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

function utf8ToBase64(text: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(text, 'utf8').toString('base64');
  }
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function putGithubJsonFile(params: {
  fetchImpl: FetchLike;
  token: string;
  owner: string;
  repo: string;
  filePath: string;
  commitMessage: string;
  payload: unknown;
  existingSha?: string;
}): Promise<string> {
  const { fetchImpl, token, owner, repo, filePath, commitMessage, payload, existingSha } = params;
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;

  let shaToUse = existingSha;
  // Nếu chưa lưu sha cục bộ nhưng file có thể đã tồn tại từ phiên trước, thử tra sha nhanh (V7)
  if (!shaToUse) {
    try {
      const checkRes = await fetchImpl(url, {
        method: 'GET',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
        },
      });
      if (checkRes.ok) {
        const existing = (await checkRes.json()) as { sha?: string };
        if (existing?.sha) shaToUse = existing.sha;
      }
    } catch {
      // Nếu lỗi kiểm tra GET thì vẫn tiếp tục PUT (sẽ báo lỗi sạch nếu mất mạng)
    }
  }

  const body: Record<string, unknown> = {
    message: commitMessage,
    content: utf8ToBase64(JSON.stringify(payload, null, 2)),
  };
  if (shaToUse) {
    body.sha = shaToUse;
  }

  const res = await fetchImpl(url, {
    method: 'PUT',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`GitHub trả mã lỗi HTTP ${res.status}`);
  }

  const data = (await res.json()) as { content?: { sha?: string } };
  return data.content?.sha ?? shaToUse ?? 'synced';
}

export async function flushPendingTelemetryToGitHub(params: {
  storage: StorageLike;
  token: string;
  owner?: string;
  repo?: string;
  fetchImpl?: FetchLike;
}): Promise<TelemetrySyncSummary> {
  const {
    storage,
    token,
    owner = 'Halodae99',
    repo = 'HALODAE-WR-DATA',
    fetchImpl = fetch as unknown as FetchLike,
  } = params;

  const trimmedToken = token.trim();
  if (!trimmedToken) {
    return {
      pushedMatches: 0,
      pushedFeedbacks: 0,
      failedCount: 0,
      skippedNoToken: true,
    };
  }

  const store = loadTelemetryStore(storage);
  let pushedMatches = 0;
  let pushedFeedbacks = 0;
  let failedCount = 0;

  // 1. Đẩy các trận đang chờ (pending / error)
  const pendingMatches = store.matches.filter((m) => m.syncState !== 'synced');
  for (const match of pendingMatches) {
    const day = (match.createdAt || new Date().toISOString()).slice(0, 10);
    const filePath = `matches/${day}/${match.id}.json`;
    try {
      const sha = await putGithubJsonFile({
        fetchImpl,
        token: trimmedToken,
        owner,
        repo,
        filePath,
        commitMessage: `telemetry: cập nhật trận ${match.id} (${match.deviceKind})`,
        payload: match,
        existingSha: match.remoteSha,
      });
      markRecordSynced(storage, 'match', match.id, sha);
      pushedMatches += 1;
    } catch (err) {
      failedCount += 1;
      const reason = err instanceof Error ? err.message : 'Mất kết nối mạng';
      markRecordSyncError(
        storage,
        'match',
        match.id,
        `Chưa đẩy được (${reason}) — đã giữ trong hàng đợi gửi bù.`,
      );
    }
  }

  // 2. Đẩy các góp ý cuối trận đang chờ
  const pendingFeedbacks = store.feedbacks.filter((f) => f.syncState !== 'synced');
  for (const fb of pendingFeedbacks) {
    const day = (fb.submittedAt || new Date().toISOString()).slice(0, 10);
    const filePath = `feedback/${day}/${fb.id}.json`;
    try {
      const sha = await putGithubJsonFile({
        fetchImpl,
        token: trimmedToken,
        owner,
        repo,
        filePath,
        commitMessage: `feedback: góp ý từ ${fb.testerName} (${fb.deviceKind})`,
        payload: fb,
        existingSha: fb.remoteSha,
      });
      markRecordSynced(storage, 'feedback', fb.id, sha);
      pushedFeedbacks += 1;
    } catch (err) {
      failedCount += 1;
      const reason = err instanceof Error ? err.message : 'Mất kết nối mạng';
      markRecordSyncError(
        storage,
        'feedback',
        fb.id,
        `Chưa đẩy được góp ý (${reason}) — sẽ tự gửi bù khi có mạng.`,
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
