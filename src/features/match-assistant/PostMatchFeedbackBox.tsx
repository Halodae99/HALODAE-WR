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
          ? 'flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded border border-[#1cfb8c]/55 bg-[#0e1214] shadow-2xl shadow-black/80'
          : 'space-y-3 rounded border border-[#263036] bg-[#0e1214] p-4'
      }
    >
      {/* Thanh tiêu đề modal chuẩn WR-Meta Tactical Dark HUD */}
      <div
        className={
          isModal
            ? 'wrm2-grid-header flex items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5'
            : 'flex flex-wrap items-center justify-between gap-2'
        }
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/12 text-[#1cfb8c]">
            <MessageSquarePlus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-mono text-sm font-black uppercase tracking-wide text-white sm:text-base">
              Góp Ý Sau Trận — Gửi Về Server Web
            </h2>
            <p className="font-mono text-[11px] text-[#7f8e95]">
              Tự gửi thẳng cho Antigravity · Thiết bị:{' '}
              <strong className="text-[#1cfb8c]">{deviceLabel}</strong> ({screenResolution})
            </p>
          </div>
        </div>
        {isModal && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng góp ý"
            className="rounded border border-[#263036] bg-[#0c0f10] p-1.5 text-[#7f8e95] hover:border-[#1cfb8c] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nội dung biểu mẫu */}
      <div className={isModal ? 'space-y-3.5 overflow-y-auto p-4' : 'space-y-3'}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-[#c9c9c9]">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
              Tên người test (nhớ sẵn)
            </span>
            <input
              type="text"
              value={testerName}
              onChange={(e) => setTesterName(e.target.value)}
              placeholder="VD: HaloDae / Bạn A"
              className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#1cfb8c]"
            />
          </label>

          <div className="text-xs text-[#c9c9c9]">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
              Kết quả trận vừa rồi
            </span>
            <div className="grid grid-cols-2 gap-1.5 font-mono">
              <button
                type="button"
                onClick={() => setOutcome(outcome === 'win' ? 'unknown' : 'win')}
                className={`flex items-center justify-center gap-1 rounded border py-2 text-xs font-black uppercase transition ${
                  outcome === 'win'
                    ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                    : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                }`}
              >
                <Trophy className="h-3.5 w-3.5" /> Thắng
              </button>
              <button
                type="button"
                onClick={() => setOutcome(outcome === 'loss' ? 'unknown' : 'loss')}
                className={`rounded border py-2 text-xs font-black uppercase transition ${
                  outcome === 'loss'
                    ? 'border-[#ff1c5c] bg-[#ff1c5c]/20 text-[#ff1c5c]'
                    : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#43515a]'
                }`}
              >
                Thua
              </button>
            </div>
          </div>

          <div className="text-xs text-[#c9c9c9]">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
              Độ chuẩn đọc ảnh (tướng, đồ, KDA)
            </span>
            <div className="flex items-center justify-between rounded border border-[#263036] bg-[#0c0f10] px-3 py-1.5">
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
                          ? 'fill-[#ffbc00] text-[#ffbc00]'
                          : 'text-[#43515a]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] font-bold text-[#7f8e95]">
                {scanRating ? `${scanRating}/5` : 'Chưa chấm'}
              </span>
            </div>
          </div>

          <div className="text-xs text-[#c9c9c9]">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
              Lời khuyên &amp; Giả lập hữu ích
            </span>
            <div className="flex items-center justify-between rounded border border-[#263036] bg-[#0c0f10] px-3 py-1.5">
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
                          ? 'fill-[#1cfb8c] text-[#1cfb8c]'
                          : 'text-[#43515a]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="font-mono text-[11px] font-bold text-[#7f8e95]">
                {adviceRating ? `${adviceRating}/5` : 'Chưa chấm'}
              </span>
            </div>
          </div>
        </div>

        <label className="block text-xs text-[#c9c9c9]">
          <span className="mb-1 block font-mono text-[11px] font-bold uppercase text-[#7f8e95]">
            Nội dung đóng góp / Báo lỗi (không bắt buộc)
          </span>
          <textarea
            rows={3}
            value={commentVi}
            onChange={(e) => setCommentVi(e.target.value)}
            placeholder="VD: Ảnh đọc sai món đồ X, phần giả lập 1v1 rất đúng, muốn thêm mục Y..."
            className="w-full resize-none rounded border border-[#263036] bg-[#0c0f10] px-3 py-2.5 text-xs text-white placeholder-[#536168] outline-none focus:border-[#1cfb8c]"
          />
        </label>

        {statusMsg && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded border px-3 py-2.5 font-mono text-xs ${
              statusMsg.ok
                ? 'border-[#1cfb8c]/45 bg-[#1cfb8c]/10 text-[#1cfb8c]'
                : 'border-[#ff1c5c]/45 bg-[#ff1c5c]/10 text-[#ff1c5c]'
            }`}
          >
            <span>{statusMsg.text}</span>
            {statusMsg.ok && lastSubmitted && !navigator.onLine && (
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1 rounded bg-[#1cfb8c] px-2.5 py-1 text-[11px] font-black text-[#0c0f10]"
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
            ? 'flex items-center justify-end gap-2 border-t border-[#263036] bg-[#0c0f10] px-4 py-3 font-mono'
            : 'flex justify-end font-mono'
        }
      >
        {isModal && (
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#263036] bg-[#0e1214] px-4 py-2 text-xs font-bold uppercase text-[#c9c9c9] hover:border-[#43515a] hover:text-white"
          >
            Đóng
          </button>
        )}
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded bg-[#1cfb8c] px-5 py-2 text-xs font-black uppercase text-[#0c0f10] transition hover:brightness-110"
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
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      >
        {formContent}
      </div>
    );
  }

  return formContent;
};
