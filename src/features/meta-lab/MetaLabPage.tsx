import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookMarked,
  Compass,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type {
  LaneId,
  PersonalPlaybook,
  PlaystyleTrack,
  RankTierId,
} from '../../core/types/index.ts';
import {
  findHiddenGems,
  findOffRolePicks,
  findRisingTrends,
  queryStandardMeta,
} from '../../core/meta-engine/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import {
  LANE_MAP_VI,
  LANES_VI,
  PLAYSTYLE_TRACK_VI,
  RANK_TIERS_VI,
  TIER_COLORS,
} from '../../shared/constants-vi.ts';

type MetaSection = 'standard_meta' | 'off_meta' | 'notebook';
type OffMetaSub = 'hidden_gems' | 'off_role' | 'rising';

export const MetaLabPage: React.FC = () => {
  const {
    dictionary,
    metaCn,
    championMap,
    itemMap,
    personalLab,
    upsertPlaybook,
    removePlaybook,
  } = useAppData();

  const [section, setSection] = useState<MetaSection>('standard_meta');
  const [offMetaSub, setOffMetaSub] = useState<OffMetaSub>('hidden_gems');
  const [lane, setLane] = useState<LaneId | 'all'>('all');
  const [rankTier, setRankTier] = useState<RankTierId>('diamond_plus');
  const [sortBy, setSortBy] = useState<'strengthScore' | 'winRate' | 'pickRate' | 'banRate'>(
    'strengthScore',
  );

  // Ngưỡng tùy chỉnh Ngọc thô ẩn giấu
  const [minWinRate, setMinWinRate] = useState(51.5);
  const [maxPickRate, setMaxPickRate] = useState(4.0);

  // Bộ lọc & Form Sổ tay giáo án cá nhân
  const [notebookFilter, setNotebookFilter] = useState<'all' | PlaystyleTrack>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formChampId, setFormChampId] = useState('malphite');
  const [formTitle, setFormTitle] = useState('');
  const [formTrack, setFormTrack] = useState<PlaystyleTrack>('off_meta_viable');
  const [formLane, setFormLane] = useState<LaneId>('mid');
  const [formItemIds, setFormItemIds] = useState<string[]>([]);
  const [formNotes, setFormNotes] = useState('');

  const standardResult = useMemo(() => {
    if (!dictionary || !metaCn) return null;
    return queryStandardMeta(dictionary.champions, metaCn, {
      lane,
      rankTier,
      sortBy,
    });
  }, [dictionary, metaCn, lane, rankTier, sortBy]);

  const offMetaResult = useMemo(() => {
    if (!dictionary || !metaCn) return null;
    if (offMetaSub === 'hidden_gems') {
      return findHiddenGems(dictionary.champions, metaCn, {
        lane,
        rankTier,
        minWinRate,
        maxPickRate,
      });
    }
    if (offMetaSub === 'off_role') {
      return findOffRolePicks(dictionary.champions, metaCn, rankTier, 50.0);
    }
    return findRisingTrends(dictionary.champions, metaCn, rankTier, lane);
  }, [dictionary, metaCn, offMetaSub, lane, rankTier, minWinRate, maxPickRate]);

  if (!dictionary || !metaCn) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-400">
        Đang tải dữ liệu thống kê Meta...
      </div>
    );
  }

  const completedItems = dictionary.items.filter((i) => i.category === 'completed');

  const handleSavePlaybook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const now = new Date().toISOString();
    const pb: PersonalPlaybook = {
      id: `pb-${Date.now()}`,
      championId: formChampId,
      titleVi: formTitle.trim(),
      playstyleTrack: formTrack,
      lane: formLane,
      itemIds: formItemIds,
      tagsVi: [
        formTrack === 'off_meta_viable' ? 'Hay Nhưng Độc Lạ' : 'Chuẩn Meta',
        'Giáo án cá nhân',
      ],
      notesVi: formNotes.trim(),
      createdAt: now,
      updatedAt: now,
    };
    upsertPlaybook(pb);
    setFormTitle('');
    setFormItemIds([]);
    setFormNotes('');
    setShowCreateForm(false);
  };

  const filteredPlaybooks = personalLab.playbooks.filter((p) =>
    notebookFilter === 'all' ? true : p.playstyleTrack === notebookFilter,
  );

  return (
    <div className="space-y-4">
      {/* Header 2 Nhánh + Sổ Tay */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#10182b] via-[#0d1424] to-[#0a101d] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-white sm:text-xl">
              Phòng Nghiên Cứu Sâu: Chuẩn Meta & Hay Nhưng Độc Lạ
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Dữ liệu máy chủ Trung Quốc ngày {metaCn.latestDate} (Bản {metaCn.patch}) — đối chiếu 2 nhánh lối chơi tách biệt.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 p-1">
            <button
              type="button"
              onClick={() => setSection('standard_meta')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                section === 'standard_meta'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Chuẩn Meta</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('off_meta')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                section === 'off_meta'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Hay & Độc Lạ</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('notebook')}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                section === 'notebook'
                  ? 'bg-indigo-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span>Sổ Tay ({personalLab.playbooks.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bộ lọc Đường & Bậc Rank dùng chung cho Nhánh 1 & 2 */}
      {section !== 'notebook' && (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setLane('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                lane === 'all'
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:text-white'
              }`}
            >
              Tất cả đường
            </button>
            {LANES_VI.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLane(l.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  lane === l.id
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-900 text-slate-300 hover:text-white'
                }`}
              >
                {l.shortLabel}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={rankTier}
              onChange={(e) => setRankTier(e.target.value as RankTierId)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-amber-400"
            >
              {RANK_TIERS_VI.map((t) => (
                <option key={t.id} value={t.id}>
                  Bậc {t.label}
                </option>
              ))}
            </select>
            {section === 'standard_meta' && (
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'strengthScore' | 'winRate' | 'pickRate' | 'banRate',
                  )
                }
                className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-amber-400"
              >
                <option value="strengthScore">Sắp xếp: Điểm Meta</option>
                <option value="winRate">Sắp xếp: Tỉ lệ thắng</option>
                <option value="pickRate">Sắp xếp: Tỉ lệ chọn</option>
                <option value="banRate">Sắp xếp: Tỉ lệ cấm</option>
              </select>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* NHÁNH 1: CHUẨN META (CHƠI HAY LEO RANK)                   */}
      {/* ========================================================= */}
      {section === 'standard_meta' && standardResult && (
        <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0e1526]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-3 py-3">#</th>
                  <th className="px-3 py-3">Tướng</th>
                  <th className="px-3 py-3">Đường</th>
                  <th className="px-3 py-3">Hạng</th>
                  <th className="px-3 py-3">Tỉ lệ thắng</th>
                  <th className="px-3 py-3">Tỉ lệ chọn</th>
                  <th className="hidden px-3 py-3 sm:table-cell">Tỉ lệ cấm</th>
                  <th className="px-3 py-3 text-right">Nghiên cứu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {standardResult.rows.slice(0, 50).map((row, idx) => (
                  <tr
                    key={`${row.champion.id}-${row.stat.lane}`}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-2.5">
                      <Link
                        to={`/tuong/${row.champion.id}`}
                        className="flex items-center gap-2.5"
                      >
                        <ChampionAvatar champion={row.champion} size="sm" />
                        <div>
                          <div className="font-bold text-white hover:text-amber-300">
                            {row.champion.nameVi}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {row.champion.titleVi}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-300">
                      {LANE_MAP_VI[row.stat.lane]}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block rounded-lg border px-2 py-0.5 text-xs font-extrabold ${
                          TIER_COLORS[row.stat.tier]
                        }`}
                      >
                        {row.stat.tier}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`font-bold ${
                          row.stat.winRate >= 52
                            ? 'text-emerald-300'
                            : row.stat.winRate < 49
                              ? 'text-rose-300'
                              : 'text-slate-100'
                        }`}
                      >
                        {row.stat.winRate.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-300">{row.stat.pickRate.toFixed(2)}%</td>
                    <td className="hidden px-3 py-2.5 text-slate-400 sm:table-cell">
                      {row.stat.banRate.toFixed(2)}%
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        to={`/tuong/${row.champion.id}?tab=deep`}
                        className="inline-block rounded-lg border border-teal-400/35 bg-teal-500/10 px-2.5 py-1 text-xs font-semibold text-teal-200 hover:bg-teal-500/20"
                      >
                        Soi 3 nguồn
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* NHÁNH 2: HAY NHƯNG ĐỘC LẠ (OFF-META HIỆU QUẢ)             */}
      {/* ========================================================= */}
      {section === 'off_meta' && offMetaResult && (
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setOffMetaSub('hidden_gems')}
              className={`flex items-center gap-2 rounded-2xl border p-3 text-left transition ${
                offMetaSub === 'hidden_gems'
                  ? 'border-amber-400/60 bg-amber-400/15 text-amber-100'
                  : 'border-slate-800 bg-[#0e1526] text-slate-300 hover:border-slate-600'
              }`}
            >
              <Sparkles className="h-5 w-5 shrink-0 text-amber-400" />
              <div>
                <div className="text-xs font-extrabold">Ngọc Thô Ẩn Giấu</div>
                <div className="text-[11px] text-slate-400">Ít người chơi nhưng tỉ lệ thắng cao</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOffMetaSub('off_role')}
              className={`flex items-center gap-2 rounded-2xl border p-3 text-left transition ${
                offMetaSub === 'off_role'
                  ? 'border-amber-400/60 bg-amber-400/15 text-amber-100'
                  : 'border-slate-800 bg-[#0e1526] text-slate-300 hover:border-slate-600'
              }`}
            >
              <Compass className="h-5 w-5 shrink-0 text-teal-400" />
              <div>
                <div className="text-xs font-extrabold">Đi Trái Đường Hiệu Quả</div>
                <div className="text-[11px] text-slate-400">Mang sang đường lạ nhưng đánh vẫn hay</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setOffMetaSub('rising')}
              className={`flex items-center gap-2 rounded-2xl border p-3 text-left transition ${
                offMetaSub === 'rising'
                  ? 'border-amber-400/60 bg-amber-400/15 text-amber-100'
                  : 'border-slate-800 bg-[#0e1526] text-slate-300 hover:border-slate-600'
              }`}
            >
              <TrendingUp className="h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <div className="text-xs font-extrabold">Đang Bùng Nổ (Trend Mới)</div>
                <div className="text-[11px] text-slate-400">Tỉ lệ thắng đang vọt lên gần đây</div>
              </div>
            </button>
          </div>

          {offMetaSub === 'hidden_gems' && (
            <div className="grid gap-3 rounded-2xl border border-slate-800 bg-[#0e1526] p-3.5 sm:grid-cols-2">
              <label className="text-xs text-slate-300">
                <div className="mb-1 flex justify-between">
                  <span>Tỉ lệ thắng tối thiểu:</span>
                  <strong className="text-emerald-300">{minWinRate.toFixed(1)}%</strong>
                </div>
                <input
                  type="range"
                  min={49}
                  max={60}
                  step={0.5}
                  value={minWinRate}
                  onChange={(e) => setMinWinRate(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>
              <label className="text-xs text-slate-300">
                <div className="mb-1 flex justify-between">
                  <span>Tỉ lệ chọn tối đa (càng thấp càng độc lạ):</span>
                  <strong className="text-amber-300">{maxPickRate.toFixed(1)}%</strong>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={maxPickRate}
                  onChange={(e) => setMaxPickRate(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </label>
            </div>
          )}

          {offMetaResult.isEmpty ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0e1526] p-8 text-center">
              <p className="text-sm text-slate-300">{offMetaResult.emptyMessageVi}</p>
              <button
                type="button"
                onClick={() => {
                  setMinWinRate(51.5);
                  setMaxPickRate(4.0);
                  setLane('all');
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại ngưỡng mặc định
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {offMetaResult.rows.slice(0, 24).map((row) => (
                <Link
                  key={`${row.champion.id}-${row.stat.lane}`}
                  to={`/tuong/${row.champion.id}?tab=deep`}
                  className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-[#0e1526] p-3.5 transition hover:border-amber-400/55"
                >
                  <ChampionAvatar champion={row.champion} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-white">
                        {row.champion.nameVi}
                      </span>
                      <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-xs font-extrabold text-emerald-300">
                        {row.stat.winRate.toFixed(1)}% WR
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {LANE_MAP_VI[row.stat.lane]} · Chọn {row.stat.pickRate.toFixed(2)}%
                      {row.trendDeltaWinRate !== 0 && (
                        <span
                          className={`ml-1.5 font-semibold ${
                            row.trendDeltaWinRate > 0 ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          ({row.trendDeltaWinRate > 0 ? '+' : ''}
                          {row.trendDeltaWinRate}%)
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {row.badgesVi.map((b, i) => (
                        <span
                          key={i}
                          className="rounded-md border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* SỔ TAY GIÁO ÁN CÁ NHÂN (CHUẨN META & HAY NHƯNG ĐỘC LẠ)    */}
      {/* ========================================================= */}
      {section === 'notebook' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tất cả giáo án' },
                  { id: 'standard_meta', label: 'Chuẩn Meta' },
                  { id: 'off_meta_viable', label: 'Hay Nhưng Độc Lạ' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setNotebookFilter(f.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    notebookFilter === f.id
                      ? 'bg-indigo-400 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              <Plus className="h-4 w-4" />
              {showCreateForm ? 'Đóng form' : 'Tạo giáo án mới'}
            </button>
          </div>

          {showCreateForm && (
            <form
              onSubmit={handleSavePlaybook}
              className="space-y-3 rounded-2xl border border-amber-400/35 bg-[#0f172a] p-4"
            >
              <h3 className="text-sm font-bold text-amber-200">
                Lưu giáo án riêng (không bao giờ bị mất khi đồng bộ 3 nguồn)
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-xs text-slate-300">
                  <span className="mb-1 block font-semibold">Tướng</span>
                  <select
                    value={formChampId}
                    onChange={(e) => setFormChampId(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    {dictionary.champions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nameVi}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-slate-300">
                  <span className="mb-1 block font-semibold">Thuộc nhánh lối chơi</span>
                  <select
                    value={formTrack}
                    onChange={(e) => setFormTrack(e.target.value as PlaystyleTrack)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="off_meta_viable">Hay Nhưng Độc Lạ</option>
                    <option value="standard_meta">Chuẩn Meta (Leo Rank)</option>
                  </select>
                </label>
                <label className="text-xs text-slate-300">
                  <span className="mb-1 block font-semibold">Đường đi</span>
                  <select
                    value={formLane}
                    onChange={(e) => setFormLane(e.target.value as LaneId)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  >
                    {LANES_VI.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-slate-300">
                  <span className="mb-1 block font-semibold">Tên giáo án</span>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="VD: Malphite Giữa Sốc Phép"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </label>
              </div>

              <div>
                <div className="mb-1 text-xs font-semibold text-slate-300">
                  Chọn nhanh bộ trang bị cốt lõi ({formItemIds.length}/5)
                </div>
                <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-slate-800 bg-slate-950 p-2">
                  {completedItems.map((it) => {
                    const selected = formItemIds.includes(it.id);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() =>
                          setFormItemIds((prev) =>
                            selected
                              ? prev.filter((x) => x !== it.id)
                              : prev.length < 5
                                ? [...prev, it.id]
                                : prev,
                          )
                        }
                        className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                          selected
                            ? 'border-amber-400 bg-amber-400/20 text-amber-100'
                            : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        {it.nameVi}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block text-xs text-slate-300">
                <span className="mb-1 block font-semibold">
                  Lý do mạnh & Điều kiện mang ra đánh
                </span>
                <textarea
                  rows={3}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Ghi chú kèo thuận lợi, ngưỡng sức mạnh, mẹo combo..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
                />
              </label>

              <button
                type="submit"
                className="rounded-xl bg-teal-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-teal-300"
              >
                Lưu vào Sổ Tay Cá Nhân
              </button>
            </form>
          )}

          {filteredPlaybooks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-700 bg-[#0e1526] p-8 text-center text-xs text-slate-400">
              Chưa có giáo án nào trong mục này — bạn có thể bấm "Tạo giáo án mới" hoặc lưu trực tiếp từ mục Random!
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredPlaybooks.map((pb) => {
                const champ = championMap.get(pb.championId);
                const trackStyle = PLAYSTYLE_TRACK_VI[pb.playstyleTrack];
                return (
                  <div
                    key={pb.id}
                    className="rounded-2xl border border-slate-800 bg-[#0e1526] p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {champ && <ChampionAvatar champion={champ} size="sm" />}
                        <div>
                          <div className="text-sm font-bold text-white">{pb.titleVi}</div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className={`rounded-md border px-1.5 py-0.5 font-semibold ${trackStyle.color}`}>
                              {trackStyle.label}
                            </span>
                            <span className="text-slate-400">{LANE_MAP_VI[pb.lane]}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removePlaybook(pb.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400"
                        title="Xóa giáo án"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {pb.itemIds.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {pb.itemIds.map((id) => (
                          <span
                            key={id}
                            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-amber-200"
                          >
                            {itemMap.get(id)?.nameVi ?? id}
                          </span>
                        ))}
                      </div>
                    )}
                    {pb.notesVi && (
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">{pb.notesVi}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
