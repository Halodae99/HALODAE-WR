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

  // Chống bấm đè liên tiếp (A4)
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
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#10182b] via-[#0d1424] to-[#0a101d] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-white sm:text-xl">
              Trung Tâm Đồng Bộ 3 Nguồn & Sao Lưu Cá Nhân
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Tự động đồng bộ mỗi ngày trên GitHub Actions lúc 02:00 giờ VN — và hỗ trợ bấm Đồng bộ ngay bất cứ lúc nào.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={syncing}
              onClick={handleTriggerGithubSync}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Đang xử lý...' : 'Đồng bộ ngay'}</span>
            </button>
            <a
              href={`https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400/50 hover:text-amber-200"
            >
              <span>Mở GitHub Actions</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {syncMsg && (
          <div className="mt-3 rounded-xl border border-teal-400/35 bg-teal-500/10 p-3 text-xs text-teal-100">
            {syncMsg}
          </div>
        )}
      </div>

      {/* Trạng thái chi tiết 3 nguồn */}
      {syncStatus && (
        <div className="grid gap-3 md:grid-cols-3">
          {(['cn', 'wrmeta', 'wiki'] as const).map((key) => {
            const rec = syncStatus.sources[key];
            const ok = rec.status === 'success';
            return (
              <div
                key={key}
                className={`rounded-2xl border p-4 ${
                  ok
                    ? 'border-emerald-500/30 bg-[#0d1627]'
                    : 'border-amber-500/40 bg-amber-500/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-white">{rec.labelVi}</span>
                  {ok ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Thành công
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" /> Đang dùng bản cũ
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-slate-300">{rec.messageVi}</p>
                <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2 text-[11px] text-slate-400">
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

      {/* Cấu hình Token cục bộ (1 lần duy nhất cho iPad/PC: tự gửi Data trận về Antigravity + Đồng bộ ngay) */}
      <div className="space-y-3 rounded-2xl border border-teal-500/35 bg-[#0d1627] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <Cloud className="h-5 w-5 text-teal-400" />
            <span>Tự Động Gửi Data iPad & Góp Ý Về Antigravity (Kho Private)</span>
          </div>
          <button
            type="button"
            disabled={telemetrySyncing || pendingTelemetryCount === 0}
            onClick={() => void flushTelemetryNow()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${telemetrySyncing ? 'animate-spin' : ''}`} />
            <span>
              {pendingTelemetryCount > 0
                ? `Đẩy ngay (${pendingTelemetryCount} mục chờ)`
                : 'Tất cả đã đồng bộ'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-center text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
            <div className="text-[11px] text-slate-400">Trận đã lưu</div>
            <div className="mt-0.5 text-lg font-extrabold text-white">
              {telemetrySummary.totalMatches}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
            <div className="text-[11px] text-slate-400">Góp ý cuối trận</div>
            <div className="mt-0.5 text-lg font-extrabold text-indigo-300">
              {telemetrySummary.totalFeedbacks}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
            <div className="text-[11px] text-slate-400">Độ chuẩn quét</div>
            <div className="mt-0.5 text-lg font-extrabold text-emerald-300">
              {telemetrySummary.estimatedScanAccuracyPercent}%
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
            <div className="text-[11px] text-slate-400">Chờ gửi bù</div>
            <div className="mt-0.5 text-lg font-extrabold text-amber-300">
              {pendingTelemetryCount}
            </div>
          </div>
        </div>

        {lastTelemetrySyncVi && (
          <div className="rounded-xl border border-teal-400/30 bg-teal-500/10 px-3 py-2 text-xs text-teal-100">
            {lastTelemetrySyncVi}
          </div>
        )}

        <div className="border-t border-slate-800 pt-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
            <KeyRound className="h-4 w-4 text-amber-400" />
            <span>Dán 1 lần duy nhất mã GitHub Token trên iPad / máy tính</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Tạo 1 Fine-grained Token chỉ cấp quyền: <strong>Contents: Read &amp; Write</strong> cho kho riêng tư{' '}
            <code className="rounded bg-slate-900 px-1 text-teal-300">Halodae99/HALODAE-WR-DATA</code> (và tùy chọn{' '}
            <strong>Actions: Read &amp; Write</strong> cho <code className="rounded bg-slate-900 px-1 text-amber-200">HALODAE-WR</code>). Dán 1 lần duy nhất vào ô bên dưới — từ đó về sau mọi trận quét &amp; góp ý sẽ <strong>tự động gửi ngầm 24/7</strong> để Antigravity đọc thẳng!
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              type="password"
              value={githubToken}
              onChange={(e) => handleSaveToken(e.target.value)}
              placeholder="github_pat_... (chỉ lưu cục bộ trong trình duyệt máy này)"
              className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-400"
            />
            <a
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/25"
            >
              <span>Tạo Token 30 giây</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Sao lưu & chuyển dữ liệu cá nhân Máy tính <-> Điện thoại (A5) */}
      <div className="rounded-2xl border border-indigo-500/30 bg-[#0e1526] p-4">
        <h2 className="text-sm font-extrabold text-white">
          Sao Lưu & Chuyển Sổ Tay Cá Nhân (Máy Tính ↔ Điện Thoại)
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Hiện thiết bị này đang lưu <strong>{personalLab.playbooks.length} giáo án riêng</strong> và{' '}
          <strong>{Object.keys(personalLab.guideOverrides).length} ghi chú cẩm nang tướng</strong>. Toàn bộ dữ liệu này nằm riêng trên máy bạn và không bao giờ bị mất khi đồng bộ 3 nguồn.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-indigo-300"
          >
            <Download className="h-4 w-4" />
            Xuất tệp sao lưu (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/15 px-4 py-2 text-xs font-bold text-indigo-200 hover:bg-indigo-500/25"
          >
            <Upload className="h-4 w-4" />
            Nhập & gộp tệp sao lưu (.json)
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
            className={`mt-3 rounded-xl border p-3 text-xs ${
              backupMsg.ok
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-400/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            {backupMsg.text}
          </div>
        )}
      </div>
    </div>
  );
};
