import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, MessageSquarePlus, Send, Star, Trophy, X } from 'lucide-react';
import type { DevicePresetId, PostMatchFeedback } from '../../core/types/scanner.ts';
import {
  detectDeviceKind,
  formatFeedbackShareTextVi,
} from '../../core/storage/match-history.ts';
import { useAppData } from '../../shared/DataContext.tsx';

interface PostMatchFeedbackBoxProps {
  currentMatchId?: string;
  presetId?: DevicePresetId;
  /** Khi truyền open & onClose, bảng góp ý hiện dạng tab modal nổi giữa màn hình */
  open?: boolean;
  onClose?: () => void;
}

export const PostMatchFeedbackBox: React.FC<PostMatchFeedbackBoxProps> = ({
  currentMatchId,
  presetId = 'ipad_landscape',
  open = true,
  onClose,
}) => {
  const { telemetryStore, updateTesterName, sendPostMatchFeedback } = useAppData();

  const deviceKind = useMemo(
    () => detectDeviceKind(navigator.userAgent, navigator.maxTouchPoints ?? 0),
    [],
  );
  const screenResolution = `${window.screen.width}x${window.screen.height}`;

  const [testerName, setTesterName] = useState(telemetryStore.testerName || 'HaloDae');
  const [outcome, setOutcome] = useState<'win' | 'loss' | 'unknown'>('unknown');
  const [scanRating, setScanRating] = useState<number | undefined>(undefined);
  const [adviceRating, setAdviceRating] = useState<number | undefined>(undefined);
  const [commentVi, setCommentVi] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<PostMatchFeedback | null>(null);
  const [copied, setCopied] = useState(false);

  const isModal = typeof onClose === 'function';

  useEffect(() => {
    if (!isModal || !open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModal, open, onClose]);

  if (isModal && !open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateTesterName(testerName);
    const res = sendPostMatchFeedback({
      matchId: currentMatchId,
      testerName,
      deviceKind,
      screenResolution,
      presetId,
      matchOutcome: outcome,
      scanAccuracyRating: scanRating,
      adviceHelpfulRating: adviceRating,
      commentVi,
    });

    if (!res.ok) {
      setStatusMsg({ ok: false, text: res.errorVi ?? 'Không thể gửi góp ý.' });
      return;
    }

    setLastSubmitted(res.feedback ?? null);
    setOutcome('unknown');
    setScanRating(undefined);
    setAdviceRating(undefined);
    setCommentVi('');
    setStatusMsg({
      ok: true,
      text: 'Đã gửi thẳng đóng góp ý kiến lên Server Web cho Antigravity tổng hợp sửa web! Cảm ơn bạn nhiều!',
    });
  };

  const handleCopyShare = async () => {
    if (!lastSubmitted) return;
    await navigator.clipboard.writeText(formatFeedbackShareTextVi(lastSubmitted));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const deviceLabel =
    deviceKind === 'ipad'
      ? 'iPad'
      : deviceKind === 'iphone'
        ? 'iPhone'
        : deviceKind === 'android'
          ? 'Android'
          : 'Máy tính';

  const formContent = (
    <form
      onSubmit={handleSubmit}
      onClick={(e) => e.stopPropagation()}
      className={
        isModal
          ? 'flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-indigo-400/45 bg-[#0e1526] shadow-2xl shadow-black/70'
          : 'space-y-3 rounded-2xl border border-indigo-500/30 bg-[#0e1526] p-4'
      }
    >
      {/* Thanh tiêu đề modal */}
      <div
        className={
          isModal
            ? 'flex items-center justify-between gap-2 border-b border-slate-800 bg-gradient-to-r from-indigo-500/15 via-[#0e1526] to-[#0e1526] px-4 py-3.5'
            : 'flex flex-wrap items-center justify-between gap-2'
        }
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/35">
            <MessageSquarePlus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white sm:text-base">
              Góp Ý Sau Trận — Gửi Về Server Web
            </h2>
            <p className="text-[11px] text-slate-400">
              Tự gửi thẳng cho Antigravity (0 cần cài đặt) · Thiết bị:{' '}
              <strong className="text-indigo-200">{deviceLabel}</strong> ({screenResolution})
            </p>
          </div>
        </div>
        {isModal && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng góp ý"
            className="rounded-xl border border-slate-700/80 bg-slate-900 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nội dung biểu mẫu */}
      <div className={isModal ? 'space-y-3.5 overflow-y-auto p-4' : 'space-y-3'}>
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Tên người test */}
          <label className="text-xs text-slate-300">
            <span className="mb-1 block font-semibold">Tên người test (nhớ sẵn)</span>
            <input
              type="text"
              value={testerName}
              onChange={(e) => setTesterName(e.target.value)}
              placeholder="VD: HaloDae / Bạn A"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-400"
            />
          </label>

          {/* Kết quả Thắng / Thua */}
          <div className="text-xs text-slate-300">
            <span className="mb-1 block font-semibold">Kết quả trận vừa rồi</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setOutcome(outcome === 'win' ? 'unknown' : 'win')}
                className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-extrabold transition ${
                  outcome === 'win'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Trophy className="h-3.5 w-3.5" /> Thắng
              </button>
              <button
                type="button"
                onClick={() => setOutcome(outcome === 'loss' ? 'unknown' : 'loss')}
                className={`rounded-xl border py-2 text-xs font-extrabold transition ${
                  outcome === 'loss'
                    ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500'
                }`}
              >
                Thua
              </button>
            </div>
          </div>

          {/* Chấm sao Quét ảnh */}
          <div className="text-xs text-slate-300">
            <span className="mb-1 block font-semibold">Độ chuẩn đọc ảnh (tướng, đồ, KDA)</span>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setScanRating(scanRating === n ? undefined : n)}
                    className="p-0.5 transition active:scale-90"
                    aria-label={`${n} sao quét ảnh`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        scanRating && n <= scanRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {scanRating ? `${scanRating}/5` : 'Chưa chấm'}
              </span>
            </div>
          </div>

          {/* Chấm sao Lời khuyên & Giả lập */}
          <div className="text-xs text-slate-300">
            <span className="mb-1 block font-semibold">Lời khuyên &amp; Giả lập hữu ích</span>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAdviceRating(adviceRating === n ? undefined : n)}
                    className="p-0.5 transition active:scale-90"
                    aria-label={`${n} sao lời khuyên`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        adviceRating && n <= adviceRating
                          ? 'fill-teal-400 text-teal-400'
                          : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {adviceRating ? `${adviceRating}/5` : 'Chưa chấm'}
              </span>
            </div>
          </div>
        </div>

        {/* Ô nhập ý kiến đa dòng dễ gõ trên iPad & PC */}
        <label className="block text-xs text-slate-300">
          <span className="mb-1 block font-semibold">Nội dung đóng góp / Báo lỗi (không bắt buộc)</span>
          <textarea
            rows={3}
            value={commentVi}
            onChange={(e) => setCommentVi(e.target.value)}
            placeholder="VD: Ảnh đọc sai món đồ X, phần giả lập 1v1 rất đúng, muốn thêm mục Y..."
            className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-400"
          />
        </label>

        {statusMsg && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs ${
              statusMsg.ok
                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-400/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <span>{statusMsg.text}</span>
            {statusMsg.ok && lastSubmitted && !navigator.onLine && (
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Đã sao chép!' : 'Sao chép góp ý gửi Zalo'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Chân modal */}
      <div
        className={
          isModal
            ? 'flex items-center justify-end gap-2 border-t border-slate-800 bg-slate-950/60 px-4 py-3'
            : 'flex justify-end'
        }
      >
        {isModal && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-300 hover:border-slate-500 hover:text-white"
          >
            Đóng
          </button>
        )}
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-400 to-violet-400 px-5 py-2 text-xs font-extrabold text-slate-950 shadow-sm hover:brightness-110 active:scale-[0.98]"
        >
          <Send className="h-4 w-4" />
          <span>Gửi đóng góp ngay</span>
        </button>
      </div>
    </form>
  );

  if (isModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Bảng góp ý sau trận"
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-4"
      >
        {formContent}
      </div>
    );
  }

  return formContent;
};
