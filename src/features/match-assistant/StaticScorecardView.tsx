import React from 'react';
import { BarChart3, ShieldAlert } from 'lucide-react';
import type { ThreatTag } from '../../core/types/index.ts';
import type { StaticMatchScorecard } from '../../core/types/scanner.ts';
import { THREAT_OPTIONS_VI } from '../../shared/constants-vi.ts';
import { ScorecardCharts } from './ScorecardCharts.tsx';

interface StaticScorecardViewProps {
  scorecard: StaticMatchScorecard;
  onApplyThreatsToCounter?: (threats: ThreatTag[]) => void;
}

export const StaticScorecardView: React.FC<StaticScorecardViewProps> = ({
  scorecard,
  onApplyThreatsToCounter,
}) => {
  if (!scorecard.isReady) {
    return (
      <div className="rounded border border-dashed border-[#263036] bg-[#0e1214] p-4 text-center font-mono text-xs text-[#7f8e95]">
        {scorecard.partialNoticeVi}
      </div>
    );
  }

  const deltaPositive = scorecard.advantageDelta >= 0;

  return (
    <div className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
      <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[#1cfb8c]" />
          <div>
            <h2 className="font-mono text-sm font-black uppercase tracking-wide text-white sm:text-base">
              Bảng Chấm Điểm Tĩnh 5 Trục (Minh Bạch 0–100)
            </h2>
            {scorecard.partialNoticeVi && (
              <p className="font-mono text-[11px] text-[#ffbc00]">{scorecard.partialNoticeVi}</p>
            )}
          </div>
        </div>
        <span
          className={`rounded border px-3 py-1 font-mono text-xs font-black uppercase ${
            deltaPositive
              ? 'border-[#1cfb8c]/50 bg-[#1cfb8c]/12 text-[#1cfb8c]'
              : 'border-[#ff1c5c]/50 bg-[#ff1c5c]/12 text-[#ff1c5c]'
          }`}
        >
          Chênh lệch: {deltaPositive ? '+' : ''}
          {scorecard.advantageDelta} điểm
        </span>
      </div>

      <div className="space-y-4 p-4">
        {/* Tổng điểm Đội Ta vs Đội Địch */}
        <div className="grid grid-cols-2 gap-3 font-mono">
          <div className="rounded border border-[#1cfb8c]/40 bg-[#0c0f10] p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
              Đội Ta ({scorecard.allyCount} tướng)
            </div>
            <div className="mt-1 text-2xl font-black text-white sm:text-3xl">
              {scorecard.ally.totalScore}
            </div>
          </div>
          <div className="rounded border border-[#ff1c5c]/40 bg-[#0c0f10] p-3 text-center">
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#ff1c5c]">
              Đội Địch ({scorecard.enemyCount} tướng)
            </div>
            <div className="mt-1 text-2xl font-black text-white sm:text-3xl">
              {scorecard.enemy.totalScore}
            </div>
          </div>
        </div>

        <p className="rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs font-semibold text-white">
          {scorecard.verdictVi}
        </p>

        {/* Biểu đồ Radar Tứ Giác 2 lớp đè nhau (4 chỉ số) + Biểu đồ Đường Cong 2 lớp đè nhau (Trục 5) */}
        <ScorecardCharts scorecard={scorecard} />

        {/* Mối đe dọa suy luận từ đội địch + điểm mấu chốt */}
        {scorecard.keyInsightsVi.length > 0 && (
          <ul className="space-y-1 text-xs text-[#c9c9c9]">
            {scorecard.keyInsightsVi.map((line, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1cfb8c]" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        )}

        {scorecard.inferredEnemyThreats.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#263036] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase text-[#ff1c5c]">
                <ShieldAlert className="h-3.5 w-3.5" /> Mối đe dọa địch:
              </span>
              {scorecard.inferredEnemyThreats.map((t) => (
                <span
                  key={t}
                  className="rounded border border-[#ff1c5c]/40 bg-[#ff1c5c]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#ff1c5c]"
                >
                  {THREAT_OPTIONS_VI.find((o) => o.id === t)?.label ?? t}
                </span>
              ))}
            </div>
            {onApplyThreatsToCounter && (
              <button
                type="button"
                onClick={() => onApplyThreatsToCounter(scorecard.inferredEnemyThreats)}
                className="rounded bg-[#1cfb8c] px-3 py-1.5 font-mono text-xs font-black uppercase text-[#0c0f10] hover:brightness-110"
              >
                Xem đồ Counter ngay →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
