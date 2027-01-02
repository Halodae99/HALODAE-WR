import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Clock,
  Download,
  Redo2,
  RotateCcw,
  Search,
  Swords,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import type { Champion, ChampionRole, LaneId, MatchupsData, RankTierId } from '../../core/types/index.ts';
import type { WrMetaRankedData } from '../../core/ranked-tools/types.ts';
import {
  WILD_RIFT_TIMING_MAP_EVENTS,
  analyzeDraftProReport,
  predictDraft5Pillar140,
  type TimingMapPhase,
} from '../../core/ranked-tools/index.ts';
import { LANE_MAP_VI, LANES_VI, ROLES_VI } from '../../shared/constants-vi.ts';
import { ChampPortrait, HexTierBadge } from './RankedShared.tsx';

/* ============================================================================
 * 6. MATCHUP PREDICTION VIEW (DỰ ĐOÁN KÈO 5v5 — BẢNG DRAFT ẢNH + 5 TRỤ CỘT 140 ĐIỂM)
 * ==========================================================================*/
export const MatchupPredictionView: React.FC<{
  champions: Champion[];
  championMap: Map<string, Champion>;
  matchups: MatchupsData | null;
  wrmetaRanked: WrMetaRankedData | null;
  rankTier: RankTierId;
}> = ({ champions, championMap, matchups, wrmetaRanked, rankTier }) => {
  const [teamA, setTeamA] = useState<Array<string | null>>([null, null, null, null, null]);
  const [teamB, setTeamB] = useState<Array<string | null>>([null, null, null, null, null]);
  const [pickTarget, setPickTarget] = useState<'teamA' | 'teamB'>('teamA');
  const [poolLane, setPoolLane] = useState<LaneId | 'all'>('all');
  const [poolQuery, setPoolQuery] = useState('');

  const statsRows = useMemo(() => wrmetaRanked?.statistics?.[rankTier] ?? [], [wrmetaRanked, rankTier]);

  const iconById = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of statsRows) if (r.icon && !map.has(r.championId)) map.set(r.championId, r.icon);
    return map;
  }, [statsRows]);

  const pickedSet = useMemo(() => new Set([...teamA, ...teamB].filter(Boolean) as string[]), [teamA, teamB]);

  const poolChampions = useMemo(() => {
    const q = poolQuery.trim().toLowerCase();
    return champions.filter((c) => {
      if (poolLane !== 'all' && !c.primaryLanes.includes(poolLane)) return false;
      if (q && !c.nameVi.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [champions, poolLane, poolQuery]);

  const assignChampion = (champId: string) => {
    if (pickedSet.has(champId)) return;
    if (pickTarget === 'teamA') {
      const idx = teamA.findIndex((s) => s === null);
      if (idx >= 0) {
        const next = [...teamA];
        next[idx] = champId;
        setTeamA(next);
        if (next.every(Boolean)) setPickTarget('teamB');
      }
    } else {
      const idx = teamB.findIndex((s) => s === null);
      if (idx >= 0) {
        const next = [...teamB];
        next[idx] = champId;
        setTeamB(next);
      }
    }
  };

  const result = useMemo(
    () =>
      predictDraft5Pillar140({
        teamA: teamA.filter(Boolean) as string[],
        teamB: teamB.filter(Boolean) as string[],
        statsRows,
        champions,
        matchups,
      }),
    [teamA, teamB, statsRows, champions, matchups],
  );

  const proReport = useMemo(
    () =>
      analyzeDraftProReport({
        teamA: teamA.filter(Boolean) as string[],
        teamB: teamB.filter(Boolean) as string[],
        statsRows,
        champions,
        matchups,
      }),
    [teamA, teamB, statsRows, champions, matchups],
  );

  const countA = teamA.filter(Boolean).length;
  const countB = teamB.filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Top Draft Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPickTarget('teamA')}
            className={`rounded border px-3 py-1.5 font-black uppercase ${
              pickTarget === 'teamA'
                ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                : 'border-[#263036] bg-[#0c0f10] text-[#9eb0b8]'
            }`}
          >
            Chọn cho ĐỘI XANH ({countA}/5)
          </button>
          <button
            type="button"
            onClick={() => setPickTarget('teamB')}
            className={`rounded border px-3 py-1.5 font-black uppercase ${
              pickTarget === 'teamB'
                ? 'border-[#a56cff] bg-[#a56cff]/20 text-[#a56cff]'
                : 'border-[#263036] bg-[#0c0f10] text-[#9eb0b8]'
            }`}
          >
            Chọn cho ĐỘI ĐỎ ({countB}/5)
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTeamA(teamB);
              setTeamB(teamA);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-[11px] font-bold text-[#c9c9c9] hover:border-[#1cfb8c]"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" /> Đổi Đội
          </button>
          <button
            type="button"
            onClick={() => {
              setTeamA([null, null, null, null, null]);
              setTeamB([null, null, null, null, null]);
              setPickTarget('teamA');
            }}
            className="inline-flex items-center gap-1 rounded border border-[#ff1c5c]/40 bg-[#ff1c5c]/10 px-2.5 py-1.5 text-[11px] font-bold text-[#ff1c5c]"
          >
            <Trash2 className="h-3.5 w-3.5" /> Xóa Draft
          </button>
        </div>
      </div>

      {/* TEAM A (Green 0/5) vs TEAM B (Purple 0/5) Portrait Slots */}
      <div className="grid gap-4 lg:grid-cols-2">
        {[
          {
            label: 'ĐỘI XANH (TEAM A)',
            slots: teamA,
            setSlots: setTeamA,
            count: countA,
            score100: proReport.teamAScore100,
            total: result.teamATotal,
            border: 'border-[#1cfb8c]/45',
            accent: 'text-[#1cfb8c]',
          },
          {
            label: 'ĐỘI ĐỎ (TEAM B)',
            slots: teamB,
            setSlots: setTeamB,
            count: countB,
            score100: proReport.teamBScore100,
            total: result.teamBTotal,
            border: 'border-[#a56cff]/45',
            accent: 'text-[#a56cff]',
          },
        ].map((team) => (
          <div key={team.label} className={`rounded border ${team.border} bg-[#0e1214] p-4 font-mono`}>
            <div className="mb-3 flex items-center justify-between">
              <span className={`text-xs font-black uppercase ${team.accent}`}>
                {team.label} · {team.count}/5
              </span>
              <span className="text-sm font-black text-white">
                {team.score100.toFixed(1)} <span className="text-[10px] text-[#7f8e95]">/ 100 ({team.total.toFixed(0)}/140)</span>
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {team.slots.map((cid, idx) => {
                const c = cid ? championMap.get(cid) : undefined;
                const slotLane = LANES_VI[idx]?.id ?? 'mid';
                const champLane = c?.primaryLanes?.[0] ?? slotLane;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (!cid) return;
                      const next = [...team.slots];
                      next[idx] = null;
                      team.setSlots(next);
                    }}
                    title={c ? `${c.nameVi} (${LANE_MAP_VI[champLane]}) — Bấm để gỡ` : `Vị trí ${LANE_MAP_VI[slotLane]}`}
                    className="flex flex-col items-center justify-center gap-1 rounded border border-[#263036] bg-[#0c0f10] p-2 text-center hover:border-[#ff1c5c]"
                  >
                    <span className="w-full truncate text-[8px] font-bold uppercase text-[#60f0ff]">
                      {LANES_VI[idx]?.shortLabel ?? `0${idx + 1}`}
                    </span>
                    {c ? (
                      <>
                        <ChampPortrait icon={iconById.get(c.id)} champion={c} name={c.nameVi} size="md" />
                        <span className="w-full truncate text-[9px] font-bold uppercase text-white">
                          {c.nameVi}
                        </span>
                      </>
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded border border-dashed border-[#34424b] text-[10px] text-[#6a7a82]">
                        +0{idx + 1}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 5-Pillar 0–100 Report + 5 Detailed PRO Analytical Sections */}
      <section className="space-y-4 rounded border border-[#263036] bg-[#0e1214] p-4 font-mono">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1d252b] pb-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
              BÁO CÁO PHÂN TÍCH ĐỘI HÌNH 5V5 · MIỄN PHÍ KHÔNG GIỚI HẠN
            </div>
            <h3 className="mt-0.5 flex items-center gap-2 text-base font-black uppercase text-white">
              <Swords className="h-4 w-4 text-[#1cfb8c]" />
              ĐỘI XANH {proReport.teamAScore100} vs ĐỘI ĐỎ {proReport.teamBScore100}
              {proReport.favored !== 'even' && (
                <span
                  className={`rounded border px-2 py-0.5 text-[10px] font-black ${
                    proReport.favored === 'teamA'
                      ? 'border-[#1cfb8c]/60 bg-[#1cfb8c]/15 text-[#1cfb8c]'
                      : 'border-[#a56cff]/60 bg-[#a56cff]/15 text-[#a56cff]'
                  }`}
                >
                  {proReport.favored === 'teamA' ? 'ĐỘI XANH ƯU THẾ' : 'ĐỘI ĐỎ ƯU THẾ'} (
                  {proReport.delta100 > 0 ? '+' : ''}
                  {proReport.delta100})
                </span>
              )}
            </h3>
          </div>
          <span className="text-[11px] text-[#9eb0b8]">{result.summaryVi}</span>
        </div>

        {/* 5 Normalized 0-100 Pillar Bars */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {proReport.pillars100.map((p) => (
            <div key={p.id} className="rounded border border-[#1d252b] bg-[#0c0f10] p-3">
              <div className="text-[10px] font-bold uppercase text-[#7f8e95]">{p.labelVi}</div>
              <div className="mt-1.5 flex items-baseline justify-between text-sm font-black">
                <span className="text-[#1cfb8c]">{p.teamA}</span>
                <span className="text-[10px] text-[#5e6e76]">/ 100</span>
                <span className="text-[#a56cff]">{p.teamB}</span>
              </div>
              <div className="mt-2 flex h-1.5 overflow-hidden rounded bg-[#1a2227]">
                <div
                  className="bg-[#1cfb8c]"
                  style={{ width: `${(p.teamA / Math.max(1, p.teamA + p.teamB)) * 100}%` }}
                />
                <div
                  className="bg-[#a56cff]"
                  style={{ width: `${(p.teamB / Math.max(1, p.teamA + p.teamB)) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* 5 Detailed PRO Sub-sections matching WR-Meta Screenshot 2b */}
        <div className="grid gap-3 lg:grid-cols-2">
          {/* 1. HỒ SƠ BẬC */}
          <div className="rounded border border-[#1d252b] bg-[#0c0f10] p-3.5">
            <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-[#1cfb8c]">
              01 / HỒ SƠ BẬC (TIER PROFILE)
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {(
                [
                  ['ĐỘI XANH', proReport.tierProfile.teamA, 'text-[#1cfb8c]'],
                  ['ĐỘI ĐỎ', proReport.tierProfile.teamB, 'text-[#a56cff]'],
                ] as const
              ).map(([lbl, prof, cls]) => (
                <div key={lbl} className="space-y-1.5 rounded border border-[#1a2227] bg-[#0e1214] p-2.5">
                  <div className={`text-[10px] font-black ${cls}`}>{lbl}</div>
                  <div className="flex flex-wrap gap-2">
                    {(['S+', 'S', 'A', 'B'] as const).map((t) => (
                      <span key={t} className="inline-flex items-center gap-1 text-[11px] font-bold text-white">
                        <HexTierBadge tier={t} size="xs" /> {prof[t]}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. ĐỘ PHỦ 5 ĐƯỜNG */}
          <div className="rounded border border-[#1d252b] bg-[#0c0f10] p-3.5">
            <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-[#1cfb8c]">
              02 / ĐỘ PHỦ 5 ĐƯỜNG (ROLE COVERAGE)
            </div>
            <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
              {proReport.roleCoverage.map((rc) => (
                <div key={rc.lane} className="rounded border border-[#1a2227] bg-[#0e1214] p-2">
                  <div className="font-bold uppercase text-[#9eb0b8]">
                    {LANE_MAP_VI[rc.lane].replace('Đường ', '')}
                  </div>
                  <div className="mt-1.5 flex items-center justify-center gap-2 font-black">
                    <span className={rc.teamACovered ? 'text-[#1cfb8c]' : 'text-[#425059]'}>
                      {rc.teamACovered ? '✓' : '—'}
                    </span>
                    <span className={rc.teamBCovered ? 'text-[#a56cff]' : 'text-[#425059]'}>
                      {rc.teamBCovered ? '✓' : '—'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. TÍN HIỆU KHẮC CHẾ */}
          <div className="rounded border border-[#1d252b] bg-[#0c0f10] p-3.5">
            <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-[#ff3b6b]">
              03 / TÍN HIỆU KHẮC CHẾ (COUNTER SIGNALS)
            </div>
            {proReport.counterSignals.length === 0 ? (
              <p className="text-[11px] text-[#7f8e95]">Chọn tướng ở cả 2 đội để quét các cặp khắc chế chéo.</p>
            ) : (
              <div className="space-y-1.5">
                {proReport.counterSignals.map((sig, i) => {
                  const w = championMap.get(sig.winnerId);
                  const l = championMap.get(sig.loserId);
                  return (
                    <div
                      key={`${sig.winnerId}-${sig.loserId}-${i}`}
                      className="flex items-center justify-between gap-2 rounded border border-[#1a2227] bg-[#0e1214] px-2.5 py-1.5 text-[11px]"
                    >
                      <span className="truncate font-bold text-white">
                        <span className={sig.winnerTeam === 'teamA' ? 'text-[#1cfb8c]' : 'text-[#a56cff]'}>
                          {w?.nameVi ?? sig.winnerId}
                        </span>{' '}
                        <span className="text-[#7f8e95]">khắc chế</span> {l?.nameVi ?? sig.loserId}
                      </span>
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-black ${
                          sig.severity === 'CỰC MẠNH'
                            ? 'border-[#ff1c5c]/50 bg-[#ff1c5c]/15 text-[#ff3b6b]'
                            : 'border-[#ffbc00]/50 bg-[#ffbc00]/15 text-[#ffbc00]'
                        }`}
                      >
                        {sig.severity}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. TÍN HIỆU CỘNG HƯỞNG */}
          <div className="rounded border border-[#1d252b] bg-[#0c0f10] p-3.5">
            <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-[#1cfb8c]">
              04 / TÍN HIỆU CỘNG HƯỞNG (SYNERGY SIGNALS)
            </div>
            {proReport.synergySignals.length === 0 ? (
              <p className="text-[11px] text-[#7f8e95]">Chọn từ 2 tướng trở lên mỗi đội để quét cặp combo đồng minh.</p>
            ) : (
              <div className="space-y-1.5">
                {proReport.synergySignals.map((sig, i) => {
                  const c1 = championMap.get(sig.champ1Id);
                  const c2 = championMap.get(sig.champ2Id);
                  return (
                    <div
                      key={`${sig.champ1Id}-${sig.champ2Id}-${i}`}
                      className="flex items-center justify-between gap-2 rounded border border-[#1a2227] bg-[#0e1214] px-2.5 py-1.5 text-[11px]"
                    >
                      <span className="truncate font-bold text-white">
                        <span className={sig.team === 'teamA' ? 'text-[#1cfb8c]' : 'text-[#a56cff]'}>
                          {sig.team === 'teamA' ? '[Xanh]' : '[Đỏ]'}
                        </span>{' '}
                        {c1?.nameVi ?? sig.champ1Id} + {c2?.nameVi ?? sig.champ2Id}
                      </span>
                      <span className="shrink-0 rounded border border-[#1cfb8c]/50 bg-[#1cfb8c]/15 px-1.5 py-0.5 text-[9px] font-black text-[#1cfb8c]">
                        {sig.strength}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 5. ĐẶC ĐIỂM ĐỘI HÌNH */}
        <div className="rounded border border-[#1d252b] bg-[#0c0f10] p-3.5">
          <div className="mb-2.5 text-[10px] font-black uppercase tracking-widest text-[#60f0ff]">
            05 / ĐẶC ĐIỂM ĐỘI HÌNH (DRAFT TRAIT SIGNALS)
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {proReport.draftTraitSignals.map((tr) => (
              <div key={tr.labelVi} className="flex items-center justify-between rounded border border-[#1a2227] bg-[#0e1214] px-3 py-2 text-[11px]">
                <span className="text-[#c9c9c9]">{tr.labelVi}</span>
                <span className="font-black">
                  <span className="text-[#1cfb8c]">{tr.teamA}</span>
                  <span className="mx-1 text-[#5e6e76]">:</span>
                  <span className="text-[#a56cff]">{tr.teamB}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 144-Champion Portrait Pool */}
      <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f8e95]" />
            <input
              type="text"
              value={poolQuery}
              onChange={(e) => setPoolQuery(e.target.value)}
              placeholder={`Tìm trong ${champions.length} tướng...`}
              className="w-full rounded border border-[#263036] bg-[#0c0f10] py-1.5 pl-8 pr-3 font-mono text-xs text-white"
            />
          </div>
          <div className="flex flex-wrap gap-1 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setPoolLane('all')}
              className={`rounded border px-2 py-1 font-bold uppercase ${
                poolLane === 'all' ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]' : 'border-[#263036] text-[#9eb0b8]'
              }`}
            >
              Tất cả
            </button>
            {LANES_VI.map((ln) => (
              <button
                key={ln.id}
                type="button"
                onClick={() => setPoolLane(ln.id)}
                className={`rounded border px-2 py-1 font-bold uppercase ${
                  poolLane === ln.id ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]' : 'border-[#263036] text-[#9eb0b8]'
                }`}
              >
                {ln.shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid max-h-[300px] grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
          {poolChampions.map((c) => {
            const used = pickedSet.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                disabled={used}
                onClick={() => assignChampion(c.id)}
                className={`flex flex-col items-center gap-1 rounded border p-1 transition ${
                  used
                    ? 'border-[#1c2328] bg-[#0a0d0f] opacity-30'
                    : 'border-[#263036] bg-[#0c0f10] hover:border-[#1cfb8c]'
                }`}
              >
                <ChampPortrait icon={iconById.get(c.id)} champion={c} name={c.nameVi} size="sm" />
                <span className="w-full truncate text-center font-mono text-[9px] font-bold text-[#c9c9c9]">
                  {c.nameVi}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 7. TIER LIST MAKER VIEW (144/144 TƯỚNG ẢNH CHÂN DUNG + KÉO THẢ + UNDO/REDO + PNG)
 * ==========================================================================*/
type MakerTier = 'S+' | 'S' | 'A' | 'B';
const MAKER_TIERS: MakerTier[] = ['S+', 'S', 'A', 'B'];
type BoardState = Record<MakerTier, string[]>;
const EMPTY_BOARD: BoardState = { 'S+': [], S: [], A: [], B: [] };

export const TierMakerView: React.FC<{
  champions: Champion[];
  championMap: Map<string, Champion>;
  wrmetaRanked: WrMetaRankedData | null;
  rankTier: RankTierId;
  lane: LaneId | 'all';
}> = ({ champions, championMap, wrmetaRanked, rankTier, lane }) => {
  const [title, setTitle] = useState('BẢNG XẾP HẠNG TỐC CHIẾN CỦA TÔI');
  const [history, setHistory] = useState<BoardState[]>([EMPTY_BOARD]);
  const [histIdx, setHistIdx] = useState(0);
  const [activeTier, setActiveTier] = useState<MakerTier>('S+');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<ChampionRole | 'all'>('all');
  const [dragChampId, setDragChampId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const board = history[histIdx] ?? EMPTY_BOARD;
  const pushBoard = (next: BoardState) => {
    const sliced = history.slice(0, histIdx + 1);
    setHistory([...sliced, next]);
    setHistIdx(sliced.length);
  };

  const iconById = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of wrmetaRanked?.statistics?.[rankTier] ?? []) {
      if (r.icon && !map.has(r.championId)) map.set(r.championId, r.icon);
    }
    return map;
  }, [wrmetaRanked, rankTier]);

  const placedSet = useMemo(() => new Set(MAKER_TIERS.flatMap((t) => board[t])), [board]);

  const pool = useMemo(() => {
    const q = search.trim().toLowerCase();
    return champions.filter((c) => {
      if (placedSet.has(c.id)) return false;
      if (lane !== 'all' && !c.primaryLanes.includes(lane)) return false;
      if (roleFilter !== 'all' && !c.roles.includes(roleFilter)) return false;
      if (q && !c.nameVi.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [champions, placedSet, lane, roleFilter, search]);

  const placeInTier = (champId: string, tier: MakerTier) => {
    const next: BoardState = {
      'S+': board['S+'].filter((id) => id !== champId),
      S: board.S.filter((id) => id !== champId),
      A: board.A.filter((id) => id !== champId),
      B: board.B.filter((id) => id !== champId),
    };
    next[tier] = [...next[tier], champId];
    pushBoard(next);
  };

  const removeFromBoard = (champId: string) => {
    pushBoard({
      'S+': board['S+'].filter((id) => id !== champId),
      S: board.S.filter((id) => id !== champId),
      A: board.A.filter((id) => id !== champId),
      B: board.B.filter((id) => id !== champId),
    });
  };

  const loadCurrentMeta = () => {
    const grid = wrmetaRanked?.metaGrid?.[rankTier]?.[lane] ?? wrmetaRanked?.metaGrid?.[rankTier]?.all;
    if (!grid) return;
    pushBoard({
      'S+': (grid['S+'] ?? []).map((x) => x.championId),
      S: (grid.S ?? []).map((x) => x.championId),
      A: (grid.A ?? []).map((x) => x.championId),
      B: (grid.B ?? []).map((x) => x.championId),
    });
    setStatusMsg(`Đã nạp bảng xếp hạng Meta Patch ${wrmetaRanked?.patch ?? '7.3I'} thật!`);
  };

  const exportPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0c0f10';
    ctx.fillRect(0, 0, 1920, 1080);
    ctx.fillStyle = '#1cfb8c';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(title, 48, 72);
    ctx.fillStyle = '#7f8e95';
    ctx.font = '20px monospace';
    ctx.fillText(`HALODAE WR · ${placedSet.size} / ${champions.length} TƯỚNG ĐÃ XẾP`, 48, 108);

    const rowColors: Record<MakerTier, string> = { 'S+': '#ff1c5c', S: '#ffaa38', A: '#ffbc00', B: '#60f0ff' };
    MAKER_TIERS.forEach((tier, idx) => {
      const y = 140 + idx * 225;
      ctx.fillStyle = '#12181c';
      ctx.fillRect(48, y, 1824, 205);
      ctx.fillStyle = rowColors[tier];
      ctx.fillRect(48, y, 130, 205);
      ctx.fillStyle = tier === 'S+' ? '#ffffff' : '#0c0f10';
      ctx.font = 'bold 52px monospace';
      ctx.fillText(tier, 82, y + 120);
      ctx.fillStyle = '#d7dfe3';
      ctx.font = 'bold 20px monospace';
      const names = board[tier].map((id) => championMap.get(id)?.nameVi ?? id);
      const line1 = names.slice(0, 12).join(' · ');
      const line2 = names.slice(12, 24).join(' · ');
      ctx.fillText(line1, 200, y + 86);
      if (line2) ctx.fillText(line2, 200, y + 132);
    });

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'halodae-wr-tier-list-1920x1080.png';
    a.click();
    setStatusMsg('Đã xuất ảnh PNG 1920×1080 thành công!');
  };

  return (
    <div className="space-y-4">
      {/* Editable Title + Undo/Redo + Load Meta + Export PNG */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono">
        <div className="flex min-w-[240px] flex-1 items-center gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full max-w-md rounded border border-[#263036] bg-[#0c0f10] px-3 py-1.5 text-xs font-black uppercase text-white focus:border-[#1cfb8c] focus:outline-none"
          />
          <span className="shrink-0 text-[11px] font-bold text-[#1cfb8c]">
            {placedSet.size} / {champions.length} ĐÃ XẾP
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <button
            type="button"
            disabled={histIdx <= 0}
            onClick={() => setHistIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-[#c9c9c9] disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" /> Hoàn tác
          </button>
          <button
            type="button"
            disabled={histIdx >= history.length - 1}
            onClick={() => setHistIdx((i) => Math.min(history.length - 1, i + 1))}
            className="inline-flex items-center gap-1 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-[#c9c9c9] disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" /> Làm lại
          </button>
          <button
            type="button"
            onClick={loadCurrentMeta}
            className="inline-flex items-center gap-1 rounded border border-[#1cfb8c]/50 bg-[#1cfb8c]/15 px-2.5 py-1.5 font-bold text-[#1cfb8c]"
          >
            <Upload className="h-3.5 w-3.5" /> Nạp Meta Hiện Tại
          </button>
          <button
            type="button"
            onClick={() => pushBoard(EMPTY_BOARD)}
            className="inline-flex items-center gap-1 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-[#9eb0b8]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Xóa Trắng
          </button>
          <button
            type="button"
            onClick={exportPng}
            className="inline-flex items-center gap-1 rounded bg-[#1cfb8c] px-3 py-1.5 font-black uppercase text-[#0c0f10]"
          >
            <Download className="h-3.5 w-3.5" /> Xuất Ảnh PNG
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-3 py-1.5 font-mono text-xs text-[#1cfb8c]">
          {statusMsg}
        </div>
      )}

      {/* 4 Default Tier Rows (S+, S, A, B) with Drag-and-Drop */}
      <div className="space-y-2">
        {MAKER_TIERS.map((tier) => (
          <div
            key={tier}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragChampId) {
                placeInTier(dragChampId, tier);
                setDragChampId(null);
              }
            }}
            onClick={() => setActiveTier(tier)}
            className={`flex min-h-[74px] items-stretch overflow-hidden rounded border transition ${
              activeTier === tier ? 'border-[#1cfb8c]' : 'border-[#263036]'
            } bg-[#0e1214]`}
          >
            <div className="flex w-16 shrink-0 flex-col items-center justify-center border-r border-[#263036] bg-[#0c0f10] p-2">
              <HexTierBadge tier={tier} size="md" />
              <span className="mt-1 font-mono text-[9px] text-[#7f8e95]">{board[tier].length}</span>
            </div>
            <div className="flex flex-1 flex-wrap items-center gap-1.5 p-2">
              {board[tier].length === 0 ? (
                <span className="font-mono text-[11px] text-[#5e6e76]">
                  Kéo thả hoặc bấm tướng bên dưới để xếp vào bậc {tier}...
                </span>
              ) : (
                board[tier].map((cid) => {
                  const c = championMap.get(cid);
                  return (
                    <button
                      key={cid}
                      type="button"
                      draggable
                      onDragStart={() => setDragChampId(cid)}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromBoard(cid);
                      }}
                      title={`Bấm để gỡ ${c?.nameVi ?? cid}`}
                      className="group flex flex-col items-center gap-0.5 rounded border border-[#263036] bg-[#0c0f10] p-1 hover:border-[#ff1c5c]"
                    >
                      <ChampPortrait icon={iconById.get(cid)} champion={c} name={c?.nameVi ?? cid} size="sm" />
                      <span className="max-w-[46px] truncate font-mono text-[8px] font-bold text-[#c9c9c9]">
                        {c?.nameVi ?? cid}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Full 144-Champion Portrait Pool with Search + Class Filter */}
      <section className="rounded border border-[#263036] bg-[#0e1214] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f8e95]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Kho tướng (${pool.length} khả dụng)...`}
              className="w-full rounded border border-[#263036] bg-[#0c0f10] py-1.5 pl-8 pr-3 font-mono text-xs text-white"
            />
          </div>
          <div className="flex flex-wrap gap-1 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className={`rounded border px-2 py-1 font-bold uppercase ${
                roleFilter === 'all' ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]' : 'border-[#263036] text-[#9eb0b8]'
              }`}
            >
              Mọi Hệ
            </button>
            {ROLES_VI.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRoleFilter(r.id)}
                className={`rounded border px-2 py-1 font-bold uppercase ${
                  roleFilter === r.id ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]' : 'border-[#263036] text-[#9eb0b8]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid max-h-[340px] grid-cols-5 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
          {pool.map((c) => (
            <button
              key={c.id}
              type="button"
              draggable
              onDragStart={() => setDragChampId(c.id)}
              onClick={() => placeInTier(c.id, activeTier)}
              className="flex flex-col items-center gap-1 rounded border border-[#263036] bg-[#0c0f10] p-1 transition hover:border-[#1cfb8c]"
            >
              <ChampPortrait icon={iconById.get(c.id)} champion={c} name={c.nameVi} size="sm" />
              <span className="w-full truncate text-center font-mono text-[9px] font-bold text-[#c9c9c9]">
                {c.nameVi}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
 * 8. TIMING MAP VIEW (BỐ CỤC CHUẨN WR-META: TRÁI 4 GIAI ĐOẠN · PHẢI BẢN ĐỒ ĐỊA HÌNH THẬT)
 * ==========================================================================*/
const PHASE_TABS: Array<{ id: TimingMapPhase; label: string; sub: string }> = [
  { id: 'early', label: 'Đầu Trận', sub: '00:00' },
  { id: 'mid', label: 'Giữa Trận', sub: '06:00 – 07:30' },
  { id: 'late', label: 'Cuối Trận', sub: '11:00 – 15:00' },
  { id: 'end', label: 'Tàn Trận', sub: '19:00 – 25:00' },
];

export const TimingMapView: React.FC = () => {
  const [phase, setPhase] = useState<TimingMapPhase>('mid');
  const visibleEvents = useMemo(
    () => WILD_RIFT_TIMING_MAP_EVENTS.filter((ev) => ev.phase === phase),
    [phase],
  );
  const [activeId, setActiveId] = useState<string>(visibleEvents[0]?.id ?? 'dragon');
  const [activePointIdx, setActivePointIdx] = useState(0);

  const activeEvent = visibleEvents.find((e) => e.id === activeId) ?? visibleEvents[0];
  const activePoint = activeEvent?.points[activePointIdx] ?? activeEvent?.points[0];
  const mapImgSrc = `${import.meta.env.BASE_URL}assets/maps/timing-map.webp`;

  return (
    <div className="space-y-4">
      {/* 4 Phase Tabs chuẩn WR-Meta */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono">
        <div className="flex flex-wrap gap-1.5">
          {PHASE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setPhase(t.id);
                const first = WILD_RIFT_TIMING_MAP_EVENTS.find((e) => e.phase === t.id);
                if (first) {
                  setActiveId(first.id);
                  setActivePointIdx(0);
                }
              }}
              className={`rounded border px-3 py-1.5 text-xs font-black uppercase transition ${
                phase === t.id
                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                  : 'border-[#263036] bg-[#0c0f10] text-[#9eb0b8] hover:text-white'
              }`}
            >
              {t.label} <span className="ml-1 text-[10px] opacity-70">({t.sub})</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase text-[#9eb0b8]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ffbc00]" /> Mục Tiêu
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#60f0ff]" /> Bùa Lợi
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1cfb8c]" /> Thay Đổi Bản Đồ
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff1c5c]" /> Nguy Hiểm
          </span>
        </div>
      </div>

      {/* Reversed to match WR-Meta: LEFT = Events by Game Phase, RIGHT = Real Terrain Map */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* LEFT: Events by Game Phase */}
        <section className="space-y-2 rounded border border-[#263036] bg-[#0e1214] p-4 lg:col-span-5">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#1cfb8c]" /> ĐỒNG HỒ TRẬN ĐẤU (12 MỐC RIFT GUIDE)
            </span>
            <span>{visibleEvents.length} sự kiện</span>
          </div>

          <div className="space-y-2">
            {visibleEvents.map((ev) => {
              const selected = activeEvent?.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setActiveId(ev.id);
                    setActivePointIdx(0);
                  }}
                  className={`flex w-full items-start gap-3 rounded border p-3 text-left font-mono transition ${
                    selected
                      ? 'border-[#1cfb8c] bg-[#1cfb8c]/12 text-white'
                      : 'border-[#20292f] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#3e4c56]'
                  }`}
                >
                  <span
                    className="mt-0.5 shrink-0 rounded px-2 py-0.5 text-xs font-black text-[#0c0f10]"
                    style={{ backgroundColor: ev.accentColor }}
                  >
                    {ev.time}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-black uppercase text-white">{ev.titleVi}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#9eb0b8]">{ev.descVi}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {ev.tagsVi.map((tg) => (
                        <span
                          key={tg}
                          className="rounded border border-[#263036] bg-[#11171a] px-1.5 py-0.5 text-[9px] uppercase text-[#7f8e95]"
                        >
                          {tg}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* RIGHT: Real Summoner's Rift Terrain Map (assets/maps/timing-map.webp) + Floating Tooltip */}
        <section className="rounded border border-[#263036] bg-[#0e1214] p-4 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
            <span>VỊ TRÍ MỤC TIÊU TRÊN BẢN ĐỒ TỐC CHIẾN</span>
            <span className="text-[#1cfb8c]">{activeEvent?.time} · {activeEvent?.categoryVi}</span>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[540px] overflow-hidden rounded border border-[#263036] bg-[#0a0f12]">
            <img
              src={mapImgSrc}
              alt="Bản đồ địa hình Tốc Chiến Summoner's Rift"
              className="h-full w-full object-cover select-none"
            />

            {/* Exact WR-Meta percentage markers */}
            {visibleEvents.flatMap((ev) =>
              ev.points.map((pt, idx) => {
                const isSelected = activeEvent?.id === ev.id;
                const isExactPt = isSelected && activePointIdx === idx;
                return (
                  <button
                    key={`${ev.id}-${idx}`}
                    type="button"
                    title={`${ev.time} ${ev.titleVi} — ${pt.labelVi}`}
                    onClick={() => {
                      setActiveId(ev.id);
                      setActivePointIdx(idx);
                    }}
                    style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition ${
                      isExactPt
                        ? 'z-30 h-6 w-6 scale-125 border-white shadow-[0_0_20px_#1cfb8c]'
                        : isSelected
                          ? 'z-20 h-5 w-5 border-white/80'
                          : 'z-10 h-4 w-4 border-[#0c0f10] opacity-85 hover:scale-110'
                    }`}
                  >
                    <span className="block h-full w-full rounded-full" style={{ backgroundColor: ev.accentColor }} />
                  </button>
                );
              }),
            )}

            {/* Floating Detail Tooltip Overlay inside Map */}
            {activeEvent && activePoint && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-40 rounded border border-[#1cfb8c]/60 bg-[#0c0f10]/92 p-3 font-mono backdrop-blur-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase text-white">
                    {activeEvent.titleVi} — <span className="text-[#1cfb8c]">{activePoint.labelVi}</span>
                  </span>
                  <span className="rounded bg-[#1cfb8c]/20 px-2 py-0.5 text-[11px] font-black text-[#1cfb8c]">
                    {activeEvent.time}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#d7dfe3]">
                  {activePoint.descVi || activeEvent.descVi}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
