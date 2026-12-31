import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookmarkPlus,
  BookOpen,
  Check,
  Dices,
  Lock,
  Unlock,
} from 'lucide-react';
import {
  rollRandomBuild,
  type RandomBuildResult,
  type RandomLockState,
  type RandomMode,
} from '../../core/random-engine/index.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { LANE_MAP_VI, RUNE_TREE_VI } from '../../shared/constants-vi.ts';

export const FunRandomPage: React.FC = () => {
  const { dictionary, upsertPlaybook } = useAppData();
  const [mode, setMode] = useState<RandomMode>('playable');
  const [result, setResult] = useState<RandomBuildResult | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [locks, setLocks] = useState<RandomLockState>({
    champion: false,
    lane: false,
    spells: false,
    runes: false,
    boots: false,
    enchant: false,
    itemSlots: [false, false, false, false, false],
  });

  useEffect(() => {
    if (dictionary && !result) {
      setResult(rollRandomBuild({ dictionary, mode }));
    }
  }, [dictionary, mode, result]);

  if (!dictionary || !result) {
    return (
      <div className="rounded border border-[#263036] bg-[#0e1214] p-6 text-center font-mono text-xs text-[#7f8e95]">
        Đang chuẩn bị vòng quay giải trí...
      </div>
    );
  }

  const handleRoll = () => {
    setSavedToast(false);
    setResult((prev) =>
      rollRandomBuild({
        dictionary,
        mode,
        previous: prev,
        locks,
      }),
    );
  };

  const toggleLock = (key: Exclude<keyof RandomLockState, 'itemSlots'>) => {
    setLocks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleItemLock = (index: number) => {
    setLocks((prev) => {
      const slots: [boolean, boolean, boolean, boolean, boolean] = [
        ...(prev.itemSlots ?? [false, false, false, false, false]),
      ];
      slots[index] = !slots[index];
      return { ...prev, itemSlots: slots };
    });
  };

  const unlockAll = () => {
    setLocks({
      champion: false,
      lane: false,
      spells: false,
      runes: false,
      boots: false,
      enchant: false,
      itemSlots: [false, false, false, false, false],
    });
  };

  const handleSaveToNotebook = () => {
    const now = new Date().toISOString();
    upsertPlaybook({
      id: `pb-rnd-${Date.now()}`,
      championId: result.champion.id,
      titleVi: `Random ${result.champion.nameVi} (${LANE_MAP_VI[result.lane]})`,
      playstyleTrack: 'off_meta_viable',
      lane: result.lane,
      itemIds: result.items.map((i) => i.id),
      bootId: result.boots.id,
      enchantId: result.enchant.id,
      keystoneId: result.keystone.id,
      primaryRuneIds: result.primaryRunes.map((r) => r.id),
      secondaryRuneId: result.secondaryRune.id,
      spellIds: [result.spells[0].id, result.spells[1].id],
      tagsVi: [mode === 'playable' ? 'Random Độc Lạ Chơi Được' : 'Random Tấu Hài'],
      notesVi: `Quay từ chế độ ${mode === 'playable' ? 'Độc lạ chơi được' : 'Tấu hài 100%'} với ngọc ${result.keystone.nameVi}.`,
      createdAt: now,
      updatedAt: now,
    });
    setSavedToast(true);
  };

  return (
    <div className="space-y-4">
      {/* Header & Công tắc 2 Chế Độ chuẩn WR-Meta Tactical Dark HUD */}
      <section className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
        <div className="wrm2-grid-header flex flex-col gap-3 border-b border-[#263036] px-4 py-4 sm:px-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#1cfb8c]">
              01 / GIẢI TRÍ &amp; THỬ THÁCH BUILD
            </div>
            <h1 className="mt-0.5 text-xl font-black uppercase tracking-wide text-white sm:text-2xl">
              Góc Giải Trí <span className="text-[#1cfb8c]">Random</span> Tướng – Ngọc – Đồ
            </h1>
            <p className="mt-0.5 font-mono text-xs text-[#7f8e95]">
              Chọn chế độ quay, khóa lại những món bạn ưng ý và bấm Quay Ngay để thử giáo án mới.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded border border-[#263036] bg-[#0c0f10] p-1 font-mono">
            <button
              type="button"
              onClick={() => setMode('playable')}
              className={`rounded px-3 py-2 text-xs font-black uppercase transition ${
                mode === 'playable'
                  ? 'bg-[#1cfb8c] text-[#0c0f10]'
                  : 'text-[#c9c9c9] hover:text-white'
              }`}
            >
              Độc lạ chơi được
            </button>
            <button
              type="button"
              onClick={() => setMode('fun')}
              className={`rounded px-3 py-2 text-xs font-black uppercase transition ${
                mode === 'fun'
                  ? 'bg-[#ffbc00] text-[#0c0f10]'
                  : 'text-[#c9c9c9] hover:text-white'
              }`}
            >
              Tấu hài 100%
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2 font-mono">
            <button
              type="button"
              onClick={handleRoll}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded bg-[#1cfb8c] px-5 py-2.5 text-xs font-black uppercase tracking-wider text-[#0c0f10] shadow-[0_0_20px_rgba(28,251,140,0.3)] transition hover:brightness-110 sm:flex-none"
            >
              <Dices className="h-4 w-4" />
              QUAY NGAY!
            </button>

            <Link
              to={`/tuong/${result.champion.id}`}
              className="inline-flex items-center gap-1.5 rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/10 px-3.5 py-2.5 text-xs font-bold uppercase text-[#1cfb8c] hover:bg-[#1cfb8c]/20"
            >
              <BookOpen className="h-4 w-4" />
              Xem hướng dẫn {result.champion.nameVi}
            </Link>

            <button
              type="button"
              onClick={handleSaveToNotebook}
              className="inline-flex items-center gap-1.5 rounded border border-[#60f0ff]/45 bg-[#60f0ff]/10 px-3.5 py-2.5 text-xs font-bold uppercase text-[#60f0ff] hover:bg-[#60f0ff]/20"
            >
              {savedToast ? <Check className="h-4 w-4 text-[#1cfb8c]" /> : <BookmarkPlus className="h-4 w-4" />}
              {savedToast ? 'Đã lưu vào Sổ Tay!' : 'Lưu vào Sổ Tay'}
            </button>

            <button
              type="button"
              onClick={unlockAll}
              className="rounded border border-[#263036] bg-[#0c0f10] px-3 py-2.5 text-xs font-bold uppercase text-[#c9c9c9] hover:border-[#43515a] hover:text-white"
            >
              Mở khóa hết
            </button>
          </div>

          {result.allLockedNoticeVi && (
            <div className="mt-3 flex items-center gap-2 rounded border border-[#ffbc00]/45 bg-[#ffbc00]/10 px-3 py-2 font-mono text-xs text-[#ffbc00]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{result.allLockedNoticeVi}</span>
            </div>
          )}
          {result.warningsVi.map((w, i) => (
            <div
              key={i}
              className="mt-2 flex items-center gap-2 rounded border border-[#ff1c5c]/45 bg-[#ff1c5c]/10 px-3 py-2 font-mono text-xs text-[#ff1c5c]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Kết quả quay */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Tướng + Đường + Phép bổ trợ */}
        <div className="space-y-3 rounded border border-[#263036] bg-[#0e1214] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <ChampionAvatar champion={result.champion} size="lg" />
              <div>
                <div className="text-lg font-black uppercase text-white">{result.champion.nameVi}</div>
                <div className="font-mono text-xs text-[#7f8e95]">{result.champion.titleVi}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleLock('champion')}
              className={`rounded border p-2 ${
                locks.champion
                  ? 'border-[#ffbc00] bg-[#ffbc00]/20 text-[#ffbc00]'
                  : 'border-[#263036] bg-[#0c0f10] text-[#7f8e95] hover:text-white'
              }`}
              title={locks.champion ? 'Mở khóa Tướng' : 'Khóa Tướng'}
            >
              {locks.champion ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between rounded border border-[#263036] bg-[#0c0f10] px-3 py-2.5">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase text-[#7f8e95]">Vị trí đi đường</div>
              <div className="font-mono text-sm font-black uppercase text-[#1cfb8c]">{LANE_MAP_VI[result.lane]}</div>
            </div>
            <button
              type="button"
              onClick={() => toggleLock('lane')}
              className={`rounded border p-1.5 ${
                locks.lane
                  ? 'border-[#ffbc00] bg-[#ffbc00]/20 text-[#ffbc00]'
                  : 'border-[#263036] bg-[#0e1214] text-[#7f8e95]'
              }`}
              title="Khóa Đường"
            >
              {locks.lane ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="rounded border border-[#263036] bg-[#0c0f10] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase text-[#7f8e95]">Phép bổ trợ</span>
              <button
                type="button"
                onClick={() => toggleLock('spells')}
                className={`rounded border p-1 ${
                  locks.spells
                    ? 'border-[#ffbc00] bg-[#ffbc00]/20 text-[#ffbc00]'
                    : 'border-[#263036] bg-[#0e1214] text-[#7f8e95]'
                }`}
                title="Khóa Phép bổ trợ"
              >
                {locks.spells ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {result.spells.map((sp) => (
                <div
                  key={sp.id}
                  className="rounded border border-[#263036] bg-[#12181b] px-2.5 py-2 text-center font-mono text-xs font-bold text-white"
                >
                  {sp.nameVi}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bảng ngọc */}
        <div className="rounded border border-[#263036] bg-[#0e1214] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-mono text-xs font-black uppercase tracking-wider text-[#ffbc00]">
              02 / Bảng Ngọc
            </h2>
            <button
              type="button"
              onClick={() => toggleLock('runes')}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-xs font-bold ${
                locks.runes
                  ? 'border-[#ffbc00] bg-[#ffbc00]/20 text-[#ffbc00]'
                  : 'border-[#263036] bg-[#0c0f10] text-[#7f8e95]'
              }`}
            >
              {locks.runes ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{locks.runes ? 'Đã khóa' : 'Khóa ngọc'}</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="rounded border border-[#ffbc00]/45 bg-[#ffbc00]/10 p-2.5">
              <div className="font-mono text-[10px] font-bold uppercase text-[#ffbc00]">Ngọc Siêu Cấp</div>
              <div className="text-sm font-black uppercase text-white">{result.keystone.nameVi}</div>
              <p className="mt-0.5 text-[11px] text-[#c9c9c9]">{result.keystone.summaryVi}</p>
            </div>

            <div className="rounded border border-[#263036] bg-[#0c0f10] p-2.5">
              <div className="mb-1.5 font-mono text-[10px] font-bold uppercase text-[#1cfb8c]">
                Nhánh chính: {RUNE_TREE_VI[result.primaryRunes[0].tree]}
              </div>
              <div className="space-y-1">
                {result.primaryRunes.map((r) => (
                  <div key={r.id} className="text-xs text-[#c9c9c9]">
                    • <strong className="text-white">{r.nameVi}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded border border-[#263036] bg-[#0c0f10] p-2.5">
              <div className="font-mono text-[10px] font-bold uppercase text-[#60f0ff]">
                Ngọc phụ ({RUNE_TREE_VI[result.secondaryRune.tree]})
              </div>
              <div className="text-xs font-bold text-white">{result.secondaryRune.nameVi}</div>
            </div>
          </div>
        </div>

        {/* Bộ Trang Bị */}
        <div className="rounded border border-[#263036] bg-[#0e1214] p-4">
          <h2 className="mb-3 font-mono text-xs font-black uppercase tracking-wider text-[#1cfb8c]">
            03 / Bộ Trang Bị (Khóa từng món)
          </h2>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between gap-1.5 rounded border border-[#60f0ff]/35 bg-[#60f0ff]/10 px-2.5 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  {result.boots.iconUrl && (
                    <img
                      src={result.boots.iconUrl}
                      alt={result.boots.nameVi}
                      className="h-7 w-7 shrink-0 rounded border border-[#263036] object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase text-[#60f0ff]">Giày</div>
                    <div className="truncate text-xs font-bold text-white">{result.boots.nameVi}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLock('boots')}
                  className={locks.boots ? 'text-[#ffbc00]' : 'text-[#7f8e95]'}
                >
                  {locks.boots ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
              </div>
              <div className="flex items-center justify-between gap-1.5 rounded border border-[#a56cff]/35 bg-[#a56cff]/10 px-2.5 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  {result.enchant.iconUrl && (
                    <img
                      src={result.enchant.iconUrl}
                      alt={result.enchant.nameVi}
                      className="h-7 w-7 shrink-0 rounded border border-[#263036] object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="font-mono text-[9px] uppercase text-[#a56cff]">Phù phép</div>
                    <div className="truncate text-xs font-bold text-white">
                      {result.enchant.nameVi.replace('Phù Phép: ', '')}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLock('enchant')}
                  className={locks.enchant ? 'text-[#ffbc00]' : 'text-[#7f8e95]'}
                >
                  {locks.enchant ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {result.items.map((item, idx) => {
              const isLocked = Boolean(locks.itemSlots?.[idx]);
              return (
                <div
                  key={`${idx}-${item.id}`}
                  className={`flex items-center justify-between gap-2 rounded border px-2.5 py-2 ${
                    isLocked
                      ? 'border-[#ffbc00]/65 bg-[#ffbc00]/10'
                      : 'border-[#263036] bg-[#0c0f10]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {item.iconUrl && (
                      <img
                        src={item.iconUrl}
                        alt={item.nameVi}
                        className="h-8 w-8 shrink-0 rounded border border-[#263036] object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-white">
                        {idx + 1}. {item.nameVi}
                      </div>
                      <div className="truncate text-[10px] text-[#7f8e95]">
                        {item.statsSummaryVi}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleItemLock(idx)}
                    className={`shrink-0 rounded border p-1.5 ${
                      isLocked
                        ? 'border-[#ffbc00] bg-[#ffbc00]/20 text-[#ffbc00]'
                        : 'border-[#263036] bg-[#0e1214] text-[#7f8e95]'
                    }`}
                    title={isLocked ? 'Mở khóa ô trang bị' : 'Khóa ô trang bị này'}
                  >
                    {isLocked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
