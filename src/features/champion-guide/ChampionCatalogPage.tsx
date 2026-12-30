import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
  const [query, setQuery] = useState('');
  const [lane, setLane] = useState<LaneId | 'all'>('all');
  const [role, setRole] = useState<ChampionRole | 'all'>('all');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');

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
      <div className="rounded-lg border border-white/10 bg-[#0a0e13] p-6 text-center font-mono text-xs text-slate-400">
        Đang tải danh sách tướng...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-white/10 bg-[#0a0e13] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
              WR-META / DANH SÁCH TƯỚNG
            </div>
            <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
              Hướng Dẫn Tướng Tốc Chiến ({dictionary.champions.length})
            </h1>
            <p className="mt-0.5 font-mono text-xs text-slate-400">
              Chọn tướng để mở đầy đủ trang bị, bảng ngọc, kỹ năng, kèo khắc chế, combo và bản vá.
            </p>
          </div>
          <span className="rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-3 py-1 font-mono text-xs font-bold uppercase text-[#34f5a1]">
            {filtered.length} / {dictionary.champions.length} TƯỚNG
          </span>
        </div>

        {/* Thanh tìm & lọc phong cách WR-Meta Tactical Dark */}
        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên tướng (có dấu / không dấu)..."
                className="w-full rounded border border-white/15 bg-[#0e141b] py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-[#34f5a1]"
              />
            </div>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as ChampionRole | 'all')}
              className="rounded border border-white/15 bg-[#0e141b] px-3 py-2 font-mono text-xs font-semibold text-white outline-none focus:border-[#34f5a1]"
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
              className="rounded border border-white/15 bg-[#0e141b] px-3 py-2 font-mono text-xs font-semibold text-white outline-none focus:border-[#34f5a1]"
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
                  ? 'border-[#34f5a1] bg-[#34f5a1] text-slate-950'
                  : 'border-white/15 bg-[#0e141b] text-slate-300 hover:border-[#34f5a1]/60 hover:text-white'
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
                    ? 'border-[#34f5a1] bg-[#34f5a1] text-slate-950'
                    : 'border-white/15 bg-[#0e141b] text-slate-300 hover:border-[#34f5a1]/60 hover:text-white'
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
        <div className="rounded-lg border border-dashed border-white/15 bg-[#0a0e13] p-8 text-center font-mono text-xs text-slate-400">
          Không tìm thấy tướng khớp bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {filtered.map((c) => (
            <Link
              key={c.id}
              to={`/tuong/${c.id}`}
              className="group relative flex flex-col overflow-hidden rounded border border-white/15 bg-[#0e141b] transition hover:border-[#34f5a1]"
            >
              <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#121923]">
                {c.avatarUrl ? (
                  <img
                    src={c.avatarUrl}
                    alt={c.nameVi}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-mono text-sm font-black text-slate-400">
                    {c.nameVi.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#090d12] to-transparent" />
              </div>
              <div className="bg-[#090d12] px-2 py-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate font-mono text-[11px] font-bold uppercase text-slate-100 group-hover:text-[#34f5a1]">
                    {c.nameVi}
                  </span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-[#34f5a1]" />
                </div>
                <div className="truncate font-mono text-[9px] uppercase text-slate-500">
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
