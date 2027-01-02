import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Play,
} from 'lucide-react';
import type { Champion } from '../../core/types/index.ts';
import type {
  ChampionDetailFile,
  ChampionDetailWrChinaGuideBlock,
} from '../../core/types/champion-detail-file.ts';
import { RichSkillText, type InlineSkillRef } from '../../shared/InlineSkillText.tsx';
import type { InlineEntityRef } from '../../shared/InlineEntityText.tsx';
import { LaneIconSvg } from '../../shared/WrMetaIcons.tsx';
import { resolveSelfHostedVideoUrl } from '../../shared/media-url.ts';

interface ChampionGameplayGuideSectionProps {
  champion: Champion;
  detail?: ChampionDetailFile | null;
  wrchinaGuide?: ChampionDetailWrChinaGuideBlock;
  wrchinaGuideUrl?: string;
  inlineSkills: InlineSkillRef[];
  guideEntities?: InlineEntityRef[];
  view?: 'combo' | 'tips' | 'con';
}

const AA_SWORD_ICON_URL = 'https://wr-meta.com/uploads/aa.png';
const EAA_SWORD_ICON_URL = 'https://wr-meta.com/uploads/eaa.webp';
const FLASH_ICON_URL = 'https://wr-meta.com/uploads/posts/2023-08/1691694210_flash.avif';
const IGNITE_ICON_URL = 'https://wr-meta.com/uploads/posts/2023-08/1691695236_ignite.webp';
const STASIS_ICON_URL = 'https://wr-meta.com/uploads/posts/2025-07/1753389628_stasis-enchant.avif';
const PROTOBELT_ICON_URL = 'https://wiki.leagueoflegends.com/en-us/images/Protobelt_Enchant_WR_item.png';

export const ChampionGameplayGuideSection: React.FC<ChampionGameplayGuideSectionProps> = ({
  champion,
  detail,
  wrchinaGuide,
  wrchinaGuideUrl,
  inlineSkills,
  guideEntities,
  view = 'combo',
}) => {
  const wm = detail?.wrmeta;
  const [playingComboKey, setPlayingComboKey] = useState<string | null>(null);
  const [openDifficulties, setOpenDifficulties] = useState<Record<string, boolean>>({
    severe: false,
    hard: true,
    medium: true,
    easy: true,
  });

  const toggleDifficulty = (key: string) => {
    setOpenDifficulties((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const laneIdForIcon = useMemo(() => {
    const t = (wm?.laneTitleVi ?? '').toLowerCase();
    if (t.includes('baron')) return 'baron' as const;
    if (t.includes('rừng')) return 'jungle' as const;
    if (t.includes('giữa') || t.includes('mid')) return 'mid' as const;
    if (t.includes('rồng') || t.includes('duo')) return 'dragon' as const;
    if (t.includes('hỗ trợ')) return 'support' as const;
    return champion.primaryLanes[0] ?? 'mid';
  }, [wm?.laneTitleVi, champion.primaryLanes]);

  const abilityByKey = useMemo(() => {
    const map = new Map<string, { nameVi: string; iconUrl: string }>();
    for (const ab of wm?.abilities ?? []) {
      map.set(ab.keyLabel.toUpperCase(), { nameVi: ab.nameVi, iconUrl: ab.iconUrl });
    }
    return map;
  }, [wm?.abilities]);

  if (!wm) {
    return (
      <div className="rounded border border-[#263036] bg-[#0e1214] p-5 font-mono text-xs text-[#c9c9c9]">
        Tướng <strong className="text-white">{champion.nameVi}</strong> đang chờ chạy lô trích xuất
        chi tiết từ <strong className="text-[#1cfb8c]">wr-meta.com</strong>.
      </div>
    );
  }

  // =========================================================================
  // TAB 6: COMBO KỸ NĂNG — 2 CỘT VIDEO MP4 + Ô ẢNH KỸ NĂNG 56px & KIẾM AA (Y HỆT WR-META)
  // =========================================================================
  if (view === 'combo') {
    const resolveStepVisual = (rawStep: string, explicitStepIconUrl?: string) => {
      const up = rawStep.trim().toUpperCase();
      const safeExplicit =
        explicitStepIconUrl && !explicitStepIconUrl.includes('game.gtimg.cn')
          ? explicitStepIconUrl
          : undefined;

      if (up === 'EAA') {
        return {
          label: 'eAA',
          title: 'Đòn đánh cường hóa (eAA)',
          iconUrl: safeExplicit && /eaa/i.test(safeExplicit) ? safeExplicit : EAA_SWORD_ICON_URL,
          frameBorder: 'border-[#60f0ff]/85 shadow-[0_0_16px_rgba(96,240,255,0.35)]',
          badgeBorder: 'border-[#60f0ff] text-[#60f0ff]',
        };
      }
      if (up === 'AA') {
        return {
          label: 'AA',
          title: 'Đánh thường (AA)',
          iconUrl: safeExplicit ?? AA_SWORD_ICON_URL,
          frameBorder: 'border-[#d7dfe3]/75',
          badgeBorder: 'border-[#d7dfe3] text-[#e5e7eb]',
        };
      }
      if (up === 'HR' || up === 'PROTOBELT') {
        return {
          label: 'HR',
          title: 'Đai Lưng Hextech (Protobelt)',
          iconUrl: safeExplicit ?? PROTOBELT_ICON_URL,
          frameBorder: 'border-[#60f0ff]/75',
          badgeBorder: 'border-[#60f0ff] text-[#60f0ff]',
        };
      }
      if (up === 'FLASH' || up === 'F') {
        return {
          label: 'F',
          title: 'Tốc Biến (Flash)',
          iconUrl: safeExplicit ?? FLASH_ICON_URL,
          frameBorder: 'border-[#ffbc00]/80',
          badgeBorder: 'border-[#ffbc00] text-[#ffbc00]',
        };
      }
      if (up === 'IGNITE' || up === 'IG') {
        return {
          label: 'IG',
          title: 'Thiêu Đốt (Ignite)',
          iconUrl: safeExplicit ?? IGNITE_ICON_URL,
          frameBorder: 'border-[#ff6b3d]/80',
          badgeBorder: 'border-[#ff6b3d] text-[#ff6b3d]',
        };
      }
      if (up === 'STASIS' || up === 'ZHONYA') {
        return {
          label: 'ST',
          title: 'Đồng Hồ Cát Zhonya (Stasis)',
          iconUrl: safeExplicit ?? STASIS_ICON_URL,
          frameBorder: 'border-[#ffbc00]/80',
          badgeBorder: 'border-[#ffbc00] text-[#ffbc00]',
        };
      }
      const baseKey = up.startsWith('R')
        ? 'R'
        : up.startsWith('Q')
          ? 'Q'
          : up.startsWith('W')
            ? 'W'
            : up.startsWith('E')
              ? 'E'
              : 'P';
      const ab = abilityByKey.get(baseKey);
      if (baseKey === 'Q') {
        return {
          label: up,
          title: ab ? `(${up}) ${ab.nameVi}` : up,
          iconUrl: safeExplicit ?? ab?.iconUrl ?? '',
          frameBorder: 'border-[#1cfb8c]/70',
          badgeBorder: 'border-[#ffbc00] text-[#ffbc00]',
        };
      }
      if (baseKey === 'W') {
        return {
          label: up,
          title: ab ? `(${up}) ${ab.nameVi}` : up,
          iconUrl: safeExplicit ?? ab?.iconUrl ?? '',
          frameBorder: 'border-[#1cfb8c]/70',
          badgeBorder: 'border-[#2bff65] text-[#2bff65]',
        };
      }
      if (baseKey === 'E') {
        return {
          label: up,
          title: ab ? `(${up}) ${ab.nameVi}` : up,
          iconUrl: safeExplicit ?? ab?.iconUrl ?? '',
          frameBorder: 'border-[#1cfb8c]/70',
          badgeBorder: 'border-[#60f0ff] text-[#60f0ff]',
        };
      }
      if (baseKey === 'R') {
        return {
          label: up,
          title: ab ? `(${up}) ${ab.nameVi}` : up,
          iconUrl: safeExplicit ?? ab?.iconUrl ?? '',
          frameBorder: 'border-[#1cfb8c]/70',
          badgeBorder: 'border-[#ff1c5c] text-[#ff1c5c]',
        };
      }
      return {
        label: up,
        title: ab ? `(P) ${ab.nameVi}` : up,
        iconUrl: safeExplicit ?? ab?.iconUrl ?? '',
        frameBorder: 'border-[#a56cff]/75',
        badgeBorder: 'border-[#a56cff] text-[#a56cff]',
      };
    };

    return (
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              HƯỚNG DẪN TƯỚNG / COMBO KỸ NĂNG
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white sm:text-xl">
              <span className="text-[#1cfb8c]">{champion.nameVi}</span> — Chuỗi Combo Kỹ Năng
            </h2>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Xem video minh họa thực chiến kèm thứ tự tung chiêu &amp; xen kẽ đánh thường chuẩn WR-Meta.
            </p>
          </div>
          {detail?.sources.wrmetaUrl && (
            <a
              href={detail.sources.wrmetaUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
            >
              <span>WR-META.COM</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {(() => {
            type ComboTierKey = 'severe' | 'hard' | 'medium' | 'easy';
            type ComboItem = NonNullable<typeof wm.combos>[number];

            const classifyCombo = (cb: ComboItem): ComboTierKey => {
              const t = `${cb.tierVi ?? ''} ${cb.titleVi ?? ''}`.toLowerCase();
              if (t.includes('rất khó') || t.includes('severe')) return 'severe';
              if (t.includes('khó') || t.includes('hard') || cb.steps.length >= 7) return 'hard';
              if (t.includes('trung bình') || t.includes('medium') || cb.steps.includes('F') || cb.steps.includes('FLASH')) return 'medium';
              return 'easy';
            };

            const buckets: Record<ComboTierKey, ComboItem[]> = {
              severe: [],
              hard: [],
              medium: [],
              easy: [],
            };

            for (const cb of wm.combos ?? []) {
              buckets[classifyCombo(cb)].push(cb);
            }

            const qAb = wm.abilities.find((a) => a.keyLabel === 'Q');
            const wAb = wm.abilities.find((a) => a.keyLabel === 'W');
            const eAb = wm.abilities.find((a) => a.keyLabel === 'E');
            const rAb = wm.abilities.find((a) => a.keyLabel === 'R');

            if (buckets.easy.length === 0 && qAb && wAb) {
              buckets.easy.push({
                tierVi: 'COMBO 1 / DỄ',
                titleVi: `${champion.nameVi} Trao Đổi Nhanh Đi Đường`,
                steps: eAb ? ['E', 'Q', 'W', 'AA'] : ['Q', 'W', 'AA'],
                introVi: 'Combo cấu rỉa và trao đổi chiêu ngắn an toàn nhất trong giai đoạn đi đường.',
                detailVi: `Mở đầu bằng ${eAb ? `${eAb.nameVi} → ` : ''}${qAb.nameVi} kết hợp ${wAb.nameVi} rồi xen kẽ đánh thường (AA) trước khi lùi về vị trí an toàn.`,
                videoUrl: '',
                posterUrl: '',
              });
            }
            if (buckets.medium.length === 0 && qAb && rAb) {
              buckets.medium.push({
                tierVi: 'COMBO 1 / TRUNG BÌNH',
                titleVi: `${champion.nameVi} Tốc Biến Bắt Chủ Lực`,
                steps: eAb ? ['E', 'F', 'Q', 'W', 'R', 'AA'] : ['F', 'Q', 'W', 'R', 'AA'],
                introVi: 'Combo tạo bất ngờ bằng Tốc Biến (F) để thu hẹp khoảng cách và dứt điểm mục tiêu yếu máu.',
                detailVi: `Dùng Tốc Biến (F) ngay khi tung ${eAb ? eAb.nameVi : qAb.nameVi} để đối phương không kịp phản xạ, sau đó dồn trọn ${wAb ? `${wAb.nameVi} + ` : ''}${rAb.nameVi} kết liễu.`,
                videoUrl: '',
                posterUrl: '',
              });
            }

            const sections: Array<{
              key: ComboTierKey;
              labelVi: string;
              subVi: string;
              accentCls: string;
            }> = [
              {
                key: 'severe',
                labelVi: 'RẤT KHÓ',
                subVi: 'THỰC HIỆN NÂNG CAO',
                accentCls: 'border-[#ff1c5c]/50 text-[#ff1c5c]',
              },
              {
                key: 'hard',
                labelVi: 'KHÓ',
                subVi: 'COMBO NÂNG CAO',
                accentCls: 'border-[#ffbc00]/50 text-[#ffbc00]',
              },
              {
                key: 'medium',
                labelVi: 'TRUNG BÌNH',
                subVi: 'COMBO TRUNG CẤP',
                accentCls: 'border-[#60f0ff]/50 text-[#60f0ff]',
              },
              {
                key: 'easy',
                labelVi: 'DỄ',
                subVi: 'COMBO CƠ BẢN',
                accentCls: 'border-[#1cfb8c]/50 text-[#1cfb8c]',
              },
            ];

            return sections.map((sec) => {
              const items = buckets[sec.key];
              const isOpen = Boolean(openDifficulties[sec.key]);
              return (
                <div
                  key={sec.key}
                  className="overflow-hidden rounded border border-[#263036] bg-[#0c0f10]"
                >
                  <button
                    type="button"
                    onClick={() => toggleDifficulty(sec.key)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 bg-[#101518] px-4 py-3 text-left transition hover:bg-[#141c20]"
                  >
                    <div className="flex flex-wrap items-center gap-2.5 font-mono">
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] font-black uppercase ${sec.accentCls}`}
                      >
                        {sec.labelVi}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#9fb0b9]">
                        {sec.subVi}
                      </span>
                      <span className="rounded bg-[#1a2328] px-2 py-0.5 text-[10px] font-bold text-[#d7dfe3]">
                        {items.length} combo
                      </span>
                    </div>
                    <span className="font-mono text-sm font-black text-[#1cfb8c]">
                      {isOpen ? '×' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="space-y-4 border-t border-[#263036] p-4 sm:p-5">
                      {items.length === 0 ? (
                        <p className="font-mono text-xs text-[#7f8e95]">
                          Chưa có combo ở mức độ {sec.labelVi} cho {champion.nameVi}.
                        </p>
                      ) : (
                        items.map((cb, idx) => {
                          const comboKey = `${sec.key}-${idx}`;
                          const isPlaying = playingComboKey === comboKey;
                          const hasVideo = Boolean(cb.videoUrl);
                          return (
                            <article
                              key={comboKey}
                              className="overflow-hidden rounded border border-[#263036] bg-[#0e1214] p-4 sm:p-5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                                  {cb.tierVi}
                                </div>
                                <span className="rounded border border-[#263036] bg-[#0c0f10] px-2 py-0.5 font-mono text-[11px] font-black tracking-widest text-[#60f0ff]">
                                  {cb.steps.join('')}
                                </span>
                              </div>
                              <h3 className="mt-1 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
                                {cb.titleVi}
                              </h3>

                              <div className="mt-4 grid gap-5 lg:grid-cols-12 lg:items-center">
                                <div className="lg:col-span-5">
                                  {hasVideo ? (
                                    <div className="relative overflow-hidden rounded border border-[#263036] bg-black shadow-xl">
                                      {isPlaying ? (
                                        <video
                                          key={cb.videoUrl}
                                          src={resolveSelfHostedVideoUrl(cb.videoUrl)}
                                          poster={cb.posterUrl}
                                          controls
                                          autoPlay
                                          playsInline
                                          onError={(e) => {
                                            const el = e.currentTarget;
                                            if (cb.videoUrl && el.src !== cb.videoUrl) {
                                              el.src = cb.videoUrl;
                                              el.load();
                                              void el.play().catch(() => {});
                                            }
                                          }}
                                          className="aspect-video w-full bg-black object-contain"
                                        />
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => setPlayingComboKey(comboKey)}
                                          className="group relative block aspect-video w-full overflow-hidden bg-black text-left"
                                        >
                                          {cb.posterUrl ? (
                                            <img
                                              src={cb.posterUrl}
                                              alt={cb.titleVi}
                                              className="h-full w-full object-cover opacity-85 transition duration-300 group-hover:scale-[1.02] group-hover:opacity-100"
                                            />
                                          ) : (
                                            <div className="h-full w-full bg-[#12181b]" />
                                          )}
                                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 transition group-hover:bg-black/20">
                                            <span className="flex h-12 w-16 items-center justify-center rounded border-2 border-[#1cfb8c] bg-[#0c0f10]/85 text-[#1cfb8c] shadow-[0_0_24px_rgba(28,251,140,0.35)] transition group-hover:scale-105">
                                              <Play className="h-5 w-5 fill-current" />
                                            </span>
                                            <span className="mt-2 font-mono text-xs font-bold text-[#1cfb8c] drop-shadow">
                                              {cb.titleVi}
                                            </span>
                                          </div>
                                        </button>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="flex aspect-video flex-col items-center justify-center gap-1.5 rounded border border-[#263036] bg-[#12181b] p-4 text-center font-mono text-xs text-[#9fb0b9]">
                                      <span className="text-[11px] font-black uppercase text-[#1cfb8c]">
                                        CHUỖI PHÍM NHANH
                                      </span>
                                      <span className="text-base font-black tracking-wider text-white">
                                        {cb.steps.join(' → ')}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="lg:col-span-7">
                                  <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-6 lg:justify-start">
                                    {cb.steps.map((step, sIdx) => {
                                      const vis = resolveStepVisual(step, cb.stepIcons?.[sIdx]);
                                      return (
                                        <React.Fragment key={`${step}-${sIdx}`}>
                                          <div
                                            title={vis.title}
                                            className="relative flex flex-col items-center pb-3"
                                          >
                                            <div
                                              className={`h-16 w-16 overflow-hidden rounded-[2px] border-[1.5px] bg-[#0b0f11] shadow-md ${vis.frameBorder}`}
                                            >
                                              {vis.iconUrl ? (
                                                <img
                                                  src={vis.iconUrl}
                                                  alt={vis.title}
                                                  className="h-full w-full object-cover"
                                                />
                                              ) : (
                                                <div className="flex h-full w-full items-center justify-center font-mono text-sm font-black text-white">
                                                  {vis.label}
                                                </div>
                                              )}
                                            </div>
                                            <span
                                              className={`absolute bottom-0 rounded-[2px] border bg-[#0c0f10] px-2 py-0.5 font-mono text-[10px] font-black leading-none ${vis.badgeBorder}`}
                                            >
                                              {vis.label}
                                            </span>
                                          </div>
                                          {sIdx < cb.steps.length - 1 && (
                                            <ChevronRight className="mb-3 h-4 w-4 shrink-0 text-[#1cfb8c]/60" />
                                          )}
                                        </React.Fragment>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>

                              <div className="mt-5 space-y-2.5 border-t border-[#263036]/80 pt-4 font-mono">
                                {cb.introVi && (
                                  <p className="text-xs leading-relaxed text-[#9ca8af]">
                                    <RichSkillText text={cb.introVi} skills={inlineSkills} entities={guideEntities} />
                                  </p>
                                )}
                                <p className="text-xs leading-relaxed text-[#e5e7eb] sm:text-[13px]">
                                  <RichSkillText text={cb.detailVi} skills={inlineSkills} entities={guideEntities} />
                                </p>
                              </div>
                            </article>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            });
          })()}
        </div>
      </section>
    );
  }

  // =========================================================================
  // TAB 8: ĐIỂM MẠNH & ĐIỂM YẾU — THẺ EDITORIAL TỐI CHUẨN #wrm2-guide-panel-con
  // =========================================================================
  if (view === 'con') {
    return (
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
            HƯỚNG DẪN TƯỚNG / ĐIỂM MẠNH &amp; ĐIỂM YẾU
          </div>
          <h2 className="mt-0.5 flex flex-wrap items-center gap-2 text-lg font-black uppercase tracking-wide text-white sm:text-xl">
            <LaneIconSvg lane={laneIdForIcon} className="h-5 w-5 text-[#1cfb8c]" />
            <span className="text-[#1cfb8c]">{wm.laneTitleVi} {champion.nameVi}</span>
            <span>— Điểm Mạnh Và Điểm Yếu</span>
          </h2>
          <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
            Khám phá ưu thế nổi bật và các điểm yếu cần phòng tránh của {champion.nameVi} tại {wm.laneTitleVi}.
          </p>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Card 01: ĐIỂM MẠNH */}
          <article className="overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#7f8e95]">
                  01 / PHÂN TÍCH KÈO ĐẤU
                </div>
                <h3 className="mt-0.5 text-base font-black uppercase tracking-wide text-[#1cfb8c] sm:text-lg">
                  ĐIỂM MẠNH
                </h3>
              </div>
              <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-wider text-[#1cfb8c]">
                LỢI THẾ
              </span>
            </header>
            <div className="space-y-3 p-4 font-mono text-xs leading-relaxed text-[#d7dfe3] sm:p-5 sm:text-[13px]">
              {wm.strengthsVi && wm.strengthsVi.length > 0 ? (
                wm.strengthsVi.map((s, i) => (
                  <p key={i}>
                    <RichSkillText text={s} skills={inlineSkills} entities={guideEntities} />
                  </p>
                ))
              ) : (
                <p className="text-[#7f8e95]">Chưa có dữ liệu điểm mạnh.</p>
              )}
            </div>
          </article>

          {/* Card 02: ĐIỂM YẾU */}
          <article className="overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#7f8e95]">
                  02 / PHÂN TÍCH KÈO ĐẤU
                </div>
                <h3 className="mt-0.5 text-base font-black uppercase tracking-wide text-[#ff1c5c] sm:text-lg">
                  ĐIỂM YẾU
                </h3>
              </div>
              <span className="rounded border border-[#ff1c5c]/45 bg-[#ff1c5c]/10 px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-wider text-[#ff1c5c]">
                RỦI RO
              </span>
            </header>
            <div className="space-y-3 p-4 font-mono text-xs leading-relaxed text-[#d7dfe3] sm:p-5 sm:text-[13px]">
              {wm.weaknessesVi && wm.weaknessesVi.length > 0 ? (
                wm.weaknessesVi.map((w, i) => (
                  <p key={i}>
                    <RichSkillText text={w} skills={inlineSkills} entities={guideEntities} />
                  </p>
                ))
              ) : (
                <p className="text-[#7f8e95]">Chưa có dữ liệu điểm yếu.</p>
              )}
            </div>
          </article>
        </div>
      </section>
    );
  }

  // =========================================================================
  // TAB 7: MẸO CHƠI — THẺ EDITORIAL XẾP DỌC CHUẨN .wrm2-legacy-editorial + NGĂN GẬP WRCHINA
  // =========================================================================
  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
            HƯỚNG DẪN TƯỚNG / MẸO CHƠI
          </div>
          <h2 className="mt-0.5 flex flex-wrap items-center gap-2 text-lg font-black uppercase tracking-wide text-white sm:text-xl">
            <LaneIconSvg lane={laneIdForIcon} className="h-5 w-5 text-[#1cfb8c]" />
            <span className="text-[#1cfb8c]">{wm.laneTitleVi} {champion.nameVi}</span>
            <span>— Mẹo Chơi Thực Chiến</span>
          </h2>
          <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
            Mẹo đi đường, xử lý kèo đấu và quyết định chiến thuật khi chơi {champion.nameVi} tại {wm.laneTitleVi}.
          </p>
        </div>

        <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-2">
          {wm.tipsSections && wm.tipsSections.length > 0 ? (
            wm.tipsSections.map((sec, sIdx) => {
              const isFullWidthLast =
                wm.tipsSections!.length % 2 === 1 && sIdx === wm.tipsSections!.length - 1;
              return (
                <article
                  key={sIdx}
                  className={`overflow-hidden rounded border border-[#263036] bg-[#0c0f10] ${
                    isFullWidthLast ? 'lg:col-span-2' : ''
                  }`}
                >
                  <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
                    <div>
                      <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                        {`0${sIdx + 1} / LỜI KHUYÊN CHIẾN THUẬT`}
                      </div>
                      <h3 className="mt-0.5 text-base font-black uppercase tracking-wide text-white sm:text-lg">
                        {sec.titleVi}
                      </h3>
                    </div>
                    <span className="rounded border border-[#263036] bg-[#12181b] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#9ca8af]">
                      HƯỚNG DẪN
                    </span>
                  </header>
                  <div className="space-y-3 p-4 font-mono text-xs leading-relaxed text-[#d7dfe3] sm:p-5 sm:text-[13px]">
                    {sec.bulletsVi.map((b, bIdx) => (
                      <p key={bIdx}>
                        <RichSkillText text={b} skills={inlineSkills} entities={guideEntities} />
                      </p>
                    ))}
                  </div>
                </article>
              );
            })
          ) : (
            <p className="font-mono text-xs text-[#7f8e95] lg:col-span-2">
              Trang gốc WR-Meta chưa bổ sung mục mẹo chi tiết cho {champion.nameVi}.
            </p>
          )}
        </div>
      </section>

      {/* Tài liệu đọc thêm WRChina Guida thu gọn kín đáo (chỉ mở khi người dùng bấm) */}
      {wrchinaGuide?.available && (
        <details className="group overflow-hidden rounded border border-[#263036] bg-[#0c0f10]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-[#0e1214] px-4 py-3 text-xs text-[#7f8e95] hover:text-white">
            <div className="flex items-center gap-2 font-mono">
              <BookOpen className="h-3.5 w-3.5 text-[#7f8e95]" />
              <span>Đọc thêm bản hướng dẫn tham khảo bổ sung ({champion.nameVi})</span>
            </div>
            <div className="flex items-center gap-2">
              {wrchinaGuideUrl && (
                <a
                  href={wrchinaGuideUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7f8e95] hover:text-[#1cfb8c]"
                >
                  <span>Nguồn</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" />
            </div>
          </summary>
          <div className="space-y-4 border-t border-[#263036] p-4 font-mono text-xs leading-relaxed text-[#d7dfe3] sm:p-5">
            <p>
              <RichSkillText
                text={wrchinaGuide.introVi}
                skills={inlineSkills}
                entities={guideEntities}
              />
            </p>
            {wrchinaGuide.combosVi.length > 0 && (
              <ul className="space-y-1.5 border-t border-[#263036] pt-3">
                {wrchinaGuide.combosVi.map((c, i) => (
                  <li key={i}>
                    •{' '}
                    <RichSkillText
                      text={c}
                      skills={inlineSkills}
                      entities={guideEntities}
                    />
                  </li>
                ))}
              </ul>
            )}
            {wrchinaGuide.proTipsVi.length > 0 && (
              <ul className="space-y-1.5 border-t border-[#263036] pt-3">
                {wrchinaGuide.proTipsVi.map((t, i) => (
                  <li key={i}>
                    •{' '}
                    <RichSkillText
                      text={t}
                      skills={inlineSkills}
                      entities={guideEntities}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </details>
      )}
    </div>
  );
};
