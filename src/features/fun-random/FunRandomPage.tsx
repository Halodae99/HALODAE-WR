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
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-center text-sm text-slate-400">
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
      {/* Header & Công tắc 2 Chế Độ */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#131a30] via-[#0e1526] to-[#0a101d] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-white sm:text-xl">
              Góc Giải Trí Random Tướng – Ngọc – Đồ
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Chọn chế độ quay, khóa lại những món bạn ưng ý và bấm Quay Ngay để thử giáo án mới!
            </p>
          </div>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-700/80 bg-slate-950/90 p-1">
            <button
              type="button"
              onClick={() => setMode('playable')}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                mode === 'playable'
                  ? 'bg-teal-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Độc lạ chơi được
            </button>
            <button
              type="button"
              onClick={() => setMode('fun')}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                mode === 'fun'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Tấu hài 100%
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRoll}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 active:scale-[0.99] sm:flex-none"
          >
            <Dices className="h-5 w-5" />
            QUAY NGAY!
          </button>

          <Link
            to={`/tuong/${result.champion.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-400/40 bg-teal-500/15 px-3.5 py-2.5 text-xs font-bold text-teal-200 hover:bg-teal-500/25"
          >
            <BookOpen className="h-4 w-4" />
            Dạy chơi nhanh {result.champion.nameVi}
          </Link>

          <button
            type="button"
            onClick={handleSaveToNotebook}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/15 px-3.5 py-2.5 text-xs font-bold text-indigo-200 hover:bg-indigo-500/25"
          >
            {savedToast ? <Check className="h-4 w-4 text-emerald-300" /> : <BookmarkPlus className="h-4 w-4" />}
            {savedToast ? 'Đã lưu vào Sổ Tay!' : 'Lưu vào Sổ Tay'}
          </button>

          <button
            type="button"
            onClick={unlockAll}
            className="rounded-xl border border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Mở khóa hết
          </button>
        </div>

        {/* Thông báo khóa hết (E1) hoặc cảnh báo khóa tay (E3) */}
        {result.allLockedNoticeVi && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{result.allLockedNoticeVi}</span>
          </div>
        )}
        {result.warningsVi.map((w, i) => (
          <div
            key={i}
            className="mt-2 flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{w}</span>
          </div>
        ))}
      </div>

      {/* Kết quả quay */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Tướng + Đường + Phép bổ trợ */}
        <div className="space-y-3 rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <ChampionAvatar champion={result.champion} size="lg" />
              <div>
                <div className="text-lg font-extrabold text-white">{result.champion.nameVi}</div>
                <div className="text-xs text-slate-400">{result.champion.titleVi}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleLock('champion')}
              className={`rounded-lg border p-2 ${
                locks.champion
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
              title={locks.champion ? 'Mở khóa Tướng' : 'Khóa Tướng'}
            >
              {locks.champion ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2.5">
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-400">Vị trí đi đường</div>
              <div className="text-sm font-extrabold text-amber-300">{LANE_MAP_VI[result.lane]}</div>
            </div>
            <button
              type="button"
              onClick={() => toggleLock('lane')}
              className={`rounded-lg border p-1.5 ${
                locks.lane
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
              title="Khóa Đường"
            >
              {locks.lane ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-slate-400">Phép bổ trợ</span>
              <button
                type="button"
                onClick={() => toggleLock('spells')}
                className={`rounded-lg border p-1 ${
                  locks.spells
                    ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                    : 'border-slate-700 bg-slate-900 text-slate-400'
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
                  className="rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-2 text-center text-xs font-bold text-white"
                >
                  {sp.nameVi}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bảng ngọc */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Bảng Ngọc
            </h2>
            <button
              type="button"
              onClick={() => toggleLock('runes')}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold ${
                locks.runes
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400'
              }`}
            >
              {locks.runes ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{locks.runes ? 'Đã khóa' : 'Khóa ngọc'}</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-2.5">
              <div className="text-[10px] font-bold uppercase text-amber-300">Ngọc Siêu Cấp</div>
              <div className="text-sm font-extrabold text-white">{result.keystone.nameVi}</div>
              <p className="text-[11px] text-amber-100/80">{result.keystone.summaryVi}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
              <div className="mb-1.5 text-[10px] font-bold uppercase text-teal-300">
                Nhánh chính: {RUNE_TREE_VI[result.primaryRunes[0].tree]}
              </div>
              <div className="space-y-1">
                {result.primaryRunes.map((r) => (
                  <div key={r.id} className="text-xs text-slate-200">
                    • <strong>{r.nameVi}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-2.5">
              <div className="text-[10px] font-bold uppercase text-indigo-300">
                Ngọc phụ ({RUNE_TREE_VI[result.secondaryRune.tree]})
              </div>
              <div className="text-xs font-bold text-white">{result.secondaryRune.nameVi}</div>
            </div>
          </div>
        </div>

        {/* Bộ Trang Bị (Giày + Phù phép + 5 Đồ lớn có khóa từng ô) */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#0e1526] p-4">
          <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-teal-300">
            Bộ Trang Bị (Khóa từng món)
          </h2>

          <div className="space-y-2">
            {/* Giày & Phù phép */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between gap-1 rounded-xl border border-sky-500/30 bg-sky-500/10 px-2.5 py-2">
                <div className="min-w-0">
                  <div className="text-[10px] text-sky-300">Giày</div>
                  <div className="truncate text-xs font-bold text-white">{result.boots.nameVi}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLock('boots')}
                  className={locks.boots ? 'text-amber-300' : 'text-slate-400'}
                >
                  {locks.boots ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
              </div>
              <div className="flex items-center justify-between gap-1 rounded-xl border border-purple-500/30 bg-purple-500/10 px-2.5 py-2">
                <div className="min-w-0">
                  <div className="text-[10px] text-purple-300">Phù phép</div>
                  <div className="truncate text-xs font-bold text-white">
                    {result.enchant.nameVi.replace('Phù Phép: ', '')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLock('enchant')}
                  className={locks.enchant ? 'text-amber-300' : 'text-slate-400'}
                >
                  {locks.enchant ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            {/* 5 Món đồ lớn */}
            {result.items.map((item, idx) => {
              const isLocked = Boolean(locks.itemSlots?.[idx]);
              return (
                <div
                  key={`${idx}-${item.id}`}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                    isLocked
                      ? 'border-amber-400/60 bg-amber-400/10'
                      : 'border-slate-800 bg-slate-950/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-white">
                      {idx + 1}. {item.nameVi}
                    </div>
                    <div className="truncate text-[10px] text-slate-400">
                      {item.statsSummaryVi}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleItemLock(idx)}
                    className={`shrink-0 rounded-lg border p-1.5 ${
                      isLocked
                        ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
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
