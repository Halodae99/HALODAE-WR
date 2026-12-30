import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Edit3,
  ExternalLink,
  Flame,
  Lightbulb,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type { DeepEditorialGuide } from '../../core/types/deep-guide.ts';
import type {
  ChampionDetailFile,
  ChampionDetailWrChinaGuideBlock,
} from '../../core/types/champion-detail-file.ts';
import type { ResolvedChampionQuickGuide } from '../../core/guide-engine/index.ts';
import { InlineSkillText, type InlineSkillRef } from '../../shared/InlineSkillText.tsx';

interface ChampionGameplayGuideSectionProps {
  champion: Champion;
  detail?: ChampionDetailFile | null;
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
  detail,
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

  const wm = detail?.wrmeta;
  const hasWrMetaGuide = Boolean(
    wm &&
      ((wm.combos && wm.combos.length > 0) ||
        (wm.tipsSections && wm.tipsSections.length > 0) ||
        (wm.strengthsVi && wm.strengthsVi.length > 0) ||
        (wm.weaknessesVi && wm.weaknessesVi.length > 0)),
  );

  const useStrictWrChina = Boolean(wrchinaGuide?.available);
  const chinaIntro = useStrictWrChina
    ? wrchinaGuide!.introVi
    : editorial?.introVi ?? resolvedGuide.summaryVi;
  const chinaStrengths = useStrictWrChina
    ? wrchinaGuide!.strengthsVi
    : editorial?.strengthsVi ?? [];
  const chinaWeaknesses = useStrictWrChina
    ? wrchinaGuide!.weaknessesVi
    : editorial?.weaknessesVi ?? [];
  const chinaCombos = useStrictWrChina
    ? wrchinaGuide!.combosVi
    : (editorial?.combos ?? []).map((cb) => `${cb.titleVi} — ${cb.noteVi}`);
  const chinaSkillOrder = useStrictWrChina ? wrchinaGuide!.skillOrderNoteVi : '';
  const chinaEarly = useStrictWrChina
    ? wrchinaGuide!.earlyGameVi
    : editorial?.earlyGameVi ?? [];
  const chinaMidLate = useStrictWrChina
    ? wrchinaGuide!.midLateGameVi
    : editorial?.midLateGameVi ?? [];
  const chinaProTips = useStrictWrChina
    ? wrchinaGuide!.proTipsVi
    : editorial?.proTipsVi ?? [];

  const openEdit = () => {
    setDraftSummary(resolvedGuide.hasPersonalOverride ? resolvedGuide.summaryVi : chinaIntro);
    setDraftNotes(resolvedGuide.customNotesVi ?? '');
    setEditing(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveOverride(draftSummary.trim(), draftNotes.trim());
    setEditing(false);
  };

  const renderWrChinaGuideBody = () => (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-slate-100">
        <InlineSkillText text={chinaIntro} skills={inlineSkills} />
      </p>

      {(chinaStrengths.length > 0 || chinaWeaknesses.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-[#34f5a1]/30 bg-[#34f5a1]/5 p-4">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#34f5a1]">
              Điểm Mạnh (WRChina Guida)
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
              {chinaStrengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#34f5a1]" />
                  <span>
                    <InlineSkillText text={s} skills={inlineSkills} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[#ff3b6b]/30 bg-[#ff3b6b]/5 p-4">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff3b6b]">
              Điểm Yếu (WRChina Guida)
            </div>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
              {chinaWeaknesses.map((w, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff3b6b]" />
                  <span>
                    <InlineSkillText text={w} skills={inlineSkills} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {chinaCombos.length > 0 && (
        <div className="rounded-lg border border-white/10 bg-[#0e141b] p-3.5">
          <div className="mb-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
            Combo (WRChina Guida)
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
            {chinaCombos.map((line, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-amber-400/20 font-mono text-[10px] font-black text-amber-300">
                  {idx + 1}
                </span>
                <span>
                  <InlineSkillText text={line} skills={inlineSkills} />
                </span>
              </li>
            ))}
          </ul>
          {chinaSkillOrder && (
            <div className="mt-2.5 rounded border border-[#34f5a1]/30 bg-[#34f5a1]/10 px-2.5 py-1.5 text-xs text-slate-100">
              <strong className="text-[#34f5a1]">Thứ tự nâng chiêu: </strong>
              <InlineSkillText text={chinaSkillOrder} skills={inlineSkills} />
            </div>
          )}
        </div>
      )}

      {(chinaEarly.length > 0 || chinaMidLate.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {chinaEarly.length > 0 && (
            <div className="rounded-lg border border-white/10 bg-[#0e141b] p-3.5">
              <div className="font-mono text-[11px] font-bold uppercase text-[#34f5a1]">
                Giai Đoạn Đầu Game
              </div>
              <div className="mt-2 space-y-2 text-xs leading-relaxed text-slate-200">
                {chinaEarly.map((p, i) => (
                  <p key={i}>
                    <InlineSkillText text={p} skills={inlineSkills} />
                  </p>
                ))}
              </div>
            </div>
          )}
          {chinaMidLate.length > 0 && (
            <div className="rounded-lg border border-white/10 bg-[#0e141b] p-3.5">
              <div className="font-mono text-[11px] font-bold uppercase text-sky-300">
                Giữa &amp; Cuối Game — Giao Tranh
              </div>
              <div className="mt-2 space-y-2 text-xs leading-relaxed text-slate-200">
                {chinaMidLate.map((p, i) => (
                  <p key={i}>
                    <InlineSkillText text={p} skills={inlineSkills} />
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {chinaProTips.length > 0 && (
        <div className="rounded-lg border border-white/10 bg-[#0e141b] p-3.5">
          <div className="mb-2 font-mono text-[11px] font-bold uppercase text-[#34f5a1]">
            Mẹo Từ Pro (WRChina Guida)
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-200">
            {chinaProTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#34f5a1]/20 font-mono text-[10px] font-black text-[#34f5a1]">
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

  return (
    <div className="space-y-5">
      {/* ================================================================= */}
      {/* PHẦN CHÍNH 100% TỪ WR-META.COM: COMBO · ĐIỂM MẠNH/YẾU · TIPS      */}
      {/* ================================================================= */}
      {hasWrMetaGuide && wm && (
        <>
          {/* 1. COMBO KỸ NĂNG WR-META */}
          {wm.combos && wm.combos.length > 0 && (
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
                    01 / COMBO KỸ NĂNG THỰC CHIẾN
                  </div>
                  <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                    Chuỗi Combo <span className="text-[#34f5a1]">{champion.nameVi}</span> (WR-Meta)
                  </h2>
                </div>
                {detail?.sources.wrmetaUrl && (
                  <a
                    href={detail.sources.wrmetaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#34f5a1]"
                  >
                    <span>NGUỒN WR-META</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                {wm.combos.map((cb, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-white/10 bg-[#0e141b] p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-black uppercase text-amber-300">
                        {cb.tierVi}
                      </span>
                      <h3 className="text-sm font-black uppercase tracking-wide text-white">
                        {cb.titleVi}
                      </h3>
                    </div>

                    {/* Chuỗi phím kỹ năng trực quan */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {cb.steps.map((step, sIdx) => {
                        const up = step.toUpperCase();
                        const badgeCls = up.startsWith('R')
                          ? 'border-amber-400/60 bg-amber-400/20 text-amber-200'
                          : up === 'E'
                            ? 'border-purple-400/60 bg-purple-500/20 text-purple-200'
                            : up === 'W'
                              ? 'border-[#34f5a1]/60 bg-[#34f5a1]/15 text-[#34f5a1]'
                              : up === 'Q'
                                ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                                : 'border-white/20 bg-white/10 text-slate-200';
                        return (
                          <React.Fragment key={`${step}-${sIdx}`}>
                            <span
                              className={`inline-flex h-8 min-w-[34px] items-center justify-center rounded border px-2 font-mono text-xs font-black ${badgeCls}`}
                            >
                              {step}
                            </span>
                            {sIdx < cb.steps.length - 1 && (
                              <span className="font-mono text-xs font-bold text-slate-500">→</span>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    {cb.introVi && (
                      <p className="mt-3 text-xs font-semibold text-[#34f5a1]">{cb.introVi}</p>
                    )}
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                      <InlineSkillText text={cb.detailVi} skills={inlineSkills} />
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 2. ĐIỂM MẠNH & ĐIỂM YẾU WR-META (#wrm2-guide-panel-con) */}
          {((wm.strengthsVi && wm.strengthsVi.length > 0) ||
            (wm.weaknessesVi && wm.weaknessesVi.length > 0)) && (
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
              <div className="border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
                  02 / PHÂN TÍCH TỔNG QUAN · ĐIỂM MẠNH &amp; ĐIỂM YẾU
                </div>
                <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                  Ưu Điểm &amp; Rủi Ro Của <span className="text-[#34f5a1]">{champion.nameVi}</span>
                </h2>
              </div>

              <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2">
                {wm.strengthsVi && wm.strengthsVi.length > 0 && (
                  <div className="rounded-lg border border-[#34f5a1]/35 bg-[#34f5a1]/5 p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#34f5a1]" />
                      <h3 className="font-mono text-xs font-black uppercase tracking-widest text-[#34f5a1]">
                        ĐIỂM MẠNH (LỢI THẾ)
                      </h3>
                    </div>
                    <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-100">
                      {wm.strengthsVi.map((s, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#34f5a1]" />
                          <span>
                            <InlineSkillText text={s} skills={inlineSkills} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {wm.weaknessesVi && wm.weaknessesVi.length > 0 && (
                  <div className="rounded-lg border border-[#ff3b6b]/35 bg-[#ff3b6b]/5 p-4">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-4 w-4 text-[#ff3b6b]" />
                      <h3 className="font-mono text-xs font-black uppercase tracking-widest text-[#ff3b6b]">
                        ĐIỂM YẾU (RỦI RO)
                      </h3>
                    </div>
                    <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-100">
                      {wm.weaknessesVi.map((w, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff3b6b]" />
                          <span>
                            <InlineSkillText text={w} skills={inlineSkills} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* 3. MẸO THỰC CHIẾN 3 PHẦN WR-META (#wrm2-guide-panel-tips) */}
          {wm.tipsSections && wm.tipsSections.length > 0 && (
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
              <div className="border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
                  03 / LỜI KHUYÊN CHIẾN THUẬT (WR-META TIPS)
                </div>
                <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                  Mẹo Đi Đường, Khắc Chế &amp; Thời Điểm Bùng Nổ Của{' '}
                  <span className="text-[#34f5a1]">{champion.nameVi}</span>
                </h2>
              </div>

              <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-3">
                {wm.tipsSections.map((sec, sIdx) => (
                  <div
                    key={sIdx}
                    className="rounded-lg border border-white/10 bg-[#0e141b] p-4"
                  >
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#34f5a1]">
                      {sec.indexLabel}
                    </div>
                    <h3 className="mt-1 text-sm font-black uppercase text-white">{sec.titleVi}</h3>
                    <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-300">
                      {sec.bulletsVi.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#34f5a1]/15 font-mono text-[10px] font-black text-[#34f5a1]">
                            {bIdx + 1}
                          </span>
                          <span>
                            <InlineSkillText text={b} skills={inlineSkills} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* ================================================================= */}
      {/* NGĂN GẬP PHỤ (Q1 = B): HƯỚNG DẪN NGUYÊN VĂN TỪ WRCHINA GUIDA      */}
      {/* ================================================================= */}
      {hasWrMetaGuide ? (
        <details className="group overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-[#0e141b] px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-4 w-4 text-teal-300" />
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300">
                  THAM KHẢO THÊM · WRCHINA GUIDA
                </div>
                <div className="text-sm font-extrabold text-white">
                  Hướng Dẫn Chơi Nguyên Văn Tiếng Việt ({champion.nameVi} — kèm icon chiêu trong
                  dòng)
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {wrchinaGuideUrl && (
                <a
                  href={wrchinaGuideUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 rounded border border-teal-400/35 bg-teal-500/10 px-2 py-1 font-mono text-[10px] font-bold text-teal-200 hover:bg-teal-500/20"
                >
                  <span>WRChina</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <ChevronDown className="h-4 w-4 text-slate-400 transition group-open:rotate-180" />
            </div>
          </summary>
          <div className="border-t border-white/10 p-4 sm:p-5">{renderWrChinaGuideBody()}</div>
        </details>
      ) : (
        <section className="rounded-xl border border-white/10 bg-[#0a0e13] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#34f5a1]" />
              <h2 className="text-sm font-black uppercase tracking-wider text-[#34f5a1]">
                Cách Chơi {champion.nameVi} — Hướng Dẫn Nguyên Văn
              </h2>
            </div>
            {wrchinaGuideUrl && (
              <a
                href={wrchinaGuideUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded border border-teal-400/35 bg-teal-500/10 px-2.5 py-1 font-mono text-[11px] font-bold text-teal-200"
              >
                <span>WRChina Guida</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          {renderWrChinaGuideBody()}
        </section>
      )}

      {/* GHI CHÚ RIÊNG CÁ NHÂN (LƯU CỤC BỘ TRÌNH DUYỆT) */}
      <section className="rounded-xl border border-white/10 bg-[#0a0e13] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-indigo-300" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-indigo-200">
              Ghi Chú Cá Nhân Của Bạn Cho {champion.nameVi}
            </span>
          </div>
          <div className="flex gap-1.5">
            {resolvedGuide.hasPersonalOverride && (
              <button
                type="button"
                onClick={onRestoreOriginal}
                className="inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-[#ff3b6b] hover:text-[#ff3b6b]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Khôi phục gốc
              </button>
            )}
            <button
              type="button"
              onClick={openEdit}
              className="inline-flex items-center gap-1 rounded border border-indigo-400/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Viết / Sửa ghi chú
            </button>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
            <textarea
              rows={3}
              value={draftSummary}
              onChange={(e) => setDraftSummary(e.target.value)}
              className="w-full rounded border border-white/15 bg-[#0e141b] p-2.5 text-xs text-white"
            />
            <textarea
              rows={2}
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              placeholder="Ghi chú riêng (kèo tủ, mẹo bấm chiêu...) — lưu bền trong trình duyệt"
              className="w-full rounded border border-white/15 bg-[#0e141b] p-2.5 text-xs text-white"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded bg-[#34f5a1] px-3.5 py-1.5 text-xs font-black text-slate-950"
              >
                Lưu ghi chú
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded border border-white/15 px-3.5 py-1.5 text-xs text-slate-300"
              >
                Hủy
              </button>
            </div>
          </form>
        ) : resolvedGuide.customNotesVi ? (
          <p className="mt-2 rounded border border-indigo-400/30 bg-indigo-500/10 p-2.5 text-xs text-indigo-100">
            {resolvedGuide.customNotesVi}
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-slate-400">
            Chưa có ghi chú riêng — bạn có thể bấm nút bên trên để lưu kinh nghiệm đánh{' '}
            {champion.nameVi} của riêng mình.
          </p>
        )}
      </section>
    </div>
  );
};
