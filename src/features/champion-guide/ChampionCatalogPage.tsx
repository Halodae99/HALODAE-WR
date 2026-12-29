import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import type { ChampionRole, DifficultyLevel, LaneId } from '../../core/types/index.ts';
import { searchChampions } from '../../core/search/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import {
  DIFFICULTY_VI,
  LANE_MAP_VI,
  LANES_VI,
  ROLES_VI,
} from '../../shared/constants-vi.ts';

export const ChampionCatalogPage: React.FC = () => {
  const { dictionary, quickGuides, personalLab } = useAppData();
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
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-400">
        Đang tải kho tướng...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#10182b] via-[#0d1424] to-[#0a101d] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-extrabold text-white sm:text-xl">
              Kho Tướng & Dạy Chơi 30 Giây ({dictionary.champions.length} Tướng)
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Bấm vào bất kỳ tướng nào để mở ngay Cẩm nang làm quen cực dễ hiểu (100% tiếng Việt) và góc phân tích 3 nguồn.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            Phủ 100% tướng Tốc Chiến
          </span>
        </div>
      </div>

      {/* Thanh tìm & lọc */}
      <div className="space-y-2.5 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-3.5">
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="relative sm:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tướng (có dấu / không dấu)..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-amber-400"
            />
          </div>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as ChampionRole | 'all')}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white"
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
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-white"
          >
            <option value="all">Mọi độ khó</option>
            <option value="easy">Dễ làm quen</option>
            <option value="medium">Trung bình</option>
            <option value="hard">Khó làm chủ</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setLane('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
              lane === 'all' ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-slate-300'
            }`}
          >
            Tất cả ({dictionary.champions.length})
          </button>
          {LANES_VI.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setLane(l.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                lane === l.id ? 'bg-amber-400 text-slate-950' : 'bg-slate-900 text-slate-300'
              }`}
            >
              {l.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Lưới tướng */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0e1526] p-8 text-center text-xs text-slate-400">
          Không tìm thấy tướng khớp bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((c) => {
            const diff = DIFFICULTY_VI[c.difficulty];
            const guide = quickGuides?.guides[c.id];
            const edited = Boolean(personalLab.guideOverrides[c.id]);
            return (
              <Link
                key={c.id}
                to={`/tuong/${c.id}`}
                className="group flex flex-col gap-2 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-3 transition hover:border-amber-400/50 hover:bg-[#131d34]"
              >
                <div className="flex items-center gap-2.5">
                  <ChampionAvatar champion={c} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-white group-hover:text-amber-300">
                      {c.nameVi}
                    </div>
                    <div className="truncate text-[10px] text-slate-400">
                      {c.primaryLanes.map((l) => LANE_MAP_VI[l]).join(' · ')}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${diff.color}`}>
                    {diff.label}
                  </span>
                  {guide?.sourceQuality === 'curated' && (
                    <span className="rounded-md bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                      Chi tiết
                    </span>
                  )}
                  {edited && (
                    <span className="rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                      Đã ghi chú
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
