import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Download,
  ExternalLink,
  KeyRound,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { buildTelemetrySummary } from '../../core/storage/match-history.ts';
import { GITHUB_TOKEN_STORAGE_KEY, useAppData } from '../../shared/DataContext.tsx';

const TOKEN_STORAGE_KEY = GITHUB_TOKEN_STORAGE_KEY;
const GITHUB_OWNER = 'Halodae99';
const GITHUB_REPO = 'HALODAE-WR';
const WORKFLOW_FILE = 'sync-data.yml';

export const SyncCenterPage: React.FC = () => {
  const {
    syncStatus,
    personalLab,
    telemetryStore,
    pendingTelemetryCount,
    telemetrySyncing,
    lastTelemetrySyncVi,
    flushTelemetryNow,
    exportBackupJson,
    importBackupJson,
    reloadData,
  } = useAppData();

  const telemetrySummary = buildTelemetrySummary(telemetryStore);

  const [githubToken, setGithubToken] = useState<string>(
    () => window.localStorage.getItem(TOKEN_STORAGE_KEY) ?? '',
  );
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [backupMsg, setBackupMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveToken = (val: string) => {
    setGithubToken(val);
    if (val.trim()) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, val.trim());
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  };

  const handleTriggerGithubSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncMsg(null);
    try {
      if (!githubToken.trim()) {
        await reloadData();
        setSyncMsg(
          'Đã tải lại bản dữ liệu mới nhất từ GitHub Pages. Để kích hoạt kéo mới trực tiếp từ 3 trang web, bạn có thể nhập GitHub Token cá nhân hoặc bấm nút mở trang GitHub Actions bên cạnh.',
        );
        return;
      }

      const res = await fetch(
        `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/vnd.github+json',
            Authorization: `Bearer ${githubToken.trim()}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ref: 'main' }),
        },
      );

      if (res.status === 204) {
        setSyncMsg(
          'Đã gửi lệnh Đồng bộ ngay thành công lên GitHub Actions! Dữ liệu mới từ 3 nguồn sẽ tự động cập nhật lên web sau khoảng 1–2 phút.',
        );
      } else {
        setSyncMsg(
          `Không thể kích hoạt GitHub Actions (mã ${res.status}). Hãy kiểm tra lại quyền Actions: Read & Write của Token.`,
        );
      }
    } catch {
      setSyncMsg('Lỗi kết nối mạng khi gửi lệnh đồng bộ tới GitHub.');
    } finally {
      setTimeout(() => setSyncing(false), 3000);
    }
  };

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `halodae-wr-sao-luu-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg({
      ok: true,
      text: 'Đã xuất tệp sao lưu JSON thành công — bạn có thể gửi sang điện thoại hoặc máy tính khác để nhập lại.',
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    if (res.ok) {
      setBackupMsg({
        ok: true,
        text: `Đã gộp thông minh thành công ${res.mergedPlaybookCount ?? 0} giáo án và ${res.mergedOverrideCount ?? 0} ghi chú cẩm nang (không xóa dữ liệu cũ)!`,
      });
    } else {
      setBackupMsg({
        ok: false,
        text: res.errorVi ?? 'Tệp sao lưu không hợp lệ.',
      });
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-col gap-3 border-b border-[#263036] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              01 / HỆ THỐNG DỮ LIỆU &amp; SAO LƯU
            </div>
            <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
              Trung Tâm <span className="text-[#1cfb8c]">Đồng Bộ</span> &amp; Sao Lưu Cá Nhân
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Tự động đồng bộ mỗi ngày trên GitHub Actions lúc 02:00 giờ VN — và hỗ trợ bấm Đồng bộ ngay bất cứ lúc nào.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 font-mono">
            <button
              type="button"
              disabled={syncing}
              onClick={handleTriggerGithubSync}
              className="inline-flex items-center gap-1.5 rounded bg-[#1cfb8c] px-4 py-2 text-xs font-black uppercase text-[#0c0f10] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Đang xử lý...' : 'Đồng bộ ngay'}</span>
            </button>
            <a
              href={`https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs font-bold uppercase text-[#c9c9c9] hover:border-[#1cfb8c] hover:text-[#1cfb8c]"
            >
              <span>GitHub Actions</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {syncMsg && (
          <div className="m-4 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 p-3 font-mono text-xs text-[#1cfb8c]">
            {syncMsg}
          </div>
        )}
      </section>

      {/* Trạng thái chi tiết 3 nguồn */}
      {syncStatus && (
        <div className="grid gap-3 md:grid-cols-3">
          {(['cn', 'wrmeta', 'wiki'] as const).map((key) => {
            const rec = syncStatus.sources[key];
            const ok = rec.status === 'success';
            return (
              <div
                key={key}
                className={`rounded border p-4 ${
                  ok
                    ? 'border-[#263036] bg-[#0e1214]'
                    : 'border-[#ffbc00]/50 bg-[#ffbc00]/5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-black uppercase text-white">
                    {rec.labelVi}
                  </span>
                  {ok ? (
                    <span className="inline-flex items-center gap-1 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1cfb8c]">
                      <CheckCircle2 className="h-3 w-3" /> Thành công
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded border border-[#ffbc00]/45 bg-[#ffbc00]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#ffbc00]">
                      <AlertTriangle className="h-3 w-3" /> Bản gần nhất
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-[#c9c9c9]">{rec.messageVi}</p>
                <div className="mt-3 flex items-center justify-between border-t border-[#263036] pt-2 font-mono text-[11px] text-[#7f8e95]">
                  <span>Bản ghi: {rec.itemCount}</span>
                  <span>
                    {rec.updatedAt ? new Date(rec.updatedAt).toLocaleString('vi-VN') : 'Chưa cập nhật'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Server Web Trung Tâm */}
      <div className="space-y-3 rounded border border-[#263036] bg-[#0e1214] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-black uppercase text-white">
            <Cloud className="h-4 w-4 text-[#1cfb8c]" />
            <span>Server Web Trung Tâm (Tự Gửi Data iPad &amp; Bạn Bè Về Antigravity)</span>
          </div>
          <button
            type="button"
            disabled={telemetrySyncing || pendingTelemetryCount === 0}
            onClick={() => void flushTelemetryNow()}
            className="inline-flex items-center gap-1.5 rounded bg-[#1cfb8c] px-3 py-1.5 font-mono text-xs font-black uppercase text-[#0c0f10] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${telemetrySyncing ? 'animate-spin' : ''}`} />
            <span>
              {pendingTelemetryCount > 0
                ? `Gửi bù ngay (${pendingTelemetryCount} mục chờ)`
                : 'Đã kết nối Server 24/7'}
            </span>
          </button>
        </div>

        <p className="text-xs text-[#c9c9c9]">
          Đã kết nối sẵn <strong className="text-[#1cfb8c]">Server Supabase (Singapore)</strong> — mọi thiết bị (iPad &amp; điện thoại) <strong>không cần dán bất kỳ Token nào</strong>, cứ quét ảnh hoặc bấm Gửi đóng góp là tự động gửi thẳng về Server để tổng hợp nâng cấp web.
        </p>

        <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs sm:grid-cols-4">
          <div className="rounded border border-[#263036] bg-[#0c0f10] p-2.5">
            <div className="text-[10px] uppercase text-[#7f8e95]">Trận đã lưu</div>
            <div className="mt-0.5 text-lg font-black text-white">
              {telemetrySummary.totalMatches}
            </div>
          </div>
          <div className="rounded border border-[#263036] bg-[#0c0f10] p-2.5">
            <div className="text-[10px] uppercase text-[#7f8e95]">Góp ý cuối trận</div>
            <div className="mt-0.5 text-lg font-black text-[#60f0ff]">
              {telemetrySummary.totalFeedbacks}
            </div>
          </div>
          <div className="rounded border border-[#263036] bg-[#0c0f10] p-2.5">
            <div className="text-[10px] uppercase text-[#7f8e95]">Độ chuẩn quét</div>
            <div className="mt-0.5 text-lg font-black text-[#1cfb8c]">
              {telemetrySummary.estimatedScanAccuracyPercent}%
            </div>
          </div>
          <div className="rounded border border-[#263036] bg-[#0c0f10] p-2.5">
            <div className="text-[10px] uppercase text-[#7f8e95]">Chờ gửi bù</div>
            <div className="mt-0.5 text-lg font-black text-[#ffbc00]">
              {pendingTelemetryCount}
            </div>
          </div>
        </div>

        {lastTelemetrySyncVi && (
          <div className="rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-3 py-2 font-mono text-xs text-[#1cfb8c]">
            {lastTelemetrySyncVi}
          </div>
        )}

        <div className="border-t border-[#263036] pt-3">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#c9c9c9]">
            <KeyRound className="h-4 w-4 text-[#7f8e95]" />
            <span>Tùy chọn nâng cao: GitHub Token cho nút &quot;Đồng bộ ngay 3 nguồn&quot; (Không bắt buộc)</span>
          </div>
          <p className="mt-1 text-xs text-[#7f8e95]">
            Hệ thống đã tự động đồng bộ 3 nguồn Tốc Chiến mỗi ngày lúc 02:00 sáng và đã tự gửi Data về Server Supabase mà không cần mục này.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="password"
              value={githubToken}
              onChange={(e) => handleSaveToken(e.target.value)}
              placeholder="github_pat_... (không bắt buộc)"
              className="w-full max-w-md rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#1cfb8c]"
            />
          </div>
        </div>
      </div>

      {/* Sao lưu & chuyển dữ liệu cá nhân */}
      <div className="rounded border border-[#263036] bg-[#0e1214] p-4">
        <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#60f0ff]">
          Sao Lưu &amp; Chuyển Sổ Tay Cá Nhân (Máy Tính ↔ Điện Thoại)
        </h2>
        <p className="mt-1 text-xs text-[#7f8e95]">
          Hiện thiết bị này đang lưu <strong className="text-white">{personalLab.playbooks.length} giáo án riêng</strong> và{' '}
          <strong className="text-white">{Object.keys(personalLab.guideOverrides).length} ghi chú cẩm nang tướng</strong>. Toàn bộ dữ liệu này nằm riêng trên máy bạn và không bao giờ bị mất khi đồng bộ 3 nguồn.
        </p>

        <div className="mt-3 flex flex-wrap gap-2 font-mono">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded bg-[#60f0ff] px-4 py-2 text-xs font-black uppercase text-[#0c0f10] hover:brightness-110"
          >
            <Download className="h-4 w-4" />
            Xuất tệp sao lưu (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded border border-[#60f0ff]/45 bg-[#60f0ff]/10 px-4 py-2 text-xs font-bold uppercase text-[#60f0ff] hover:bg-[#60f0ff]/20"
          >
            <Upload className="h-4 w-4" />
            Nhập &amp; gộp tệp sao lưu (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {backupMsg && (
          <div
            className={`mt-3 rounded border p-3 font-mono text-xs ${
              backupMsg.ok
                ? 'border-[#1cfb8c]/45 bg-[#1cfb8c]/10 text-[#1cfb8c]'
                : 'border-[#ff1c5c]/45 bg-[#ff1c5c]/10 text-[#ff1c5c]'
            }`}
          >
            {backupMsg.text}
          </div>
        )}
      </div>
    </div>
  );
};
