import React, { useMemo, useState } from 'react';
import { Check, Copy, MessageSquarePlus, Send, Star, Trophy } from 'lucide-react';
import type { DevicePresetId, PostMatchFeedback } from '../../core/types/scanner.ts';
import {
  detectDeviceKind,
  formatFeedbackShareTextVi,
} from '../../core/storage/match-history.ts';
import { GITHUB_TOKEN_STORAGE_KEY, useAppData } from '../../shared/DataContext.tsx';

interface PostMatchFeedbackBoxProps {
  currentMatchId?: string;
  presetId?: DevicePresetId;
}

export const PostMatchFeedbackBox: React.FC<PostMatchFeedbackBoxProps> = ({
  currentMatchId,
  presetId = 'ipad_landscape',
}) => {
  const { telemetryStore, updateTesterName, sendPostMatchFeedback } = useAppData();

  const deviceKind = useMemo(
    () => detectDeviceKind(navigator.userAgent, navigator.maxTouchPoints ?? 0),
    [],
  );
  const screenResolution = `${window.screen.width}x${window.screen.height}`;
  const hasAutoToken = Boolean(
    window.localStorage.getItem(GITHUB_TOKEN_STORAGE_KEY)?.trim(),
  );

  const [testerName, setTesterName] = useState(telemetryStore.testerName || 'HaloDae');
  const [outcome, setOutcome] = useState<'win' | 'loss' | 'unknown'>('unknown');
  const [scanRating, setScanRating] = useState<number | undefined>(undefined);
  const [adviceRating, setAdviceRating] = useState<number | undefined>(undefined);
  const [commentVi, setCommentVi] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<PostMatchFeedback | null>(null);
  const [copied, setCopied] = useState(false);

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
      text: hasAutoToken
        ? 'Đã lưu & tự động gửi ngầm góp ý về kho riêng tư Antigravity!'
        : 'Đã lưu góp ý trên thiết bị này! Vì máy bạn chưa gắn mã đồng bộ tự động, bạn có thể bấm nút Sao chép bên dưới gửi nhanh qua Zalo.',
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

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl border border-indigo-500/30 bg-[#0e1526] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-5 w-5 text-indigo-400" />
          <div>
            <h2 className="text-sm font-extrabold text-white">
              Kết Thúc Trận — Gửi Đóng Góp Ý Kiến Cho Antigravity
            </h2>
            <p className="text-[11px] text-slate-400">
              Thiết bị tự nhận diện: <strong className="text-indigo-200">{deviceLabel}</strong> ({screenResolution}) · Tổng đã góp ý: {telemetryStore.feedbacks.length}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                  : 'border-slate-700 bg-slate-950 text-slate-300'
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
                  : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
            >
              Thua
            </button>
          </div>
        </div>

        {/* Chấm sao Quét ảnh */}
        <div className="text-xs text-slate-300">
          <span className="mb-1 block font-semibold">Độ chuẩn quét ảnh</span>
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setScanRating(scanRating === n ? undefined : n)}
                className="p-0.5"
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
        </div>

        {/* Chấm sao Lời khuyên tĩnh */}
        <div className="text-xs text-slate-300">
          <span className="mb-1 block font-semibold">Lời khuyên tĩnh hữu ích</span>
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 px-2.5 py-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setAdviceRating(adviceRating === n ? undefined : n)}
                className="p-0.5"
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
        </div>
      </div>

      {/* Ô nhập ý kiến tự do */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={commentVi}
          onChange={(e) => setCommentVi(e.target.value)}
          placeholder="Nhập đóng góp ý kiến (không bắt buộc — VD: khung iPhone hơi lệch, cần thêm gợi ý counter tướng X...)"
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-400"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-indigo-300"
        >
          <Send className="h-4 w-4" />
          <span>Gửi đóng góp</span>
        </button>
      </div>

      {statusMsg && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
            statusMsg.ok
              ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
              : 'border-rose-400/40 bg-rose-500/10 text-rose-200'
          }`}
        >
          <span>{statusMsg.text}</span>
          {statusMsg.ok && lastSubmitted && !hasAutoToken && (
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
    </form>
  );
};
