import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  ExternalLink,
  Flame,
  Plus,
  Shield,
  Sparkles,
  Swords,
} from 'lucide-react';
import { mergeQuickGuideWithOverride } from '../../core/guide-engine/index.ts';
import { buildChampionTwoTrackComparison } from '../../core/meta-engine/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import type { InlineSkillRef } from '../../shared/InlineSkillText.tsx';
import { ChampionFullStatsPanel } from './ChampionFullStatsPanel.tsx';
import { ChampionWrMetaBuildSection } from './ChampionWrMetaBuildSection.tsx';
import { ChampionGameplayGuideSection } from './ChampionGameplayGuideSection.tsx';
import { ChampionCounterAndSynergySection } from './ChampionCounterAndSynergySection.tsx';
import { useChampionDetailFile } from './useChampionDetailFile.ts';
import {
  DIFFICULTY_VI,
  LANE_MAP_VI,
  ROLE_MAP_VI,
} from '../../shared/constants-vi.ts';

type DetailTabId = 'build' | 'guide' | 'matchups' | 'stats';

function resolveTabParam(raw: string | null): DetailTabId {
  if (raw === 'guide') return 'guide';
  if (raw === 'matchups') return 'matchups';
  if (raw === 'stats' || raw === 'deep') return 'stats';
  return 'build';
}

const RatingDots: React.FC<{ label: string; value: number; colorClass: string }> = ({
  label,
  value,
  colorClass,
}) => (
  <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950/80 px-2 py-1 text-[10px]">
    <span className="font-semibold text-slate-400">{label}</span>
    <span className="flex gap-0.5">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`h-2 w-2 rounded-full ${n <= value ? colorClass : 'bg-slate-800'}`}
        />
      ))}
    </span>
  </div>
);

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
    encyclopedia,
    deepGuides,
    personalLab,
    setActiveMatchChampionId,
    upsertGuideOverride,
    restoreOriginalGuide,
    upsertPlaybook,
  } = useAppData();

  const activeTab = resolveTabParam(searchParams.get('tab'));
  const champion = id ? championMap.get(id) : undefined;
  const baseGuide = id ? quickGuides?.guides[id] : undefined;
  const deepGuide = id ? deepGuides?.guides[id] : undefined;
  const override = id ? personalLab.guideOverrides[id] : undefined;

  // Tải lười tệp riêng 100% thật từng tướng `public/data/champions/<id>.json` (Spec 014)
  const { detail: championDetail, loading: detailLoading } = useChampionDetailFile(id);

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

  const [quickOffTitle, setQuickOffTitle] = useState('');
  const [quickOffNotes, setQuickOffNotes] = useState('');
  const [showOffForm, setShowOffForm] = useState(false);

  const inlineSkills = useMemo<InlineSkillRef[]>(() => {
    if (championDetail) {
      return championDetail.wrmeta.abilities.map((ab) => ({
        keyLabel: ab.keyLabel,
        nameVi: ab.nameVi,
        nameEn: ab.nameEn,
        iconUrl: ab.iconUrl,
      }));
    }
    if (!resolvedGuide) return [];
    const keyMap: Record<'P' | '1' | '2' | '3' | 'R', 'P' | 'Q' | 'W' | 'E' | 'R'> = {
      P: 'P',
      '1': 'Q',
      '2': 'W',
      '3': 'E',
      R: 'R',
    };
    return resolvedGuide.skills.map((sk) => ({
      keyLabel: keyMap[sk.slot],
      nameVi: sk.nameVi,
      iconUrl: sk.iconUrl,
    }));
  }, [championDetail, resolvedGuide]);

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

  const wikiData = mechanics?.champions[champion.id];
  const ratings =
    championDetail?.wrmeta.dnaRatings ??
    wikiData?.fullStats?.ratings ?? {
      damage: 2,
      toughness: 2,
      utility: 2,
      difficulty:
        resolvedGuide.difficulty === 'hard' ? 3 : resolvedGuide.difficulty === 'medium' ? 2 : 1,
    };

  const diffKey =
    ratings.difficulty >= 3 ? 'hard' : ratings.difficulty === 2 ? 'medium' : 'easy';
  const diff = DIFFICULTY_VI[diffKey];

  const handleTabChange = (tab: DetailTabId) => {
    if (tab === 'build') setSearchParams({});
    else setSearchParams({ tab });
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

  const encItems = encyclopedia?.items ?? [];
  const wrmetaLink =
    championDetail?.sources.wrmetaUrl ?? comparison?.standardMeta.build?.sourceUrl;
  const wrchinaGuideLink = championDetail?.sources.wrchinaGuideUrl;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Kho Tướng
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {wrmetaLink && (
            <a
              href={wrmetaLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-amber-400/35 bg-amber-400/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-400/20"
            >
              <span>Mở WR-Meta</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {wrchinaGuideLink && (
            <a
              href={wrchinaGuideLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-teal-400/35 bg-teal-500/10 px-2.5 py-1.5 text-[11px] font-bold text-teal-200 hover:bg-teal-500/20"
            >
              <span>Mở Hướng dẫn WRChina</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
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
      </div>

      {/* HEADER TƯỚNG + 4 CHỈ SỐ ĐÁNH GIÁ + 4 TAB GỌN CHO IPAD/PC */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#121c33] via-[#0d1424] to-[#0a101d] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <ChampionAvatar champion={champion} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold text-white sm:text-2xl">
                  {champion.nameVi}
                </h1>
                <span className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${diff.color}`}>
                  Độ khó: {diff.label}
                </span>
                {championDetail && (
                  <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-200">
                    100% Dữ liệu thật WR-Meta + WRChina Guida
                  </span>
                )}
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

          <div className="flex flex-wrap gap-1.5">
            <RatingDots label="Sát thương" value={ratings.damage} colorClass="bg-rose-400" />
            <RatingDots label="Chống chịu" value={ratings.toughness} colorClass="bg-emerald-400" />
            <RatingDots label="Tiện ích" value={ratings.utility} colorClass="bg-sky-400" />
            <RatingDots label="Độ khó" value={ratings.difficulty} colorClass="bg-amber-400" />
          </div>
        </div>

        {/* Thanh chuyển 4 Tab chính */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 p-1 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => handleTabChange('build')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
              activeTab === 'build'
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Swords className="h-3.5 w-3.5" />
            <span>{'Tổng Quan & Build'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('guide')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
              activeTab === 'guide'
                ? 'bg-teal-400 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>{'Cách Chơi & Combo'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('matchups')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
              activeTab === 'matchups'
                ? 'bg-rose-400 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>{'Kèo, Đồng Minh & Đồ Khắc Chế'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('stats')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-extrabold transition ${
              activeTab === 'stats'
                ? 'bg-sky-400 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            <span>{'Chỉ Số, Độc Lạ & Bản Vá'}</span>
          </button>
        </div>

        {!detailLoading && !championDetail && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Tướng này đang chờ trích xuất gói chi tiết riêng từng tướng từ WR-Meta + WRChina Guida
              (hiện đã hoàn thiện Lô 0: Ahri, Fiora, Lee Sin, Jinx, Thresh).
            </span>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* TAB 1: TỔNG QUAN & BUILD — 100% WR-META.COM (Q1 = A)      */}
      {/* ========================================================= */}
      {activeTab === 'build' &&
        (detailLoading ? (
          <div className="rounded-2xl border border-slate-800 bg-[#0e1526] p-6 text-center text-xs text-slate-400">
            Đang tải dữ liệu chi tiết {champion.nameVi} từ kho riêng...
          </div>
        ) : championDetail ? (
          <ChampionWrMetaBuildSection
            champion={champion}
            detail={championDetail}
            itemMap={itemMap}
            runeMap={runeMap}
            spellMap={spellMap}
            encyclopediaItems={encItems}
          />
        ) : (
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#0e1526] p-5 text-xs text-slate-300">
            <div className="font-extrabold text-amber-300">
              {champion.nameVi} chưa được chạy qua lô trích xuất chi tiết WR-Meta
            </div>
            <p className="text-slate-400">
              Để đảm bảo tuyệt đối 0% thông tin bịa đặt, mục Build chi tiết WR-Meta cho{' '}
              {champion.nameVi} sẽ xuất hiện ngay sau khi bạn duyệt Lô 0 (5 tướng mẫu: Ahri, Fiora,
              Lee Sin, Jinx, Thresh) và chạy cuốn chiếu các lô tiếp theo.
            </p>
            {wrmetaLink && (
              <a
                href={wrmetaLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950"
              >
                <span>Xem tạm trang gốc trên WR-Meta</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ))}

      {/* ========================================================= */}
      {/* TAB 2: CÁCH CHƠI & COMBO — 100% WRCHINA GUIDA (NGUYÊN VĂN)*/}
      {/* ========================================================= */}
      {activeTab === 'guide' && (
        <ChampionGameplayGuideSection
          champion={champion}
          wrchinaGuide={championDetail?.wrchinaGuide}
          wrchinaGuideUrl={championDetail?.sources.wrchinaGuideUrl}
          inlineSkills={inlineSkills}
          editorial={deepGuide?.editorialGuide}
          resolvedGuide={resolvedGuide}
          onSaveOverride={(summaryVi, customNotesVi) =>
            upsertGuideOverride({
              championId: champion.id,
              summaryVi,
              customNotesVi,
              updatedAt: new Date().toISOString(),
            })
          }
          onRestoreOriginal={() => restoreOriginalGuide(champion.id)}
        />
      )}

      {/* ========================================================= */}
      {/* TAB 3: KÈO, ĐỒNG MINH & ĐỒ KHẮC CHẾ — 100% WR-META.COM    */}
      {/* ========================================================= */}
      {activeTab === 'matchups' && (
        <ChampionCounterAndSynergySection
          champion={champion}
          detail={championDetail}
          deepGuide={deepGuide}
          championMap={championMap}
          itemMap={itemMap}
          encyclopediaItems={encItems}
        />
      )}

      {/* ========================================================= */}
      {/* TAB 4: CHỈ SỐ LV 1–15, HAY NHƯNG ĐỘC LẠ & BẢN VÁ THẬT     */}
      {/* ========================================================= */}
      {activeTab === 'stats' && (
        <div className="space-y-4">
          <ChampionFullStatsPanel
            champion={champion}
            wikiData={wikiData}
            itemMap={itemMap}
            runeMap={runeMap}
            spellMap={spellMap}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Lịch sử bản vá THẬT từ WR-Meta (0 câu mẫu bịa!) */}
            <div className="space-y-3 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-sky-400" />
                  <h2 className="text-base font-extrabold text-sky-200">
                    Lịch Sử Bản Vá Thật (WR-Meta)
                  </h2>
                </div>
                {wrmetaLink && (
                  <a
                    href={wrmetaLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-teal-300"
                  >
                    Đối chiếu WR-Meta <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {championDetail && championDetail.wrmeta.patchChanges.length > 0 ? (
                <div className="space-y-2.5">
                  {championDetail.wrmeta.patchChanges.map((p, idx) => (
                    <div
                      key={`${p.patch}-${idx}`}
                      className="rounded-xl border border-slate-800 bg-slate-950/85 p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-white">Bản {p.patch}</span>
                          <span className="text-[11px] text-slate-400">{p.dateText}</span>
                        </div>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-black uppercase ${
                            p.changeType === 'buff'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : p.changeType === 'nerf'
                                ? 'bg-rose-500/20 text-rose-300'
                                : p.changeType === 'rework'
                                  ? 'bg-purple-500/20 text-purple-200'
                                  : 'bg-sky-500/20 text-sky-200'
                          }`}
                        >
                          {p.changeType === 'buff'
                            ? 'Tăng sức mạnh'
                            : p.changeType === 'nerf'
                              ? 'Giảm sức mạnh'
                              : p.changeType === 'rework'
                                ? 'Làm lại'
                                : 'Điều chỉnh'}
                        </span>
                      </div>

                      <div className="mt-2 space-y-2">
                        {p.sections.map((sec, sIdx) => (
                          <div key={sIdx} className="border-t border-slate-800/80 pt-1.5">
                            <div className="text-[11px] font-extrabold text-amber-200">
                              {sec.headingVi}
                            </div>
                            <ul className="mt-1 space-y-0.5 text-slate-300">
                              {sec.linesVi.map((line, lIdx) => (
                                <li key={lIdx}>• {line}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  {championDetail
                    ? `Trang WR-Meta hiện chưa ghi nhận mục lịch sử bản vá cho ${champion.nameVi}.`
                    : `Lịch sử bản vá chi tiết từ WR-Meta sẽ hiển thị sau khi chạy lô trích xuất của ${champion.nameVi}.`}
                </p>
              )}
            </div>

            {/* Nhánh Hay Nhưng Độc Lạ + Giáo án cá nhân */}
            {comparison && (
              <div className="space-y-4 rounded-2xl border border-amber-400/30 bg-[#0e1526] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-400" />
                    <h2 className="text-base font-extrabold text-amber-200">
                      Giáo Án &quot;Hay Nhưng Độc Lạ&quot; Của Bạn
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

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">
                      Đã lưu ({comparison.offMetaViable.personalOffMetaPlaybooks.length})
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
                    <form
                      onSubmit={handleCreateOffMeta}
                      className="mb-3 space-y-2 rounded-xl border border-amber-400/35 bg-slate-950 p-3"
                    >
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

                  {comparison.offMetaViable.personalOffMetaPlaybooks.length > 0 ? (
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
                  ) : (
                    <p className="text-xs text-slate-400">
                      Bạn chưa lưu giáo án Độc Lạ nào cho {champion.nameVi}. Bấm nút bên trên để tạo
                      ghi chú lối đánh riêng.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
