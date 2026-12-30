import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Swords } from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type { CombatSimulationResult, CombatUnitFrame } from '../../core/types/combat-sim.ts';

interface BattleArena2DProps {
  simulation: CombatSimulationResult;
  championMap: Map<string, Champion>;
}

const SPEED_OPTIONS = [0.5, 1, 2] as const;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function actionColor(kind: 'auto' | 'skill' | 'ult' | 'shield' | 'heal', dmgType?: 'physical' | 'magic' | 'true'): string {
  if (kind === 'shield') return '#fbbf24';
  if (kind === 'heal') return '#34d399';
  if (dmgType === 'magic') return '#38bdf8';
  if (dmgType === 'true') return '#ffffff';
  return '#fb923c';
}

function popupColor(kind: 'physical' | 'magic' | 'true' | 'heal' | 'shield'): string {
  if (kind === 'magic') return '#38bdf8';
  if (kind === 'true') return '#ffffff';
  if (kind === 'heal') return '#34d399';
  if (kind === 'shield') return '#fbbf24';
  return '#fb923c';
}

export const BattleArena2D: React.FC<BattleArena2DProps> = ({
  simulation,
  championMap,
}) => {
  const frames = simulation.frames ?? [];
  const maxTime = frames.length > 0 ? frames[frames.length - 1].timeSec : simulation.durationSec;

  const [playTimeSec, setPlayTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(1);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  // Tự phát lại từ 0.00s mỗi khi đổi kịch bản hoặc kết quả mô phỏng mới
  useEffect(() => {
    setPlayTimeSec(0);
    setIsPlaying(true);
    lastTsRef.current = null;
  }, [simulation]);

  // Vòng lặp 60fps sạch sẽ (tự dọn RAF khi unmount/tạm dừng — R7)
  useEffect(() => {
    if (!isPlaying || maxTime <= 0) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = now;
      }
      const dtSec = Math.min(0.1, (now - lastTsRef.current) / 1000) * speed;
      lastTsRef.current = now;

      setPlayTimeSec((prev) => {
        const next = prev + dtSec;
        if (next >= maxTime) {
          setIsPlaying(false);
          return maxTime;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [isPlaying, speed, maxTime]);

  // Nội suy tọa độ & máu/khiên giữa 2 frame 0.25s liền kề để di chuyển mượt như đánh thật 2D
  const view = useMemo(() => {
    if (frames.length === 0) return null;
    let idx = 0;
    while (idx + 1 < frames.length && frames[idx + 1].timeSec <= playTimeSec) {
      idx++;
    }
    const f0 = frames[idx];
    const f1 = frames[Math.min(frames.length - 1, idx + 1)];
    const span = Math.max(0.0001, f1.timeSec - f0.timeSec);
    const alpha = f1 === f0 ? 0 : Math.max(0, Math.min(1, (playTimeSec - f0.timeSec) / span));

    const f1Map = new Map(f1.units.map((u) => [`${u.team}-${u.slotIndex}`, u]));
    const units: CombatUnitFrame[] = f0.units.map((u0) => {
      const u1 = f1Map.get(`${u0.team}-${u0.slotIndex}`) ?? u0;
      return {
        ...u1,
        x: lerp(u0.x, u1.x, alpha),
        y: lerp(u0.y, u1.y, alpha),
        hp: Math.round(lerp(u0.hp, u1.hp, alpha)),
        shield: Math.round(lerp(u0.shield, u1.shield, alpha)),
        alive: alpha < 0.85 ? u0.alive : u1.alive,
      };
    });

    const activeFrame = alpha > 0.15 ? f1 : f0;
    return {
      units,
      actions: activeFrame.actions,
      popups: activeFrame.popups,
      progress: alpha,
    };
  }, [frames, playTimeSec]);

  if (!view || frames.length === 0) return null;

  const allyAliveNow = view.units.filter((u) => u.team === 'ally' && u.alive).length;
  const enemyAliveNow = view.units.filter((u) => u.team === 'enemy' && u.alive).length;
  const isFinished = playTimeSec >= maxTime - 0.01;
  const unitRadius = simulation.mode === '1v1' ? 28 : 22;

  const handleTogglePlay = () => {
    if (isFinished) {
      setPlayTimeSec(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleReplay = () => {
    setPlayTimeSec(0);
    setIsPlaying(true);
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-indigo-400/35 bg-[#070d1a] p-3">
      {/* Thanh tiêu đề Sân Đấu 2D */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-extrabold text-indigo-200">
          <Swords className="h-4 w-4 text-amber-400" />
          <span>Sân Đấu Giả Lập 2D Trực Quan ({simulation.mode.toUpperCase()})</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
          <span className="rounded-md border border-teal-400/40 bg-teal-500/15 px-2 py-0.5 text-teal-200">
            Đội Ta sống: {allyAliveNow}
          </span>
          <span className="font-mono text-slate-300">
            {playTimeSec.toFixed(2)}s / {maxTime.toFixed(2)}s
          </span>
          <span className="rounded-md border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 text-rose-200">
            Đội Địch sống: {enemyAliveNow}
          </span>
        </div>
      </div>

      {/* Sân Đấu SVG 2D (viewBox 1000x420 — sắc nét mọi màn hình iPad & PC) */}
      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#060b16]">
        <svg
          viewBox="0 0 1000 420"
          className="block h-auto w-full select-none"
          role="img"
          aria-label="Sân đấu giả lập giao tranh 2D trực quan"
        >
          <defs>
            <radialGradient id="arenaCenterGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.65" />
              <stop offset="70%" stopColor="#0b1324" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#050914" stopOpacity="1" />
            </radialGradient>
            <linearGradient id="allyZone" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="enemyZone" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
            </linearGradient>
            {view.units.map((u) => (
              <clipPath
                key={`clip-${u.team}-${u.slotIndex}`}
                id={`arena-clip-${u.team}-${u.slotIndex}`}
              >
                <circle cx={u.x} cy={u.y} r={unitRadius - 2} />
              </clipPath>
            ))}
          </defs>

          {/* Nền sân đấu & 2 vùng chiến tuyến */}
          <rect x="0" y="0" width="1000" height="420" fill="url(#arenaCenterGlow)" />
          <rect x="0" y="0" width="380" height="420" fill="url(#allyZone)" />
          <rect x="620" y="0" width="380" height="420" fill="url(#enemyZone)" />

          {/* Vạch chiến thuật sân đấu */}
          <line x1="500" y1="24" x2="500" y2="396" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="500" cy="210" r="115" fill="none" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="4 6" />
          <circle cx="500" cy="210" r="46" fill="none" stroke="#334155" strokeWidth="1" opacity="0.55" />

          <text x="24" y="28" fill="#5eead4" fontSize="11" fontWeight="800" opacity="0.75">
            CHIẾN TUYẾN ĐỘI TA
          </text>
          <text x="976" y="28" textAnchor="end" fill="#fda4af" fontSize="11" fontWeight="800" opacity="0.75">
            CHIẾN TUYẾN ĐỘI ĐỊCH
          </text>

          {/* Tia đánh thường, đường đạn kỹ năng & vòng sóng Chiêu cuối */}
          {view.actions.map((act, i) => {
            const col = actionColor(act.kind, act.damageType);
            if (act.kind === 'shield' || act.kind === 'heal') {
              const r = 24 + view.progress * 18;
              return (
                <circle
                  key={`act-${i}`}
                  cx={act.toX}
                  cy={act.toY}
                  r={r}
                  fill="none"
                  stroke={col}
                  strokeWidth="2.5"
                  opacity={Math.max(0.15, 0.9 - view.progress * 0.75)}
                />
              );
            }
            const projX = lerp(act.fromX, act.toX, Math.min(1, 0.25 + view.progress * 0.75));
            const projY = lerp(act.fromY, act.toY, Math.min(1, 0.25 + view.progress * 0.75));
            return (
              <g key={`act-${i}`}>
                <line
                  x1={act.fromX}
                  y1={act.fromY}
                  x2={act.toX}
                  y2={act.toY}
                  stroke={col}
                  strokeWidth={act.kind === 'ult' ? 4 : act.kind === 'skill' ? 2.5 : 1.6}
                  strokeLinecap="round"
                  opacity={act.kind === 'ult' ? 0.72 : 0.42}
                />
                <circle
                  cx={projX}
                  cy={projY}
                  r={act.kind === 'ult' ? 8 : act.kind === 'skill' ? 5.5 : 3.8}
                  fill={col}
                  opacity="0.95"
                />
                {act.kind === 'ult' && (
                  <circle
                    cx={act.toX}
                    cy={act.toY}
                    r={16 + view.progress * 28}
                    fill="none"
                    stroke={col}
                    strokeWidth="3"
                    opacity={Math.max(0.1, 0.85 - view.progress * 0.75)}
                  />
                )}
              </g>
            );
          })}

          {/* Các tướng trên sân đấu 2D */}
          {view.units.map((u) => {
            const champ = championMap.get(u.championId);
            const isAlly = u.team === 'ally';
            const hpPct = Math.max(0, Math.min(100, (u.hp / Math.max(1, u.maxHp)) * 100));
            const shieldPct = Math.max(0, Math.min(60, (u.shield / Math.max(1, u.maxHp)) * 100));
            const barW = simulation.mode === '1v1' ? 78 : 64;
            const barX = u.x - barW / 2;
            const barY = u.y - unitRadius - 17;

            return (
              <g key={`u-${u.team}-${u.slotIndex}`} opacity={u.alive ? 1 : 0.32}>
                {/* Vòng hào quang trạng thái đặc biệt (CC / Đồng Hồ Cát / Hồi sinh GA) */}
                {u.alive && u.stasis && (
                  <circle
                    cx={u.x}
                    cy={u.y}
                    r={unitRadius + 6}
                    fill="rgba(250, 204, 21, 0.25)"
                    stroke="#facc15"
                    strokeWidth="3"
                  />
                )}
                {u.alive && u.reviving && (
                  <circle
                    cx={u.x}
                    cy={u.y}
                    r={unitRadius + 7}
                    fill="rgba(251, 191, 36, 0.2)"
                    stroke="#fbbf24"
                    strokeWidth="2.5"
                    strokeDasharray="5 3"
                  />
                )}
                {u.alive && u.cc && !u.stasis && (
                  <circle
                    cx={u.x}
                    cy={u.y}
                    r={unitRadius + 5}
                    fill="none"
                    stroke="#c084fc"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                  />
                )}

                {/* Vòng viền đội + Avatar tướng thật */}
                <circle
                  cx={u.x}
                  cy={u.y}
                  r={unitRadius}
                  fill="#0f172a"
                  stroke={
                    !u.alive
                      ? '#475569'
                      : u.stasis
                        ? '#facc15'
                        : isAlly
                          ? '#2dd4bf'
                          : '#fb7185'
                  }
                  strokeWidth="3"
                />
                {champ?.avatarUrl ? (
                  <image
                    href={champ.avatarUrl}
                    x={u.x - (unitRadius - 2)}
                    y={u.y - (unitRadius - 2)}
                    width={(unitRadius - 2) * 2}
                    height={(unitRadius - 2) * 2}
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#arena-clip-${u.team}-${u.slotIndex})`}
                  />
                ) : (
                  <text
                    x={u.x}
                    y={u.y + 4}
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="11"
                    fontWeight="800"
                  >
                    {u.nameVi.slice(0, 3)}
                  </text>
                )}

                {/* Dấu X khi đã bị hạ gục */}
                {!u.alive && (
                  <g stroke="#f43f5e" strokeWidth="3.5" strokeLinecap="round">
                    <line x1={u.x - 10} y1={u.y - 10} x2={u.x + 10} y2={u.y + 10} />
                    <line x1={u.x + 10} y1={u.y - 10} x2={u.x - 10} y2={u.y + 10} />
                  </g>
                )}

                {/* Huy hiệu Cấp độ */}
                <rect
                  x={u.x + unitRadius - 14}
                  y={u.y + unitRadius - 11}
                  width="20"
                  height="13"
                  rx="4"
                  fill="#0f172a"
                  stroke="#475569"
                  strokeWidth="1"
                />
                <text
                  x={u.x + unitRadius - 4}
                  y={u.y + unitRadius - 1.5}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="9"
                  fontWeight="800"
                >
                  {u.level}
                </text>

                {/* Thanh Máu + Thanh Lá Chắn trên đầu */}
                <rect
                  x={barX}
                  y={barY}
                  width={barW}
                  height="8"
                  rx="3"
                  fill="#0f172a"
                  stroke="#334155"
                  strokeWidth="1"
                />
                {hpPct > 0 && (
                  <rect
                    x={barX + 1}
                    y={barY + 1}
                    width={Math.max(0, ((barW - 2) * hpPct) / 100)}
                    height="6"
                    rx="2"
                    fill={isAlly ? '#10b981' : '#f43f5e'}
                  />
                )}
                {shieldPct > 0 && u.alive && (
                  <rect
                    x={barX + 1}
                    y={barY + 1}
                    width={Math.max(0, ((barW - 2) * Math.min(100, shieldPct)) / 100)}
                    height="3"
                    rx="1.5"
                    fill="#fef08a"
                  />
                )}

                {/* Nhãn trạng thái ngắn (ĐHC / GA / CC / VTS / Thiêu) */}
                {u.alive && (u.stasis || u.reviving || u.cc || u.gw || u.ignite || u.exhaust) && (
                  <text
                    x={u.x}
                    y={barY - 4}
                    textAnchor="middle"
                    fill={
                      u.stasis || u.reviving
                        ? '#fde047'
                        : u.cc
                          ? '#d8b4fe'
                          : '#fdba74'
                    }
                    fontSize="9.5"
                    fontWeight="900"
                  >
                    {u.stasis
                      ? 'ĐỒNG HỒ CÁT'
                      : u.reviving
                        ? 'HỒI SINH GA'
                        : u.cc
                          ? 'CHOÁNG'
                          : u.ignite
                            ? 'THIÊU ĐỐT'
                            : u.exhaust
                              ? 'KIỆT SỨC'
                              : 'VẾT THƯƠNG SÂU'}
                  </text>
                )}

                {/* Tên tướng bên dưới vòng tròn */}
                <text
                  x={u.x}
                  y={u.y + unitRadius + 15}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="11"
                  fontWeight="800"
                >
                  {u.nameVi}
                </text>
              </g>
            );
          })}

          {/* Số sát thương & hồi máu nổi 3 màu */}
          {view.popups.map((pop, i) => {
            const floatY = pop.y - view.progress * 18;
            const prefix = pop.kind === 'heal' || pop.kind === 'shield' ? '+' : '-';
            return (
              <text
                key={`pop-${i}`}
                x={pop.x + ((i % 3) - 1) * 14}
                y={Math.max(18, floatY)}
                textAnchor="middle"
                fill={popupColor(pop.kind)}
                stroke="#020617"
                strokeWidth="2.5"
                paintOrder="stroke"
                fontSize={pop.isUlt ? '15' : '11.5'}
                fontWeight="900"
                opacity={Math.max(0.25, 1 - view.progress * 0.65)}
              >
                {prefix}
                {pop.amount}
              </text>
            );
          })}

          {/* Banner kết quả khi phát đến cuối trận */}
          {isFinished && (
            <g>
              <rect
                x="335"
                y="14"
                width="330"
                height="34"
                rx="10"
                fill={
                  simulation.winner === 'ally'
                    ? 'rgba(16, 185, 129, 0.25)'
                    : simulation.winner === 'enemy'
                      ? 'rgba(244, 63, 94, 0.25)'
                      : 'rgba(245, 158, 11, 0.25)'
                }
                stroke={
                  simulation.winner === 'ally'
                    ? '#34d399'
                    : simulation.winner === 'enemy'
                      ? '#fb7185'
                      : '#fbbf24'
                }
                strokeWidth="1.5"
              />
              <text
                x="500"
                y="35"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="13"
                fontWeight="900"
              >
                {simulation.winner === 'ally'
                  ? `ĐỘI TA THẮNG (${simulation.durationSec.toFixed(1)}s)`
                  : simulation.winner === 'enemy'
                    ? `ĐỘI ĐỊCH THẮNG (${simulation.durationSec.toFixed(1)}s)`
                    : `HÒA SÁT NÚT (${simulation.durationSec.toFixed(1)}s)`}
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Thanh điều khiển phát lại (Play/Pause · Replay · Speed 0.5x/1x/2x · Thanh tua thời gian) */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/90 px-2.5 py-2">
        <button
          type="button"
          onClick={handleTogglePlay}
          className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          <span>{isPlaying ? 'Tạm dừng' : isFinished ? 'Phát lại' : 'Phát'}</span>
        </button>

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-slate-200 hover:border-slate-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Từ đầu</span>
        </button>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-0.5">
          {SPEED_OPTIONS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => setSpeed(sp)}
              className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold transition ${
                speed === sp
                  ? 'bg-indigo-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>

        <div className="flex min-w-[150px] flex-1 items-center gap-2">
          <input
            type="range"
            min={0}
            max={Math.max(0.25, maxTime)}
            step={0.05}
            value={Math.min(maxTime, playTimeSec)}
            onChange={(e) => {
              setIsPlaying(false);
              setPlayTimeSec(Number(e.target.value));
            }}
            aria-label="Thanh tua thời gian giao tranh 2D"
            className="h-1.5 flex-1 cursor-pointer accent-amber-400"
          />
          <span className="shrink-0 font-mono text-[11px] font-bold text-amber-200">
            {playTimeSec.toFixed(2)}s
          </span>
        </div>
      </div>
    </div>
  );
};
