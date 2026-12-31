import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import type { ChampionRole, DifficultyLevel, LaneId } from '../../core/types/index.ts';
import { searchChampions } from '../../core/search/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import {
  LANE_MAP_VI,
  LANES_VI,
  ROLES_VI,
} from '../../shared/constants-vi.ts';

export const ChampionCatalogPage: React.FC = () => {
  const { dictionary } = useAppData();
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
    if (l) setLane(l);
  }, [searchParams]);

  const filtered = useMemo(() => {
    if (!dictionary) return [];
    return searchChampions(dictionary.champions, query).filter((c) => {
      if (lane !== 'all' && !c.primaryLanes.includes(lane)) return false;
      if (role !== 'all' && !c.roles.includes(role)) return false;
      if (difficulty !== 'all' && c.difficulty !== difficulty) return false;
      return true;
    });
  }, [dictionary, query, lane, role, difficulty]);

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
              Hướng Dẫn Tướng <span className="text-[#1cfb8c]">({dictionary.champions.length})</span>
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Chọn tướng để mở đầy đủ trang bị, bảng ngọc, kỹ năng, kèo khắc chế, combo và bản vá.
            </p>
          </div>
          <span className="rounded border border-[#34f5a1]/45 bg-[#34f5a1]/10 px-3 py-1 font-mono text-xs font-bold uppercase text-[#34f5a1]">
            {filtered.length} / {dictionary.champions.length} TƯỚNG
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
              onChange={(e) => {
                const next = e.target.value as ChampionRole | 'all';
                setRole(next);
                if (next === 'all') setSearchParams({});
                else setSearchParams({ role: next });
              }}
              className="rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono text-xs font-semibold text-white outline-none focus:border-[#1cfb8c]"
            >
              <option value="all">Tất cả vai trò</option>
              {ROLES_VI.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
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

          <div className="flex flex-wrap gap-1.5 font-mono">
            <button
              type="button"
              onClick={() => setLane('all')}
              className={`rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                lane === 'all'
                  ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                  : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c]/60 hover:text-white'
              }`}
            >
              Tất cả ({dictionary.champions.length})
            </button>
            {LANES_VI.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLane(l.id)}
                className={`rounded border px-3 py-1.5 text-xs font-bold uppercase transition ${
                  lane === l.id
                    ? 'border-[#1cfb8c] bg-[#1cfb8c] text-[#0c0f10]'
                    : 'border-[#263036] bg-[#0e1214] text-[#c9c9c9] hover:border-[#1cfb8c]/60 hover:text-white'
                }`}
              >
                {l.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lưới thẻ chân dung tướng lớn kiểu WR-Meta */}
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
              className="group relative flex flex-col overflow-hidden rounded border border-[#263036] bg-[#0e1214] transition hover:border-[#1cfb8c]"
            >
              <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#12181b]">
                {c.avatarUrl ? (
                  <img
                    src={c.avatarUrl}
                    alt={c.nameVi}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-mono text-sm font-black text-[#1cfb8c]">
                    {c.nameVi.slice(0, 2).toUpperCase()}
                  </div>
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
