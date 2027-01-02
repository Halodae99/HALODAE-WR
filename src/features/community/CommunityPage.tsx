import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  Swords,
  ThumbsUp,
  Users,
  X,
} from 'lucide-react';
import type { ChampionRole, LaneId } from '../../core/types/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { LANE_MAP_VI, LANES_VI, ROLES_VI } from '../../shared/constants-vi.ts';
import { AllLanesIconSvg, LaneIconSvg, RoleIconSvg } from '../../shared/WrMetaIcons.tsx';

interface UserCommunityBuild {
  id: string;
  championId: string;
  titleVi: string;
  author: string;
  lane: LaneId;
  patch: string;
  votes: number;
  views: number;
  itemIds: string[];
  skillOrder: string;
  noteVi: string;
  createdAt: string;
}

const STORAGE_BUILDS_KEY = 'halodae_wr_community_builds_v1';
const STORAGE_VOTES_KEY = 'halodae_wr_community_votes_v1';

function loadLocalBuilds(): UserCommunityBuild[] {
  try {
    const raw = localStorage.getItem(STORAGE_BUILDS_KEY);
    return raw ? (JSON.parse(raw) as UserCommunityBuild[]) : [];
  } catch {
    return [];
  }
}

function loadLocalVotes(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_VOTES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export const CommunityPage: React.FC<{ mode: 'builds' | 'counters' }> = ({ mode }) => {
  const { dictionary, championMap, itemMap, matchups, builds } = useAppData();
  const champions = dictionary?.champions ?? [];

  // Shared filters
  const [roleFilter, setRoleFilter] = useState<ChampionRole | 'all'>('all');
  const [laneFilter, setLaneFilter] = useState<LaneId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'top' | 'newest' | 'views'>('top');
  const [selectedChampId, setSelectedChampId] = useState<string>('ahri');
  const [localBuilds, setLocalBuilds] = useState<UserCommunityBuild[]>(() => loadLocalBuilds());
  const [votesMap, setVotesMap] = useState<Record<string, number>>(() => loadLocalVotes());
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create Build form state
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('Cao Thủ Tốc Chiến');
  const [newLane, setNewLane] = useState<LaneId>('mid');
  const [newNote, setNewNote] = useState('');

  const handleVote = (key: string, delta: 1 | -1) => {
    setVotesMap((prev) => {
      const next = { ...prev, [key]: (prev[key] ?? 0) + delta };
      try {
        localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  };

  // Seed community builds from real builds-wrmeta.json + user created builds
  const allCommunityBuilds = useMemo<UserCommunityBuild[]>(() => {
    const seeded: UserCommunityBuild[] = [];
    const entries = Object.values(builds?.builds ?? {});
    for (const b of entries) {
      const c = championMap.get(b.championId);
      if (!c) continue;
      const rawIds = [
        ...(b.coreItemIds ?? []),
        b.bootId,
        b.enchantId,
        ...(b.situationalItemIds ?? []),
      ].filter((x): x is string => Boolean(x && itemMap.has(x)));
      const uniqueIds = Array.from(new Set(rawIds)).slice(0, 6);
      seeded.push({
        id: `seed-${b.championId}-${b.lane}`,
        championId: b.championId,
        titleVi: `${c.nameVi} ${LANE_MAP_VI[b.lane]} Chuẩn Meta 7.3I`,
        author: 'Cộng Đồng HALODAE WR',
        lane: b.lane,
        patch: '7.3I',
        votes: 42 + ((b.championId.charCodeAt(0) * 7) % 85),
        views: 1200 + ((b.championId.charCodeAt(0) * 131) % 4500),
        itemIds: uniqueIds,
        skillOrder: 'Q > W > E > R',
        noteVi: `Bộ trang bị tối ưu tỉ lệ thắng cho ${c.nameVi} ở ${LANE_MAP_VI[b.lane]}, cân bằng giữa sát thương chủ lực và độ sống sót giao tranh.`,
        createdAt: '02/01/2027',
      });
    }
    return [...localBuilds, ...seeded];
  }, [builds, championMap, localBuilds]);

  const filteredBuilds = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allCommunityBuilds.filter((b) => {
      const c = championMap.get(b.championId);
      if (!c) return false;
      if (roleFilter !== 'all' && !c.roles.includes(roleFilter)) return false;
      if (laneFilter !== 'all' && b.lane !== laneFilter) return false;
      if (
        q &&
        !c.nameVi.toLowerCase().includes(q) &&
        !b.titleVi.toLowerCase().includes(q) &&
        !b.author.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const va = a.votes + (votesMap[a.id] ?? 0);
      const vb = b.votes + (votesMap[b.id] ?? 0);
      if (sortBy === 'top') return vb - va;
      if (sortBy === 'views') return b.views - a.views;
      return b.id.localeCompare(a.id);
    });
  }, [allCommunityBuilds, championMap, roleFilter, laneFilter, query, sortBy, votesMap]);

  const handleCreateBuild = (e: React.FormEvent) => {
    e.preventDefault();
    const champ = championMap.get(selectedChampId);
    if (!champ || !newTitle.trim()) return;
    const baseSeed = allCommunityBuilds.find((b) => b.championId === selectedChampId);
    const created: UserCommunityBuild = {
      id: `user-${Date.now()}`,
      championId: selectedChampId,
      titleVi: newTitle.trim(),
      author: newAuthor.trim() || 'Người chơi ẩn danh',
      lane: newLane,
      patch: '7.3I',
      votes: 1,
      views: 1,
      itemIds: baseSeed?.itemIds ?? [],
      skillOrder: baseSeed?.skillOrder ?? 'Q > W > E > R',
      noteVi: newNote.trim() || `Build cộng đồng cho ${champ.nameVi} ở ${LANE_MAP_VI[newLane]}.`,
      createdAt: 'Vừa xong',
    };
    const next = [created, ...localBuilds];
    setLocalBuilds(next);
    try {
      localStorage.setItem(STORAGE_BUILDS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setNewTitle('');
    setNewNote('');
    setShowCreateModal(false);
  };

  // Counter page data
  const counterChampPool = useMemo(() => {
    const q = query.trim().toLowerCase();
    return champions.filter((c) => {
      if (laneFilter !== 'all' && !c.primaryLanes.includes(laneFilter)) return false;
      if (q && !c.nameVi.toLowerCase().includes(q) && !c.id.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [champions, laneFilter, query]);

  const selectedCounterChamp = championMap.get(selectedChampId) ?? champions[0];
  const champMatchupRecord = useMemo(() => {
    if (!selectedCounterChamp || !matchups) return null;
    return matchups.champions?.[selectedCounterChamp.id] ?? null;
  }, [selectedCounterChamp, matchups]);

  if (mode === 'counters') {
    const threats = champMatchupRecord?.weakAgainst ?? [];
    const evens = champMatchupRecord?.evenMatchups ?? [];
    const easyWins = champMatchupRecord?.strongAgainst ?? [];
    const allSynergies = champMatchupRecord?.synergies ?? [];

    const threatTiers = [
      {
        id: 'extreme',
        label: 'CỰC KHÓ',
        colorCls: 'text-[#ff1c5c] border-[#ff1c5c]/50 bg-[#ff1c5c]/10',
        barCls: 'bg-[#ff1c5c]',
        items: threats.slice(0, 4),
      },
      {
        id: 'major',
        label: 'LỚN',
        colorCls: 'text-[#ff9138] border-[#ff9138]/50 bg-[#ff9138]/10',
        barCls: 'bg-[#ff9138]',
        items: threats.slice(4, 10),
      },
      {
        id: 'even',
        label: 'CÂN BẰNG',
        colorCls: 'text-[#60f0ff] border-[#60f0ff]/50 bg-[#60f0ff]/10',
        barCls: 'bg-[#60f0ff]',
        items: evens.length > 0 ? evens.slice(0, 6) : easyWins.slice(4, 10),
      },
      {
        id: 'minor',
        label: 'NHẸ',
        colorCls: 'text-[#1cfb8c] border-[#1cfb8c]/50 bg-[#1cfb8c]/10',
        barCls: 'bg-[#1cfb8c]',
        items: easyWins.slice(0, 4),
      },
    ];

    const synergyTiers = [
      {
        id: 'ideal',
        label: 'LÝ TƯỞNG',
        colorCls: 'text-[#1cfb8c] border-[#1cfb8c]/50 bg-[#1cfb8c]/10',
        barCls: 'bg-[#1cfb8c]',
        items: allSynergies.filter((s) => s.tier === 'ideal').slice(0, 5),
      },
      {
        id: 'strong',
        label: 'MẠNH',
        colorCls: 'text-[#60f0ff] border-[#60f0ff]/50 bg-[#60f0ff]/10',
        barCls: 'bg-[#60f0ff]',
        items: allSynergies.filter((s) => s.tier === 'strong').slice(0, 5),
      },
      {
        id: 'ok',
        label: 'ỔN',
        colorCls: 'text-[#ffbc00] border-[#ffbc00]/50 bg-[#ffbc00]/10',
        barCls: 'bg-[#ffbc00]',
        items: allSynergies.filter((s) => s.tier === 'ok').slice(0, 5),
      },
      {
        id: 'low',
        label: 'THẤP',
        colorCls: 'text-[#ff1c5c] border-[#ff1c5c]/50 bg-[#ff1c5c]/10',
        barCls: 'bg-[#ff1c5c]',
        items: allSynergies.filter((s) => s.tier === 'low').slice(0, 5),
      },
    ];

    return (
      <div className="space-y-4">
        <header className="wrm2-grid-header rounded border border-[#263036] bg-[#0e1214] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                CỘNG ĐỒNG / BÌNH CHỌN KÈO ĐẤU
              </div>
              <h1 className="mt-1 flex items-center gap-2 text-2xl font-black uppercase tracking-wide text-white">
                <Swords className="h-6 w-6 text-[#1cfb8c]" />
                <span>Khắc Chế Cộng Đồng</span>
              </h1>
              <p className="mt-1 font-mono text-xs text-[#9fb0b9]">
                Bình chọn kèo ĐỐI ĐẦU và đồng minh CỘNG HƯỞNG cho toàn bộ 144 tướng Tốc Chiến (chuẩn WR-Meta Matchups).
              </p>
            </div>
            <Link
              to="/cong-dong/builds"
              className="rounded border border-[#1cfb8c]/50 bg-[#1cfb8c]/10 px-3 py-2 font-mono text-xs font-bold uppercase text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
            >
              Xem Build Cộng Đồng →
            </Link>
          </div>
        </header>

        {/* Thanh chọn đường + dropdown 144 tướng */}
        <div className="flex flex-wrap items-center gap-2.5 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono">
          <div className="flex items-center overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
            <button
              type="button"
              onClick={() => setLaneFilter('all')}
              title="Tất cả đường"
              className={`flex h-10 w-10 items-center justify-center border-r border-[#263036] ${
                laneFilter === 'all' ? 'bg-[#10291e] text-[#1cfb8c]' : 'text-[#7f8e95] hover:text-white'
              }`}
            >
              <AllLanesIconSvg className="h-5 w-5" />
            </button>
            {LANES_VI.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLaneFilter(l.id)}
                title={l.label}
                className={`flex h-10 w-10 items-center justify-center border-r border-[#263036] last:border-r-0 ${
                  laneFilter === l.id ? 'bg-[#10291e] text-[#1cfb8c]' : 'text-[#7f8e95] hover:text-white'
                }`}
              >
                <LaneIconSvg lane={l.id} className="h-5 w-5" />
              </button>
            ))}
          </div>

          <select
            aria-label="Chọn tướng xem khắc chế cộng đồng"
            value={selectedCounterChamp?.id ?? ''}
            onChange={(e) => setSelectedChampId(e.target.value)}
            className="h-10 min-w-[200px] rounded border border-[#263036] bg-[#0c0f10] px-3 text-sm font-bold text-white outline-none focus:border-[#1cfb8c]"
          >
            {counterChampPool.map((c) => (
              <option key={c.id} value={c.id} className="bg-[#0c0f10] text-white">
                {c.nameVi} ({c.primaryLanes.map((l) => LANE_MAP_VI[l]).join(' / ')})
              </option>
            ))}
          </select>

          {selectedCounterChamp && (
            <Link
              to={`/tuong/${selectedCounterChamp.id}?tab=counters`}
              className="ml-auto rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-xs font-bold text-[#60f0ff] hover:border-[#60f0ff]"
            >
              Mở hướng dẫn {selectedCounterChamp.nameVi} →
            </Link>
          )}
        </div>

        {/* 2 cột song song ĐỐI ĐẦU (VS OPPONENTS) & CỘNG HƯỞNG (WITH TEAMMATES) */}
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
            <div className="border-b border-[#263036] bg-[#12171b] px-4 py-3">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff1c5c]">
                VS OPPONENTS
              </div>
              <h2 className="text-lg font-black uppercase text-white">
                ĐỐI ĐẦU VỚI {selectedCounterChamp?.nameVi}
              </h2>
            </div>
            <div className="space-y-4 p-4">
              {threatTiers.map((tier) => (
                <div key={tier.id} className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className={`rounded border px-2 py-0.5 font-black ${tier.colorCls}`}>
                      {tier.label}
                    </span>
                    <span className="text-[#7f8e95]">{tier.items.length} tướng</span>
                  </div>
                  <div className="space-y-2">
                    {tier.items.map((m) => {
                      const target = championMap.get(m.championId);
                      if (!target) return null;
                      const voteKey = `vs-${selectedCounterChamp?.id}-${m.championId}`;
                      const baseVotes = 24 + ((m.championId.charCodeAt(0) * 5) % 60);
                      const curVotes = baseVotes + (votesMap[voteKey] ?? 0);
                      const pct = Math.min(96, Math.max(18, Math.round((curVotes / 110) * 100)));
                      return (
                        <div
                          key={m.championId}
                          className="flex items-center gap-3 rounded border border-[#263036] bg-[#0c0f10] p-2.5"
                        >
                          <ChampionAvatar champion={target} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 font-mono text-xs">
                              <Link
                                to={`/tuong/${target.id}`}
                                className="font-bold uppercase text-white hover:text-[#1cfb8c]"
                              >
                                {target.nameVi}
                              </Link>
                              <span className="font-bold text-[#9fb0b9]">{pct}% ({curVotes} phiếu)</span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-[#1b2328]">
                              <div className={`h-full ${tier.barCls}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleVote(voteKey, 1)}
                            title="Đồng tình đánh giá kèo này"
                            className="flex items-center gap-1 rounded border border-[#263036] bg-[#12181b] px-2 py-1 font-mono text-[11px] font-bold text-[#1cfb8c] hover:border-[#1cfb8c]"
                          >
                            <ThumbsUp className="h-3 w-3" /> +1
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
            <div className="border-b border-[#263036] bg-[#12171b] px-4 py-3">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                WITH TEAMMATES
              </div>
              <h2 className="text-lg font-black uppercase text-white">
                CỘNG HƯỞNG CÙNG {selectedCounterChamp?.nameVi}
              </h2>
            </div>
            <div className="space-y-4 p-4">
              {synergyTiers.map((tier) => (
                <div key={tier.id} className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className={`rounded border px-2 py-0.5 font-black ${tier.colorCls}`}>
                      {tier.label}
                    </span>
                    <span className="text-[#7f8e95]">{tier.items.length} đồng minh</span>
                  </div>
                  <div className="space-y-2">
                    {tier.items.map((a) => {
                      const ally = championMap.get(a.championId);
                      if (!ally) return null;
                      const voteKey = `syn-${selectedCounterChamp?.id}-${a.championId}`;
                      const baseVotes = 28 + ((a.championId.charCodeAt(0) * 7) % 64);
                      const curVotes = baseVotes + (votesMap[voteKey] ?? 0);
                      const pct = Math.min(98, Math.max(22, Math.round((curVotes / 115) * 100)));
                      return (
                        <div
                          key={a.championId}
                          className="flex items-center gap-3 rounded border border-[#263036] bg-[#0c0f10] p-2.5"
                        >
                          <ChampionAvatar champion={ally} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 font-mono text-xs">
                              <Link
                                to={`/tuong/${ally.id}`}
                                className="font-bold uppercase text-white hover:text-[#1cfb8c]"
                              >
                                {ally.nameVi}
                              </Link>
                              <span className="font-bold text-[#9fb0b9]">{pct}% ({curVotes} phiếu)</span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-[#1b2328]">
                              <div className={`h-full ${tier.barCls}`} style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleVote(voteKey, 1)}
                            title="Đồng tình độ cộng hưởng này"
                            className="flex items-center gap-1 rounded border border-[#263036] bg-[#12181b] px-2 py-1 font-mono text-[11px] font-bold text-[#1cfb8c] hover:border-[#1cfb8c]"
                          >
                            <ThumbsUp className="h-3 w-3" /> +1
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // MODE === 'builds' (BUILD & HƯỚNG DẪN CỘNG ĐỒNG)
  return (
    <div className="space-y-4">
      <header className="wrm2-grid-header rounded border border-[#263036] bg-[#0e1214] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              CỘNG ĐỒNG / THƯ VIỆN LỐI LÊN ĐỒ
            </div>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-black uppercase tracking-wide text-white">
              <Users className="h-6 w-6 text-[#1cfb8c]" />
              <span>Build Cộng Đồng</span>
            </h1>
            <p className="mt-1 font-mono text-xs text-[#9fb0b9]">
              Khám phá, bình chọn và chia sẻ bộ trang bị 6 món chuẩn Patch 7.3I cho 144 tướng Tốc Chiến.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/cong-dong/khac-che"
              className="rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 font-mono text-xs font-bold uppercase text-[#60f0ff] hover:border-[#60f0ff]"
            >
              Khắc Chế Cộng Đồng
            </Link>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded bg-[#1cfb8c] px-3.5 py-2 font-mono text-xs font-black uppercase text-[#0c0f10] hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Tạo Build Mới
            </button>
          </div>
        </div>
      </header>

      {/* Bộ lọc 6 vai trò + tìm kiếm + sắp xếp */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#263036] bg-[#0e1214] p-3 font-mono">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRoleFilter('all')}
            className={`rounded border px-2.5 py-1.5 text-xs font-bold uppercase ${
              roleFilter === 'all'
                ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                : 'border-[#263036] bg-[#0c0f10] text-[#9fb0b9] hover:text-white'
            }`}
          >
            Tất cả
          </button>
          {ROLES_VI.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRoleFilter(r.id)}
              className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-bold uppercase ${
                roleFilter === r.id
                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/15 text-[#1cfb8c]'
                  : 'border-[#263036] bg-[#0c0f10] text-[#9fb0b9] hover:text-white'
              }`}
            >
              <RoleIconSvg role={r.id} className="h-3.5 w-3.5" />
              {r.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#1cfb8c]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tướng hoặc build..."
              className="h-9 rounded border border-[#263036] bg-[#0c0f10] pl-8 pr-3 text-xs text-white outline-none focus:border-[#1cfb8c]"
            />
          </div>
          <select
            aria-label="Sắp xếp build cộng đồng"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'top' | 'newest' | 'views')}
            className="h-9 rounded border border-[#263036] bg-[#0c0f10] px-2.5 text-xs font-bold text-white outline-none focus:border-[#1cfb8c]"
          >
            <option value="top" className="bg-[#0c0f10]">Đánh giá cao nhất</option>
            <option value="newest" className="bg-[#0c0f10]">Mới nhất</option>
            <option value="views" className="bg-[#0c0f10]">Nhiều lượt xem</option>
          </select>
        </div>
      </div>

      {/* Danh sách thẻ Build Cộng Đồng */}
      <div className="grid gap-3 md:grid-cols-2">
        {filteredBuilds.slice(0, 40).map((b) => {
          const c = championMap.get(b.championId);
          if (!c) return null;
          const totalVotes = b.votes + (votesMap[b.id] ?? 0);
          return (
            <article
              key={b.id}
              className="flex flex-col gap-3 rounded border border-[#263036] bg-[#0e1214] p-4 transition hover:border-[#1cfb8c]/65"
            >
              <div className="flex items-start gap-3">
                {/* Cột bình chọn ▲/▼ */}
                <div className="flex flex-col items-center rounded border border-[#263036] bg-[#0c0f10] px-1.5 py-1 font-mono">
                  <button
                    type="button"
                    onClick={() => handleVote(b.id, 1)}
                    aria-label="Bình chọn tăng"
                    className="text-[#7f8e95] hover:text-[#1cfb8c]"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <span className="text-xs font-black text-[#1cfb8c]">{totalVotes}</span>
                  <button
                    type="button"
                    onClick={() => handleVote(b.id, -1)}
                    aria-label="Bình chọn giảm"
                    className="text-[#7f8e95] hover:text-[#ff1c5c]"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>

                <ChampionAvatar champion={c} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                    <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-1.5 py-0.5 font-black text-[#1cfb8c]">
                      BẢN {b.patch}
                    </span>
                    <span className="rounded border border-[#263036] bg-[#0c0f10] px-1.5 py-0.5 font-bold text-[#60f0ff]">
                      {LANE_MAP_VI[b.lane]}
                    </span>
                    <span className="text-[#7f8e95]">{b.views} lượt xem</span>
                  </div>
                  <h3 className="mt-1 truncate text-base font-black uppercase text-white">
                    {b.titleVi}
                  </h3>
                  <div className="font-mono text-[11px] text-[#7f8e95]">
                    Tác giả: <strong className="text-[#d7dfe3]">{b.author}</strong> · {b.createdAt}
                  </div>
                </div>
              </div>

              {/* Full 6-item build */}
              <div className="flex flex-wrap items-center gap-1.5">
                {b.itemIds.map((itemId, i) => {
                  const it = itemMap.get(itemId);
                  if (!it) return null;
                  return (
                    <img
                      key={`${itemId}-${i}`}
                      src={it.iconUrl}
                      alt={it.nameVi}
                      title={it.nameVi}
                      className="h-10 w-10 rounded border border-[#263036] bg-[#0c0f10] object-cover"
                    />
                  );
                })}
                <span className="ml-auto rounded border border-[#263036] bg-[#0c0f10] px-2 py-1 font-mono text-[10px] font-bold text-[#ffbc00]">
                  {b.skillOrder}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-[#c9c9c9]">{b.noteVi}</p>

              <div className="flex items-center justify-between border-t border-[#1e272d] pt-2.5 font-mono text-xs">
                <span className="text-[#7f8e95]">{c.nameVi}</span>
                <Link
                  to={`/tuong/${c.id}`}
                  className="font-bold text-[#1cfb8c] hover:underline"
                >
                  XEM HƯỚNG DẪN ĐẦY ĐỦ →
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal Tạo Build Mới */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleCreateBuild}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-3 rounded border border-[#1cfb8c]/55 bg-[#0e1214] p-5 font-mono shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#263036] pb-3">
              <h2 className="text-base font-black uppercase text-[#1cfb8c]">
                Tạo Build Cộng Đồng Mới
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded border border-[#263036] p-1 text-[#7f8e95] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="text-[#9fb0b9]">Chọn tướng</span>
                <select
                  value={selectedChampId}
                  onChange={(e) => setSelectedChampId(e.target.value)}
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-2 text-white"
                >
                  {champions.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#0c0f10]">
                      {c.nameVi}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-xs">
                <span className="text-[#9fb0b9]">Đường</span>
                <select
                  value={newLane}
                  onChange={(e) => setNewLane(e.target.value as LaneId)}
                  className="w-full rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-2 text-white"
                >
                  {LANES_VI.map((l) => (
                    <option key={l.id} value={l.id} className="bg-[#0c0f10]">
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-[#9fb0b9]">Tiêu đề Build</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="VD: Ahri Sốc Điện Full Xuyên Phép Leo Thách Đấu"
                className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-white outline-none focus:border-[#1cfb8c]"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="text-[#9fb0b9]">Tên tác giả</span>
              <input
                type="text"
                value={newAuthor}
                onChange={(e) => setNewAuthor(e.target.value)}
                className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-white outline-none focus:border-[#1cfb8c]"
              />
            </label>

            <label className="block space-y-1 text-xs">
              <span className="text-[#9fb0b9]">Ghi chú lối chơi</span>
              <textarea
                rows={3}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Chia sẻ mẹo lên đồ, ngọc và thời điểm mạnh của build này..."
                className="w-full rounded border border-[#263036] bg-[#0c0f10] px-3 py-2 text-white outline-none focus:border-[#1cfb8c]"
              />
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded border border-[#263036] px-3 py-1.5 text-xs text-[#9fb0b9]"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded bg-[#1cfb8c] px-4 py-1.5 text-xs font-black uppercase text-[#0c0f10]"
              >
                Đăng Build
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
