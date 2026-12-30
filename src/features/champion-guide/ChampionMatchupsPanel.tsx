import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Handshake,
  Scale,
  Search,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type { MatchupEntry, SynergyEntry } from '../../core/types/matchups.ts';
import {
  buildMatchupTacticalBrief,
  buildSynergyTacticalBrief,
} from '../../core/matchup-engine/index.ts';
import { searchChampions } from '../../core/search/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';

type MatchupTabId = 'weak' | 'strong' | 'even' | 'synergy';

interface ChampionMatchupsPanelProps {
  champion: Champion;
}

const SYNERGY_TIER_BADGE: Record<SynergyEntry['tier'], { label: string; cls: string }> = {
  ideal: {
    label: 'Lý tưởng',
    cls: 'border-amber-400/50 bg-amber-400/20 text-amber-200',
  },
  strong: {
    label: 'Rất mạnh',
    cls: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
  },
  ok: {
    label: 'Ổn định',
    cls: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
  },
  low: {
    label: 'Bổ trợ',
    cls: 'border-slate-600 bg-slate-800 text-slate-300',
  },
};

function slotBadgeText(slot: 'P' | '1' | '2' | '3' | 'R'): string {
  return slot === 'P' ? 'NT' : slot;
}

export const ChampionMatchupsPanel: React.FC<ChampionMatchupsPanelProps> = ({
  champion,
}) => {
  const { dictionary, matchups, quickGuides, builds, championMap } = useAppData();

  const intel = matchups?.champions[champion.id];
  const strongList = intel?.strongAgainst ?? [];
  const weakList = intel?.weakAgainst ?? [];
  const evenList = intel?.evenMatchups ?? [];
  const synergyList = intel?.synergies ?? [];

  const totalRealMatchups = strongList.length + weakList.length + evenList.length;

  const defaultTab: MatchupTabId =
    weakList.length > 0
      ? 'weak'
      : strongList.length > 0
        ? 'strong'
        : evenList.length > 0
          ? 'even'
          : 'synergy';

  const [activeTab, setActiveTab] = useState<MatchupTabId>(defaultTab);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [inspectMode, setInspectMode] = useState<'matchup' | 'synergy'>('matchup');
  const [filterQuery, setFilterQuery] = useState('');

  // Đặt lại kèo mặc định mỗi khi chuyển sang trang tướng khác (mở sẵn kèo #1 ngay lập tức)
  useEffect(() => {
    const nextTab: MatchupTabId =
      weakList.length > 0
        ? 'weak'
        : strongList.length > 0
          ? 'strong'
          : evenList.length > 0
            ? 'even'
            : 'synergy';
    setActiveTab(nextTab);
    setFilterQuery('');
    if (nextTab === 'weak' && weakList[0]) {
      setSelectedTargetId(weakList[0].championId);
      setInspectMode('matchup');
    } else if (nextTab === 'strong' && strongList[0]) {
      setSelectedTargetId(strongList[0].championId);
      setInspectMode('matchup');
    } else if (nextTab === 'even' && evenList[0]) {
      setSelectedTargetId(evenList[0].championId);
      setInspectMode('matchup');
    } else if (synergyList[0]) {
      setSelectedTargetId(synergyList[0].championId);
      setInspectMode('synergy');
    } else {
      setSelectedTargetId(null);
    }
  }, [champion.id, matchups]);

  const otherChampions = useMemo(
    () =>
      (dictionary?.champions ?? [])
        .filter((c) => c.id !== champion.id)
        .sort((a, b) => a.nameVi.localeCompare(b.nameVi, 'vi')),
    [dictionary, champion.id],
  );

  const matchingQueryIds = useMemo(() => {
    if (!filterQuery.trim() || !dictionary) return null;
    return new Set(searchChampions(dictionary.champions, filterQuery).map((c) => c.id));
  }, [filterQuery, dictionary]);

  const activeMatchupList: MatchupEntry[] = useMemo(() => {
    const raw =
      activeTab === 'strong'
        ? strongList
        : activeTab === 'weak'
          ? weakList
          : activeTab === 'even'
            ? evenList
            : [];
    if (!matchingQueryIds) return raw;
    return raw.filter((e) => matchingQueryIds.has(e.championId));
  }, [activeTab, strongList, weakList, evenList, matchingQueryIds]);

  const activeSynergyList: SynergyEntry[] = useMemo(() => {
    if (!matchingQueryIds) return synergyList;
    return synergyList.filter((e) => matchingQueryIds.has(e.championId));
  }, [synergyList, matchingQueryIds]);

  // Kết quả tra cứu bất kỳ tướng nào trong 143 tướng khi người dùng gõ tìm
  const customSearchHits = useMemo(() => {
    if (!filterQuery.trim() || !dictionary) return [];
    const shownIds = new Set(
      activeTab === 'synergy'
        ? activeSynergyList.map((e) => e.championId)
        : activeMatchupList.map((e) => e.championId),
    );
    return searchChampions(otherChampions, filterQuery)
      .filter((c) => !shownIds.has(c.id))
      .slice(0, 8);
  }, [filterQuery, dictionary, otherChampions, activeTab, activeSynergyList, activeMatchupList]);

  const selectedChampion = selectedTargetId ? championMap.get(selectedTargetId) ?? null : null;

  const matchupBrief = useMemo(() => {
    if (!selectedChampion || inspectMode !== 'matchup' || !dictionary) return null;
    return buildMatchupTacticalBrief({
      champA: champion,
      champB: selectedChampion,
      matchups,
      quickGuides,
      builds,
      items: dictionary.items,
      champions: dictionary.champions,
    });
  }, [selectedChampion, inspectMode, dictionary, champion, matchups, quickGuides, builds]);

  const synergyBrief = useMemo(() => {
    if (!selectedChampion || inspectMode !== 'synergy') return null;
    return buildSynergyTacticalBrief({
      champA: champion,
      champB: selectedChampion,
      matchups,
      quickGuides,
    });
  }, [selectedChampion, inspectMode, champion, matchups, quickGuides]);

  const handleSelectTab = (nextTab: MatchupTabId) => {
    setActiveTab(nextTab);
    if (nextTab === 'synergy') {
      setInspectMode('synergy');
      if (synergyList[0]) setSelectedTargetId(synergyList[0].championId);
    } else {
      setInspectMode('matchup');
      const list =
        nextTab === 'weak' ? weakList : nextTab === 'strong' ? strongList : evenList;
      if (list[0]) setSelectedTargetId(list[0].championId);
    }
  };

  if (!matchups || !intel) {
    return null;
  }

  return (
    <div className="space-y-3.5 rounded-2xl border border-indigo-400/35 bg-gradient-to-br from-[#10182d] via-[#0d1424] to-[#0a101d] p-4">
      {/* Tiêu đề & Tổng số kèo thật */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-amber-300">
            <Swords className="h-4 w-4 text-amber-400" />
            <span>Kèo Khắc Chế, Đồng Minh &amp; Mẹo Đấu Từng Kèo (100% Dữ Liệu Thật)</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Gồm toàn bộ <strong className="text-white">{totalRealMatchups} kèo thật</strong> từ máy chủ Trung Quốc (WRChina 4 bậc rank) &amp; WR-Meta, cộng <strong className="text-sky-300">{synergyList.length} đồng minh hợp rơ</strong>. Chạm bất kỳ tướng nào để xem ngay cách khắc chế và đồ lên sớm!
          </p>
        </div>

        {/* Chọn nhanh bất kỳ 1 trong 143 tướng còn lại (1 chạm trên iPad) */}
        <div className="flex items-center gap-1.5">
          <label className="sr-only" htmlFor="any-matchup-select">
            Tra cứu kèo với bất kỳ tướng nào
          </label>
          <select
            id="any-matchup-select"
            value={selectedTargetId ?? ''}
            onChange={(e) => {
              const cid = e.target.value;
              if (!cid) return;
              setSelectedTargetId(cid);
              setInspectMode(activeTab === 'synergy' ? 'synergy' : 'matchup');
            }}
            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-100 outline-none focus:border-amber-400"
          >
            <option value="">Tra bất kỳ tướng nào ({otherChampions.length} tướng)...</option>
            {otherChampions.map((c) => (
              <option key={c.id} value={c.id}>
                {activeTab === 'synergy'
                  ? `Phối hợp với ${c.nameVi}`
                  : `Đối đầu ${c.nameVi}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Tab đầy đủ số lượng thật + Ô lọc tên tướng */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
          <button
            type="button"
            onClick={() => handleSelectTab('weak')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'weak'
                ? 'border-rose-400 bg-rose-500/20 text-rose-100 shadow-sm'
                : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-rose-500/40'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
            <span>Bị khắc chế ({weakList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('strong')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'strong'
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100 shadow-sm'
                : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-emerald-500/40'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-emerald-400" />
            <span>Khắc chế mạnh ({strongList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('even')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'even'
                ? 'border-amber-400 bg-amber-400/20 text-amber-100 shadow-sm'
                : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-amber-400/40'
            }`}
          >
            <Scale className="h-3.5 w-3.5 text-amber-300" />
            <span>Kèo 50–50 ({evenList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('synergy')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
              activeTab === 'synergy'
                ? 'border-sky-400 bg-sky-500/20 text-sky-100 shadow-sm'
                : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-sky-400/40'
            }`}
          >
            <Handshake className="h-3.5 w-3.5 text-sky-300" />
            <span>Đồng minh hợp rơ ({synergyList.length})</span>
          </button>
        </div>

        <div className="relative sm:w-56">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Lọc tên tướng nhanh..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Lưới hiển thị TẤT CẢ các kèo thật / đồng minh thật (KHÔNG cắt 6/12!) */}
      {activeTab !== 'synergy' ? (
        <div className="space-y-2">
          {activeMatchupList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 py-4 text-center text-xs text-slate-400">
              {filterQuery.trim()
                ? 'Không có tướng này trong nhóm đang chọn — bấm chọn ở danh sách tra cứu mở rộng ngay bên dưới.'
                : 'Chưa ghi nhận kèo trong nhóm này — bạn có thể chuyển tab hoặc chọn bất kỳ tướng nào ở ô tra cứu.'}
            </div>
          ) : (
            <div className="grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {activeMatchupList.map((entry) => {
                const opp = championMap.get(entry.championId);
                if (!opp) return null;
                const isSelected =
                  inspectMode === 'matchup' && selectedTargetId === opp.id;
                const wrColor =
                  entry.winRate !== undefined
                    ? entry.winRate > 50.5
                      ? 'text-emerald-300'
                      : entry.winRate < 49.5
                        ? 'text-rose-300'
                        : 'text-amber-200'
                    : activeTab === 'strong'
                      ? 'text-emerald-300'
                      : activeTab === 'weak'
                        ? 'text-rose-300'
                        : 'text-amber-200';
                return (
                  <button
                    key={`${activeTab}-${opp.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedTargetId(opp.id);
                      setInspectMode('matchup');
                    }}
                    className={`flex items-center gap-2 rounded-xl border p-2 text-left transition ${
                      isSelected
                        ? 'border-amber-300 bg-amber-400/15 ring-1 ring-amber-300/40'
                        : 'border-slate-800 bg-slate-950/85 hover:border-slate-600'
                    }`}
                  >
                    <ChampionAvatar champion={opp} size="xs" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-bold text-white">{opp.nameVi}</div>
                      <div className={`text-[10px] font-extrabold ${wrColor}`}>
                        {entry.winRate !== undefined
                          ? `${entry.winRate.toFixed(1)}% thắng`
                          : activeTab === 'strong'
                            ? 'Kèo lợi thế'
                            : activeTab === 'weak'
                              ? 'Kèo bất lợi'
                              : 'Cân bằng 50-50'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid max-h-60 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {activeSynergyList.map((entry) => {
            const ally = championMap.get(entry.championId);
            if (!ally) return null;
            const isSelected =
              inspectMode === 'synergy' && selectedTargetId === ally.id;
            const badge = SYNERGY_TIER_BADGE[entry.tier];
            return (
              <button
                key={`syn-${ally.id}`}
                type="button"
                onClick={() => {
                  setSelectedTargetId(ally.id);
                  setInspectMode('synergy');
                }}
                className={`flex items-center gap-2 rounded-xl border p-2 text-left transition ${
                  isSelected
                    ? 'border-sky-300 bg-sky-500/15 ring-1 ring-sky-300/40'
                    : 'border-slate-800 bg-slate-950/85 hover:border-slate-600'
                }`}
              >
                <ChampionAvatar champion={ally} size="xs" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-bold text-white">{ally.nameVi}</div>
                  <span
                    className={`mt-0.5 inline-block rounded border px-1 py-0 text-[9px] font-bold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Kết quả tra cứu mở rộng (cho bất kỳ 1 trong 143 tướng còn lại ngoài danh sách lọc) */}
      {customSearchHits.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
          <div className="mb-1.5 text-[11px] font-bold text-slate-400">
            Tra cứu trực tiếp ngoài bảng trên (bất kỳ 143 tướng):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {customSearchHits.map((c) => (
              <button
                key={`custom-${c.id}`}
                type="button"
                onClick={() => {
                  setSelectedTargetId(c.id);
                  setInspectMode(activeTab === 'synergy' ? 'synergy' : 'matchup');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-semibold text-slate-200 hover:border-amber-400"
              >
                <ChampionAvatar champion={c} size="xs" />
                <span>{c.nameVi}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* THẺ CHIẾN THUẬT 4 MỤC KÈO ĐỐI ĐẦU A vs B (A2)                     */}
      {/* ================================================================ */}
      {matchupBrief && (
        <div className="space-y-3 rounded-2xl border border-amber-400/35 bg-slate-950/95 p-3.5">
          {/* Header Kèo + % thật + nút nhảy trang địch */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2.5">
              <ChampionAvatar champion={matchupBrief.championA} size="sm" />
              <span className="text-xs font-black text-amber-400">VS</span>
              <ChampionAvatar champion={matchupBrief.championB} size="sm" />
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-extrabold text-white">
                    {matchupBrief.championA.nameVi} vs {matchupBrief.championB.nameVi}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${
                      matchupBrief.stance === 'favorable'
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                        : matchupBrief.stance === 'unfavorable'
                          ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                          : matchupBrief.stance === 'even'
                            ? 'border-amber-400/50 bg-amber-400/15 text-amber-200'
                            : 'border-slate-600 bg-slate-800 text-slate-200'
                    }`}
                  >
                    {matchupBrief.stanceLabelVi}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  {matchupBrief.sources.length > 0 ? (
                    <span>
                      Nguồn:{' '}
                      {matchupBrief.sources
                        .map((s) => (s === 'wrchina' ? 'WRChina CN' : 'WR-Meta'))
                        .join(' + ')}
                    </span>
                  ) : (
                    <span>Phân tích trực tiếp từ dữ liệu chiêu &amp; mẹo Riot tiếng Việt</span>
                  )}
                  {matchupBrief.pickRate !== undefined && (
                    <span>· Tỉ lệ gặp kèo: {matchupBrief.pickRate.toFixed(2)}%</span>
                  )}
                </div>
              </div>
            </div>

            <Link
              to={`/tuong/${matchupBrief.championB.id}`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:border-amber-400 hover:text-amber-200"
            >
              <span>Xem tướng {matchupBrief.championB.nameVi}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Mục 2: Cách khắc chế đích danh B + Mẹo vận hành A */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-rose-300">
                <Shield className="h-3.5 w-3.5" />
                <span>Cách khắc chế đích danh {matchupBrief.championB.nameVi}</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-200">
                {matchupBrief.counterTipsAgainstEnemyVi.map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-teal-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Mẹo cầm {matchupBrief.championA.nameVi} thắng kèo</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-200">
                {matchupBrief.allyTipsVi.map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Mục 3: Chiêu nguy hiểm cần né của B ↔ Chiêu đáp trả tốt nhất của A */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-300">
                Chiêu nguy hiểm cần né của {matchupBrief.championB.nameVi}
              </div>
              {matchupBrief.dangerousEnemySkills.map((sk) => (
                <div
                  key={`enemy-sk-${sk.slot}-${sk.nameVi}`}
                  className="rounded-lg border border-slate-800 bg-slate-950/85 p-2"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <span className="rounded bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-black text-rose-200">
                      {slotBadgeText(sk.slot)}
                    </span>
                    <span>{sk.nameVi}</span>
                    <span className="ml-auto text-[10px] text-slate-400">{sk.roleTagVi}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">{sk.reasonVi}</p>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                Chiêu đáp trả tốt nhất của {matchupBrief.championA.nameVi}
              </div>
              {matchupBrief.allyCounterSkills.map((sk) => (
                <div
                  key={`ally-sk-${sk.slot}-${sk.nameVi}`}
                  className="rounded-lg border border-slate-800 bg-slate-950/85 p-2"
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <span className="rounded bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-black text-emerald-200">
                      {slotBadgeText(sk.slot)}
                    </span>
                    <span>{sk.nameVi}</span>
                    <span className="ml-auto text-[10px] text-slate-400">{sk.roleTagVi}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">{sk.reasonVi}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Mục 4: 1–2 món đồ counter nên lên sớm cho riêng kèo A vs B */}
          {matchupBrief.recommendedCounterItems.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Đồ khắc chế nên lên sớm khi {matchupBrief.championA.nameVi} gặp{' '}
                {matchupBrief.championB.nameVi}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {matchupBrief.recommendedCounterItems.map((rec) => (
                  <div
                    key={rec.item.id}
                    className="flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/5 p-2.5"
                  >
                    {rec.item.iconUrl && (
                      <img
                        src={rec.item.iconUrl}
                        alt={rec.item.nameVi}
                        className="h-10 w-10 shrink-0 rounded-lg border border-amber-400/40 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-extrabold text-white">
                          {rec.item.nameVi}
                        </span>
                        <span className="shrink-0 text-[10px] font-bold text-amber-300">
                          {rec.item.cost}g
                        </span>
                      </div>
                      <div className="text-[10px] text-teal-300">{rec.item.statsSummaryVi}</div>
                      <p className="mt-0.5 text-[11px] text-slate-300">{rec.reasonVi}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* THẺ PHỐI HỢP COMBO ĐỒNG MINH A + B (A2)                           */}
      {/* ================================================================ */}
      {synergyBrief && (
        <div className="space-y-3 rounded-2xl border border-sky-400/35 bg-slate-950/95 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2.5">
              <ChampionAvatar champion={synergyBrief.championA} size="sm" />
              <span className="text-xs font-black text-sky-400">+</span>
              <ChampionAvatar champion={synergyBrief.championB} size="sm" />
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-extrabold text-white">
                    {synergyBrief.championA.nameVi} + {synergyBrief.championB.nameVi}
                  </span>
                  <span className="rounded-md border border-sky-400/45 bg-sky-500/15 px-2 py-0.5 text-[11px] font-extrabold text-sky-200">
                    {synergyBrief.tierLabelVi}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  Nguồn: {synergyBrief.sourceLabelVi}
                </div>
              </div>
            </div>

            <Link
              to={`/tuong/${synergyBrief.championB.id}`}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:border-sky-400 hover:text-sky-200"
            >
              <span>Xem tướng {synergyBrief.championB.nameVi}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <p className="rounded-xl border border-sky-500/25 bg-sky-500/10 p-2.5 text-xs font-semibold text-sky-100">
            {synergyBrief.playstyleTipVi}
          </p>

          <div className="space-y-1.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
              Chuỗi phối hợp kỹ năng thật trong giao tranh
            </div>
            <ul className="space-y-1.5 text-xs text-slate-200">
              {synergyBrief.comboStepsVi.map((step, i) => (
                <li
                  key={i}
                  className="rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2"
                >
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
