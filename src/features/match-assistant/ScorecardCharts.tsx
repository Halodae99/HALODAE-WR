import React from 'react';
import { Compass, TrendingUp } from 'lucide-react';
import type { StaticMatchScorecard } from '../../core/types/scanner.ts';

interface ScorecardChartsProps {
  scorecard: StaticMatchScorecard;
}

function clampPct(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, v));
}

function quadPoint(cx: number, cy: number, radius: number, angleDeg: number, value: number) {
  const rad = (angleDeg * Math.PI) / 180;
  const r = (clampPct(value) / 100) * radius;
  return {
    x: Number((cx + Math.cos(rad) * r).toFixed(1)),
    y: Number((cy + Math.sin(rad) * r).toFixed(1)),
  };
}

function buildSmoothCurvePath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length < 3) return '';
  const [p0, p1, p2] = pts;
  const c1x = p0.x + (p1.x - p0.x) * 0.45;
  const c2x = p1.x - (p1.x - p0.x) * 0.35;
  const c3x = p1.x + (p2.x - p1.x) * 0.35;
  const c4x = p2.x - (p2.x - p1.x) * 0.45;
  return `M ${p0.x} ${p0.y} C ${c1x} ${p0.y}, ${c2x} ${p1.y}, ${p1.x} ${p1.y} C ${c3x} ${p1.y}, ${c4x} ${p2.y}, ${p2.x} ${p2.y}`;
}

export const ScorecardCharts: React.FC<ScorecardChartsProps> = ({ scorecard }) => {
  // === BIỂU ĐỒ 1: RADAR TỨ GIÁC 2 LỚP ĐÈ LÊN NHAU (4 CHỈ SỐ CHÍNH) ===
  const cx = 215;
  const cy = 165;
  const maxR = 104;

  const axes = [
    {
      key: 'damageBalance' as const,
      label: 'Cân bằng sát thương',
      weight: '25%',
      angle: -90,
      labelX: cx,
      labelY: 24,
      anchor: 'middle' as const,
    },
    {
      key: 'teamfightControl' as const,
      label: 'Giao tranh & CC',
      weight: '25%',
      angle: 0,
      labelX: cx + maxR + 14,
      labelY: cy - 6,
      anchor: 'start' as const,
    },
    {
      key: 'matchupAdvantage' as const,
      label: 'Khắc chế đối đầu',
      weight: '30%',
      angle: 90,
      labelX: cx,
      labelY: cy + maxR + 24,
      anchor: 'middle' as const,
    },
    {
      key: 'metaStrength' as const,
      label: 'Meta máy chủ CN',
      weight: '20%',
      angle: 180,
      labelX: cx - maxR - 14,
      labelY: cy - 6,
      anchor: 'end' as const,
    },
  ];

  const allyQuadPts = axes.map((ax) =>
    quadPoint(cx, cy, maxR, ax.angle, scorecard.ally[ax.key]),
  );
  const enemyQuadPts = axes.map((ax) =>
    quadPoint(cx, cy, maxR, ax.angle, scorecard.enemy[ax.key]),
  );

  const allyPolygonStr = allyQuadPts.map((p) => `${p.x},${p.y}`).join(' ');
  const enemyPolygonStr = enemyQuadPts.map((p) => `${p.x},${p.y}`).join(' ');

  // === BIỂU ĐỒ 2: TRỤC 5 — ĐƯỜNG CONG NGƯỠNG SỨC MẠNH 2 LỚP ĐÈ NHAU (ĐẦU -> GIỮA -> CUỐI) ===
  const padL = 44;
  const padR = 36;
  const padT = 26;
  const padB = 42;
  const w = 420;
  const h = 250;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const phaseXs = [padL + 16, padL + chartW / 2, padL + chartW - 16];
  const phaseKeys = ['early', 'mid', 'late'] as const;
  const phaseLabels = ['Đầu trận', 'Giữa trận', 'Cuối trận'];

  const yFromScore = (val: number) =>
    Number((padT + chartH - (clampPct(val) / 100) * chartH).toFixed(1));

  const allyCurvePts = phaseKeys.map((k, idx) => ({
    x: phaseXs[idx],
    y: yFromScore(scorecard.allyCurve[k]),
    val: scorecard.allyCurve[k],
  }));
  const enemyCurvePts = phaseKeys.map((k, idx) => ({
    x: phaseXs[idx],
    y: yFromScore(scorecard.enemyCurve[k]),
    val: scorecard.enemyCurve[k],
  }));

  const allyPath = buildSmoothCurvePath(allyCurvePts);
  const enemyPath = buildSmoothCurvePath(enemyCurvePts);
  const baseLineY = padT + chartH;
  const allyAreaPath = `${allyPath} L ${allyCurvePts[2].x} ${baseLineY} L ${allyCurvePts[0].x} ${baseLineY} Z`;
  const enemyAreaPath = `${enemyPath} L ${enemyCurvePts[2].x} ${baseLineY} L ${enemyCurvePts[0].x} ${baseLineY} Z`;

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {/* KHỐI 1: BIỂU ĐỒ RADAR TỨ GIÁC 2 LỚP ĐÈ LÊN NHAU */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
            <Compass className="h-4 w-4 text-amber-400" />
            <span>Biểu Đồ Tứ Giác 4 Chỉ Số (Ta vs Địch Đè Nhau)</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-bold">
            <span className="flex items-center gap-1 text-teal-300">
              <span className="h-2.5 w-2.5 rounded-sm border border-teal-300 bg-teal-400/40" />
              Đội Ta
            </span>
            <span className="flex items-center gap-1 text-rose-300">
              <span className="h-2.5 w-2.5 rounded-sm border border-rose-300 bg-rose-400/40" />
              Đội Địch
            </span>
          </div>
        </div>

        <svg
          viewBox="0 0 430 330"
          className="mx-auto h-auto w-full max-w-[430px] select-none"
          role="img"
          aria-label="Biểu đồ tứ giác 4 chỉ số so sánh Đội Ta và Đội Địch"
        >
          {/* 4 vòng lưới tứ giác đồng tâm 25 / 50 / 75 / 100 */}
          {[25, 50, 75, 100].map((ring) => {
            const pts = axes
              .map((ax) => {
                const p = quadPoint(cx, cy, maxR, ax.angle, ring);
                return `${p.x},${p.y}`;
              })
              .join(' ');
            return (
              <g key={ring}>
                <polygon
                  points={pts}
                  fill="none"
                  stroke={ring === 100 ? '#334155' : '#1e293b'}
                  strokeWidth={ring === 100 ? 1.5 : 1}
                  strokeDasharray={ring === 100 ? undefined : '3 3'}
                />
                <text
                  x={cx + 4}
                  y={cy - (ring / 100) * maxR + 10}
                  fill="#64748b"
                  fontSize="9"
                  fontWeight="600"
                >
                  {ring}
                </text>
              </g>
            );
          })}

          {/* 2 đường trục chéo */}
          <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="#334155" strokeWidth="1" />
          <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="#334155" strokeWidth="1" />

          {/* Tứ giác ĐỘI ĐỊCH (lớp dưới màu Đỏ Hồng bán trong suốt) */}
          <polygon
            points={enemyPolygonStr}
            fill="rgba(251, 113, 133, 0.24)"
            stroke="#fb7185"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Tứ giác ĐỘI TA (lớp trên màu Xanh Ngọc bán trong suốt đè lên) */}
          <polygon
            points={allyPolygonStr}
            fill="rgba(45, 212, 191, 0.28)"
            stroke="#2dd4bf"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Chấm tròn tại 4 đỉnh của cả 2 đội */}
          {enemyQuadPts.map((p, i) => (
            <circle
              key={`eq-${i}`}
              cx={p.x}
              cy={p.y}
              r="4.2"
              fill="#fb7185"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}
          {allyQuadPts.map((p, i) => (
            <circle
              key={`aq-${i}`}
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill="#2dd4bf"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          ))}

          {/* Nhãn 4 trục + cặp điểm cụ thể Ta vs Địch ngay tại từng đỉnh */}
          {axes.map((ax) => {
            const aVal = scorecard.ally[ax.key];
            const eVal = scorecard.enemy[ax.key];
            return (
              <g key={`lbl-${ax.key}`}>
                <text
                  x={ax.labelX}
                  y={ax.labelY}
                  textAnchor={ax.anchor}
                  fill="#e2e8f0"
                  fontSize="11"
                  fontWeight="800"
                >
                  {ax.label}
                </text>
                <text
                  x={ax.labelX}
                  y={ax.labelY + 14}
                  textAnchor={ax.anchor}
                  fontSize="10.5"
                  fontWeight="800"
                >
                  <tspan fill="#5eead4">Ta {aVal}</tspan>
                  <tspan fill="#64748b"> · </tspan>
                  <tspan fill="#fda4af">Địch {eVal}</tspan>
                </text>
                <text
                  x={ax.labelX}
                  y={ax.labelY + 26}
                  textAnchor={ax.anchor}
                  fill="#64748b"
                  fontSize="9"
                  fontWeight="600"
                >
                  Trọng số {ax.weight}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* KHỐI 2: TRỤC 5 — BIỂU ĐỒ ĐƯỜNG CONG 2 LỚP ĐÈ LÊN NHAU (ĐẦU → GIỮA → CUỐI) */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-3">
        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              <span>Trục 5 — Đường Cong Sức Mạnh Đè Nhau (Đầu → Giữa → Cuối)</span>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="mx-auto mt-1 h-auto w-full max-w-[420px] select-none"
            role="img"
            aria-label="Biểu đồ đường cong ngưỡng sức mạnh Đội Ta và Đội Địch qua Đầu, Giữa, Cuối trận"
          >
            <defs>
              <linearGradient id="allyCurveGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="enemyCurveGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb7185" stopOpacity="0.30" />
                <stop offset="100%" stopColor="#fb7185" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Lưới ngang 0 / 25 / 50 / 75 / 100 */}
            {[0, 25, 50, 75, 100].map((v) => {
              const y = yFromScore(v);
              return (
                <g key={v}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={w - padR}
                    y2={y}
                    stroke={v === 50 ? '#334155' : '#1e293b'}
                    strokeWidth={v === 50 ? 1.2 : 1}
                    strokeDasharray={v === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={padL - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    {v}
                  </text>
                </g>
              );
            })}

            {/* Mốc dọc Đầu / Giữa / Cuối trận */}
            {phaseXs.map((px, i) => (
              <g key={phaseLabels[i]}>
                <line
                  x1={px}
                  y1={padT}
                  x2={px}
                  y2={baseLineY}
                  stroke="#1e293b"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
                <text
                  x={px}
                  y={baseLineY + 18}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="11"
                  fontWeight="800"
                >
                  {phaseLabels[i]}
                </text>
              </g>
            ))}

            {/* 2 Vùng tô & 2 Đường cong đè trực tiếp lên nhau */}
            <path d={enemyAreaPath} fill="url(#enemyCurveGrad)" />
            <path d={allyAreaPath} fill="url(#allyCurveGrad)" />
            <path
              d={enemyPath}
              fill="none"
              stroke="#fb7185"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d={allyPath}
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Điểm nút & nhãn điểm tự tách trên/dưới khi gần hòa (R3) */}
            {phaseKeys.map((k, idx) => {
              const ap = allyCurvePts[idx];
              const ep = enemyCurvePts[idx];
              const close = Math.abs(ap.y - ep.y) < 18;
              const allyAbove = ap.val >= ep.val;
              const aLabelY = close
                ? allyAbove
                  ? Math.max(14, ap.y - 12)
                  : Math.min(baseLineY - 4, ap.y + 16)
                : Math.max(14, ap.y - 10);
              const eLabelY = close
                ? allyAbove
                  ? Math.min(baseLineY - 4, ep.y + 16)
                  : Math.max(14, ep.y - 12)
                : Math.max(14, ep.y - 10);

              return (
                <g key={`pt-${k}`}>
                  <circle cx={ep.x} cy={ep.y} r="4.8" fill="#fb7185" stroke="#0f172a" strokeWidth="1.5" />
                  <circle cx={ap.x} cy={ap.y} r="5" fill="#2dd4bf" stroke="#0f172a" strokeWidth="1.5" />
                  <text
                    x={ap.x}
                    y={aLabelY}
                    textAnchor="middle"
                    fill="#5eead4"
                    fontSize="10.5"
                    fontWeight="800"
                  >
                    Ta {ap.val}
                  </text>
                  <text
                    x={ep.x}
                    y={eLabelY}
                    textAnchor="middle"
                    fill="#fda4af"
                    fontSize="10.5"
                    fontWeight="800"
                  >
                    Địch {ep.val}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Chênh lệch từng giai đoạn + Kế hoạch đánh */}
        <div className="mt-2 space-y-2">
          <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
            {phaseKeys.map((k, i) => {
              const diff = scorecard.allyCurve[k] - scorecard.enemyCurve[k];
              return (
                <div key={k} className="rounded-lg border border-slate-800 bg-slate-900/90 px-2 py-1.5">
                  <div className="text-[10px] text-slate-400">{phaseLabels[i]}</div>
                  <div
                    className={`font-extrabold ${
                      diff > 3
                        ? 'text-teal-300'
                        : diff < -3
                          ? 'text-rose-300'
                          : 'text-amber-200'
                    }`}
                  >
                    {diff > 0 ? `+${diff} Ta hơn` : diff < 0 ? `${diff} Địch hơn` : 'Cân bằng'}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="rounded-lg border border-amber-400/25 bg-amber-400/10 px-2.5 py-2 text-xs text-amber-100/95">
            {scorecard.gamePlanPhaseVi}
          </p>
        </div>
      </div>
    </div>
  );
};
