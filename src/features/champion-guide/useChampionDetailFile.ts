import { useEffect, useState } from 'react';
import type { ChampionDetailFile } from '../../core/types/champion-detail-file.ts';

const detailCache = new Map<string, ChampionDetailFile | null>();

export interface UseChampionDetailResult {
  detail: ChampionDetailFile | null;
  loading: boolean;
}

/**
 * Tải lười tệp chi tiết riêng `public/data/champions/<id>.json` (~10 KB/tướng)
 * để giữ 100% nguyên văn dữ liệu thật từ wr-meta.com + wrchina.gg/vi/guida/ không bị cắt cụt.
 */
export function useChampionDetailFile(championId: string | undefined): UseChampionDetailResult {
  const [detail, setDetail] = useState<ChampionDetailFile | null>(() =>
    championId && detailCache.has(championId) ? (detailCache.get(championId) ?? null) : null,
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(championId && !detailCache.has(championId)),
  );

  useEffect(() => {
    if (!championId) {
      setDetail(null);
      setLoading(false);
      return;
    }

    if (detailCache.has(championId)) {
      setDetail(detailCache.get(championId) ?? null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const baseUrl = import.meta.env.BASE_URL ?? '/';
    const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const url = `${cleanBase}data/champions/${encodeURIComponent(championId)}.json`;

    fetch(url)
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as ChampionDetailFile;
      })
      .then((json) => {
        detailCache.set(championId, json);
        if (!cancelled) {
          setDetail(json);
          setLoading(false);
        }
      })
      .catch(() => {
        detailCache.set(championId, null);
        if (!cancelled) {
          setDetail(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [championId]);

  return { detail, loading };
}
