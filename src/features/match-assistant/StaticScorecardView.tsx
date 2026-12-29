import React from 'react';
import { BarChart3, ShieldAlert, TrendingUp } from 'lucide-react';
import type { ThreatTag } from '../../core/types/index.ts';
import type { StaticMatchScorecard } from '../../core/types/scanner.ts';
import { THREAT_OPTIONS_VI } from '../../shared/constants-vi.ts';

interface StaticScorecardViewProps {
  scorecard: StaticMatchScorecard;
  onApplyThreatsToCounter?: (threats: ThreatTag[]) => void;
}

const AXES: Array<{
  key: 'damageBalance' | 'teamfightControl' | 'matchupAdvantage' | 'metaStrength';
  label: string;
  weight: string;
}> = [
  { key: 'damageBalance', label: 'Cân bằng sát thương', weight: '25%' },
  { key: 'teamfightControl', label: 'Giao tranh & Kiểm soát', weight: '25%' },
  { key: 'matchupAdvantage', label: 'Khắc chế đối đầu', weight: '30%' },
  { key: 'metaStrength', label: 'Sức mạnh Meta CN', weight: '20%' },
];

export const StaticScorecardView: React.FC<StaticScorecardViewProps> = ({
  scorecard,
  onApplyThreatsToCounter,
}) => {
  if (!scorecard.isReady) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700/80 bg-[#0e1526] p-4 text-center text-xs text-slate-400">
        {scorecard.partialNoticeVi}
      </div>
    );
  }

  const deltaPositive = scorecard.advantageDelta >= 0;

  return (
    <div className="space-y-4 rounded-2xl border border-amber-400/30 bg-gradient-to-br from-[#10192d] via-[#0d1525] to-[#0a101d] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-amber-400" />
          <div>
            <h2 className="text-sm font-extrabold text-white sm:text-base">
              Bảng Chấm Điểm Tĩnh 5 Trục (0% AI · Minh Bạch 0–100)
            </h2>
            {scorecard.partialNoticeVi && (
              <p className="text-[11px] text-amber-300">{scorecard.partialNoticeVi}</p>
            )}
          </div>
        </div>
        <span
          className={`rounded-xl border px-3 py-1 text-xs font-extrabold ${
            deltaPositive
              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-400/45 bg-rose-500/15 text-rose-200'
          }`}
        >
          Chênh lệch: {deltaPositive ? '+' : ''}
          {scorecard.advantageDelta} điểm
        </span>
      </div>

      {/* Tổng điểm Đội Ta vs Đội Địch */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-teal-400/35 bg-teal-500/10 p-3 text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
            Đội Ta ({scorecard.allyCount} tướng)
          </div>
          <div className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            {scorecard.ally.totalScore}
          </div>
        </div>
        <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
            Đội Địch ({scorecard.enemyCount} tướng)
          </div>
          <div className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            {scorecard.enemy.totalScore}
          </div>
        </div>
      </div>

      <p className="rounded-xl border border-slate-800 bg-slate-950/75 px-3 py-2 text-xs font-semibold text-slate-100">
        {scorecard.verdictVi}
      </p>

      {/* 4 trục điểm chi tiết */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {AXES.map((axis) => {
          const allyVal = scorecard.ally[axis.key];
          const enemyVal = scorecard.enemy[axis.key];
          return (
            <div
              key={axis.key}
              className="rounded-xl border border-slate-800 bg-slate-950/75 p-3"
            >
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-200">{axis.label}</span>
                <span className="text-[10px] text-slate-400">Trọng số {axis.weight}</span>
              </div>
              <div className="space-y-1.5 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-8 font-bold text-teal-300">Ta</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-teal-400"
                      style={{ width: `${allyVal}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-bold text-teal-200">{allyVal}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-8 font-bold text-rose-300">Địch</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-rose-400"
                      style={{ width: `${enemyVal}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-bold text-rose-200">{enemyVal}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trục 5: Đường cong ngưỡng sức mạnh Đầu / Giữa / Cuối trận */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-300">
          <TrendingUp className="h-4 w-4" />
          <span>Trục 5 — Ngưỡng Sức Mạnh Theo Giai Đoạn (Ta vs Địch)</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {(
            [
              { key: 'early', label: 'Đầu trận' },
              { key: 'mid', label: 'Giữa trận' },
              { key: 'late', label: 'Cuối trận' },
            ] as const
          ).map((p) => {
            const a = scorecard.allyCurve[p.key];
            const e = scorecard.enemyCurve[p.key];
            return (
              <div key={p.key} className="rounded-lg bg-slate-900 p-2">
                <div className="text-[11px] text-slate-400">{p.label}</div>
                <div className="mt-1 font-extrabold">
                  <span className="text-teal-300">{a}</span>
                  <span className="mx-1 text-slate-500">vs</span>
                  <span className="text-rose-300">{e}</span>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-amber-100/90">{scorecard.gamePlanPhaseVi}</p>
      </div>

      {/* Mối đe dọa suy luận từ đội địch + điểm mấu chốt */}
      {scorecard.keyInsightsVi.length > 0 && (
        <ul className="space-y-1 text-xs text-slate-200">
          {scorecard.keyInsightsVi.map((line, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      )}

      {scorecard.inferredEnemyThreats.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-300">
              <ShieldAlert className="h-3.5 w-3.5" /> Mối đe dọa địch:
            </span>
            {scorecard.inferredEnemyThreats.map((t) => (
              <span
                key={t}
                className="rounded-md border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-[10px] font-semibold text-rose-200"
              >
                {THREAT_OPTIONS_VI.find((o) => o.id === t)?.label ?? t}
              </span>
            ))}
          </div>
          {onApplyThreatsToCounter && (
            <button
              type="button"
              onClick={() => onApplyThreatsToCounter(scorecard.inferredEnemyThreats)}
              className="rounded-xl bg-teal-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-teal-300"
            >
              Xem đồ Counter ngay →
            </button>
          )}
        </div>
      )}
    </div>
  );
};
