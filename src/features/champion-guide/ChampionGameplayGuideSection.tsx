import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type {
  ChampionDetailFile,
  ChampionDetailWrChinaGuideBlock,
} from '../../core/types/champion-detail-file.ts';
import { InlineSkillText, type InlineSkillRef } from '../../shared/InlineSkillText.tsx';

interface ChampionGameplayGuideSectionProps {
  champion: Champion;
  detail?: ChampionDetailFile | null;
  wrchinaGuide?: ChampionDetailWrChinaGuideBlock;
  wrchinaGuideUrl?: string;
  inlineSkills: InlineSkillRef[];
  view?: 'combo' | 'tips' | 'con';
}

export const ChampionGameplayGuideSection: React.FC<ChampionGameplayGuideSectionProps> = ({
  champion,
  detail,
  wrchinaGuide,
  wrchinaGuideUrl,
  inlineSkills,
  view = 'combo',
}) => {
  const wm = detail?.wrmeta;

  if (!wm) {
    return (
      <div className="rounded-lg border border-white/10 bg-[#0a0e13] p-5 text-xs text-slate-300">
        Tướng <strong className="text-white">{champion.nameVi}</strong> đang chờ chạy lô trích xuất
        chi tiết từ <strong className="text-[#34f5a1]">wr-meta.com</strong>.
      </div>
    );
  }

  // =========================================================================
  // TAB 6: COMBO KỸ NĂNG (Y HỆT #wrm2-guide-panel-combo)
  // =========================================================================
  if (view === 'combo') {
    return (
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              HƯỚNG DẪN TƯỚNG / COMBO KỸ NĂNG
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
              Chuỗi Combo Kỹ Năng <span className="text-[#1cfb8c]">{champion.nameVi}</span>
            </h2>
          </div>
          {detail?.sources.wrmetaUrl && (
            <a
              href={detail.sources.wrmetaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#34f5a1]"
            >
              <span>WR-META.COM</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {wm.combos && wm.combos.length > 0 ? (
            wm.combos.map((cb, idx) => (
              <div key={idx} className="rounded border border-white/10 bg-[#0e141b] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-amber-400/50 bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] font-black uppercase text-amber-300">
                    {cb.tierVi}
                  </span>
                  <h3 className="text-sm font-black uppercase tracking-wide text-white">
                    {cb.titleVi}
                  </h3>
                </div>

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
            ))
          ) : (
            <p className="text-xs text-slate-400">
              Trang gốc WR-Meta chưa bổ sung chuỗi combo riêng cho {champion.nameVi}.
            </p>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // TAB 8: ĐIỂM MẠNH & ĐIỂM YẾU (Y HỆT #wrm2-guide-panel-con)
  // =========================================================================
  if (view === 'con') {
    return (
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
            HƯỚNG DẪN TƯỚNG / ĐIỂM MẠNH &amp; ĐIỂM YẾU
          </div>
          <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
            Điểm Mạnh Và Điểm Yếu Của <span className="text-[#1cfb8c]">{champion.nameVi}</span> (
            {wm.laneTitleVi})
          </h2>
        </div>

        <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-2">
          <div className="rounded border border-[#34f5a1]/35 bg-[#34f5a1]/5 p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#34f5a1]" />
              <h3 className="font-mono text-xs font-black uppercase tracking-widest text-[#34f5a1]">
                ĐIỂM MẠNH (LỢI THẾ)
              </h3>
            </div>
            {wm.strengthsVi && wm.strengthsVi.length > 0 ? (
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
            ) : (
              <p className="mt-2 text-xs text-slate-400">Chưa có dữ liệu điểm mạnh.</p>
            )}
          </div>

          <div className="rounded border border-[#ff3b6b]/35 bg-[#ff3b6b]/5 p-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#ff3b6b]" />
              <h3 className="font-mono text-xs font-black uppercase tracking-widest text-[#ff3b6b]">
                ĐIỂM YẾU (RỦI RO)
              </h3>
            </div>
            {wm.weaknessesVi && wm.weaknessesVi.length > 0 ? (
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
            ) : (
              <p className="mt-2 text-xs text-slate-400">Chưa có dữ liệu điểm yếu.</p>
            )}
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // TAB 7: MẸO CHƠI 3 PHẦN (Y HỆT #wrm2-guide-panel-tips) + NGĂN GẬP PHỤ WRCHINA
  // =========================================================================
  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
            HƯỚNG DẪN TƯỚNG / MẸO CHƠI ({wm.laneTitleVi})
          </div>
          <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
            Mẹo Chơi <span className="text-[#1cfb8c]">{champion.nameVi}</span>
          </h2>
        </div>

        <div className="p-4 sm:p-5">
          {wm.tipsSections && wm.tipsSections.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-3">
              {wm.tipsSections.map((sec, sIdx) => (
                <div key={sIdx} className="rounded border border-white/10 bg-[#0e141b] p-4">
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
          ) : (
            <p className="text-xs text-slate-400">
              Trang gốc WR-Meta chưa bổ sung mục mẹo chi tiết cho {champion.nameVi}.
            </p>
          )}
        </div>
      </section>

      {/* Tài liệu đọc thêm WRChina Guida thu gọn kín đáo (chỉ mở khi người dùng bấm) */}
      {wrchinaGuide?.available && (
        <details className="group overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-[#0e141b] px-4 py-3 text-xs text-slate-400 hover:text-slate-200">
            <div className="flex items-center gap-2 font-mono">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
              <span>Đọc thêm bản hướng dẫn tham khảo từ WRChina Guida ({champion.nameVi})</span>
            </div>
            <div className="flex items-center gap-2">
              {wrchinaGuideUrl && (
                <a
                  href={wrchinaGuideUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400 hover:text-[#34f5a1]"
                >
                  <span>Nguồn</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" />
            </div>
          </summary>
          <div className="space-y-4 border-t border-white/10 p-4 text-xs leading-relaxed text-slate-200 sm:p-5">
            <p>
              <InlineSkillText text={wrchinaGuide.introVi} skills={inlineSkills} />
            </p>
            {wrchinaGuide.combosVi.length > 0 && (
              <ul className="space-y-1.5 border-t border-white/10 pt-3">
                {wrchinaGuide.combosVi.map((c, i) => (
                  <li key={i}>
                    • <InlineSkillText text={c} skills={inlineSkills} />
                  </li>
                ))}
              </ul>
            )}
            {wrchinaGuide.proTipsVi.length > 0 && (
              <ul className="space-y-1.5 border-t border-white/10 pt-3">
                {wrchinaGuide.proTipsVi.map((t, i) => (
                  <li key={i}>
                    • <InlineSkillText text={t} skills={inlineSkills} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </details>
      )}
    </div>
  );
};
