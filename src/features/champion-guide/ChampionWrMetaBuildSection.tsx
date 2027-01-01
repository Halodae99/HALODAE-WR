import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ExternalLink,
  Info,
  Layers,
  Play,
  Users,
  X,
} from 'lucide-react';
import type { Champion, Item, Rune, SummonerSpell } from '../../core/types/index.ts';
import type {
  ChampionDetailFile,
  ChampionDetailItemRef,
  ChampionDetailSpellRef,
} from '../../core/types/champion-detail-file.ts';
import type { InlineEntityRef } from '../../shared/InlineEntityText.tsx';
import {
  RichSkillText,
  type InlineSkillRef,
} from '../../shared/InlineSkillText.tsx';
import {
  playstyleRatingToPct100,
  sortDnaStatsForGrid,
} from '../../core/guide-engine/dna-stats-order.ts';
import {
  LaneIconSvg,
  PlaystyleAxisIconSvg,
  RuneTreeIconSvg,
  WRMETA_STAT_ICON_URLS,
  getDnaStatIconUrl,
  getRuneVisualTheme,
  type RuneVisualTheme,
} from '../../shared/WrMetaIcons.tsx';
import { resolveSelfHostedVideoUrl } from '../../shared/media-url.ts';

const BOOTS_OF_SPEED_ICON_URL =
  'https://wr-meta.com/uploads/posts/2025-07/1753390529_boots-of-speed.avif';

const DNA_STAT_ORDER: Array<{
  keys: string[];
  shortLabel: string;
  maxScale: number;
}> = [
  { keys: ['attackdamage'], shortLabel: 'AD', maxScale: 150 },
  { keys: ['heal', 'health'], shortLabel: 'HP', maxScale: 2600 },
  { keys: ['healthregeneration'], shortLabel: 'HP REG', maxScale: 26 },
  { keys: ['attackspeed'], shortLabel: 'AS', maxScale: 1.2 },
  { keys: ['mana'], shortLabel: 'MANA', maxScale: 1300 },
  { keys: ['manaregeneration'], shortLabel: 'MP REG', maxScale: 26 },
  { keys: ['movementspeed'], shortLabel: 'MS', maxScale: 375 },
  { keys: ['armor'], shortLabel: 'ARMOR', maxScale: 120 },
  { keys: ['magicresistance'], shortLabel: 'MR', maxScale: 80 },
  { keys: ['criticalstrikechance', 'criticalstrikedamage'], shortLabel: 'CRIT', maxScale: 200 },
];

function polarPoint(cx: number, cy: number, r: number, angleRad: number): [number, number] {
  return [cx + r * Math.cos(angleRad), cy + r * Math.sin(angleRad)];
}

const DnaBaseStatsRadarSvg: React.FC<{
  dnaStats: NonNullable<ChampionDetailFile['wrmeta']['dnaStats']>;
  level: number;
}> = ({ dnaStats, level }) => {
  const cx = 160;
  const cy = 148;
  const maxR = 96;
  const byKey = new Map(
    dnaStats.map((st) => [st.keyEn.toLowerCase().replace(/[^a-z0-9]/g, ''), st]),
  );

  const axes = DNA_STAT_ORDER.map((def, i) => {
    const found = def.keys.map((k) => byKey.get(k)).find(Boolean);
    const val = found ? found.baseVal + found.perLvl * (level - 1) : 0;
    const ratio = found ? Math.min(1, Math.max(0.12, val / def.maxScale)) : 0.1;
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / DNA_STAT_ORDER.length;
    return { ...def, val, ratio, angle };
  });

  const ringLevels = [0.2, 0.4, 0.6, 0.8, 1];
  const dataPoints = axes
    .map((ax) => {
      const [x, y] = polarPoint(cx, cy, maxR * ax.ratio, ax.angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 320 296" className="mx-auto w-full max-w-[330px]" role="img" aria-label="Biểu đồ Radar 10 chỉ số cơ bản">
      {/* 5 vòng mạng nhện đa giác chuẩn WR-Meta */}
      {ringLevels.map((lvl) => (
        <polygon
          key={lvl}
          points={axes
            .map((ax) => {
              const [x, y] = polarPoint(cx, cy, maxR * lvl, ax.angle);
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ')}
          fill="none"
          stroke="#263036"
          strokeWidth="1"
        />
      ))}

      {/* 10 tia trục */}
      {axes.map((ax) => {
        const [x, y] = polarPoint(cx, cy, maxR, ax.angle);
        return (
          <line
            key={ax.shortLabel}
            x1={cx}
            y1={cy}
            x2={x}
            y2={y}
            stroke="#1e272c"
            strokeWidth="1"
          />
        );
      })}

      {/* Vùng dữ liệu xanh neon */}
      <polygon
        points={dataPoints}
        fill="rgba(28, 251, 140, 0.16)"
        stroke="#1cfb8c"
        strokeWidth="1.8"
      />

      {/* Chấm sáng các đỉnh & nhãn trục */}
      {axes.map((ax) => {
        const [px, py] = polarPoint(cx, cy, maxR * ax.ratio, ax.angle);
        const [lx, ly] = polarPoint(cx, cy, maxR + 22, ax.angle);
        return (
          <g key={`pt-${ax.shortLabel}`}>
            <circle cx={px} cy={py} r="3.4" fill="#1cfb8c" stroke="#0c0f10" strokeWidth="1" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#7f8e95"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {ax.shortLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const DnaPlaystyleRadarSvg: React.FC<{
  axes: Array<{ label: string; score100: number; isDifficulty?: boolean }>;
}> = ({ axes }) => {
  const cx = 160;
  const cy = 148;
  const maxR = 96;
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const ringLevels = [0.2, 0.4, 0.6, 0.8, 1];

  const dataPoints = axes
    .map((ax, i) => {
      const r = maxR * Math.min(1, Math.max(0.15, ax.score100 / 100));
      const [x, y] = polarPoint(cx, cy, r, angles[i]);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 320 296" className="mx-auto w-full max-w-[330px]" role="img" aria-label="Biểu đồ Radar 4 trục hồ sơ lối chơi">
      {ringLevels.map((lvl) => (
        <polygon
          key={lvl}
          points={angles
            .map((ang) => {
              const [x, y] = polarPoint(cx, cy, maxR * lvl, ang);
              return `${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(' ')}
          fill="none"
          stroke="#263036"
          strokeWidth="1"
        />
      ))}
      {angles.map((ang, i) => {
        const [x, y] = polarPoint(cx, cy, maxR, ang);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#1e272c" strokeWidth="1" />;
      })}
      <polygon
        points={dataPoints}
        fill="rgba(28, 251, 140, 0.18)"
        stroke="#1cfb8c"
        strokeWidth="1.8"
      />
      {axes.map((ax, i) => {
        const r = maxR * Math.min(1, Math.max(0.15, ax.score100 / 100));
        const [px, py] = polarPoint(cx, cy, r, angles[i]);
        const [lx, ly] = polarPoint(cx, cy, maxR + (i === 1 || i === 3 ? 34 : 18), angles[i]);
        return (
          <g key={ax.label}>
            <circle
              cx={px}
              cy={py}
              r="4"
              fill={ax.isDifficulty ? '#ff1c5c' : '#1cfb8c'}
              stroke="#0c0f10"
              strokeWidth="1.2"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#7f8e95"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {ax.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

interface ChampionWrMetaBuildSectionProps {
  champion: Champion;
  detail: ChampionDetailFile;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
  guideEntities?: InlineEntityRef[];
  view?: 'build' | 'dna';
  selectedSkillIdx?: number;
  onSelectSkillIdx?: (idx: number) => void;
}

const LEVELS_1_TO_15 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

const ItemTileSquare: React.FC<{
  item: ChampionDetailItemRef;
  badgeText?: string;
  selected?: boolean;
  onSelect: () => void;
  itemMap: Map<string, Item>;
  compact?: boolean;
  row6?: boolean;
}> = ({ item, badgeText, selected = false, onSelect, itemMap, compact = false, row6 = false }) => {
  const dictIt = item.itemId ? itemMap.get(item.itemId) : undefined;
  // Ưu tiên ảnh gốc wr-meta.com trước để không dính lỗi chặn ORB từ game.gtimg.cn
  const iconUrl = item.iconUrl || dictIt?.iconUrl || '';

  return (
    <button
      type="button"
      onClick={onSelect}
      title={`${item.nameVi}${item.shortEffectVi ? ` — ${item.shortEffectVi}` : ''}`}
      className={`group flex flex-col items-center text-center transition ${
        compact ? 'w-[52px]' : row6 ? 'w-[64px]' : 'w-[78px]'
      }`}
    >
      <div
        className={`wrm2-bevel relative overflow-hidden border transition ${
          compact ? 'h-[52px] w-[52px]' : row6 ? 'h-14 w-14' : 'h-16 w-16'
        } ${
          selected
            ? 'border-[#1cfb8c] ring-1 ring-[#1cfb8c]/60'
            : 'border-[#43515a] bg-[#0c0f10] group-hover:border-[#1cfb8c]'
        }`}
      >
        {iconUrl ? (
          <img
            src={iconUrl}
            alt={item.nameVi}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#12181b] text-[10px] font-bold text-slate-300">
            {item.nameVi.slice(0, 3)}
          </div>
        )}
        {(item.tierTag || badgeText) && (
          <span
            className={`absolute right-0.5 top-0.5 rounded px-1 py-0.5 font-mono text-[9px] font-black leading-none ${
              item.tierTag
                ? 'bg-[#a56cff] text-white'
                : 'bg-black/85 text-[#1cfb8c] ring-1 ring-[#1cfb8c]/45'
            }`}
          >
            {item.tierTag ?? badgeText}
          </span>
        )}
      </div>
      {!compact && (
        <span
          className={`mt-1.5 line-clamp-2 w-full font-medium leading-tight text-[#c9c9c9] group-hover:text-[#1cfb8c] ${
            row6 ? 'min-h-[24px] text-[10px]' : 'min-h-[28px] text-[11px]'
          }`}
        >
          {item.nameVi}
        </span>
      )}
    </button>
  );
};

export const ChampionWrMetaBuildSection: React.FC<ChampionWrMetaBuildSectionProps> = ({
  champion,
  detail,
  itemMap,
  runeMap,
  spellMap,
  guideEntities,
  view = 'build',
  selectedSkillIdx: controlledSkillIdx,
  onSelectSkillIdx,
}) => {
  const wm = detail.wrmeta;
  const [selectedItem, setSelectedItem] = useState<ChampionDetailItemRef | null>(null);
  const [selectedSpell, setSelectedSpell] = useState<ChampionDetailSpellRef | null>(null);
  const [openSwapSlotIdx, setOpenSwapSlotIdx] = useState<number | null>(null);
  const [openRuneSwapIdx, setOpenRuneSwapIdx] = useState<number | null>(null);
  const [expandedRuneIdx, setExpandedRuneIdx] = useState<number | null>(null);
  const [localSkillIdx, setLocalSkillIdx] = useState<number>(0);
  const [dnaLevel, setDnaLevel] = useState<number>(1);
  const [playingSkillVideoKey, setPlayingSkillVideoKey] = useState<string | null>(null);

  const skillIdx = controlledSkillIdx ?? localSkillIdx;
  const setSkillIdx = (idx: number) => {
    setLocalSkillIdx(idx);
    setPlayingSkillVideoKey(null);
    onSelectSkillIdx?.(idx);
  };

  const activeSkill = wm.abilities[skillIdx] ?? wm.abilities[0];
  const dnaStats = wm.dnaStats ?? [];
  const ratings = wm.dnaRatings;

  const inlineSkills = useMemo<InlineSkillRef[]>(
    () =>
      wm.abilities.map((ab) => ({
        keyLabel: ab.keyLabel,
        nameVi: ab.nameVi,
        nameEn: ab.nameEn,
        iconUrl: ab.iconUrl,
      })),
    [wm.abilities],
  );

  const itemTipEntities = useMemo<InlineEntityRef[]>(() => {
    const list: InlineEntityRef[] = [
      {
        nameVi: 'Giày Thường',
        iconUrl: BOOTS_OF_SPEED_ICON_URL,
        tone: 'item',
      },
      {
        nameVi: 'Boots of Speed',
        iconUrl: BOOTS_OF_SPEED_ICON_URL,
        tone: 'item',
      },
    ];
    for (const it of [
      ...wm.startItems,
      ...wm.coreItems,
      ...wm.boots,
      ...wm.exampleFullBuild,
      ...wm.exampleFullBuild.flatMap((x) => x.alternatives ?? []),
    ]) {
      const iconUrl = it.iconUrl || (it.itemId ? itemMap.get(it.itemId)?.iconUrl : '') || '';
      list.push({ nameVi: it.nameVi, iconUrl, tone: 'item' });
      if (it.nameEn && it.nameEn !== it.nameVi) {
        list.push({ nameVi: it.nameEn, iconUrl, tone: 'item' });
      }
    }
    for (const dictIt of itemMap.values()) {
      list.push({ nameVi: dictIt.nameVi, iconUrl: dictIt.iconUrl, tone: 'item' });
    }
    return list;
  }, [wm.startItems, wm.coreItems, wm.boots, wm.exampleFullBuild, itemMap]);

  const runeTipEntities = useMemo<InlineEntityRef[]>(() => {
    const list: InlineEntityRef[] = [];
    for (const rn of [...wm.runes, ...wm.runes.flatMap((r) => r.alternatives ?? [])]) {
      const iconUrl = rn.iconUrl || (rn.runeId ? runeMap.get(rn.runeId)?.iconUrl : '') || '';
      const colorCls = getRuneVisualTheme(rn).textCls;
      list.push({ nameVi: rn.nameVi, iconUrl, tone: 'rune', isCircle: true, colorCls });
      if (rn.nameEn && rn.nameEn !== rn.nameVi) {
        list.push({ nameVi: rn.nameEn, iconUrl, tone: 'rune', isCircle: true, colorCls });
      }
    }
    for (const dictRn of runeMap.values()) {
      const colorCls = getRuneVisualTheme({ nameVi: dictRn.nameVi }).textCls;
      list.push({
        nameVi: dictRn.nameVi,
        iconUrl: dictRn.iconUrl,
        tone: 'rune',
        isCircle: true,
        colorCls,
      });
    }
    return list;
  }, [wm.runes, runeMap]);

  const mergedGuideEntities = useMemo<InlineEntityRef[]>(
    () => (guideEntities && guideEntities.length > 0 ? guideEntities : [...itemTipEntities, ...runeTipEntities]),
    [guideEntities, itemTipEntities, runeTipEntities],
  );

  const handleSelectItem = (item: ChampionDetailItemRef) => {
    setSelectedSpell(null);
    setSelectedItem(item);
  };

  const handleSelectSpell = (spell: ChampionDetailSpellRef) => {
    setSelectedItem(null);
    setSelectedSpell(spell);
  };

  // =========================================================================
  // CHẾ ĐỘ TAB 2: CHAMPION DNA (2 CỘT SONG SONG) + KỸ NĂNG & VIDEO MP4
  // =========================================================================
  if (view === 'dna') {
    const orderedDnaStats = sortDnaStatsForGrid(dnaStats);
    const toPct100 = (v: number) => playstyleRatingToPct100(v);
    const ratingAxes: Array<{
      axisKey: 'damage' | 'toughness' | 'utility' | 'difficulty';
      label: string;
      subVi: string;
      score100: number;
      barCls: string;
      accentTextCls: string;
    }> = [
      {
        axisKey: 'damage',
        label: 'SÁT THƯƠNG',
        subVi: 'Khả năng gây sát thương',
        score100: toPct100(ratings.damage),
        barCls: 'bg-[#1cfb8c]',
        accentTextCls: 'text-[#1cfb8c]',
      },
      {
        axisKey: 'toughness',
        label: 'CHỐNG CHỊU',
        subVi: 'Khả năng sống sót',
        score100: toPct100(ratings.toughness),
        barCls: 'bg-[#1cfb8c]',
        accentTextCls: 'text-[#1cfb8c]',
      },
      {
        axisKey: 'utility',
        label: 'TIỆN ÍCH',
        subVi: 'Hỗ trợ & kiểm soát',
        score100: toPct100(ratings.utility),
        barCls: 'bg-[#1cfb8c]',
        accentTextCls: 'text-[#1cfb8c]',
      },
      {
        axisKey: 'difficulty',
        label: 'ĐỘ KHÓ',
        subVi: 'Độ khó làm chủ',
        score100: toPct100(ratings.difficulty),
        barCls: 'bg-[#ff1c5c]',
        accentTextCls: 'text-[#ff1c5c]',
      },
    ];

    return (
      <div className="space-y-5">
        {/* 1. CHAMPION DNA — 2 CỘT SONG SONG: 01 CHỈ SỐ CƠ BẢN | 02 HỒ SƠ LỐI CHƠI */}
        <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-3 border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                HỒ SƠ TƯỚNG / CHỈ SỐ CƠ BẢN
              </div>
              <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
                Chỉ Số DNA Của <span className="text-[#1cfb8c]">{champion.nameVi}</span> — Cấp{' '}
                {dnaLevel} / 15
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
                      ? 'border-[#1cfb8c] bg-[#1cfb8c] text-slate-950'
                      : 'border-[#263036] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#1cfb8c]'
                  }`}
                >
                  LV {lv}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 p-4 sm:p-5">
            {/* Thanh trượt cấp độ 1 -> 15 */}
            <div className="flex items-center gap-3 rounded border border-[#263036] bg-[#0c0f10] px-3 py-2">
              <span className="font-mono text-xs font-bold text-[#7f8e95]">CẤP 1</span>
              <input
                type="range"
                min={1}
                max={15}
                value={dnaLevel}
                onChange={(e) => setDnaLevel(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-[#1cfb8c]"
              />
              <span className="font-mono text-xs font-bold text-[#1cfb8c]">CẤP {dnaLevel}/15</span>
            </div>

            {/* 2 CỘT SONG SONG GIỐNG WR-META (ẢNH 3): RADAR 10 TRỤC + THANH CHỈ SỐ | RADAR 4 TRỤC + HỒ SƠ */}
            <div className="grid gap-5 lg:grid-cols-12">
              {/* CỘT TRÁI (7/12): 01 / CHỈ SỐ CƠ BẢN (RADAR 10 TRỤC + 10 CHỈ SỐ) */}
              <div className="rounded border border-[#263036] bg-[#0c0f10] p-4 lg:col-span-7">
                <div className="mb-3 flex items-center justify-between border-b border-[#263036] pb-2 font-mono">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
                      01 / CHỈ SỐ CƠ BẢN · THEO CẤP
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">Thông Số Tướng</h3>
                  </div>
                  <span className="rounded border border-[#263036] bg-[#12181b] px-2 py-0.5 text-[10px] text-[#7f8e95]">
                    GIÁ TRỊ GỐC
                  </span>
                </div>

                {dnaStats.length > 0 && (
                  <>
                    <div className="mb-3">
                      <DnaBaseStatsRadarSvg dnaStats={dnaStats} level={dnaLevel} />
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {orderedDnaStats.map((st, idx) => {
                        const computed = st.baseVal + st.perLvl * (dnaLevel - 1);
                        const formatted =
                          Math.abs(computed - Math.round(computed)) < 0.001
                            ? String(Math.round(computed))
                            : computed.toFixed(st.perLvl < 0.1 ? 3 : 1);
                        const normK = st.keyEn.toLowerCase().replace(/[^a-z0-9]/g, '');
                        const maxScale =
                          DNA_STAT_ORDER.find((d) => d.keys.includes(normK))?.maxScale ?? 200;
                        const pct = Math.min(100, Math.max(8, Math.round((computed / maxScale) * 100)));
                        return (
                          <div
                            key={`${st.keyEn}-${idx}`}
                            className="space-y-1.5 rounded border border-[#263036] bg-[#0e1214] px-3 py-2 font-mono"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <img
                                  src={getDnaStatIconUrl(st.keyEn)}
                                  alt={st.labelVi}
                                  loading="lazy"
                                  className="h-5 w-5 shrink-0 object-contain"
                                />
                                <div className="min-w-0">
                                  <div className="truncate text-[10px] font-bold uppercase text-[#7f8e95]">
                                    {st.labelVi}
                                  </div>
                                  <div className="text-sm font-black text-white">
                                    {formatted}
                                    {st.suffix ?? ''}
                                  </div>
                                </div>
                              </div>
                              <div className="shrink-0 text-[10px] font-bold text-[#7f8e95]">
                                {st.perLvl > 0 ? `+${st.perLvl}/LV` : '+0/LV'}
                              </div>
                            </div>
                            <div className="h-1 w-full overflow-hidden rounded-sm bg-[#12181b]">
                              <div className="h-full bg-[#1cfb8c]" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* CỘT PHẢI (5/12): 02 / HỒ SƠ LỐI CHƠI (RADAR HÌNH THOI 4 TRỤC + 4 THANH /100) */}
              <div className="rounded border border-[#263036] bg-[#0c0f10] p-4 lg:col-span-5">
                <div className="mb-3 flex items-center justify-between border-b border-[#263036] pb-2 font-mono">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
                      02 / NHẬN DIỆN TƯỚNG · LỐI CHƠI
                    </div>
                    <h3 className="text-sm font-black uppercase text-white">Hồ Sơ Lối Chơi</h3>
                  </div>
                  <span className="rounded border border-[#263036] bg-[#12181b] px-2 py-0.5 text-[10px] text-[#7f8e95]">
                    4 TRỤC
                  </span>
                </div>

                <div className="mb-3">
                  <DnaPlaystyleRadarSvg
                    axes={ratingAxes.map((ax) => ({
                      label: ax.label,
                      score100: ax.score100,
                      isDifficulty: ax.label === 'ĐỘ KHÓ',
                    }))}
                  />
                </div>

                <div className="space-y-3">
                  {ratingAxes.map((ax) => (
                    <div key={ax.label} className="space-y-1.5 rounded border border-[#263036] bg-[#0e1214] p-3">
                      <div className="flex items-center justify-between gap-2 font-mono">
                        <div className="flex items-center gap-2.5">
                          <PlaystyleAxisIconSvg
                            axis={ax.axisKey}
                            className={`h-4 w-4 shrink-0 ${ax.accentTextCls}`}
                          />
                          <div>
                            <div className="text-xs font-black uppercase text-white">{ax.label}</div>
                            <div className="text-[10px] text-[#7f8e95]">{ax.subVi}</div>
                          </div>
                        </div>
                        <span className={`text-sm font-black ${ax.accentTextCls}`}>
                          {ax.score100}
                          <span className="text-[10px] text-[#7f8e95]">/100</span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#12181b]">
                        <div
                          className={`h-full transition-all ${ax.barCls}`}
                          style={{ width: `${ax.score100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. KỸ NĂNG VÀ MẸO [P][Q][W][E][R] + VIDEO MP4 */}
        <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
          <div className="wrm2-grid-header border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              THÔNG TIN TƯỚNG / KỸ NĂNG
            </div>
            <h2 className="mt-0.5 text-lg font-black uppercase tracking-wide text-white">
              Kỹ Năng Và Mẹo Của <span className="text-[#1cfb8c]">{champion.nameVi}</span>
            </h2>
            <p className="mt-1 font-mono text-xs text-[#7f8e95]">
              Chọn từng ô kỹ năng P · Q · W · E · R để xem mô tả cơ chế Tốc Chiến thật, mẹo dùng và
              video minh họa.
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <div className="mb-5 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
              {wm.abilities.map((ab, idx) => {
                const active = idx === skillIdx;
                return (
                  <button
                    key={ab.slot}
                    type="button"
                    onClick={() => setSkillIdx(idx)}
                    className={`relative h-14 w-14 overflow-hidden rounded border-2 transition sm:h-16 sm:w-16 ${
                      active
                        ? 'scale-105 border-[#1cfb8c] shadow-[0_0_20px_rgba(28,251,140,0.35)]'
                        : 'border-[#263036] opacity-80 hover:border-[#43515a] hover:opacity-100'
                    }`}
                  >
                    {ab.iconUrl ? (
                      <img
                        src={ab.iconUrl}
                        alt={ab.nameVi}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#12181b] font-mono text-sm font-black text-white">
                        {ab.keyLabel}
                      </div>
                    )}
                    <span
                      className={`absolute right-0.5 top-0.5 rounded px-1 py-0.5 font-mono text-[10px] font-black leading-none ${
                        active
                          ? 'bg-[#1cfb8c] text-slate-950'
                          : 'bg-black/85 text-white ring-1 ring-white/20'
                      }`}
                    >
                      {ab.keyLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeSkill && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex items-start gap-3.5">
                    {activeSkill.iconUrl && (
                      <img
                        src={activeSkill.iconUrl}
                        alt={activeSkill.nameVi}
                        className="h-14 w-14 shrink-0 rounded border border-[#1cfb8c]/55 object-cover"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#7f8e95]">
                          {activeSkill.slot === 'P'
                            ? 'NỘI TẠI'
                            : `KỸ NĂNG ${activeSkill.keyLabel}`}
                        </span>
                        {activeSkill.tagsVi.map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1cfb8c]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-1 text-xl font-black uppercase tracking-wide text-white">
                        {activeSkill.nameVi}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap gap-2 font-mono text-[11px]">
                        <span className="inline-flex items-center gap-1.5 rounded border border-[#60f0ff]/35 bg-[#60f0ff]/10 px-2 py-0.5 font-bold text-[#60f0ff]">
                          <img
                            src={WRMETA_STAT_ICON_URLS.cdr}
                            alt=""
                            aria-hidden="true"
                            className="h-3.5 w-3.5 object-contain"
                          />
                          <span>HỒI CHIÊU: {activeSkill.cooldownText}</span>
                        </span>
                        {activeSkill.costText && (
                          <span className="inline-flex items-center gap-1.5 rounded border border-[#a56cff]/35 bg-[#a56cff]/10 px-2 py-0.5 font-bold text-[#a56cff]">
                            <img
                              src={WRMETA_STAT_ICON_URLS.mana}
                              alt=""
                              aria-hidden="true"
                              className="h-3.5 w-3.5 object-contain"
                            />
                            <span>TIÊU HAO: {activeSkill.costText}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {activeSkill.wrStatsLineVi && (
                    <div className="rounded border border-[#ffbc00]/35 bg-[#ffbc00]/10 px-3 py-2 font-mono text-xs font-bold text-[#ffbc00]">
                      Thông số kỹ năng:{' '}
                      <RichSkillText
                        text={activeSkill.wrStatsLineVi}
                        skills={inlineSkills}
                        entities={mergedGuideEntities}
                      />
                    </div>
                  )}

                  <div className="space-y-2.5 font-mono text-xs leading-relaxed text-[#e5e7eb] sm:text-[13px]">
                    {activeSkill.descriptionVi
                      .split(/\n+/)
                      .map((p) => p.trim())
                      .filter(Boolean)
                      .map((para, pIdx) => (
                        <p key={pIdx}>
                          <RichSkillText
                            text={para}
                            skills={inlineSkills}
                            entities={mergedGuideEntities}
                          />
                        </p>
                      ))}
                  </div>

                  {activeSkill.tipsVi && activeSkill.tipsVi.length > 0 && (
                    <div className="border-t border-[#263036] pt-3.5">
                      <div className="mb-2 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                        MẸO VỀ KỸ NĂNG
                      </div>
                      <div className="space-y-2.5 font-mono text-xs leading-relaxed text-[#c9c9c9]">
                        {activeSkill.tipsVi.map((tip, tIdx) => (
                          <p key={tIdx}>
                            <RichSkillText
                              text={tip}
                              skills={inlineSkills}
                              entities={mergedGuideEntities}
                            />
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#1cfb8c]">
                      VIDEO MINH HỌA
                    </span>
                    {activeSkill.videoUrl && (
                      <a
                        href={resolveSelfHostedVideoUrl(activeSkill.videoUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7f8e95] hover:text-[#1cfb8c]"
                      >
                        <Play className="h-3 w-3" /> Mở video gốc
                      </a>
                    )}
                  </div>

                  {activeSkill.videoUrl ? (
                    <div className="overflow-hidden rounded border border-[#263036] bg-black shadow-xl">
                      {playingSkillVideoKey === activeSkill.videoUrl ? (
                        <video
                          key={activeSkill.videoUrl}
                          src={resolveSelfHostedVideoUrl(activeSkill.videoUrl)}
                          poster={activeSkill.posterUrl}
                          controls
                          autoPlay
                          playsInline
                          className="aspect-video w-full bg-black object-contain"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlayingSkillVideoKey(activeSkill.videoUrl!)}
                          className="group relative block aspect-video w-full overflow-hidden bg-black text-left"
                        >
                          {activeSkill.posterUrl ? (
                            <img
                              src={activeSkill.posterUrl}
                              alt={activeSkill.nameVi}
                              className="h-full w-full object-contain opacity-85 transition group-hover:opacity-100"
                            />
                          ) : (
                            <div className="h-full w-full bg-[#12181b]" />
                          )}
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 transition group-hover:bg-black/20">
                            <span className="flex h-12 w-16 items-center justify-center rounded border-2 border-[#1cfb8c] bg-[#0c0f10]/85 text-[#1cfb8c] shadow-[0_0_24px_rgba(28,251,140,0.35)] transition group-hover:scale-105">
                              <Play className="h-5 w-5 fill-current" />
                            </span>
                            <span className="mt-2 font-mono text-xs font-bold uppercase text-[#1cfb8c] drop-shadow">
                              {activeSkill.nameVi}
                            </span>
                          </div>
                        </button>
                      )}
                    </div>
                  ) : activeSkill.posterUrl ? (
                    <div className="overflow-hidden rounded border border-[#263036] bg-black">
                      <img
                        src={activeSkill.posterUrl}
                        alt={activeSkill.nameVi}
                        className="aspect-video w-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-video items-center justify-center rounded border border-[#263036] bg-[#0c0f10] font-mono text-xs text-[#7f8e95]">
                      Chưa có video minh họa cho kỹ năng này.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // CHẾ ĐỘ TAB 1: BUILD (Y HỆT #wrm2-guide-panel-build)
  // =========================================================================
  const keystoneRune = wm.runes[0];
  const primaryRunes = wm.runes.slice(1, 4);
  const secondaryRune = wm.runes[4];

  const keystoneTheme = keystoneRune ? getRuneVisualTheme(keystoneRune) : getRuneVisualTheme({ slotKind: 'keystone' });
  const primaryTheme = primaryRunes[0]
    ? getRuneVisualTheme({ treeVi: primaryRunes[0].treeVi, nameEn: primaryRunes[0].nameEn, nameVi: primaryRunes[0].nameVi })
    : getRuneVisualTheme({ treeVi: 'Pháp Thuật' });
  const secondaryTheme = secondaryRune
    ? getRuneVisualTheme({ treeVi: secondaryRune.treeVi, nameEn: secondaryRune.nameEn, nameVi: secondaryRune.nameVi })
    : getRuneVisualTheme({ treeVi: 'Chuẩn Xác' });

  const renderRuneRow = (
    rn: (typeof wm.runes)[number],
    globalIdx: number,
    theme: RuneVisualTheme,
    isKeystone = false,
  ) => {
    const dictRn = rn.runeId ? runeMap.get(rn.runeId) : undefined;
    const icon = rn.iconUrl || dictRn?.iconUrl || '';
    const hasAlts = Boolean(rn.alternatives && rn.alternatives.length > 0);
    const isAltOpen = openRuneSwapIdx === globalIdx;

    return (
      <div key={`${rn.nameEn}-${globalIdx}`} className="space-y-2">
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-3.5">
            <div
              className={`relative z-10 flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-[#0c0f10] p-0.5 shadow-lg ring-2 ring-offset-2 ring-offset-[#0c0f10] ${
                isKeystone ? 'h-16 w-16' : 'h-14 w-14'
              } ${theme.borderCls} ${theme.outerRingCls}`}
            >
              {icon ? (
                <img
                  src={icon}
                  alt={rn.nameVi}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <span className="font-mono text-xs font-bold text-slate-300">
                  {rn.nameVi.slice(0, 2)}
                </span>
              )}
            </div>

            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-baseline gap-1.5">
                <span className="text-[13px] font-black uppercase tracking-wide text-white">
                  {rn.nameVi}
                </span>
                {rn.nameEn && rn.nameEn !== rn.nameVi && (
                  <span className="font-mono text-[10px] uppercase text-[#536168]">
                    {rn.nameEn}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                {rn.shortTagVi && (
                  <span className={`text-xs font-bold ${theme.textCls}`}>{rn.shortTagVi}</span>
                )}
                {rn.detailDescVi && rn.detailDescVi !== rn.shortDescVi && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedRuneIdx(expandedRuneIdx === globalIdx ? null : globalIdx)
                    }
                    className="font-mono text-[10px] font-bold uppercase text-[#7f8e95] hover:text-[#1cfb8c]"
                  >
                    {expandedRuneIdx === globalIdx ? 'Thu gọn ▲' : 'Chi tiết ▼'}
                  </button>
                )}
              </div>
              {rn.shortDescVi && (
                <p className="font-mono text-[11px] leading-relaxed text-[#c9c9c9]">
                  <RichSkillText
                    text={rn.shortDescVi}
                    skills={inlineSkills}
                    entities={mergedGuideEntities}
                  />
                </p>
              )}
              {expandedRuneIdx === globalIdx && rn.detailDescVi && rn.detailDescVi !== rn.shortDescVi && (
                <p className="mt-1 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1.5 text-xs leading-relaxed text-slate-200">
                  <RichSkillText
                    text={rn.detailDescVi}
                    skills={inlineSkills}
                    entities={mergedGuideEntities}
                  />
                </p>
              )}
            </div>
          </div>

          {hasAlts && (
            <button
              type="button"
              onClick={() => setOpenRuneSwapIdx(isAltOpen ? null : globalIdx)}
              title="Xem ngọc thay thế"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                isAltOpen
                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                  : 'border-[#43515a] bg-[#0c0f10] text-[#c9c9c9] hover:border-[#1cfb8c] hover:text-[#1cfb8c]'
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {hasAlts && isAltOpen && (
          <div className="ml-6 space-y-2 rounded border border-[#1cfb8c]/40 bg-[#0a0d0f] p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1cfb8c]">
                Ngọc thay thế cho {rn.nameVi} ({rn.alternatives!.length} lựa chọn)
              </span>
              <button
                type="button"
                onClick={() => setOpenRuneSwapIdx(null)}
                className="text-[#7f8e95] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-2.5 md:grid-cols-2">
              {rn.alternatives!.map((alt, aIdx) => {
                const dictAlt = alt.runeId ? runeMap.get(alt.runeId) : undefined;
                const altIcon = alt.iconUrl || dictAlt?.iconUrl || '';
                return (
                  <div
                    key={`${alt.nameEn}-${aIdx}`}
                    className="rounded border border-[#263036] bg-[#0e1214] p-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      {altIcon && (
                        <img
                          src={altIcon}
                          alt={alt.nameVi}
                          className="h-9 w-9 rounded-full border border-[#43515a] bg-[#0c0f10] object-contain p-1"
                        />
                      )}
                      <div>
                        <div className="text-xs font-extrabold uppercase text-white">
                          {alt.nameVi}
                        </div>
                        {alt.shortTagVi && (
                          <div className="text-[11px] font-semibold text-[#ffbc00]">
                            {alt.shortTagVi}
                          </div>
                        )}
                      </div>
                    </div>
                    {(alt.tipsVi || alt.detailDescVi || alt.shortDescVi) && (
                      <p className="mt-2 text-xs leading-relaxed text-[#c9c9c9]">
                        <RichSkillText
                          text={alt.tipsVi || alt.detailDescVi || alt.shortDescVi || ''}
                          skills={inlineSkills}
                          entities={mergedGuideEntities}
                        />
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const passiveAbility = wm.abilities.find((a) => a.slot === 'P');
  const laneIdForIcon = useMemo(() => {
    const t = (wm.laneTitleVi ?? '').toLowerCase();
    if (t.includes('baron')) return 'baron' as const;
    if (t.includes('rừng')) return 'jungle' as const;
    if (t.includes('giữa') || t.includes('mid')) return 'mid' as const;
    if (t.includes('rồng') || t.includes('duo')) return 'dragon' as const;
    if (t.includes('hỗ trợ')) return 'support' as const;
    return champion.primaryLanes[0] ?? 'mid';
  }, [wm.laneTitleVi, champion.primaryLanes]);

  return (
    <div className="space-y-4">
      {/* BANNER MỞ ĐẦU MỤC BUILD CHUẨN WR-META (ẢNH 4) */}
      <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 rounded border border-[#263036] px-4 py-3.5 sm:px-5">
        <div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
            HƯỚNG DẪN TƯỚNG / BUILD
          </div>
          <h2 className="mt-1 flex items-center gap-2 text-lg font-black uppercase tracking-wide text-white sm:text-xl">
            <LaneIconSvg lane={laneIdForIcon} className="h-5 w-5 text-[#1cfb8c]" />
            <span className="text-[#1cfb8c]">{wm.laneTitleVi}</span>
            <span className="text-[#1cfb8c]">{champion.nameVi}</span>
            <span>— Bộ Trang Bị</span>
          </h2>
          <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
            Trang bị, bảng ngọc, phép bổ trợ và thứ tự nâng kỹ năng tối ưu cho {champion.nameVi} tại{' '}
            {wm.laneTitleVi}.
          </p>
        </div>
        <a
          href={detail.sources.wrmetaUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded border border-[#1cfb8c]/40 bg-[#1cfb8c]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
        >
          <span>WR-META.COM</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* ================================================================= */}
      {/* BỐ CỤC DESKTOP 2 CỘT SONG SONG Y HỆT WR-META.COM (ẢNH 4–8):       */}
      {/* CỘT TRÁI (6/12): TRANG BỊ & PHÉP | CỘT PHẢI (6/12): NGỌC + SKILL  */}
      {/* ================================================================= */}
      <div className="grid items-stretch gap-4 xl:grid-cols-12">
        {/* CỘT TRÁI: TRANG BỊ & PHÉP BỔ TRỢ */}
        <section className="flex flex-col overflow-hidden rounded border border-[#263036] bg-[#0e1214] xl:col-span-6">
          <div className="border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <h3 className="text-base font-black uppercase tracking-wide text-white sm:text-lg">
              {wm.laneTitleVi} — Trang Bị &amp; Phép Bổ Trợ{' '}
              <span className="text-[#34f5a1]">{champion.nameVi}</span>
            </h3>
            {wm.itemStartTipVi && (
              <p className="mt-2 font-mono text-xs leading-relaxed text-[#c9c9c9]">
                <span className="font-bold text-[#1cfb8c]">MẸO KHỞI ĐẦU: </span>
                <RichSkillText
                  text={wm.itemStartTipVi}
                  skills={inlineSkills}
                  entities={mergedGuideEntities}
                />
              </p>
            )}
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {/* 3 HÀNG THOÁNG RÕ NÉT VỚI Ô ẢNH TO 64x64px GIỐNG ẢNH 6 WR-META */}
            <div className="space-y-5 border-b border-[#263036]/75 pb-5">
              {/* Hàng 1: Phép bổ trợ + Khởi đầu */}
              <div className="flex flex-wrap items-start justify-around gap-x-6 gap-y-4">
                <div className="flex flex-col items-center">
                  <div className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#c9c9c9]">
                    Phép Bổ Trợ
                  </div>
                  <div className="flex items-start justify-center gap-2.5">
                    {wm.summonerSpells.map((sp, i) => {
                      const dictSp = sp.spellId ? spellMap.get(sp.spellId) : undefined;
                      const icon = sp.iconUrl || dictSp?.iconUrl || '';
                      const isSel = selectedSpell?.nameEn === sp.nameEn;
                      return (
                        <button
                          key={`${sp.nameEn}-${i}`}
                          type="button"
                          onClick={() => handleSelectSpell(sp)}
                          className="group flex w-[78px] flex-col items-center text-center"
                        >
                          <div
                            className={`wrm2-bevel h-16 w-16 overflow-hidden border transition ${
                              isSel
                                ? 'border-[#1cfb8c] ring-1 ring-[#1cfb8c]/60'
                                : 'border-[#ffbc00]/55 group-hover:border-[#1cfb8c]'
                            }`}
                          >
                            {icon && (
                              <img src={icon} alt={sp.nameVi} className="h-full w-full object-cover" />
                            )}
                          </div>
                          <span className="mt-1.5 min-h-[28px] text-[11px] font-medium leading-tight text-[#c9c9c9] group-hover:text-[#1cfb8c]">
                            {sp.nameVi}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <div className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#c9c9c9]">
                    Khởi Đầu
                  </div>
                  <div className="flex flex-nowrap items-start justify-center gap-2">
                    {wm.startItems.map((it, i) => (
                      <React.Fragment key={`st-${it.nameEn}-${i}`}>
                        <ItemTileSquare
                          item={it}
                          selected={selectedItem?.nameEn === it.nameEn}
                          onSelect={() => handleSelectItem(it)}
                          itemMap={itemMap}
                        />
                        {i < wm.startItems.length - 1 && (
                          <span className="mt-5 font-mono text-sm font-black text-[#1cfb8c]">+</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hàng 2: Cốt lõi (Core) */}
              <div className="flex flex-col items-center">
                <div className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ffbc00]">
                  Cốt Lõi (Core)
                </div>
                <div className="flex flex-nowrap items-start justify-center gap-2">
                  {wm.coreItems.map((it, i) => (
                    <React.Fragment key={`core-${it.nameEn}-${i}`}>
                      <ItemTileSquare
                        item={it}
                        selected={selectedItem?.nameEn === it.nameEn}
                        onSelect={() => handleSelectItem(it)}
                        itemMap={itemMap}
                      />
                      {i < wm.coreItems.length - 1 && (
                        <span className="mt-5 font-mono text-sm font-black text-[#1cfb8c]">+</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Hàng 3: Giày & Nâng cấp T3 (hiện ↔ giữa 2 lựa chọn giày và → lên T3) */}
              <div className="flex flex-col items-center">
                <div className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#60f0ff]">
                  Giày &amp; Nâng Cấp T3
                </div>
                <div className="flex flex-wrap items-start justify-center gap-1.5 sm:gap-2">
                  {wm.boots.map((it, i) => {
                    const nextIt = wm.boots[i + 1];
                    const isUpgradeArrow = Boolean(nextIt?.tierTag && !it.tierTag);
                    const arrowChar = isUpgradeArrow || wm.boots.length === 2 ? '→' : '↔';
                    return (
                      <React.Fragment key={`bt-${it.nameEn}-${i}`}>
                        <ItemTileSquare
                          item={it}
                          selected={selectedItem?.nameEn === it.nameEn}
                          onSelect={() => handleSelectItem(it)}
                          itemMap={itemMap}
                        />
                        {i < wm.boots.length - 1 && (
                          <span className="mt-5 font-mono text-sm font-black text-[#1cfb8c]">
                            {arrowChar}
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            </div>

            {wm.itemCoreTipVi && (
              <p className="font-mono text-xs leading-relaxed text-[#c9c9c9]">
                <span className="font-bold text-[#1cfb8c]">MẸO LÊN ĐỒ: </span>
                <RichSkillText
                  text={wm.itemCoreTipVi}
                  skills={inlineSkills}
                  entities={mergedGuideEntities}
                />
              </p>
            )}

            {/* LỘ TRÌNH 6 MÓN (EXAMPLE BUILD) — 6 MÓN THẲNG 1 HÀNG, BỎ BADGE #1..#6 (ẢNH 5 & 8) */}
            {wm.exampleFullBuild.length > 0 && (
              <div className="border-t border-[#263036]/75 pt-4">
                <div className="mb-3 text-center font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#c9c9c9]">
                  Lộ Trình 6 Món Hoàn Chỉnh (Example Build)
                </div>
                <div className="flex flex-wrap items-start justify-center gap-1 sm:gap-1.5">
                  {wm.exampleFullBuild.map((it, i) => {
                    const hasAlts = Boolean(it.alternatives && it.alternatives.length > 0);
                    const swapOpen = openSwapSlotIdx === i;
                    return (
                      <React.Fragment key={`full-${it.nameEn}-${i}`}>
                        <div className="flex flex-col items-center">
                          <ItemTileSquare
                            item={it}
                            selected={selectedItem?.nameEn === it.nameEn}
                            onSelect={() => handleSelectItem(it)}
                            itemMap={itemMap}
                            row6
                          />
                          {hasAlts && (
                            <button
                              type="button"
                              onClick={() => setOpenSwapSlotIdx(swapOpen ? null : i)}
                              title={`Xem ${it.alternatives!.length} đồ thay thế cho ${it.nameVi}`}
                              className={`mt-1 flex h-6 w-6 items-center justify-center rounded-full border transition ${
                                swapOpen
                                  ? 'border-[#1cfb8c] bg-[#1cfb8c]/20 text-[#1cfb8c]'
                                  : 'border-[#43515a] bg-[#0c0f10] text-[#7f8e95] hover:border-[#1cfb8c] hover:text-[#1cfb8c]'
                              }`}
                            >
                              <ArrowLeftRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                        {i < wm.exampleFullBuild.length - 1 && (
                          <span
                            className={`mt-3.5 font-mono text-xs font-black ${
                              i === 2 ? 'mx-0.5 text-[#263036]' : 'text-[#1cfb8c]'
                            }`}
                          >
                            {i === 2 ? '|' : i >= 3 ? '↔' : '+'}
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {!selectedItem && !selectedSpell && (
                  <p className="mt-3 text-center font-mono text-[10px] text-[#536168]">
                    <Info className="mr-1 inline h-3 w-3" />
                    Bấm vào bất kỳ trang bị hoặc phép bổ trợ nào để xem chỉ số &amp; công dụng chi tiết
                  </p>
                )}

                {openSwapSlotIdx !== null && wm.exampleFullBuild[openSwapSlotIdx]?.alternatives && (
                  <div className="mt-4 rounded border border-[#1cfb8c]/45 bg-[#0a0d0f] p-3.5">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1cfb8c]">
                        Đồ Thay Thế Cho {wm.exampleFullBuild[openSwapSlotIdx].nameVi} (
                        {wm.exampleFullBuild[openSwapSlotIdx].alternatives!.length} lựa chọn)
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenSwapSlotIdx(null)}
                        className="text-[#7f8e95] hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      {wm.exampleFullBuild[openSwapSlotIdx].alternatives!.map((alt, aIdx) => {
                        const dictAlt = alt.itemId ? itemMap.get(alt.itemId) : undefined;
                        const altIcon = alt.iconUrl || dictAlt?.iconUrl || '';
                        return (
                          <div
                            key={`alt-${alt.nameEn}-${aIdx}`}
                            className="rounded border border-[#263036] bg-[#0e1214] p-3"
                          >
                            <div className="flex items-start gap-2.5">
                              {altIcon && (
                                <img
                                  src={altIcon}
                                  alt={alt.nameVi}
                                  className="wrm2-bevel h-11 w-11 shrink-0 border border-[#43515a] object-cover"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-black uppercase text-white">
                                    {alt.nameVi}
                                  </span>
                                  {alt.cost && (
                                    <span className="font-mono text-[11px] font-bold text-[#ffbc00]">
                                      {alt.cost}g
                                    </span>
                                  )}
                                </div>
                                {alt.shortEffectVi && (
                                  <div className="mt-0.5 text-[11px] font-semibold text-[#1cfb8c]">
                                    {alt.shortEffectVi}
                                  </div>
                                )}
                              </div>
                            </div>
                            {alt.statsVi && alt.statsVi.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {alt.statsVi.map((st, si) => (
                                  <span
                                    key={si}
                                    className="rounded bg-[#12181b] px-1.5 py-0.5 font-mono text-[10px] text-[#60f0ff]"
                                  >
                                    {st}
                                  </span>
                                ))}
                              </div>
                            )}
                            {alt.passiveVi && (
                              <p className="mt-2 text-[11px] leading-relaxed text-slate-200">
                                <RichSkillText
                                  text={alt.passiveVi}
                                  skills={inlineSkills}
                                  entities={mergedGuideEntities}
                                />
                              </p>
                            )}
                            {alt.tipsVi && (
                              <p className="mt-1.5 text-xs leading-relaxed text-[#c9c9c9]">
                                <RichSkillText
                                  text={alt.tipsVi}
                                  skills={inlineSkills}
                                  entities={mergedGuideEntities}
                                />
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Hộp chi tiết công dụng món đồ (mở khi bấm chọn, đóng bằng ×) */}
            {selectedItem && (
              <div className="rounded border border-[#1cfb8c]/45 bg-[#0a0d0f] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {(selectedItem.iconUrl ||
                      (selectedItem.itemId ? itemMap.get(selectedItem.itemId)?.iconUrl : '')) && (
                      <img
                        src={
                          selectedItem.iconUrl ||
                          (selectedItem.itemId ? itemMap.get(selectedItem.itemId)?.iconUrl : '')
                        }
                        alt={selectedItem.nameVi}
                        className="wrm2-bevel h-12 w-12 border border-[#1cfb8c]/55 object-cover"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#1cfb8c]">
                          CHI TIẾT TRANG BỊ
                        </span>
                        {selectedItem.cost && (
                          <span className="rounded bg-[#ffbc00]/20 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#ffbc00]">
                            {selectedItem.cost} Vàng
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-black uppercase text-white">
                        {selectedItem.nameVi}{' '}
                        <span className="font-mono text-xs font-normal text-[#7f8e95]">
                          ({selectedItem.nameEn})
                        </span>
                      </h4>
                      {selectedItem.shortEffectVi && (
                        <div className="mt-0.5 text-xs font-semibold text-[#1cfb8c]">
                          {selectedItem.shortEffectVi}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    aria-label="Đóng chi tiết trang bị"
                    className="rounded border border-[#263036] p-1 text-[#7f8e95] hover:border-[#1cfb8c] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {selectedItem.statsVi && selectedItem.statsVi.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {selectedItem.statsVi.map((st, idx) => (
                      <span
                        key={idx}
                        className="rounded border border-[#60f0ff]/35 bg-[#60f0ff]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#60f0ff]"
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                )}

                {selectedItem.passiveVi && (
                  <p className="mt-2.5 rounded border border-[#263036] bg-[#0e1214] p-2.5 text-xs leading-relaxed text-slate-200">
                    <strong className="text-[#ffbc00]">Nội tại / Kích hoạt: </strong>
                    <RichSkillText
                      text={selectedItem.passiveVi}
                      skills={inlineSkills}
                      entities={mergedGuideEntities}
                    />
                  </p>
                )}

                {selectedItem.tipsVi && (
                  <p className="mt-2 text-xs leading-relaxed text-[#c9c9c9]">
                    <strong className="text-[#1cfb8c]">Công dụng: </strong>
                    <RichSkillText
                      text={selectedItem.tipsVi}
                      skills={inlineSkills}
                      entities={mergedGuideEntities}
                    />
                  </p>
                )}
              </div>
            )}

            {selectedSpell && (
              <div className="rounded border border-[#60f0ff]/45 bg-[#0a0d0f] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {selectedSpell.iconUrl && (
                      <img
                        src={selectedSpell.iconUrl}
                        alt={selectedSpell.nameVi}
                        className="wrm2-bevel h-10 w-10 border border-[#60f0ff]/45"
                      />
                    )}
                    <div>
                      <div className="text-sm font-black uppercase text-white">
                        {selectedSpell.nameVi} ({selectedSpell.nameEn})
                      </div>
                      {selectedSpell.cooldownText && (
                        <div className="font-mono text-[11px] font-bold text-[#60f0ff]">
                          Hồi chiêu: {selectedSpell.cooldownText}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSpell(null)}
                    aria-label="Đóng chi tiết phép bổ trợ"
                    className="rounded border border-[#263036] p-1 text-[#7f8e95] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {selectedSpell.descriptionVi && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-200">
                    <RichSkillText
                      text={selectedSpell.descriptionVi}
                      skills={inlineSkills}
                      entities={mergedGuideEntities}
                    />
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* CỘT PHẢI: XẾP CHỒNG BẢNG NGỌC + THỨ TỰ NÂNG KỸ NĂNG (ẢNH 6 & 8) */}
        <div className="flex flex-col gap-4 xl:col-span-6">
          {/* 2. BẢNG NGỌC 5 Ô TRỤC DỌC XUYÊN TÂM */}
          <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
            <div className="border-b border-[#263036] px-4 py-3 sm:px-5">
              <h3 className="text-base font-black uppercase tracking-wide text-white sm:text-lg">
                Bảng Ngọc {wm.laneTitleVi}
              </h3>
              {wm.runeIntroVi && (
                <p className="mt-1.5 font-mono text-xs leading-relaxed text-[#c9c9c9]">
                  <RichSkillText
                    text={wm.runeIntroVi}
                    skills={inlineSkills}
                    entities={mergedGuideEntities}
                  />
                </p>
              )}
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              {keystoneRune && (
                <div className="border-b border-[#263036]/75 pb-4">
                  {renderRuneRow(keystoneRune, 0, keystoneTheme, true)}
                </div>
              )}

              {primaryRunes.length > 0 && (
                <div className="relative space-y-3.5 border-b border-[#263036]/75 pb-4">
                  {/* Trục dọc màu đúng nhánh chính nối biểu tượng nhánh qua 3 vòng tròn ngọc */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-8 left-[27px] top-8 w-[2px] ${primaryTheme.spineCls}`}
                  />
                  <div className="relative z-10 flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[#0c0f10] shadow-md ${primaryTheme.borderCls} ${primaryTheme.textCls}`}
                      >
                        <RuneTreeIconSvg tree={primaryTheme.treeKey} className="h-6 w-6" />
                      </div>
                    </div>
                    <div>
                      <div className={`font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${primaryTheme.textCls}`}>
                        NHÁNH CHÍNH
                      </div>
                      <div className="font-mono text-sm font-black uppercase text-white">
                        {primaryRunes[0]?.treeVi || 'PHÁP THUẬT'}
                      </div>
                    </div>
                  </div>

                  {primaryRunes.map((rn, idx) => renderRuneRow(rn, idx + 1, primaryTheme))}
                </div>
              )}

              {secondaryRune && (
                <div className="relative space-y-3.5">
                  {/* Trục dọc màu đúng nhánh phụ nối biểu tượng nhánh xuống vòng tròn ngọc phụ */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-8 left-[27px] top-8 w-[2px] ${secondaryTheme.spineCls}`}
                  />
                  <div className="relative z-10 flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[#0c0f10] shadow-md ${secondaryTheme.borderCls} ${secondaryTheme.textCls}`}
                      >
                        <RuneTreeIconSvg tree={secondaryTheme.treeKey} className="h-6 w-6" />
                      </div>
                    </div>
                    <div>
                      <div className={`font-mono text-[10px] font-bold uppercase tracking-[0.2em] ${secondaryTheme.textCls}`}>
                        NHÁNH PHỤ
                      </div>
                      <div className="font-mono text-sm font-black uppercase text-white">
                        {secondaryRune.treeVi || 'CHUẨN XÁC'}
                      </div>
                    </div>
                  </div>
                  {renderRuneRow(secondaryRune, 4, secondaryTheme)}
                </div>
              )}
            </div>
          </section>

          {/* 3. BẢNG THỨ TỰ NÂNG KỸ NĂNG DÀI KÍN 100% Ô — HIỂN THỊ ĐỦ LV 1..15 KHÔNG CẮT NGANG (ẢNH 8 & ẢNH CỘNG SKILL) */}
          <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#1cfb8c]" />
                <h3 className="text-sm font-black uppercase tracking-wide text-white sm:text-base">
                  Thứ Tự Nâng Kỹ Năng ({wm.laneTitleVi})
                </h3>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
                <span className="text-[#7f8e95]">Max:</span>
                {wm.skillOrderMax.map((sk, idx) => {
                  const letter = sk === '1' ? 'Q' : sk === '2' ? 'W' : 'E';
                  const toneCls =
                    letter === 'Q'
                      ? 'text-[#ffbc00]'
                      : letter === 'W'
                        ? 'text-[#60f0ff]'
                        : 'text-[#2bff65]';
                  return (
                    <React.Fragment key={sk}>
                      <span className={toneCls}>{letter}</span>
                      {idx < 2 && <span className="text-[#536168]">→</span>}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto px-3 py-3 sm:px-4">
              <div className="min-w-[360px] w-full">
                {/* Hàng tiêu đề cấp 1 -> 15 trải đều kín 100% bề ngang */}
                <div className="grid grid-cols-[48px_repeat(15,minmax(0,1fr))] items-center border-b border-[#263036] pb-1.5 text-center font-mono text-[10px]">
                  <span className="text-left text-[#536168]">LV</span>
                  {LEVELS_1_TO_15.map((lv) => (
                    <span
                      key={lv}
                      className={
                        lv === 5 || lv === 9 || lv === 13
                          ? 'font-black text-[#ff1c5c]'
                          : 'text-[#7f8e95]'
                      }
                    >
                      {lv}
                    </span>
                  ))}
                </div>

                {/* Hàng Nội tại (P) */}
                {passiveAbility && (
                  <div className="grid grid-cols-[48px_repeat(15,minmax(0,1fr))] items-center border-b border-[#263036]/60 py-1">
                    <div
                      title={`Nội tại (P): ${passiveAbility.nameVi}`}
                      className="flex items-center"
                    >
                      {passiveAbility.iconUrl && (
                        <img
                          src={passiveAbility.iconUrl}
                          alt={passiveAbility.nameVi}
                          className="h-7 w-7 rounded border border-[#a56cff]/65 object-cover"
                        />
                      )}
                    </div>
                    {LEVELS_1_TO_15.map((lv) => (
                      <div
                        key={`p-${lv}`}
                        className="flex h-7 items-center justify-center border-l border-[#263036]/30"
                      >
                        <span className="font-mono text-[10px] text-[#536168]">
                          {lv === 1 ? 'P' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4 Hàng Q / W / E / R trải đều kín 100% chiều rộng */}
                {(['1', '2', '3', 'R'] as const).map((slot) => {
                  const ab = wm.abilities.find((a) => a.slot === slot);
                  const picks = new Set(wm.levelGrid[slot]);
                  const letter = slot === '1' ? 'Q' : slot === '2' ? 'W' : slot === '3' ? 'E' : 'R';
                  const iconBorderCls =
                    slot === '1'
                      ? 'border-[#ffbc00]/75'
                      : slot === '2'
                        ? 'border-[#60f0ff]/75'
                        : slot === '3'
                          ? 'border-[#2bff65]/75'
                          : 'border-[#ff1c5c]/80';
                  const activeCellCls =
                    slot === '1'
                      ? 'border-[#ffbc00] bg-[#ffbc00]/12 text-[#ffbc00]'
                      : slot === '2'
                        ? 'border-[#60f0ff] bg-[#60f0ff]/12 text-[#60f0ff]'
                        : slot === '3'
                          ? 'border-[#2bff65] bg-[#2bff65]/12 text-[#2bff65]'
                          : 'border-[#ff1c5c] bg-[#ff1c5c]/15 text-[#ff1c5c]';
                  return (
                    <div
                      key={slot}
                      className="grid grid-cols-[48px_repeat(15,minmax(0,1fr))] items-center border-b border-[#263036]/60 py-1 last:border-b-0"
                    >
                      <div
                        title={`${letter}: ${ab?.nameVi ?? ''}`}
                        className="flex items-center"
                      >
                        {ab?.iconUrl && (
                          <img
                            src={ab.iconUrl}
                            alt={ab.nameVi}
                            className={`h-7 w-7 rounded border object-cover ${iconBorderCls}`}
                          />
                        )}
                      </div>
                      {LEVELS_1_TO_15.map((lv) => {
                        const active = picks.has(lv);
                        return (
                          <div
                            key={lv}
                            className="flex h-7 items-center justify-center border-l border-[#263036]/30"
                          >
                            {active ? (
                              <div
                                className={`flex h-5 w-5 items-center justify-center rounded border font-mono text-[9px] font-black 2xl:h-6 2xl:w-6 2xl:text-[10px] ${activeCellCls}`}
                              >
                                {letter}
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 4. BỘ TRANG BỊ CỘNG ĐỒNG — 4 CỘT NGANG ĐỦ ICON LỚN (ẢNH 8)        */}
      {/* ================================================================= */}
      {wm.communityBuilds.length > 0 && (
        <section
          id="wrm2-community-builds"
          className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]"
        >
          <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3.5 sm:px-5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
                HƯỚNG DẪN TƯỚNG / BỘ TRANG BỊ CỘNG ĐỒNG
              </div>
              <h2 className="mt-0.5 flex items-center gap-2 text-lg font-black uppercase tracking-wide text-white">
                <LaneIconSvg lane={laneIdForIcon} className="h-5 w-5 text-[#1cfb8c]" />
                <span className="text-[#1cfb8c]">{wm.laneTitleVi}</span>
                <span className="text-[#1cfb8c]">{champion.nameVi}</span>
                <span>— Bộ Trang Bị Cộng Đồng</span>
              </h2>
              <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
                {wm.communityBuilds.length} BỘ TRANG BỊ CỘNG ĐỒNG ĐƯỢC CHỌN LỌC
              </p>
            </div>
            <Users className="h-5 w-5 text-[#1cfb8c]" />
          </div>

          <div className="space-y-3 p-4 sm:p-5">
            {wm.communityBuilds.map((cb, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded border border-[#263036] bg-[#0c0f10]"
              >
                {/* Tiêu đề bộ trang bị */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <LaneIconSvg lane={laneIdForIcon} className="h-4 w-4 text-[#1cfb8c]" />
                    <span className="text-sm font-black uppercase tracking-wide text-white">
                      {cb.titleVi}
                    </span>
                    {wm.wrmetaPatchLabel && (
                      <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1cfb8c]">
                        BẢN {wm.wrmetaPatchLabel}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[10px] uppercase text-[#7f8e95]">
                    Bấm trang bị để xem chỉ số
                  </span>
                </div>

                {/* 4 NHÓM NGANG CHUẨN ẢNH 8: TRANG BỊ ĐẦY ĐỦ | BẢNG NGỌC | PHÉP BỔ TRỢ | ƯU TIÊN KỸ NĂNG */}
                <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,2.3fr)_minmax(0,1.7fr)_minmax(0,0.9fr)_minmax(0,1.4fr)] lg:items-center">
                  {/* 1. TRANG BỊ ĐẦY ĐỦ */}
                  <div>
                    <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
                      TRANG BỊ ĐẦY ĐỦ
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {cb.fullBuild.map((it, iIdx) => (
                        <ItemTileSquare
                          key={`${idx}-${it.nameEn}-${iIdx}`}
                          item={it}
                          onSelect={() => handleSelectItem(it)}
                          itemMap={itemMap}
                          compact
                        />
                      ))}
                    </div>
                  </div>

                  {/* 2. BẢNG NGỌC (5 VÒNG TRÒN ICON NGỌC THẬT) */}
                  <div>
                    <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
                      BẢNG NGỌC
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {cb.runes.map((rn, rIdx) => {
                        const dictRn = rn.runeId ? runeMap.get(rn.runeId) : undefined;
                        const rIcon = rn.iconUrl || dictRn?.iconUrl || '';
                        const rnTheme = getRuneVisualTheme(rn);
                        return (
                          <div
                            key={`${idx}-r-${rIdx}`}
                            title={`${rn.nameVi}${rn.shortDescVi ? `: ${rn.shortDescVi}` : ''}`}
                            className={`flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 bg-[#0e1214] p-0.5 transition hover:scale-105 ${rnTheme.borderCls}`}
                          >
                            {rIcon ? (
                              <img
                                src={rIcon}
                                alt={rn.nameVi}
                                className="h-full w-full rounded-full object-cover"
                              />
                            ) : (
                              <span className="font-mono text-[9px] font-bold text-white">
                                {rn.nameVi.slice(0, 2)}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. PHÉP BỔ TRỢ (2 Ô ẢNH VUÔNG LỚN) */}
                  <div>
                    <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
                      PHÉP BỔ TRỢ
                    </div>
                    <div className="flex items-center gap-2">
                      {cb.summonerSpells.map((sp, sIdx) => {
                        const dictSp = sp.spellId ? spellMap.get(sp.spellId) : undefined;
                        const sIcon = sp.iconUrl || dictSp?.iconUrl || '';
                        return (
                          <button
                            key={`${idx}-sp-${sIdx}`}
                            type="button"
                            onClick={() => handleSelectSpell(sp)}
                            title={sp.nameVi}
                            className="wrm2-bevel h-11 w-11 overflow-hidden border border-[#ffbc00]/60 bg-[#0e1214] transition hover:border-[#1cfb8c]"
                          >
                            {sIcon && (
                              <img
                                src={sIcon}
                                alt={sp.nameVi}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. ƯU TIÊN KỸ NĂNG (3 Ô ẢNH KỸ NĂNG + MŨI TÊN XANH NEON) */}
                  <div>
                    <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#7f8e95]">
                      ƯU TIÊN KỸ NĂNG
                    </div>
                    <div className="flex items-center gap-1.5">
                      {wm.skillOrderMax.map((slotKey, sIdx) => {
                        const ab = wm.abilities.find((a) => a.slot === slotKey);
                        const letter = slotKey === '1' ? 'Q' : slotKey === '2' ? 'W' : 'E';
                        const borderCls =
                          letter === 'Q'
                            ? 'border-[#ffbc00]/75'
                            : letter === 'W'
                              ? 'border-[#60f0ff]/75'
                              : 'border-[#2bff65]/75';
                        return (
                          <React.Fragment key={`${idx}-sk-${slotKey}`}>
                            <div
                              title={`${letter}: ${ab?.nameVi ?? ''}`}
                              className={`relative h-11 w-11 overflow-hidden rounded border bg-[#0e1214] ${borderCls}`}
                            >
                              {ab?.iconUrl && (
                                <img
                                  src={ab.iconUrl}
                                  alt={ab.nameVi}
                                  className="h-full w-full object-cover"
                                />
                              )}
                              <span className="absolute right-0 top-0 rounded-bl bg-black/90 px-1 font-mono text-[9px] font-black text-white">
                                {letter}
                              </span>
                            </div>
                            {sIdx < wm.skillOrderMax.length - 1 && (
                              <span className="font-mono text-xs font-black text-[#1cfb8c]">→</span>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
