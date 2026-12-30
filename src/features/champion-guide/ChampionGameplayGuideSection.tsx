import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Flame,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type { DeepEditorialGuide } from '../../core/types/deep-guide.ts';
import type { ChampionDetailWrChinaGuideBlock } from '../../core/types/champion-detail-file.ts';
import type { ResolvedChampionQuickGuide } from '../../core/guide-engine/index.ts';
import { InlineSkillText, type InlineSkillRef } from '../../shared/InlineSkillText.tsx';

interface ChampionGameplayGuideSectionProps {
  champion: Champion;
  wrchinaGuide?: ChampionDetailWrChinaGuideBlock;
  wrchinaGuideUrl?: string;
  inlineSkills: InlineSkillRef[];
  editorial?: DeepEditorialGuide;
  resolvedGuide: ResolvedChampionQuickGuide;
  onSaveOverride: (summaryVi: string, customNotesVi: string) => void;
  onRestoreOriginal: () => void;
}

export const ChampionGameplayGuideSection: React.FC<ChampionGameplayGuideSectionProps> = ({
  champion,
  wrchinaGuide,
  wrchinaGuideUrl,
  inlineSkills,
  editorial,
  resolvedGuide,
  onSaveOverride,
  onRestoreOriginal,
}) => {
  const [editing, setEditing] = useState(false);
  const [draftSummary, setDraftSummary] = useState('');
  const [draftNotes, setDraftNotes] = useState('');

  const useStrictGuide = Boolean(wrchinaGuide?.available);
  const baseIntro = useStrictGuide
    ? wrchinaGuide!.introVi
    : editorial?.introVi ?? resolvedGuide.summaryVi;
  const strengths = useStrictGuide
    ? wrchinaGuide!.strengthsVi
    : editorial?.strengthsVi ?? [];
  const weaknesses = useStrictGuide
    ? wrchinaGuide!.weaknessesVi
    : editorial?.weaknessesVi ?? [];
  const combosRaw = useStrictGuide
    ? wrchinaGuide!.combosVi
    : (editorial?.combos ?? []).map((cb) => `${cb.titleVi} — ${cb.noteVi}`);
  const skillOrderNote = useStrictGuide ? wrchinaGuide!.skillOrderNoteVi : '';
  const earlyGame = useStrictGuide
    ? wrchinaGuide!.earlyGameVi
    : editorial?.earlyGameVi ?? [];
  const midLateGame = useStrictGuide
    ? wrchinaGuide!.midLateGameVi
    : editorial?.midLateGameVi ?? [];
  const proTips = useStrictGuide
    ? wrchinaGuide!.proTipsVi
    : editorial?.proTipsVi ?? [];

  const openEdit = () => {
    setDraftSummary(resolvedGuide.hasPersonalOverride ? resolvedGuide.summaryVi : baseIntro);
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
    : baseIntro;

  return (
    <div className="space-y-4">
      {/* 1. BẢN CHẤT TƯỚNG & GHI CHÚ RIÊNG (100% NGUYÊN VĂN WRCHINA GUIDA) */}
      <div className="rounded-2xl border border-amber-400/35 bg-[#0e1526] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Cách Chơi {champion.nameVi} — Hướng Dẫn, Combo &amp; Mẹo Wild Rift
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {wrchinaGuideUrl && (
              <a
                href={wrchinaGuideUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-teal-400/35 bg-teal-500/10 px-2.5 py-1 text-[11px] font-bold text-teal-200 hover:bg-teal-500/20"
              >
                <span>Nguồn 100%: WRChina Guida</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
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
              rows={4}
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
                className="rounded-xl border border-slate-700 px-3.5 py-1.5 text-xs text-slate-300"
              >
                Hủy
              </button>
            </div>
          </form>
        ) : (
          <>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-100">
              <InlineSkillText text={displayedIntro} skills={inlineSkills} />
            </p>
            {resolvedGuide.customNotesVi && (
              <div className="mt-2.5 rounded-xl border border-indigo-400/35 bg-indigo-500/10 p-2.5 text-xs text-indigo-100">
                <strong>Ghi chú cá nhân của bạn:</strong> {resolvedGuide.customNotesVi}
              </div>
            )}
          </>
        )}
      </div>

      {/* 2. ĐIỂM MẠNH vs ĐIỂM YẾU (2 CỘT XANH / ĐỎ — CÓ ICON CHIÊU TRONG DÒNG) */}
      {(strengths.length > 0 || weaknesses.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-300">
                Điểm Mạnh
              </h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-emerald-50/95">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span>
                    <InlineSkillText text={s} skills={inlineSkills} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-rose-400/35 bg-rose-500/5 p-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-rose-300">
                Điểm Yếu
              </h3>
            </div>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-rose-50/95">
              {weaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  <span>
                    <InlineSkillText text={w} skills={inlineSkills} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 3. COMBO NGUYÊN VĂN CÓ ICON CHIÊU TRONG DÒNG */}
      {combosRaw.length > 0 && (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Combo Thực Chiến ({combosRaw.length} chuỗi)
            </h3>
          </div>
          <ul className="mt-3 space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-xs leading-relaxed text-slate-100">
            {combosRaw.map((line, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-amber-400/20 text-[10px] font-black text-amber-300">
                  {idx + 1}
                </span>
                <span>
                  <InlineSkillText text={line} skills={inlineSkills} />
                </span>
              </li>
            ))}
          </ul>

          {skillOrderNote && (
            <div className="mt-3 rounded-xl border border-teal-400/30 bg-teal-500/10 px-3 py-2 text-xs text-teal-100">
              <strong className="text-teal-300">Thứ tự lên kỹ năng: </strong>
              <InlineSkillText text={skillOrderNote} skills={inlineSkills} />
            </div>
          )}
        </div>
      )}

      {/* 4. GIAI ĐOẠN ĐẦU GAME & GIỮA/CUỐI GAME (100% NGUYÊN VĂN, KHÔNG BỊA NGƯỠNG SỨC MẠNH) */}
      {(earlyGame.length > 0 || midLateGame.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {earlyGame.length > 0 && (
            <div className="rounded-2xl border border-emerald-400/25 bg-[#0e1526] p-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                Giai Đoạn Đầu Game
              </div>
              <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-slate-200">
                {earlyGame.map((p, i) => (
                  <p key={i}>
                    <InlineSkillText text={p} skills={inlineSkills} />
                  </p>
                ))}
              </div>
            </div>
          )}

          {midLateGame.length > 0 && (
            <div className="rounded-2xl border border-sky-400/25 bg-[#0e1526] p-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
                Giữa &amp; Cuối Game — Giao Tranh
              </div>
              <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-slate-200">
                {midLateGame.map((p, i) => (
                  <p key={i}>
                    <InlineSkillText text={p} skills={inlineSkills} />
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. MẸO TỪ PRO (NGUYÊN VĂN) */}
      {proTips.length > 0 && (
        <div className="rounded-2xl border border-teal-400/35 bg-teal-500/5 p-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-teal-300" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-teal-200">
              Mẹo Từ Pro
            </h3>
          </div>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-teal-50/95">
            {proTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500/25 text-[10px] font-black text-teal-200">
                  {i + 1}
                </span>
                <span>
                  <InlineSkillText text={tip} skills={inlineSkills} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
