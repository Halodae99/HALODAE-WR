import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Edit3,
  ExternalLink,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Swords,
} from 'lucide-react';
import { mergeQuickGuideWithOverride } from '../../core/guide-engine/index.ts';
import { buildChampionTwoTrackComparison } from '../../core/meta-engine/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { ChampionMatchupsPanel } from './ChampionMatchupsPanel.tsx';
import { ChampionFullStatsPanel } from './ChampionFullStatsPanel.tsx';
import {
  DIFFICULTY_VI,
  LANE_MAP_VI,
  ROLE_MAP_VI,
  SKILL_TAG_COLORS,
  TIER_COLORS,
} from '../../shared/constants-vi.ts';

export const ChampionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    championMap,
    itemMap,
    runeMap,
    spellMap,
    metaCn,
    builds,
    mechanics,
    quickGuides,
    personalLab,
    setActiveMatchChampionId,
    upsertGuideOverride,
    restoreOriginalGuide,
    upsertPlaybook,
  } = useAppData();

  const activeTier = searchParams.get('tab') === 'deep' ? 'deep' : 'quick';
  const champion = id ? championMap.get(id) : undefined;
  const baseGuide = id ? quickGuides?.guides[id] : undefined;
  const override = id ? personalLab.guideOverrides[id] : undefined;

  const resolvedGuide = useMemo(() => {
    if (!baseGuide) return null;
    return mergeQuickGuideWithOverride(baseGuide, override);
  }, [baseGuide, override]);

  const comparison = useMemo(() => {
    if (!champion || !metaCn || !builds || !mechanics) return null;
    return buildChampionTwoTrackComparison({
      champion,
      metaCn,
      builds,
      mechanics,
      personalPlaybooks: personalLab.playbooks,
    });
  }, [champion, metaCn, builds, mechanics, personalLab.playbooks]);

  const [editing, setEditing] = useState(false);
  const [draftSummary, setDraftSummary] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [quickOffTitle, setQuickOffTitle] = useState('');
  const [quickOffNotes, setQuickOffNotes] = useState('');
  const [showOffForm, setShowOffForm] = useState(false);

  if (!champion || !resolvedGuide) {
    return (
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#0e1526] p-6 text-center">
        <p className="text-sm text-slate-300">Không tìm thấy thông tin tướng này.</p>
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Kho Tướng
        </Link>
      </div>
    );
  }

  const diff = DIFFICULTY_VI[resolvedGuide.difficulty];
  const wikiData = mechanics?.champions[champion.id];

  const openEdit = () => {
    setDraftSummary(resolvedGuide.summaryVi);
    setDraftNotes(resolvedGuide.customNotesVi ?? '');
    setEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertGuideOverride({
      championId: champion.id,
      summaryVi: draftSummary.trim(),
      customNotesVi: draftNotes.trim(),
      updatedAt: new Date().toISOString(),
    });
    setEditing(false);
  };

  const handleCreateOffMeta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickOffTitle.trim()) return;
    const now = new Date().toISOString();
    upsertPlaybook({
      id: `pb-${champion.id}-${Date.now()}`,
      championId: champion.id,
      titleVi: quickOffTitle.trim(),
      playstyleTrack: 'off_meta_viable',
      lane: champion.primaryLanes[0] ?? 'mid',
      itemIds: [],
      tagsVi: ['Hay Nhưng Độc Lạ'],
      notesVi: quickOffNotes.trim(),
      createdAt: now,
      updatedAt: now,
    });
    setQuickOffTitle('');
    setQuickOffNotes('');
    setShowOffForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kho Tướng
        </Link>
        <button
          type="button"
          onClick={() => {
            setActiveMatchChampionId(champion.id);
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500/20 px-3 py-1.5 text-xs font-bold text-teal-200 ring-1 ring-teal-400/40 hover:bg-teal-500/30"
        >
          <Swords className="h-3.5 w-3.5" />
          Đưa sang Trợ lý Trong Trận
        </button>
      </div>

      {/* Header Tướng */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#121c33] via-[#0d1424] to-[#0a101d] p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <ChampionAvatar champion={champion} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-white sm:text-2xl">
                  {champion.nameVi}
                </h1>
                <span className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${diff.color}`}>
                  {diff.label}
                </span>
                {resolvedGuide.hasPersonalOverride && (
                  <span className="rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-2 py-0.5 text-[11px] font-bold text-indigo-200">
                    Có ghi chú riêng
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">{champion.titleVi}</p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                {champion.primaryLanes.map((l) => (
                  <span
                    key={l}
                    className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-semibold text-amber-200"
                  >
                    {LANE_MAP_VI[l]}
                  </span>
                ))}
                {champion.roles.map((r) => (
                  <span
                    key={r}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-300"
                  >
                    {ROLE_MAP_VI[r]}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Chuyển 2 Tầng thông tin (Luật 4) */}
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 p-1">
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                activeTier === 'quick'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Dạy Chơi 30 Giây</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchParams({ tab: 'deep' })}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                activeTier === 'deep'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>Phân Tích 3 Nguồn</span>
            </button>
          </div>
        </div>

        {/* Cảnh báo nhẹ A2 nếu tướng mới CN chưa có ở WR-Meta/Wiki */}
        {resolvedGuide.missingExternalSources && resolvedGuide.missingExternalSources.length > 0 && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Tướng mới cập nhật từ nguồn Trung Quốc — đang chờ dữ liệu bổ sung từ:{' '}
              {resolvedGuide.missingExternalSources
                .map((s) => (s === 'wrmeta' ? 'WR-Meta' : 'LoL Wiki'))
                .join(', ')}
              .
            </span>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* TẦNG 1: CẨM NANG DẠY CHƠI 30 GIÂY (MẶC ĐỊNH MỞ NGAY)      */}
      {/* ========================================================= */}
      {activeTier === 'quick' && (
        <div className="space-y-4">
          {/* Khối 1: Tướng này chơi kiểu gì? + Chỉnh sửa cá nhân */}
          <div className="rounded-2xl border border-amber-400/30 bg-[#0e1526] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
                1. Tướng này chơi kiểu gì?
              </h2>
              <div className="flex gap-1.5">
                {resolvedGuide.hasPersonalOverride && (
                  <button
                    type="button"
                    onClick={() => restoreOriginalGuide(champion.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-rose-400 hover:text-rose-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Khôi phục bản gốc
                  </button>
                )}
                <button
                  type="button"
                  onClick={openEdit}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Sửa / Ghi chú riêng
                </button>
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleSaveEdit} className="mt-3 space-y-2.5">
                <textarea
                  rows={2}
                  value={draftSummary}
                  onChange={(e) => setDraftSummary(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white"
                />
                <textarea
                  rows={2}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Ghi chú riêng của bạn (kèo tủ, mẹo bấm chiêu...) — không mất khi đồng bộ"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950"
                  >
                    Lưu chỉnh sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="mt-2 text-sm leading-relaxed text-slate-100">
                  {resolvedGuide.summaryVi}
                </p>
                {resolvedGuide.customNotesVi && (
                  <div className="mt-2.5 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-2.5 text-xs text-indigo-100">
                    <strong>Ghi chú cá nhân của bạn:</strong> {resolvedGuide.customNotesVi}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Khối 2: Tóm tắt 5 kỹ năng dễ hiểu kèm ảnh chính hãng Tốc Chiến */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-teal-300">
              2. Bộ kỹ năng (Hiểu công dụng trong 10 giây)
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {resolvedGuide.skills.map((sk) => (
                <div
                  key={sk.slot}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="relative shrink-0">
                      {sk.iconUrl ? (
                        <img
                          src={sk.iconUrl}
                          alt={sk.nameVi}
                          loading="lazy"
                          className="h-11 w-11 rounded-xl border border-amber-400/40 bg-slate-900 object-cover shadow"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 text-xs font-extrabold text-amber-300">
                          {sk.slot === 'P' ? 'NT' : sk.slot}
                        </div>
                      )}
                      <span className="absolute -bottom-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-md border border-slate-900 bg-amber-400 px-1 text-[10px] font-extrabold text-slate-950">
                        {sk.slot === 'P' ? 'NT' : sk.slot === 'R' ? 'R' : sk.slot}
                      </span>
                    </div>
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                        SKILL_TAG_COLORS[sk.roleTagVi]
                      }`}
                    >
                      {sk.roleTagVi}
                    </span>
                  </div>
                  <div className="mt-2.5 text-xs font-bold text-white">{sk.nameVi}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {sk.plainSummaryVi}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Khối 3 & 4: Combo cơ bản + Thứ tự nâng chiêu & Phép bổ trợ */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="space-y-2.5 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4 lg:col-span-2">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
                3. Combo cơ bản dễ bấm nhất
              </h2>
              {resolvedGuide.combos.map((cb, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                >
                  <div className="text-xs font-bold text-white">{cb.titleVi}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {cb.stepsVi.map((step, sIdx) => (
                      <React.Fragment key={sIdx}>
                        <span className="rounded-lg border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-200">
                          {step}
                        </span>
                        {sIdx < cb.stepsVi.length - 1 && (
                          <span className="text-xs font-bold text-slate-500">→</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{cb.noteVi}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-teal-300">
                4. Nâng chiêu & Phép
              </h2>
              <div>
                <div className="text-[11px] font-semibold text-slate-400">
                  Thứ tự nâng tối đa kỹ năng:
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {resolvedGuide.skillOrder.map((sk, idx) => {
                    const skIcon = resolvedGuide.skills.find((s) => s.slot === sk)?.iconUrl;
                    return (
                      <React.Fragment key={idx}>
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-teal-400/40 bg-teal-500/15 px-2.5 py-1 text-xs font-extrabold text-teal-200">
                          {skIcon && (
                            <img
                              src={skIcon}
                              alt={`Chiêu ${sk}`}
                              className="h-5 w-5 rounded-md object-cover"
                            />
                          )}
                          <span>Chiêu {sk}</span>
                        </span>
                        {idx < resolvedGuide.skillOrder.length - 1 && (
                          <span className="font-bold text-slate-500">&gt;</span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
              <div className="border-t border-slate-800 pt-3">
                <div className="text-[11px] font-semibold text-slate-400">
                  Phép bổ trợ khuyên dùng:
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {resolvedGuide.spellIds.map((spId) => {
                    const sp = spellMap.get(spId);
                    return (
                      <div
                        key={spId}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-white"
                      >
                        {sp?.iconUrl && (
                          <img
                            src={sp.iconUrl}
                            alt={sp.nameVi}
                            className="h-5 w-5 rounded-md object-cover"
                          />
                        )}
                        <span>{sp?.nameVi ?? spId}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Khối 5 (A1 & A5): Toàn bộ Kèo Khắc Chế, Đồng Minh & Mẹo Khắc Chế Từng Kèo ngay Tầng 1 */}
          <ChampionMatchupsPanel champion={champion} />

          {/* Khối 5B (Spec 009 — C3): Bảng Thông Số Cấp 1–15 & Loadout Set 1/Set 2 từ LoL Wiki */}
          <ChampionFullStatsPanel
            champion={champion}
            wikiData={wikiData}
            itemMap={itemMap}
            runeMap={runeMap}
            spellMap={spellMap}
          />

          {/* Khối 5 & 6: Kế hoạch 3 giai đoạn + Lỗi cần tránh */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="grid gap-3 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4 sm:grid-cols-3 lg:col-span-2">
              {(
                [
                  { key: 'early', title: 'Đầu trận (Đi đường)', color: 'text-emerald-300' },
                  { key: 'mid', title: 'Giữa trận (Mục tiêu)', color: 'text-amber-300' },
                  { key: 'late', title: 'Cuối trận (Giao tranh)', color: 'text-rose-300' },
                ] as const
              ).map((p) => (
                <div key={p.key} className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                  <div className={`text-xs font-extrabold ${p.color}`}>{p.title}</div>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                    {resolvedGuide.phasesVi[p.key].map((line, i) => (
                      <li key={i}>• {line}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-rose-300">
                Cần tránh (Lỗi người mới)
              </h2>
              <ul className="mt-2.5 space-y-2 text-xs text-rose-100/90">
                {resolvedGuide.commonMistakesVi.map((m, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TẦNG 2: PHÂN TÍCH 3 NGUỒN — ĐỐI CHIẾU 2 NHÁNH             */}
      {/* ========================================================= */}
      {activeTier === 'deep' && comparison && (
        <div className="grid gap-4 lg:grid-cols-2">
          {/* KHỐI A: LỐI CHƠI CHUẨN META (WRChina + WR-Meta) */}
          <div className="space-y-4 rounded-2xl border border-teal-500/30 bg-[#0d1627] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-teal-400" />
                <h2 className="text-base font-extrabold text-teal-200">
                  Nhánh 1: Lối Chơi Chuẩn Meta (Leo Rank)
                </h2>
              </div>
              {comparison.standardMeta.build?.sourceUrl && (
                <a
                  href={comparison.standardMeta.build.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-teal-300"
                >
                  WR-Meta <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {/* Số liệu máy chủ Trung Quốc */}
            <div>
              <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                Thống kê máy chủ Trung Quốc (Kim Cương+)
              </div>
              {comparison.standardMeta.statsByLane.filter((s) => s.rankTier === 'diamond_plus')
                .length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có thống kê rank cho bậc Kim Cương+.</p>
              ) : (
                <div className="space-y-1.5">
                  {comparison.standardMeta.statsByLane
                    .filter((s) => s.rankTier === 'diamond_plus')
                    .map((st) => (
                      <div
                        key={st.lane}
                        className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{LANE_MAP_VI[st.lane]}</span>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${TIER_COLORS[st.tier]}`}>
                            {st.tier}
                          </span>
                        </div>
                        <div className="flex gap-3 text-slate-300">
                          <span>
                            Thắng: <strong className="text-emerald-300">{st.winRate.toFixed(1)}%</strong>
                          </span>
                          <span>Chọn: {st.pickRate.toFixed(1)}%</span>
                          <span>Cấm: {st.banRate.toFixed(1)}%</span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Build chuẩn WR-Meta */}
            {comparison.standardMeta.build ? (
              <div className="space-y-3 border-t border-slate-800 pt-3">
                <div>
                  <div className="mb-1.5 text-xs font-bold text-slate-300">
                    Trang bị cốt lõi (Chuẩn Meta)
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {comparison.standardMeta.build.coreItemIds.map((itId) => {
                      const it = itemMap.get(itId);
                      return (
                        <span
                          key={itId}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-xs font-bold text-amber-200"
                        >
                          {it?.iconUrl && (
                            <img src={it.iconUrl} alt={it.nameVi} className="h-5 w-5 rounded object-cover" />
                          )}
                          <span>{it?.nameVi ?? itId}</span>
                        </span>
                      );
                    })}
                    {(() => {
                      const boot = itemMap.get(comparison.standardMeta.build.bootId);
                      const ench = itemMap.get(comparison.standardMeta.build.enchantId);
                      return (
                        <>
                          {boot && (
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-400/10 px-2 py-1 text-xs font-semibold text-sky-200">
                              {boot.iconUrl && (
                                <img src={boot.iconUrl} alt={boot.nameVi} className="h-5 w-5 rounded object-cover" />
                              )}
                              <span>{boot.nameVi}</span>
                            </span>
                          )}
                          {ench && (
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-400/10 px-2 py-1 text-xs font-semibold text-purple-200">
                              {ench.iconUrl && (
                                <img src={ench.iconUrl} alt={ench.nameVi} className="h-5 w-5 rounded object-cover" />
                              )}
                              <span>{ench.nameVi}</span>
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-bold text-slate-300">Trang bị tình huống</div>
                  <div className="flex flex-wrap gap-1.5">
                    {comparison.standardMeta.build.situationalItemIds.map((itId) => {
                      const it = itemMap.get(itId);
                      return (
                        <span
                          key={itId}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-300"
                        >
                          {it?.iconUrl && (
                            <img src={it.iconUrl} alt={it.nameVi} className="h-4 w-4 rounded object-cover" />
                          )}
                          <span>{it?.nameVi ?? itId}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-bold text-slate-300">Bảng ngọc chuẩn</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(() => {
                      const ks = runeMap.get(comparison.standardMeta.build.keystoneId);
                      const sec = runeMap.get(comparison.standardMeta.build.secondaryRuneId);
                      return (
                        <>
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/15 px-2 py-1 text-xs font-bold text-amber-200">
                            {ks?.iconUrl && (
                              <img src={ks.iconUrl} alt={ks.nameVi} className="h-4 w-4 rounded-full object-contain" />
                            )}
                            <span>★ {ks?.nameVi}</span>
                          </span>
                          {comparison.standardMeta.build.primaryRuneIds.map((rId) => {
                            const rn = runeMap.get(rId);
                            return (
                              <span
                                key={rId}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
                              >
                                {rn?.iconUrl && (
                                  <img src={rn.iconUrl} alt={rn.nameVi} className="h-4 w-4 rounded-full object-contain" />
                                )}
                                <span>{rn?.nameVi ?? rId}</span>
                              </span>
                            );
                          })}
                          <span className="inline-flex items-center gap-1 rounded-lg border border-teal-500/30 bg-teal-500/10 px-2 py-1 text-xs text-teal-200">
                            {sec?.iconUrl && (
                              <img src={sec.iconUrl} alt={sec.nameVi} className="h-4 w-4 rounded-full object-contain" />
                            )}
                            <span>Phụ: {sec?.nameVi}</span>
                          </span>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Đang chờ dữ liệu build chuẩn từ WR-Meta cho tướng này.
              </p>
            )}
          </div>

          {/* KHỐI B: LỐI CHƠI HAY NHƯNG ĐỘC LẠ (LoL Wiki + Off-role CN + Sổ tay cá nhân) */}
          <div className="space-y-4 rounded-2xl border border-amber-400/30 bg-[#0e1526] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-400" />
                <h2 className="text-base font-extrabold text-amber-200">
                  Nhánh 2: Hay Nhưng Độc Lạ & Cơ Chế Wiki
                </h2>
              </div>
              {wikiData?.sourceUrl && (
                <a
                  href={wikiData.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-amber-300"
                >
                  LoL Wiki <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {/* Gợi mở từ cơ chế LoL Wiki (B2) */}
            <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3">
              <div className="text-xs font-bold text-amber-200">
                Cơ sở chế giáo án độc lạ (từ chỉ số LoL Wiki):
              </div>
              <ul className="mt-1.5 space-y-1 text-xs text-amber-100/90">
                {comparison.offMetaViable.wikiHintsVi.map((h, i) => (
                  <li key={i}>• {h}</li>
                ))}
              </ul>
            </div>

            {/* Đường đi trái sở trường nếu có */}
            {comparison.offMetaViable.offRoleStats.length > 0 && (
              <div>
                <div className="mb-1.5 text-xs font-bold text-emerald-300">
                  Đường đi trái sở trường ghi nhận trên máy chủ Trung Quốc:
                </div>
                <div className="flex flex-wrap gap-2">
                  {comparison.offMetaViable.offRoleStats.slice(0, 4).map((st, idx) => (
                    <span
                      key={idx}
                      className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-200"
                    >
                      {LANE_MAP_VI[st.lane]} — {st.winRate.toFixed(1)}% WR ({st.pickRate.toFixed(1)}% chọn)
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Tỉ lệ sát thương & Lịch sử bản vá từ Wiki */}
            {wikiData && (
              <div className="space-y-3 border-t border-slate-800 pt-3">
                <div>
                  <div className="mb-1.5 text-xs font-bold text-slate-300">
                    Tỉ lệ sát thương & Hồi chiêu (LoL Wiki)
                  </div>
                  <div className="space-y-1">
                    {wikiData.abilities.map((ab) => {
                      const icon =
                        ab.iconUrl ??
                        resolvedGuide.skills.find((s) => s.slot === ab.slot)?.iconUrl;
                      return (
                        <div
                          key={ab.slot}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/75 px-2.5 py-1.5 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            {icon && (
                              <img
                                src={icon}
                                alt={ab.nameVi}
                                className="h-6 w-6 rounded-md border border-amber-400/35 object-cover"
                              />
                            )}
                            <span className="font-semibold text-white">
                              [{ab.slot === 'P' ? 'Nội tại' : ab.slot === 'R' ? 'Chiêu cuối' : `Chiêu ${ab.slot}`}] {ab.nameVi}
                            </span>
                          </div>
                          <span className="text-[11px] text-amber-300">
                            {ab.scalings.join(' · ')} ({ab.cooldownText})
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-bold text-slate-300">
                    Lịch sử chỉnh sửa gần nhất
                  </div>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {wikiData.patchHistory.map((p, idx) => (
                      <li key={idx} className="rounded-lg bg-slate-950/70 px-2.5 py-1.5">
                        {p.summaryVi}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Giáo án Độc lạ cá nhân + Nút tạo nhanh (B2) */}
            <div className="border-t border-slate-800 pt-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">
                  Giáo án "Hay Nhưng Độc Lạ" của bạn ({comparison.offMetaViable.personalOffMetaPlaybooks.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowOffForm((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-slate-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tạo giáo án Độc lạ
                </button>
              </div>

              {showOffForm && (
                <form onSubmit={handleCreateOffMeta} className="mb-3 space-y-2 rounded-xl border border-amber-400/35 bg-slate-950 p-3">
                  <input
                    type="text"
                    required
                    value={quickOffTitle}
                    onChange={(e) => setQuickOffTitle(e.target.value)}
                    placeholder={`VD: ${champion.nameVi} phong cách Độc Lạ...`}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    value={quickOffNotes}
                    onChange={(e) => setQuickOffNotes(e.target.value)}
                    placeholder="Ghi chú lối đánh và điểm khác biệt so với build chuẩn..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-400 px-3 py-1 text-xs font-bold text-slate-950"
                  >
                    Lưu giáo án
                  </button>
                </form>
              )}

              {comparison.offMetaViable.personalOffMetaPlaybooks.length > 0 && (
                <div className="space-y-2">
                  {comparison.offMetaViable.personalOffMetaPlaybooks.map((pb) => (
                    <div
                      key={pb.id}
                      className="rounded-xl border border-amber-400/25 bg-slate-950/80 p-3 text-xs"
                    >
                      <div className="font-bold text-amber-200">{pb.titleVi}</div>
                      {pb.notesVi && <p className="mt-1 text-slate-300">{pb.notesVi}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
