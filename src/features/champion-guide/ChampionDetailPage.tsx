import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Flame,
} from 'lucide-react';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import type { InlineSkillRef } from '../../shared/InlineSkillText.tsx';
import { ChampionWrMetaBuildSection } from './ChampionWrMetaBuildSection.tsx';
import { ChampionGameplayGuideSection } from './ChampionGameplayGuideSection.tsx';
import { ChampionCounterAndSynergySection } from './ChampionCounterAndSynergySection.tsx';
import { useChampionDetailFile } from './useChampionDetailFile.ts';
import { LANE_MAP_VI, ROLE_MAP_VI } from '../../shared/constants-vi.ts';

type WrMetaTabId =
  | 'build'
  | 'dna'
  | 'patch'
  | 'counters'
  | 'counter-items'
  | 'combo'
  | 'tips'
  | 'con';

const WRMETA_TABS: Array<{ id: WrMetaTabId; labelVi: string }> = [
  { id: 'build', labelVi: 'Trang Bị & Ngọc' },
  { id: 'dna', labelVi: 'DNA & Kỹ Năng' },
  { id: 'patch', labelVi: 'Bản Vá' },
  { id: 'counters', labelVi: 'Khắc Chế' },
  { id: 'counter-items', labelVi: 'Đồ Khắc Chế' },
  { id: 'combo', labelVi: 'Combo' },
  { id: 'tips', labelVi: 'Mẹo Chơi' },
  { id: 'con', labelVi: 'Mạnh & Yếu' },
];

/**
 * Chuyển đổi tham số `?tab=` sang đúng 8 tab chuẩn WR-Meta.
 * Giữ tương thích ngược cho các liên kết bookmark cũ:
 * - mặc định / `build` (Tổng Quan & Build) -> `build`
 * - `guide` (Cách Chơi & Combo) -> `combo`
 * - `matchups` (Kèo, Đồng Minh & Đồ Khắc Chế) -> `counters`
 * - `stats` / `deep` (Chỉ Số, Độc Lạ & Bản Vá) -> `dna`
 */
function resolveTabParam(raw: string | null): WrMetaTabId {
  switch (raw) {
    case 'dna':
    case 'stats':
    case 'deep':
      return 'dna';
    case 'patch':
      return 'patch';
    case 'counters':
    case 'matchups':
      return 'counters';
    case 'counter-items':
      return 'counter-items';
    case 'combo':
    case 'guide':
      return 'combo';
    case 'tips':
      return 'tips';
    case 'con':
      return 'con';
    default:
      return 'build';
  }
}

export const ChampionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSkillIdx, setSelectedSkillIdx] = useState<number>(0);

  const {
    championMap,
    itemMap,
    runeMap,
    spellMap,
    encyclopedia,
  } = useAppData();

  const activeTab = resolveTabParam(searchParams.get('tab'));
  const champion = id ? championMap.get(id) : undefined;
  const { detail: championDetail, loading: detailLoading } = useChampionDetailFile(id);

  const inlineSkills = useMemo<InlineSkillRef[]>(() => {
    if (!championDetail) return [];
    return championDetail.wrmeta.abilities.map((ab) => ({
      keyLabel: ab.keyLabel,
      nameVi: ab.nameVi,
      nameEn: ab.nameEn,
      iconUrl: ab.iconUrl,
    }));
  }, [championDetail]);

  if (!champion) {
    return (
      <div className="space-y-3 rounded-lg border border-white/10 bg-[#0a0e13] p-6 text-center">
        <p className="text-sm text-slate-300">Không tìm thấy thông tin tướng này.</p>
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 rounded bg-[#34f5a1] px-4 py-2 font-mono text-xs font-black uppercase text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Danh Sách Tướng
        </Link>
      </div>
    );
  }

  const handleTabChange = (tab: WrMetaTabId) => {
    if (tab === 'build') setSearchParams({});
    else setSearchParams({ tab });
  };

  const handleHeroSkillClick = (idx: number) => {
    setSelectedSkillIdx(idx);
    handleTabChange('dna');
  };

  const wm = championDetail?.wrmeta;
  const encItems = encyclopedia?.items ?? [];
  const heroSplashUrl = wm?.heroSplashUrl;
  const wrmetaLink = championDetail?.sources.wrmetaUrl;
  const patchLabel = wm?.wrmetaPatchLabel || championDetail?.patch || '';
  const primaryLaneLabel =
    wm?.laneTitleVi ?? (champion.primaryLanes[0] ? LANE_MAP_VI[champion.primaryLanes[0]] : '');

  return (
    <div className="space-y-4">
      {/* Thanh điều hướng nhỏ trên cùng */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/tuong"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-slate-400 hover:text-[#34f5a1]"
        >
          <ArrowLeft className="h-4 w-4" />
          Danh Sách Tướng
        </Link>

        {wrmetaLink && (
          <a
            href={wrmetaLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#34f5a1] hover:bg-[#34f5a1]/20"
          >
            <span>Nguồn WR-Meta.com</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {/* ================================================================= */}
      {/* HERO HEADER Y HỆT .champ-profile-hero CỦA WR-META.COM             */}
      {/* ================================================================= */}
      <header className="relative overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
        {/* Ảnh bìa splash nền */}
        {heroSplashUrl && (
          <div className="pointer-events-none absolute inset-0">
            <img
              src={heroSplashUrl}
              alt={champion.nameVi}
              className="h-full w-full object-cover object-top opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0e13] via-[#0a0e13]/85 to-[#0a0e13]/60" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e13] via-transparent to-transparent" />
          </div>
        )}

        <div className="relative z-10 p-4 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-[#34f5a1]/60 bg-[#0e141b] shadow-[0_0_24px_rgba(52,245,161,0.18)] sm:h-24 sm:w-24">
                {heroSplashUrl ? (
                  <img
                    src={heroSplashUrl}
                    alt={champion.nameVi}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <ChampionAvatar champion={champion} size="lg" />
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase">
                  {primaryLaneLabel && (
                    <span className="rounded border border-[#34f5a1]/50 bg-[#34f5a1]/15 px-2 py-0.5 text-[#34f5a1]">
                      {primaryLaneLabel}
                    </span>
                  )}
                  {patchLabel && (
                    <span className="rounded border border-white/20 bg-white/5 px-2 py-0.5 text-slate-200">
                      BẢN {patchLabel}
                    </span>
                  )}
                  {wm?.updatedDateVi && (
                    <span className="text-[10px] font-normal text-slate-400">
                      Cập nhật: {wm.updatedDateVi}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl font-black uppercase tracking-wide text-white sm:text-3xl">
                  {champion.nameVi}{' '}
                  <span className="text-[#34f5a1]">— Hướng Dẫn Lên Đồ &amp; Cách Chơi</span>
                </h1>

                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] uppercase">
                  <span className="text-slate-400">Vai trò:</span>
                  {champion.roles.map((r) => (
                    <span
                      key={r}
                      className="rounded border border-white/15 bg-[#0e141b]/90 px-2 py-0.5 font-bold text-slate-200"
                    >
                      {ROLE_MAP_VI[r]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Dải 5 icon kỹ năng nhanh P · Q · W · E · R giống hệt Hero WR-Meta */}
            {wm && wm.abilities.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {wm.abilities.map((ab, idx) => (
                  <button
                    key={ab.slot}
                    type="button"
                    onClick={() => handleHeroSkillClick(idx)}
                    title={`${ab.keyLabel}: ${ab.nameVi}`}
                    className="group relative h-11 w-11 overflow-hidden rounded border border-white/25 bg-[#0e141b] transition hover:border-[#34f5a1]"
                  >
                    {ab.iconUrl ? (
                      <img
                        src={ab.iconUrl}
                        alt={ab.nameVi}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-mono text-xs font-black text-white">
                        {ab.keyLabel}
                      </span>
                    )}
                    <span className="absolute bottom-0 right-0 rounded-tl bg-black/85 px-1 font-mono text-[9px] font-black text-[#34f5a1]">
                      {ab.keyLabel}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* =============================================================== */}
          {/* THANH 8 TAB NGANG ĐÚNG 100% THỨ TỰ WR-META.COM/1-AHRI.HTML      */}
          {/* =============================================================== */}
          <nav
            aria-label="Mục hướng dẫn tướng WR-Meta"
            className="mt-5 flex overflow-x-auto border border-white/15 bg-[#0e141b]"
          >
            {WRMETA_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex-1 whitespace-nowrap border-b-2 border-r border-r-white/10 px-3 py-2.5 text-center font-mono text-[11px] font-extrabold uppercase tracking-wider transition last:border-r-0 ${
                    active
                      ? 'border-b-[#34f5a1] bg-[#34f5a1]/15 text-[#34f5a1]'
                      : 'border-b-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {tab.labelVi}
                </button>
              );
            })}
          </nav>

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
      </header>

      {/* ================================================================= */}
      {/* NỘI DUNG TỪNG TAB — 100% NGUYÊN BẢN WR-META                       */}
      {/* ================================================================= */}
      {detailLoading ? (
        <div className="rounded-lg border border-white/10 bg-[#0a0e13] p-6 text-center font-mono text-xs text-slate-400">
          Đang tải hướng dẫn {champion.nameVi} từ WR-Meta...
        </div>
      ) : !championDetail ? (
        <div className="space-y-3 rounded-lg border border-white/10 bg-[#0a0e13] p-5 text-xs text-slate-300">
          <div className="font-mono font-bold uppercase text-[#34f5a1]">
            {champion.nameVi} chưa được chạy lô trích xuất từ WR-Meta
          </div>
          <p className="text-slate-400">
            Hệ thống chỉ hiển thị dữ liệu thật từ wr-meta.com và không tự bịa nội dung. Tướng này sẽ
            có đầy đủ 8 mục khi chạy lô đồng bộ tiếp theo.
          </p>
        </div>
      ) : (
        <>
          {activeTab === 'build' && (
            <ChampionWrMetaBuildSection
              champion={champion}
              detail={championDetail}
              itemMap={itemMap}
              runeMap={runeMap}
              spellMap={spellMap}
              view="build"
            />
          )}

          {activeTab === 'dna' && (
            <ChampionWrMetaBuildSection
              champion={champion}
              detail={championDetail}
              itemMap={itemMap}
              runeMap={runeMap}
              spellMap={spellMap}
              view="dna"
              selectedSkillIdx={selectedSkillIdx}
              onSelectSkillIdx={setSelectedSkillIdx}
            />
          )}

          {activeTab === 'patch' && (
            <section className="overflow-hidden rounded-lg border border-white/10 bg-[#0a0e13]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0e141b] px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#34f5a1]" />
                  <div>
                    <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#34f5a1]">
                      HỒ SƠ TƯỚNG / LỊCH SỬ CÂN BẰNG
                    </div>
                    <h2 className="text-lg font-black uppercase tracking-wide text-white">
                      Lịch Sử Bản Vá <span className="text-[#34f5a1]">{champion.nameVi}</span>
                    </h2>
                  </div>
                </div>
                {wrmetaLink && (
                  <a
                    href={wrmetaLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[#34f5a1]/40 bg-[#34f5a1]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#34f5a1]"
                  >
                    <span>WR-META.COM</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="space-y-3 p-4 sm:p-5">
                {championDetail.wrmeta.patchChanges.length > 0 ? (
                  championDetail.wrmeta.patchChanges.map((p, idx) => (
                    <div
                      key={`${p.patch}-${idx}`}
                      className="rounded border border-white/10 bg-[#0e141b] p-3.5 text-xs"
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

                      <div className="mt-2.5 space-y-2">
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
                    Trang gốc chưa ghi nhận lịch sử bản vá cho {champion.nameVi}.
                  </p>
                )}
              </div>
            </section>
          )}

          {activeTab === 'counters' && (
            <ChampionCounterAndSynergySection
              champion={champion}
              detail={championDetail}
              championMap={championMap}
              itemMap={itemMap}
              encyclopediaItems={encItems}
              view="counters"
            />
          )}

          {activeTab === 'counter-items' && (
            <ChampionCounterAndSynergySection
              champion={champion}
              detail={championDetail}
              championMap={championMap}
              itemMap={itemMap}
              encyclopediaItems={encItems}
              view="counter-items"
            />
          )}

          {activeTab === 'combo' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              wrchinaGuide={championDetail.wrchinaGuide}
              wrchinaGuideUrl={championDetail.sources.wrchinaGuideUrl}
              inlineSkills={inlineSkills}
              view="combo"
            />
          )}

          {activeTab === 'tips' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              wrchinaGuide={championDetail.wrchinaGuide}
              wrchinaGuideUrl={championDetail.sources.wrchinaGuideUrl}
              inlineSkills={inlineSkills}
              view="tips"
            />
          )}

          {activeTab === 'con' && (
            <ChampionGameplayGuideSection
              champion={champion}
              detail={championDetail}
              wrchinaGuide={championDetail.wrchinaGuide}
              wrchinaGuideUrl={championDetail.sources.wrchinaGuideUrl}
              inlineSkills={inlineSkills}
              view="con"
            />
          )}
        </>
      )}
    </div>
  );
};
