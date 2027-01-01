export const R2_VIDEO_CDN_BASE = 'https://pub-1efda7e14ab54ee9a7988829c9d32c09.r2.dev';

/**
 * Chuyển đổi URL video kỹ năng & combo (.mp4) sang Cloudflare R2 tự host (`halodae-wr-media`)
 * để phát độc lập tốc độ cao, không phụ thuộc băng thông/hotlink từ wr-meta.com.
 */
export function resolveSelfHostedVideoUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith(R2_VIDEO_CDN_BASE)) return trimmed;
  const m = trimmed.match(/^https?:\/\/wr-meta\.com\/uploads\/((?:skills-video|combo)\/.+\.mp4)$/i);
  if (m) {
    return `${R2_VIDEO_CDN_BASE}/${m[1]}`;
  }
  return trimmed;
}
