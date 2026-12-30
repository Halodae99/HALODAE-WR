import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Edit3,
  Flame,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type { DeepEditorialGuide } from '../../core/types/deep-guide.ts';
import type { ResolvedChampionQuickGuide } from '../../core/guide-engine/index.ts';

interface ChampionGameplayGuideSectionProps {
  champion: Champion;
  editorial: DeepEditorialGuide;
  resolvedGuide: ResolvedChampionQuickGuide;
  onSaveOverride: (summaryVi: string, customNotesVi: string) => void;
  onRestoreOriginal: () => void;
}

export const ChampionGameplayGuideSection: React.FC<ChampionGameplayGuideSectionProps> = ({
  champion,
  editorial,
  resolvedGuide,
  onSaveOverride,
  onRestoreOriginal,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftSummary, setDraftSummary] = useState('');
  const [draftNotes, setDraftNotes] = useState('');

  const openEdit = () => {
    setDraftSummary(resolvedGuide.hasPersonalOverride ? resolvedGuide.summaryVi : editorial.introVi);
    setDraftNotes(resolvedGuide.customNotesVi ?? '');
    setEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveOverride(draftSummary.trim(), draftNotes.trim());
    setEditing(false);
  };

  const displayedIntro = resolvedGuide.hasPersonalOverride
    ? resolvedGuide.summaryVi
    : editorial.introVi;

  return (
    <div className="space-y-4">
      {/* 1. BẢN CHẤT TƯỚNG & GHI CHÚ RIÊNG */}
      <div className="rounded-2xl border border-amber-400/35 bg-[#0e1526] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              1. Bản Chất &amp; Phong Cách Chơi {champion.nameVi}
            </h2>
          </div>
          <div className="flex gap-1.5">
            {resolvedGuide.hasPersonalOverride && (
              <button
                type="button"
                onClick={onRestoreOriginal}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-rose-400 hover:text-rose-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Khôi phục bản gốc
              </button>
            )}
            <button
              type="button"
              onClick={openEdit}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Sửa / Ghi chú riêng
            </button>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
            <textarea
              rows={3}
              value={draftSummary}
              onChange={(e) => setDraftSummary(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white"
            />
            <textarea
              rows={2}
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              placeholder="Ghi chú riêng của bạn (kèo tủ, mẹo bấm chiêu...) — lưu bền trong trình duyệt"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950"
              >
                Lưu chỉnh sửa
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
              >
                Hủy
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-100">{displayedIntro}</p>
            {resolvedGuide.customNotesVi && (
              <div className="mt-2.5 rounded-xl border border-indigo-400/35 bg-indigo-500/10 p-2.5 text-xs text-indigo-100">
                <strong>Ghi chú cá nhân của bạn:</strong> {resolvedGuide.customNotesVi}
              </div>
            )}
          </>
        )}
      </div>

      {/* 2. ĐIỂM MẠNH vs ĐIỂM YẾU (2 CỘT XANH / ĐỎ) */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-300">
              2. Điểm Mạnh Nổi Bật
            </h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-emerald-50/90">
            {editorial.strengthsVi.map((s, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-400/35 bg-rose-500/5 p-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-rose-300">
              3. Điểm Yếu &amp; Rủi Ro
            </h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-rose-50/90">
            {editorial.weaknessesVi.map((w, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 3. COMBO THỰC CHIẾN CHUẨN */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
            4. Combo Thực Chiến Chuẩn Theo Bộ Chiêu ({editorial.combos.length} chuỗi)
          </h3>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {editorial.combos.map((cb, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5"
            >
              <div className="flex items-center gap-2">
                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                  Combo #{idx + 1}
                </span>
                <div className="text-xs font-extrabold text-white">{cb.titleVi}</div>
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {cb.stepsVi.map((step, sIdx) => (
                  <React.Fragment key={sIdx}>
                    <span className="rounded-lg border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-[11px] font-bold text-amber-200">
                      {step}
                    </span>
                    {sIdx < cb.stepsVi.length - 1 && (
                      <span className="text-xs font-bold text-slate-500">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{cb.noteVi}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. ĐẦU TRẬN + NGƯỠNG SỨC MẠNH + GIỮA & CUỐI TRẬN */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-emerald-400/25 bg-[#0e1526] p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
            5. Giai Đoạn Đầu Trận (Đi Đường)
          </div>
          <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
            {editorial.earlyGameVi.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-400/25 bg-[#0e1526] p-4">
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Ngưỡng Sức Mạnh (Power Spikes)</span>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
            {editorial.powerSpikesVi.map((sp, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                <span>{sp}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#0e1526] p-4">
          <div className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
            6. Giữa &amp; Cuối Trận — Giao Tranh
          </div>
          <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
            {editorial.midLateGameVi.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </div>

      {/* 5. MẸO TỪ PRO & LỖI CẦN TRÁNH */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-teal-400/35 bg-teal-500/5 p-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-teal-300" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-teal-200">
              7. Mẹo Từ Cao Thủ (Luật Vàng)
            </h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-teal-50/95">
            {editorial.proTipsVi.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/25 text-[10px] font-black text-teal-200">
                  {i + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-rose-300">
              Lỗi Người Mới Cần Tránh
            </h3>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-rose-100/90">
            {editorial.mistakesVi.map((m, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
