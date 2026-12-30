import React, { useState } from 'react';
import { BarChart2, Gauge, Shield, Swords, Zap } from 'lucide-react';
import type {
  Champion,
  Item,
  Rune,
  SummonerSpell,
  WikiChampionMechanics,
} from '../../core/types/index.ts';

interface ChampionFullStatsPanelProps {
  champion: Champion;
  wikiData?: WikiChampionMechanics;
  itemMap: Map<string, Item>;
  runeMap: Map<string, Rune>;
  spellMap: Map<string, SummonerSpell>;
}

function fmtStat(base: number, perLvl: number, level: number, decimals = 0): string {
  const v = base + (level - 1) * perLvl;
  return decimals > 0 ? v.toFixed(decimals) : String(Math.round(v));
}

function fmtRange(base: number, perLvl: number, decimals = 0): string {
  const v1 = decimals > 0 ? base.toFixed(decimals) : String(Math.round(base));
  const v15 = decimals > 0 ? (base + 14 * perLvl).toFixed(decimals) : String(Math.round(base + 14 * perLvl));
  return v1 === v15 ? v1 : `${v1} – ${v15}`;
}

export const ChampionFullStatsPanel: React.FC<ChampionFullStatsPanelProps> = ({
  champion,
  wikiData,
  itemMap,
  runeMap,
  spellMap,
}) => {
  const full = wikiData?.fullStats;
  const loadouts = wikiData?.loadouts ?? [];
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [activeLoadoutIdx, setActiveLoadoutIdx] = useState<number>(0);

  if (!full) return null;

  const lvAsPct = Number(((selectedLevel - 1) * full.asPerLvlPct).toFixed(1));
  const maxAsPct = Number((14 * full.asPerLvlPct).toFixed(1));
  const curAttackSpeed = Math.min(
    2.5,
    full.asBase + full.asRatio * (lvAsPct / 100),
  ).toFixed(3);

  const ratingBars = [
    { label: 'Sát thương', value: full.ratings.damage, activeCls: 'bg-sky-400' },
    { label: 'Chống chịu', value: full.ratings.toughness, activeCls: 'bg-sky-400' },
    { label: 'Đa dụng', value: full.ratings.utility, activeCls: 'bg-sky-400' },
    { label: 'Độ khó', value: full.ratings.difficulty, activeCls: 'bg-amber-400' },
  ];

  const activeLoadout = loadouts[activeLoadoutIdx] ?? loadouts[0];

  return (
    <div className="space-y-4 rounded-2xl border border-sky-500/30 bg-gradient-to-br from-[#0e192d] via-[#0b1323] to-[#09101d] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-sky-300">
            <BarChart2 className="h-4 w-4 text-sky-400" />
            <span>Bảng Thông Số Gốc Cấp 1–15 &amp; Bộ Trang Bị Chuẩn (LoL Wiki Tốc Chiến)</span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Toàn bộ thông số thực tế của <strong className="text-white">{champion.nameVi}</strong> được nạp trực tiếp vào động cơ Giả Lập Giao Tranh 2D.
          </p>
        </div>

        {/* Thanh chọn Cấp độ 1 -> 15 */}
        <div className="flex items-center gap-2.5 rounded-xl border border-sky-400/35 bg-slate-950/90 px-3 py-1.5">
          <span className="text-xs font-extrabold text-sky-200">Cấp {selectedLevel}</span>
          <input
            type="range"
            min={1}
            max={15}
            step={1}
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(Number(e.target.value))}
            aria-label="Chọn cấp độ tướng từ 1 đến 15"
            className="w-28 cursor-pointer accent-sky-400 sm:w-36"
          />
          <button
            type="button"
            onClick={() => setSelectedLevel(selectedLevel === 15 ? 1 : 15)}
            className="rounded-md border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 hover:border-sky-400 hover:text-white"
          >
            {selectedLevel === 15 ? 'Về Lv1' : 'Max Lv15'}
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {/* CỘT 1: Hồ sơ & 4 Thanh Đánh Giá (Ratings) */}
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="space-y-1.5 text-xs">
            {full.releaseDate && (
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
                <span className="text-slate-400">Ngày ra mắt</span>
                <span className="font-bold text-amber-200">{full.releaseDate}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="text-slate-400">Chất tướng</span>
              <span className="font-bold text-white">{full.classesVi.join(', ')}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="text-slate-400">Vị trí</span>
              <span className="font-bold text-teal-200">{full.positionsVi.join(', ')}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="text-slate-400">Tài nguyên</span>
              <span className="font-bold text-sky-200">{full.resourceVi}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-1">
              <span className="text-slate-400">Kiểu đánh</span>
              <span className="font-bold text-white">
                {full.rangeType === 'Melee' ? 'Cận chiến (Melee)' : 'Đánh xa (Ranged)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Thích ứng</span>
              <span className="font-bold text-amber-300">
                {full.adaptiveType === 'Physical' ? 'Vật lý (SMCK)' : 'Phép (SMPT)'}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-2.5">
            <div className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
              Đánh giá chỉ số (Ratings)
            </div>
            <div className="space-y-2">
              {ratingBars.map((rb) => (
                <div key={rb.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-4 font-semibold text-slate-300">{rb.label}</span>
                  <div className="col-span-8 grid grid-cols-3 gap-1">
                    {[1, 2, 3].map((step) => (
                      <div
                        key={step}
                        className={`h-2.5 rounded-sm ${
                          step <= rb.value ? rb.activeCls : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CỘT 2: Bảng Chỉ Số Cấp 1–15 + Tốc Độ Đánh */}
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
            <span className="flex items-center gap-1.5">
              <Gauge className="h-3.5 w-3.5" />
              Chỉ Số Tại Cấp {selectedLevel} (Khung Lv 1–15)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="text-[10px] text-slate-400">Máu (Health)</div>
              <div className="mt-0.5 text-sm font-black text-emerald-300">
                {fmtStat(full.hpBase, full.hpPerLvl, selectedLevel)}
              </div>
              <div className="text-[10px] text-slate-500">
                Lv1–15: {fmtRange(full.hpBase, full.hpPerLvl)}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="text-[10px] text-slate-400">Tài nguyên (Mana)</div>
              <div className="mt-0.5 text-sm font-black text-sky-300">
                {full.mpBase > 0 ? fmtStat(full.mpBase, full.mpPerLvl, selectedLevel) : 'Không'}
              </div>
              <div className="text-[10px] text-slate-500">
                {full.mpBase > 0 ? `Lv1–15: ${fmtRange(full.mpBase, full.mpPerLvl)}` : 'Không tốn năng lượng'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="text-[10px] text-slate-400">Hồi máu / 5s</div>
              <div className="mt-0.5 text-sm font-black text-emerald-200">
                {fmtStat(full.hpRegenBase, full.hpRegenPerLvl, selectedLevel, 1)}
              </div>
              <div className="text-[10px] text-slate-500">
                Lv1–15: {fmtRange(full.hpRegenBase, full.hpRegenPerLvl)}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="text-[10px] text-slate-400">Hồi tài nguyên / 5s</div>
              <div className="mt-0.5 text-sm font-black text-sky-200">
                {full.mpRegenBase > 0
                  ? fmtStat(full.mpRegenBase, full.mpRegenPerLvl, selectedLevel, 1)
                  : 'Không'}
              </div>
              <div className="text-[10px] text-slate-500">
                {full.mpRegenBase > 0
                  ? `Lv1–15: ${fmtRange(full.mpRegenBase, full.mpRegenPerLvl, 1)}`
                  : 'N/A'}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <Shield className="h-3 w-3 text-amber-400" /> Giáp (Armor)
              </div>
              <div className="mt-0.5 text-sm font-black text-amber-200">
                {fmtStat(full.armorBase, full.armorPerLvl, selectedLevel)}
              </div>
              <div className="text-[10px] text-slate-500">
                Lv1–15: {fmtRange(full.armorBase, full.armorPerLvl)}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <Swords className="h-3 w-3 text-orange-400" /> SMCK (AD)
              </div>
              <div className="mt-0.5 text-sm font-black text-orange-300">
                {fmtStat(full.adBase, full.adPerLvl, selectedLevel)}
              </div>
              <div className="text-[10px] text-slate-500">
                Lv1–15: {fmtRange(full.adBase, full.adPerLvl)}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="text-[10px] text-slate-400">Kháng phép (MR)</div>
              <div className="mt-0.5 text-sm font-black text-indigo-300">
                {fmtStat(full.mrBase, full.mrPerLvl, selectedLevel)}
              </div>
              <div className="text-[10px] text-slate-500">
                Lv1–15: {fmtRange(full.mrBase, full.mrPerLvl)}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
              <div className="text-[10px] text-slate-400">ST Chí mạng</div>
              <div className="mt-0.5 text-sm font-black text-rose-300">
                {full.critDamagePct}%
              </div>
              <div className="text-[10px] text-slate-500">
                Tốc chạy: {full.moveSpeed} · Tầm: {full.attackRange}
              </div>
            </div>
          </div>

          {/* Hộp Tốc Độ Đánh (Attack Speed) giống hệt ảnh 2 của PO */}
          <div className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-extrabold text-sky-300">
              <span className="flex items-center gap-1">
                <Zap className="h-3.5 w-3.5" /> Tốc Độ Đánh (Attack Speed)
              </span>
              <span className="text-white">Lv{selectedLevel}: {curAttackSpeed}/s</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <div className="flex justify-between rounded bg-slate-950/70 px-2 py-1">
                <span className="text-slate-400">AS ratio</span>
                <strong className="text-white">{full.asRatio}</strong>
              </div>
              <div className="flex justify-between rounded bg-slate-950/70 px-2 py-1">
                <span className="text-slate-400">Bonus AS gốc</span>
                <strong className="text-emerald-300">
                  {full.baseBonusAsPct >= 0 ? '+' : ''}
                  {full.baseBonusAsPct}%
                </strong>
              </div>
              <div className="flex justify-between rounded bg-slate-950/70 px-2 py-1">
                <span className="text-slate-400">AS mỗi cấp</span>
                <strong className="text-amber-200">0 – {maxAsPct}%</strong>
              </div>
              <div className="flex justify-between rounded bg-slate-950/70 px-2 py-1">
                <span className="text-slate-400">Tốc độ đạn</span>
                <strong className="text-slate-200">
                  {full.missileSpeed ? full.missileSpeed : 'Cận chiến'}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* CỘT 3: Loadouts Đề Xuất Từ LoL Wiki Wild Rift (Set 1 / Set 2) */}
        <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
              Bộ Đồ Đề Xuất Trong Game (Loadouts)
            </span>
            {loadouts.length > 1 && (
              <div className="flex gap-1">
                {loadouts.map((ld, idx) => (
                  <button
                    key={`ld-tab-${idx}`}
                    type="button"
                    onClick={() => setActiveLoadoutIdx(idx)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold transition ${
                      activeLoadoutIdx === idx
                        ? 'bg-teal-400 text-slate-950'
                        : 'border border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                    }`}
                  >
                    Set {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeLoadout ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-amber-200">{activeLoadout.titleVi}</span>
                {activeLoadout.date && (
                  <span className="text-[10px] text-slate-500">{activeLoadout.date}</span>
                )}
              </div>

              <div>
                <div className="mb-1 text-[10px] font-bold uppercase text-slate-400">
                  Trang bị ({activeLoadout.items.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeLoadout.items.map((entry, i) => {
                    const it = entry.id ? itemMap.get(entry.id) : undefined;
                    return (
                      <div
                        key={`ld-it-${i}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-slate-100"
                      >
                        {it?.iconUrl && (
                          <img
                            src={it.iconUrl}
                            alt={entry.nameVi}
                            className="h-5 w-5 rounded object-cover"
                          />
                        )}
                        <span>{entry.nameVi}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {activeLoadout.runes.length > 0 && (
                <div>
                  <div className="mb-1 text-[10px] font-bold uppercase text-slate-400">
                    Bảng Ngọc
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLoadout.runes.map((entry, i) => {
                      const rn = entry.id ? runeMap.get(entry.id) : undefined;
                      return (
                        <div
                          key={`ld-rn-${i}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2 py-1 text-[11px] font-semibold text-indigo-100"
                        >
                          {rn?.iconUrl && (
                            <img
                              src={rn.iconUrl}
                              alt={entry.nameVi}
                              className="h-4 w-4 rounded-full object-cover"
                            />
                          )}
                          <span>{entry.nameVi}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeLoadout.spells.length > 0 && (
                <div>
                  <div className="mb-1 text-[10px] font-bold uppercase text-slate-400">
                    Phép Bổ Trợ
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLoadout.spells.map((entry, i) => {
                      const sp = entry.id ? spellMap.get(entry.id) : undefined;
                      return (
                        <div
                          key={`ld-sp-${i}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2 py-1 text-[11px] font-bold text-amber-100"
                        >
                          {sp?.iconUrl && (
                            <img
                              src={sp.iconUrl}
                              alt={entry.nameVi}
                              className="h-4 w-4 rounded object-cover"
                            />
                          )}
                          <span>{entry.nameVi}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-slate-700 py-5 text-center text-xs text-slate-400">
              Trang LoL Wiki của {champion.nameVi} chưa cập nhật Loadout mẫu — xem bộ đồ leo rank chuẩn ở tab <strong>Phân Tích 3 Nguồn</strong>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
