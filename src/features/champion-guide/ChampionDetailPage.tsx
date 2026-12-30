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

const RatingAxisBar: React.FC<{ label: string; value: number; colorClass: string }> = ({
  label,
  value,
  colorClass,
}) => (
  <div className="flex items-center gap-2 rounded border border-white/10 bg-[#0e141b] px-2.5 py-1.5 font-mono text-[10px]">
    <span className="uppercase text-slate-400">{label}</span>
    <span className="flex gap-1">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className={`h-2 w-4 rounded-sm ${n <= value ? colorClass : 'bg-white/10'}`}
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

  const [dnaLevel, setDnaLevel] = useState<number>(1);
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
      <div className="space-y-3 rounded-xl border border-white/10 bg-[#0a0e13] p-6 text-center">
        <p className="text-sm text-slate-300">Không tìm thấy thông tin tướng này.</p>
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 rounded bg-[#34f5a1] px-4 py-2 text-xs font-black text-slate-950"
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
  const dnaStats = championDetail?.wrmeta.dnaStats ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-slate-400 hover:text-[#34f5a1]"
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
              className="inline-flex items-center gap-1 rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-[#34f5a1] hover:bg-[#34f5a1]/20"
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
              className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#0e141b] px-2.5 py-1.5 font-mono text-[11px] font-bold text-slate-300 hover:border-teal-400 hover:text-teal-200"
            >
              <span>WRChina Guida</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setActiveMatchChampionId(champion.id);
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 rounded bg-[#34f5a1] px-3 py-1.5 font-mono text-xs font-black uppercase text-slate-950 hover:opacity-90"
          >
            <Swords className="h-3.5 w-3.5" />
            Đưa sang Trợ lý Trong Trận
          </button>
        </div>
      </div>

      {/* HEADER TƯỚNG PHONG CÁCH WR-META TACTICAL DARK */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
        <div className="bg-[radial-gradient(circle_at_top_right,rgba(52,245,161,0.08),transparent_50%)] p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="rounded-lg border-2 border-[#34f5a1]/50 p-0.5 shadow-[0_0_24px_rgba(52,245,161,0.15)]">
                <ChampionAvatar champion={champion} size="lg" />
              </div>
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#34f5a1]">
                  HỒ SƠ TƯỚNG TỐC CHIẾN · WR-META TACTICAL
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-black uppercase tracking-wide text-white sm:text-3xl">
                    {champion.nameVi}
                  </h1>
                  <span className={`rounded border px-2 py-0.5 font-mono text-[11px] font-bold ${diff.color}`}>
                    Độ khó: {diff.label}
                  </span>
                  {championDetail && (
                    <span className="rounded border border-[#34f5a1]/45 bg-[#34f5a1]/10 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#34f5a1]">
                      Đủ 10/10 mục WR-Meta
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">{champion.titleVi}</p>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px] uppercase">
                  {champion.primaryLanes.map((l) => (
                    <span
                      key={l}
                      className="rounded border border-amber-400/35 bg-amber-400/10 px-2 py-0.5 font-bold text-amber-200"
                    >
                      {LANE_MAP_VI[l]}
                    </span>
                  ))}
                  {champion.roles.map((r) => (
                    <span
                      key={r}
                      className="rounded border border-white/15 bg-[#0e141b] px-2 py-0.5 text-slate-300"
                    >
                      {ROLE_MAP_VI[r]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
              <RatingAxisBar label="Sát thương" value={ratings.damage} colorClass="bg-[#ff3b6b]" />
              <RatingAxisBar label="Chống chịu" value={ratings.toughness} colorClass="bg-[#34f5a1]" />
              <RatingAxisBar label="Tiện ích" value={ratings.utility} colorClass="bg-sky-400" />
              <RatingAxisBar label="Độ khó" value={ratings.difficulty} colorClass="bg-amber-400" />
            </div>
          </div>

          {/* Thanh chuyển 4 Tab chính sắc cạnh kiểu WR-Meta */}
          <div className="mt-5 grid grid-cols-2 border border-white/15 bg-[#0e141b] lg:grid-cols-4">
            <button
              type="button"
              onClick={() => handleTabChange('build')}
              className={`flex items-center justify-center gap-1.5 border-b-2 border-r border-r-white/10 px-3 py-2.5 font-mono text-xs font-extrabold uppercase transition ${
                activeTab === 'build'
                  ? 'border-b-[#34f5a1] bg-[#34f5a1]/15 text-[#34f5a1]'
                  : 'border-b-transparent text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              <span>{'Tổng Quan & Build'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('guide')}
              className={`flex items-center justify-center gap-1.5 border-b-2 border-r border-r-white/10 px-3 py-2.5 font-mono text-xs font-extrabold uppercase transition ${
                activeTab === 'guide'
                  ? 'border-b-[#34f5a1] bg-[#34f5a1]/15 text-[#34f5a1]'
                  : 'border-b-transparent text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{'Cách Chơi & Combo'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('matchups')}
              className={`flex items-center justify-center gap-1.5 border-b-2 border-r border-r-white/10 px-3 py-2.5 font-mono text-xs font-extrabold uppercase transition ${
                activeTab === 'matchups'
                  ? 'border-b-[#ff3b6b] bg-[#ff3b6b]/15 text-[#ff3b6b]'
                  : 'border-b-transparent text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>{'Kèo, Đồng Minh & Đồ Khắc Chế'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange('stats')}
              className={`flex items-center justify-center gap-1.5 border-b-2 px-3 py-2.5 font-mono text-xs font-extrabold uppercase transition ${
                activeTab === 'stats'
                  ? 'border-b-sky-400 bg-sky-500/15 text-sky-300'
                  : 'border-b-transparent text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>{'Chỉ Số, Độc Lạ & Bản Vá'}</span>
            </button>
          </div>

          {!detailLoading && !championDetail && (
            <div className="mt-3 flex items-center gap-2 rounded border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Tướng này đang chờ chạy lô trích xuất chi tiết từ WR-Meta (hiện đã hoàn thiện chuẩn
                mẫu Ahri và Lô 0: Fiora, Lee Sin, Jinx, Thresh).
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: TỔNG QUAN & BUILD — 100% WR-META.COM               */}
      {/* ========================================================= */}
      {activeTab === 'build' &&
        (detailLoading ? (
          <div className="rounded-xl border border-white/10 bg-[#0a0e13] p-6 text-center font-mono text-xs text-slate-400">
            Đang tải hồ sơ chi tiết {champion.nameVi} từ WR-Meta...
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
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#0a0e13] p-5 text-xs text-slate-300">
            <div className="font-mono font-bold uppercase text-[#34f5a1]">
              {champion.nameVi} chưa được chạy qua lô trích xuất chi tiết WR-Meta
            </div>
            <p className="text-slate-400">
              Để đảm bảo 100% nguyên bản không bịa đặt, dữ liệu chi tiết cho {champion.nameVi} sẽ
              được bổ sung ngay khi chạy cuốn chiếu các lô tiếp theo.
            </p>
            {wrmetaLink && (
              <a
                href={wrmetaLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded bg-[#34f5a1] px-3.5 py-2 font-mono text-xs font-black uppercase text-slate-950"
              >
                <span>Mở trang gốc trên WR-Meta</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ))}

      {/* ========================================================= */}
      {/* TAB 2: CÁCH CHƠI & COMBO (WR-META CHÍNH + WRCHINA PHỤ)    */}
      {/* ========================================================= */}
      {activeTab === 'guide' && (
        <ChampionGameplayGuideSection
          champion={champion}
          detail={championDetail}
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
      {/* TAB 3: KÈO, ĐỒNG MINH & ĐỒ KHẮC CHẾ — 100% WR-META        */}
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
      {/* TAB 4: CHỈ SỐ DNA 1–15, BẢN VÁ THẬT & GIÁO ÁN ĐỘC LẠ     */}
      {/* ========================================================= */}
      {activeTab === 'stats' && (
        <div className="space-y-5">
          {/* BẢNG 10 CHỈ SỐ CƠ BẢN WR-META TƯƠNG TÁC CẤP 1 -> 15 */}
          {dnaStats.length > 0 && (
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
                    01 / CHỈ SỐ CƠ BẢN TỐC CHIẾN (WR-META DNA)
                  </div>
                  <h2 className="mt-0.5 text-lg font-black uppercase text-white">
                    Bảng Thông Số {champion.nameVi} — Cấp {dnaLevel} / 15
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                  {[1, 5, 10, 15].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setDnaLevel(lv)}
                      className={`rounded border px-2.5 py-1 font-bold transition ${
                        dnaLevel === lv
                          ? 'border-[#34f5a1] bg-[#34f5a1] text-slate-950'
                          : 'border-white/15 bg-[#0a0e13] text-slate-300 hover:border-[#34f5a1]'
                      }`}
                    >
                      LV {lv}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-slate-400">CẤP 1</span>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={dnaLevel}
                    onChange={(e) => setDnaLevel(Number(e.target.value))}
                    className="h-1.5 flex-1 cursor-pointer accent-[#34f5a1]"
                  />
                  <span className="font-mono text-xs font-bold text-[#34f5a1]">CẤP 15</span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  {dnaStats.map((st, idx) => {
                    const computed = st.baseVal + st.perLvl * (dnaLevel - 1);
                    const formatted =
                      Math.abs(computed - Math.round(computed)) < 0.001
                        ? String(Math.round(computed))
                        : computed.toFixed(st.perLvl < 0.1 ? 3 : 1);
                    return (
                      <div
                        key={`${st.keyEn}-${idx}`}
                        className="rounded-lg border border-white/10 bg-[#0e141b] p-3"
                      >
                        <div className="font-mono text-[10px] uppercase text-slate-400">
                          {st.labelVi}
                        </div>
                        <div className="mt-1 font-mono text-lg font-black text-white">
                          {formatted}
                          {st.suffix ?? ''}
                        </div>
                        <div className="font-mono text-[10px] text-[#34f5a1]">
                          {st.perLvl > 0 ? `+${st.perLvl} / cấp` : 'Cố định'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          <div className="grid gap-5 lg:grid-cols-2">
            {/* LỊCH SỬ BẢN VÁ THẬT TỪ WR-META (DỊCH SẠCH 100% TIẾNG VIỆT) */}
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0e141b] px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#34f5a1]" />
                  <h2 className="font-mono text-xs font-black uppercase tracking-wider text-white">
                    Lịch Sử Bản Vá Thật (WR-Meta)
                  </h2>
                </div>
                {wrmetaLink && (
                  <a
                    href={wrmetaLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#34f5a1]"
                  >
                    Đối chiếu WR-Meta <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="space-y-3 p-4">
                {championDetail && championDetail.wrmeta.patchChanges.length > 0 ? (
                  championDetail.wrmeta.patchChanges.map((p, idx) => (
                    <div
                      key={`${p.patch}-${idx}`}
                      className="rounded-lg border border-white/10 bg-[#0e141b] p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-mono">
                          <span className="font-black text-white">BẢN {p.patch}</span>
                          <span className="text-[11px] text-slate-400">{p.dateText}</span>
                        </div>
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-black uppercase ${
                            p.changeType === 'buff'
                              ? 'border-[#34f5a1]/40 bg-[#34f5a1]/15 text-[#34f5a1]'
                              : p.changeType === 'nerf'
                                ? 'border-[#ff3b6b]/40 bg-[#ff3b6b]/15 text-[#ff3b6b]'
                                : p.changeType === 'rework'
                                  ? 'border-purple-400/40 bg-purple-500/15 text-purple-200'
                                  : 'border-sky-400/40 bg-sky-500/15 text-sky-300'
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
                          <div key={sIdx} className="border-t border-white/10 pt-2">
                            <div className="font-mono text-[11px] font-bold uppercase text-amber-300">
                              {sec.headingVi}
                            </div>
                            <ul className="mt-1 space-y-1 text-slate-200">
                              {sec.linesVi.map((line, lIdx) => (
                                <li key={lIdx}>• {line}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">
                    {championDetail
                      ? `Trang WR-Meta chưa ghi nhận mục lịch sử bản vá cho ${champion.nameVi}.`
                      : `Lịch sử bản vá chi tiết từ WR-Meta sẽ hiển thị sau khi chạy lô trích xuất của ${champion.nameVi}.`}
                  </p>
                )}
              </div>
            </section>

            {/* GIÁO ÁN ĐỘC LẠ CÁ NHÂN */}
            {comparison && (
              <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0a0e13]">
                <div className="flex items-center justify-between border-b border-white/10 bg-[#0e141b] px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    <h2 className="font-mono text-xs font-black uppercase tracking-wider text-amber-200">
                      Giáo Án &quot;Hay Nhưng Độc Lạ&quot; Của Bạn
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowOffForm((v) => !v)}
                    className="inline-flex items-center gap-1 rounded bg-[#34f5a1] px-2.5 py-1 font-mono text-[11px] font-black text-slate-950"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tạo giáo án
                  </button>
                </div>

                <div className="space-y-3 p-4">
                  {showOffForm && (
                    <form
                      onSubmit={handleCreateOffMeta}
                      className="space-y-2 rounded-lg border border-[#34f5a1]/35 bg-[#0e141b] p-3"
                    >
                      <input
                        type="text"
                        required
                        value={quickOffTitle}
                        onChange={(e) => setQuickOffTitle(e.target.value)}
                        placeholder={`VD: ${champion.nameVi} phong cách Độc Lạ...`}
                        className="w-full rounded border border-white/15 bg-[#0a0e13] px-2.5 py-1.5 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={quickOffNotes}
                        onChange={(e) => setQuickOffNotes(e.target.value)}
                        placeholder="Ghi chú lối đánh và điểm khác biệt so với build chuẩn..."
                        className="w-full rounded border border-white/15 bg-[#0a0e13] p-2 text-xs text-white"
                      />
                      <button
                        type="submit"
                        className="rounded bg-[#34f5a1] px-3 py-1 font-mono text-xs font-black text-slate-950"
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
                          className="rounded-lg border border-amber-400/25 bg-[#0e141b] p-3 text-xs"
                        >
                          <div className="font-bold text-amber-200">{pb.titleVi}</div>
                          {pb.notesVi && <p className="mt-1 text-slate-300">{pb.notesVi}</p>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">
                      Bạn chưa lưu giáo án Độc Lạ nào cho {champion.nameVi}. Bấm nút Tạo giáo án bên
                      trên để lưu lối đánh riêng.
                    </p>
                  )}
                </div>
              </section>
            )}
          </div>

          <ChampionFullStatsPanel
            champion={champion}
            wikiData={wikiData}
            itemMap={itemMap}
            runeMap={runeMap}
            spellMap={spellMap}
          />
        </div>
      )}
    </div>
  );
};
