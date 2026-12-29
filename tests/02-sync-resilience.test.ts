import { describe, expect, it } from 'vitest';
import { executeResilientSync } from '../scripts/sync/run-sync.ts';
import {
  FIXTURE_BUILDS_WRMETA,
  FIXTURE_DICTIONARY,
  FIXTURE_MECHANICS_WIKI,
  FIXTURE_META_CN,
} from './fixtures.ts';

describe('02 — Đường ống đồng bộ 3 nguồn chống sập cục bộ & Snapshot (F0.2, A1-A3)', () => {
  it('đồng bộ thành công cả 3 nguồn, lưu thêm snapshot lịch sử và sinh cẩm nang 100% tướng', async () => {
    const result = await executeResilientSync({
      adapters: {
        fetchCn: async () => ({
          dictionary: FIXTURE_DICTIONARY,
          metaCn: FIXTURE_META_CN,
        }),
        fetchWrMeta: async () => FIXTURE_BUILDS_WRMETA,
        fetchWiki: async () => FIXTURE_MECHANICS_WIKI,
      },
      previous: {
        dictionary: null,
        metaCn: null,
        builds: null,
        mechanics: null,
        quickGuides: null,
        syncStatus: null,
      },
      nowIso: '2026-12-29T02:00:00Z',
    });

    expect(result.syncStatus.sources.cn.status).toBe('success');
    expect(result.syncStatus.sources.wrmeta.status).toBe('success');
    expect(result.syncStatus.sources.wiki.status).toBe('success');
    expect(result.metaCn.history.length).toBeGreaterThanOrEqual(1);
    expect(Object.keys(result.quickGuides.guides)).toHaveLength(
      FIXTURE_DICTIONARY.champions.length,
    );
  });

  it('khi wr-meta.com lỗi mạng: giữ nguyên dữ liệu cũ của WR-Meta, báo lỗi tiếng Việt, 2 nguồn còn lại vẫn thành công (A1)', async () => {
    const result = await executeResilientSync({
      adapters: {
        fetchCn: async () => ({
          dictionary: FIXTURE_DICTIONARY,
          metaCn: FIXTURE_META_CN,
        }),
        fetchWrMeta: async () => {
          throw new Error('HTTP 503 Service Unavailable');
        },
        fetchWiki: async () => FIXTURE_MECHANICS_WIKI,
      },
      previous: {
        dictionary: FIXTURE_DICTIONARY,
        metaCn: FIXTURE_META_CN,
        builds: FIXTURE_BUILDS_WRMETA,
        mechanics: FIXTURE_MECHANICS_WIKI,
        quickGuides: null,
        syncStatus: null,
      },
      nowIso: '2026-12-29T02:00:00Z',
    });

    expect(result.syncStatus.sources.cn.status).toBe('success');
    expect(result.syncStatus.sources.wiki.status).toBe('success');
    expect(result.syncStatus.sources.wrmeta.status).toBe('error');
    expect(result.syncStatus.sources.wrmeta.messageVi.length).toBeGreaterThan(5);
    // Dữ liệu cũ được bảo toàn nguyên vẹn
    expect(result.builds.builds.ahri.coreItemIds).toEqual(
      FIXTURE_BUILDS_WRMETA.builds.ahri.coreItemIds,
    );
  });

  it('tướng mới ở CN (Ambessa) chưa có ở WR-Meta/Wiki vẫn hiển thị đầy đủ và đánh dấu nguồn đang chờ (A2)', async () => {
    const result = await executeResilientSync({
      adapters: {
        fetchCn: async () => ({
          dictionary: FIXTURE_DICTIONARY,
          metaCn: FIXTURE_META_CN,
        }),
        fetchWrMeta: async () => FIXTURE_BUILDS_WRMETA,
        fetchWiki: async () => FIXTURE_MECHANICS_WIKI,
      },
      previous: {
        dictionary: null,
        metaCn: null,
        builds: null,
        mechanics: null,
        quickGuides: null,
        syncStatus: null,
      },
      nowIso: '2026-12-29T02:00:00Z',
    });

    const ambessaGuide = result.quickGuides.guides.ambessa;
    expect(ambessaGuide).toBeDefined();
    expect(ambessaGuide.missingExternalSources).toEqual(
      expect.arrayContaining(['wrmeta', 'wiki']),
    );
  });
});
