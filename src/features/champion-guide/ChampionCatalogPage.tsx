import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import type { ChampionRole, DifficultyLevel, LaneId } from '../../core/types/index.ts';
import { normalizeVietnamese } from '../../core/search/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import {
  LANE_MAP_VI,
  LANES_VI,
  ROLE_MAP_VI,
  ROLES_VI,
} from '../../shared/constants-vi.ts';
import { AllLanesIconSvg, LaneIconSvg, RoleIconSvg } from '../../shared/WrMetaIcons.tsx';

interface CatalogChampionEntry {
  id: string;
  enSlug: string;
  nameVi: string;
  titleVi: string;
  avatarUrl: string;
  primaryLanes: LaneId[];
  roles: ChampionRole[];
  difficulty?: DifficultyLevel;
  isComingSoon: boolean;
}

export const ChampionCatalogPage: React.FC = () => {
  const { dictionary, upcomingChampions } = useAppData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const urlLane = searchParams.get('lane') as LaneId | null;
  const [lane, setLane] = useState<LaneId | 'all'>(urlLane ?? 'all');
  const urlRole = searchParams.get('role') as ChampionRole | null;
  const [role, setRole] = useState<ChampionRole | 'all'>(urlRole ?? 'all');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');

  useEffect(() => {
    const r = searchParams.get('role') as ChampionRole | null;
    const l = searchParams.get('lane') as LaneId | null;
    setRole(r ?? 'all');
    setLane(l ?? 'all');
  }, [searchParams]);

  const allChampions = useMemo<CatalogChampionEntry[]>(() => {
    const live: CatalogChampionEntry[] = (dictionary?.champions ?? []).map((c) => ({
      id: c.id,
      enSlug: c.enSlug,
      nameVi: c.nameVi,
      titleVi: c.titleVi,
      avatarUrl: c.avatarUrl,
      primaryLanes: c.primaryLanes,
      roles: c.roles,
      difficulty: c.difficulty,
      isComingSoon: false,
    }));
    const upcoming: CatalogChampionEntry[] = upcomingChampions.map((u) => ({
      id: u.id,
      enSlug: u.enSlug,
      nameVi: u.nameVi,
      titleVi: u.titleVi,
      avatarUrl: u.avatarUrl,
      primaryLanes: u.primaryLanes,
      roles: u.roles,
      isComingSoon: true,
    }));
    return [...live, ...upcoming].sort((a, b) => a.nameVi.localeCompare(b.nameVi, 'vi'));
  }, [dictionary, upcomingChampions]);

  const roleCounts = useMemo(() => {
    const counts: Record<ChampionRole, number> = {
      assassin: 0,
      fighter: 0,
      mage: 0,
      marksman: 0,
      support: 0,
      tank: 0,
    };
    for (const c of allChampions) {
      for (const r of c.roles) counts[r] = (counts[r] ?? 0) + 1;
    }
    return counts;
  }, [allChampions]);

  const laneCounts = useMemo(() => {
    const counts: Record<LaneId, number> = {
      baron: 0,
      jungle: 0,
      mid: 0,
      dragon: 0,
      support: 0,
    };
    for (const c of allChampions) {
      for (const l of c.primaryLanes) counts[l] = (counts[l] ?? 0) + 1;
    }
    return counts;
  }, [allChampions]);

  const filtered = useMemo(() => {
    const normQ = normalizeVietnamese(query).trim();
    return allChampions.filter((c) => {
      if (normQ) {
        const hay = `${normalizeVietnamese(c.nameVi)} ${normalizeVietnamese(c.titleVi)} ${c.id} ${c.enSlug}`;
        if (!hay.includes(normQ)) return false;
      }
      if (lane !== 'all' && !c.primaryLanes.includes(lane)) return false;
      if (role !== 'all' && !c.roles.includes(role)) return false;
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      return true;
    });
  }, [allChampions, query, lane, role, difficulty]);

  const updateFilters = (nextRole: ChampionRole | 'all', nextLane: LaneId | 'all') => {
    setRole(nextRole);
    setLane(nextLane);
    const params: Record<string, string> = {};
    if (nextRole !== 'all') params.role = nextRole;
    if (nextLane !== 'all') params.lane = nextLane;
    setSearchParams(params);
  };

  if (!dictionary) {
    return (
      <div className="rounded border border-[#263036] bg-[#0a0e13] p-6 text-center font-mono text-xs text-[#7f8e95]">
        Đang tải danh sách tướng...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-4 sm:px-5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              01 / DANH SÁCH TƯỚNG TỐC CHIẾN
            </div>
            <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
              Hướng Dẫn Tướng <span className="text-[#1cfb8c]">({allChampions.length})</span>
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Đầy đủ {dictionary.champions.length} tướng đang chơi + {upcomingChampions.length} tướng{' '}
              <span className="text-[#ffbc00]">Sắp Ra Mắt</span> khớp 100% 6 danh mục vai trò WR-Meta.
            </p>
          </div>
          <span className="rounded border border-[#34f5a1]/45 bg-[#34f5a1]/10 px-3 py-1 font-mono text-xs font-bold uppercase text-[#34f5a1]">
            {filtered.length} / {allChampions.length} TƯỚNG
          </span>
        </div>

        {/* Thanh tìm & lọc phong cách WR-Meta Tactical Dark */}
        <div className="space-y-3 bg-[#0a0e13] p-4 sm:p-5">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#1cfb8c]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên tướng (có dấu / không dấu)..."
                className="w-full rounded border border-[#263036] bg-[#0e1214] py-2 pl-9 pr-3 font-mono text-xs text-white placeholder-[#536168] outline-none focus:border-[#1cfb8c]"
              />
            </div>
            <select
              value={role}
              onChange={(e) => updateFilters(e.target.value as ChampionRole | 'all', lane)}
              className="rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono text-xs font-semibold text-white outline-none focus:border-[#1cfb8c]"
            >
              <option value="all">Tất cả vai trò ({allChampions.length})</option>
              {ROLES_VI.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} ({roleCounts[r.id]})
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'all')}
              className="rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono text-xs font-semibold text-white outline-none focus:border-[#1cfb8c]"
            >
              <option value="all">Mọi độ khó</option>
              <option value="easy">Dễ</option>
              <option value="medium">Trung bình</option>
              <option value="hard">Khó</option>
            </select>
          </div>

          {/* 6 Kiểu Tướng (Sát Thủ, Đấu Sĩ, Pháp Sư, Xạ Thủ, Hỗ Trợ, Đỡ Đòn) kèm icon chính gốc WR-Meta */}
          <div className="flex flex-wrap gap-1.5 font-mono">
            <button
              type="button"
              onClick={() => updateFilters('all', lane)}
              className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                role === 'all'
                  ? 'border-[#1cfb8c] bg-[#10291e] text-[#1cfb8c]'
                  : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c]/60 hover:text-white'
              }`}
            >
              <span>Tất cả hệ ({allChampions.length})</span>
            </button>
            {ROLES_VI.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => updateFilters(r.id, lane)}
                className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                  role === r.id
                    ? 'border-[#1cfb8c] bg-[#10291e] text-[#1cfb8c]'
                    : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c]/60 hover:text-white'
                }`}
              >
                <RoleIconSvg role={r.id} className="h-4 w-4 shrink-0" />
                <span>{r.label} ({roleCounts[r.id]})</span>
              </button>
            ))}
          </div>

          {/* 6 Đường kèm icon lane chính gốc 100% WR-Meta */}
          <div className="flex flex-wrap gap-1.5 font-mono">
            <button
              type="button"
              onClick={() => updateFilters(role, 'all')}
              className={`inline-flex items-center gap-2 rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                lane === 'all'
                  ? 'border-[#1cfb8c] bg-[#10291e] text-[#1cfb8c]'
                  : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c]/60 hover:text-white'
              }`}
            >
              <AllLanesIconSvg className="h-4 w-4 shrink-0 text-[#1cfb8c]" />
              <span>Tất cả ({allChampions.length})</span>
            </button>
            {LANES_VI.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => updateFilters(role, l.id)}
                className={`inline-flex items-center gap-2 rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                  lane === l.id
                    ? 'border-[#1cfb8c] bg-[#10291e] text-[#1cfb8c]'
                    : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c]/60 hover:text-white'
                }`}
              >
                <LaneIconSvg lane={l.id} className="h-4 w-4 shrink-0 text-[#1cfb8c]" />
                <span>{l.shortLabel} ({laneCounts[l.id]})</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lưới thẻ chân dung tướng lớn kiểu WR-Meta (144 đang chơi + 30 Sắp ra mắt) */}
      {filtered.length === 0 ? (
        <div className="rounded border border-dashed border-[#263036] bg-[#0e1214] p-8 text-center font-mono text-xs text-[#7f8e95]">
          Không tìm thấy tướng khớp bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {filtered.map((c) => (
            <Link
              key={c.id}
              to={`/tuong/${c.id}`}
              className={`group relative flex flex-col overflow-hidden rounded border bg-[#0e1214] transition hover:border-[#1cfb8c] ${
                c.isComingSoon ? 'border-[#ffbc00]/40' : 'border-[#263036]'
              }`}
            >
              <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#12181b]">
                {c.avatarUrl ? (
                  <img
                    src={c.avatarUrl}
                    alt={c.nameVi}
                    loading="lazy"
                    className={`h-full w-full object-cover object-top transition duration-300 group-hover:scale-105 ${
                      c.isComingSoon ? 'opacity-85' : ''
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-mono text-sm font-black text-[#1cfb8c]">
                    {c.nameVi.slice(0, 2).toUpperCase()}
                  </div>
                )}
                {c.isComingSoon && (
                  <span className="absolute left-1.5 top-1.5 rounded border border-[#ffbc00]/70 bg-[#0c0f10]/90 px-1.5 py-0.5 font-mono text-[8px] font-black uppercase tracking-wider text-[#ffbc00]">
                    SẮP RA MẮT
                  </span>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0c0f10] to-transparent" />
              </div>
              <div className="border-t border-[#263036]/80 bg-[#0c0f10] px-2 py-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate font-mono text-[11px] font-bold uppercase text-white group-hover:text-[#1cfb8c]">
                    {c.nameVi}
                  </span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-[#34f5a1]" />
                </div>
                <div className="truncate font-mono text-[9px] uppercase text-[#1cfb8c]/85">
                  {c.roles.map((r) => ROLE_MAP_VI[r]).join(' · ')}
                </div>
                <div className="truncate font-mono text-[9px] uppercase text-[#7f8e95]">
                  {c.primaryLanes.map((l) => LANE_MAP_VI[l]).join(' · ')}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
