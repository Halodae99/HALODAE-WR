import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Cloud,
  CloudOff,
  Crosshair,
  RotateCcw,
  Save,
} from 'lucide-react';
import type { ThreatTag } from '../../core/types/index.ts';
import type {
  DevicePresetId,
  GridCalibration,
  ScanCorrectionEntry,
  ScanScreenMode,
  ScreenshotScanResult,
} from '../../core/types/scanner.ts';
import {
  buildCalibrationFromTwoTaps,
  computeSlotBoxes,
  createDefaultCalibration,
} from '../../core/scanner-engine/layout-presets.ts';
import { scanScreenshotFileLocally } from '../../core/scanner-engine/canvas-extractor.ts';
import { scanScoreboardWithLocalOcr } from '../../core/scanner-engine/scoreboard-ocr.ts';
import {
  filterItemFingerprintsByMode,
  summarizeDetectedEnemyItems,
} from '../../core/scanner-engine/item-matcher.ts';
import {
  detectDeviceKind,
  getSavedCalibration,
} from '../../core/storage/match-history.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';
import { EquippedItemTile } from './EquippedItemTile.tsx';

interface ScreenshotScannerPanelProps {
  onScanApplied: (payload: {
    result: ScreenshotScanResult;
    calibration: GridCalibration;
  }) => void;
  onSlotManualCorrected: (
    correction: ScanCorrectionEntry,
    nextAllyIds: string[],
    nextEnemyIds: string[],
  ) => void;
  onEnemyItemsUpdated?: (
    detectedItemIds: string[],
    inferredThreats: ThreatTag[],
  ) => void;
}

const PRESET_SHORT_VI: Record<DevicePresetId, string> = {
  ipad_landscape: 'iPad (4:3 / 10:7)',
  wide_16_9: 'Màn hình 16:9 / PC',
  phone_tall: 'Điện thoại màn hình dài',
};

export const ScreenshotScannerPanel: React.FC<ScreenshotScannerPanelProps> = ({
  onScanApplied,
  onSlotManualCorrected,
  onEnemyItemsUpdated,
}) => {
  const {
    visualFingerprints,
    itemFingerprints,
    runeSpellFingerprints,
    encyclopedia,
    championMap,
    dictionary,
    saveCalibration,
    pendingTelemetryCount,
    telemetrySyncing,
  } = useAppData();

  const keystoneMap = useMemo(() => {
    const m = new Map<string, { nameVi: string; iconUrl: string }>();
    for (const k of runeSpellFingerprints?.keystones ?? []) {
      if (!m.has(k.id)) m.set(k.id, { nameVi: k.nameVi, iconUrl: k.iconUrl });
    }
    return m;
  }, [runeSpellFingerprints]);

  const spellMap = useMemo(() => {
    const m = new Map<string, { nameVi: string; iconUrl: string }>();
    for (const s of runeSpellFingerprints?.spells ?? []) {
      if (!m.has(s.id)) m.set(s.id, { nameVi: s.nameVi, iconUrl: s.iconUrl });
    }
    return m;
  }, [runeSpellFingerprints]);

  const initialPreset = useMemo<DevicePresetId>(() => {
    const dev = detectDeviceKind(navigator.userAgent, navigator.maxTouchPoints ?? 0);
    if (dev === 'ipad') return 'ipad_landscape';
    if (dev === 'iphone' || dev === 'android') return 'phone_tall';
    return 'ipad_landscape';
  }, []);

  const [presetId, setPresetId] = useState<DevicePresetId>(initialPreset);
  const [screenMode, setScreenMode] = useState<ScanScreenMode>('scoreboard');
  const [scanItemMode, setScanItemMode] = useState<'ranked' | 'aram'>('ranked');
  const [calibration, setCalibration] = useState<GridCalibration>(() => {
    return (
      getSavedCalibration(window.localStorage, initialPreset, 'scoreboard') ??
      createDefaultCalibration(initialPreset, 'scoreboard')
    );
  });

  const [imageFile, setImageFile] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanStageVi, setScanStageVi] = useState('');
  const [scanResult, setScanResult] = useState<ScreenshotScanResult | null>(null);
  // Chế độ chạm 2 góc siêu dễ cho Cấm/Chọn (thay hoàn toàn 4 thanh trượt khó dùng!)
  const [tapStep, setTapStep] = useState<0 | 1 | 2>(0);
  const [tapAlly1, setTapAlly1] = useState<{ x: number; y: number } | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [errorVi, setErrorVi] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const saved = getSavedCalibration(window.localStorage, presetId, screenMode);
    setCalibration(saved ?? createDefaultCalibration(presetId, screenMode));
    setTapStep(0);
    setTapAlly1(null);
  }, [presetId, screenMode]);

  const runScan = async (
    file: Blob,
    modeOverride?: ScanScreenMode,
    manualCal?: GridCalibration,
    itemModeOverride?: 'ranked' | 'aram',
  ) => {
    const activeMode = modeOverride ?? screenMode;
    const activeItemMode = itemModeOverride ?? scanItemMode;
    setScanning(true);
    setErrorVi(null);

    try {
      if (activeMode === 'scoreboard' && dictionary) {
        // Bảng Điểm Trong Trận: lọc tập vân tay đồ theo chế độ Xếp Hạng (mặc định) hoặc ARAM / AAA ARAM (A2 & E8)
        const modeItemFps = filterItemFingerprintsByMode(
          itemFingerprints?.items ?? [],
          activeItemMode,
        );
        setScanStageVi(
          `Đang đọc 10 tướng, trang bị (${activeItemMode === 'ranked' ? 'Xếp Hạng' : 'ARAM / AAA ARAM'}), KDA, vàng, ngọc & phép bổ trợ...`,
        );
        const { result: res, usedCalibration } = await scanScoreboardWithLocalOcr({
          file,
          champions: dictionary.champions,
          itemFingerprints: modeItemFps,
          runeSpellFingerprints,
        });
        setPresetId(usedCalibration.presetId);
        setCalibration(usedCalibration);
        setScanResult(res);
        if (res.shouldAutoApply) {
          onScanApplied({ result: res, calibration: usedCalibration });
        }
        return;
      }

      // Màn Hình Cấm/Chọn: Quét dấu vân tay 144 tướng
      if (!visualFingerprints || visualFingerprints.champions.length === 0) {
        setErrorVi('Chưa tải xong kho dấu vân tay 144 tướng. Hãy tải lại trang.');
        return;
      }
      setScanStageVi('Đang so khớp 144 ảnh đại diện tướng...');
      const { result: res, usedCalibration } = await scanScreenshotFileLocally({
        file,
        calibration: manualCal,
        screenMode: activeMode,
        resolveSavedCalibration: (p, m) => getSavedCalibration(window.localStorage, p, m),
        fingerprints: visualFingerprints.champions,
      });
      setPresetId(usedCalibration.presetId);
      setCalibration(usedCalibration);
      setScanResult(res);
      if (res.shouldAutoApply) {
        onScanApplied({ result: res, calibration: usedCalibration });
      }
    } catch (err) {
      setErrorVi(
        err instanceof Error ? err.message : 'Không thể đọc ảnh này trên trình duyệt.',
      );
    } finally {
      setScanning(false);
      setScanStageVi('');
    }
  };

  const handleSelectFile = (file: Blob) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setImageFile(file);
    setPreviewUrl(url);
    setTapStep(0);
    setTapAlly1(null);
    void runScan(file);
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const blob = item.getAsFile();
          if (blob) {
            handleSelectFile(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const overlayLayout = useMemo(() => computeSlotBoxes(calibration), [calibration]);

  const handleImageTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tapStep === 0 || !imageFile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    if (tapStep === 1) {
      setTapAlly1({ x, y });
      setTapStep(2);
    } else if (tapStep === 2 && tapAlly1) {
      const nextCal = buildCalibrationFromTwoTaps({
        ally1Center: tapAlly1,
        enemy5Center: { x, y },
        presetId,
        screenMode: 'champ_select',
      });
      setCalibration(nextCal);
      saveCalibration(nextCal);
      setTapStep(0);
      setTapAlly1(null);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
      void runScan(imageFile, 'champ_select', nextCal);
    }
  };

  const handleQuickCorrect = (
    team: 'ally' | 'enemy',
    slotIndex: number,
    newChampId: string | null,
  ) => {
    if (!scanResult) return;
    const prevSlot = scanResult.slots.find(
      (s) => s.team === team && s.slotIndex === slotIndex,
    );
    const fromChampionId = prevSlot?.championId ?? null;
    if (fromChampionId === newChampId) return;

    const nextSlots = scanResult.slots.map((s) =>
      s.team === team && s.slotIndex === slotIndex
        ? { ...s, isEmpty: !newChampId, championId: newChampId, confidence: newChampId ? 100 : 0 }
        : s,
    );
    const nextAllyIds = nextSlots
      .filter((s) => s.team === 'ally' && s.championId)
      .map((s) => s.championId as string);
    const nextEnemyIds = nextSlots
      .filter((s) => s.team === 'enemy' && s.championId)
      .map((s) => s.championId as string);

    const nextLiveState = scanResult.liveState
      ? {
          ...scanResult.liveState,
          players: scanResult.liveState.players.map((p) =>
            p.team === team && p.slotIndex === slotIndex
              ? { ...p, championId: newChampId }
              : p,
          ),
        }
      : undefined;

    setScanResult({
      ...scanResult,
      slots: nextSlots,
      allyChampionIds: nextAllyIds,
      enemyChampionIds: nextEnemyIds,
      liveState: nextLiveState,
    });

    onSlotManualCorrected(
      { team, slotIndex, fromChampionId, toChampionId: newChampId },
      nextAllyIds,
      nextEnemyIds,
    );
  };

  const handleDismissTeamItem = (
    team: 'ally' | 'enemy',
    rowSlotIndex: number,
    itemSlotIndex: number,
  ) => {
    if (!scanResult) return;
    if (team === 'ally') {
      if (!scanResult.allyItemRows) return;
      const nextRows = scanResult.allyItemRows.map((row) =>
        row.enemySlotIndex === rowSlotIndex
          ? { ...row, items: row.items.filter((it) => it.slotIndex !== itemSlotIndex) }
          : row,
      );
      const summary = summarizeDetectedEnemyItems(nextRows, itemFingerprints?.items ?? []);
      setScanResult({
        ...scanResult,
        allyItemRows: nextRows,
        detectedAllyItemIds: summary.detectedItemIds,
      });
      return;
    }

    if (!scanResult.enemyItemRows) return;
    const nextRows = scanResult.enemyItemRows.map((row) =>
      row.enemySlotIndex === rowSlotIndex
        ? { ...row, items: row.items.filter((it) => it.slotIndex !== itemSlotIndex) }
        : row,
    );
    const summary = summarizeDetectedEnemyItems(nextRows, itemFingerprints?.items ?? []);
    setScanResult({
      ...scanResult,
      enemyItemRows: nextRows,
      detectedEnemyItemIds: summary.detectedItemIds,
      inferredEnemyItemThreats: summary.inferredThreats,
    });
    onEnemyItemsUpdated?.(summary.detectedItemIds, summary.inferredThreats);
  };

  return (
    <div className="overflow-hidden rounded border border-[#263036] bg-[#0e1214]">
      <div className="wrm2-grid-header flex flex-wrap items-center justify-between gap-2 border-b border-[#263036] px-4 py-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-mono text-sm font-black uppercase tracking-wide text-white sm:text-base">
              Đọc Ảnh Trận Đấu Tự Động (Không Cần Căn Khung)
            </h2>
            <span className="rounded border border-[#1cfb8c]/45 bg-[#1cfb8c]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1cfb8c]">
              Hoạt động mọi iPad / Điện thoại / Skin
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#7f8e95]">
            Gửi ảnh <strong className="text-white">Bảng Điểm Trong Trận</strong> (hoặc dán <kbd className="rounded border border-[#263036] bg-[#12181b] px-1 font-mono text-[#1cfb8c]">Ctrl+V</kbd>) — web tự đọc thẳng <strong className="text-white">10 tướng, đồ 2 đội, thời gian, KDA, vàng, cấp, ngọc &amp; phép bổ trợ</strong> rồi giả lập 1v1 / 5v5 ngay.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-2.5 py-1 font-mono text-[11px] text-[#c9c9c9]">
          {telemetrySyncing ? (
            <>
              <Cloud className="h-3.5 w-3.5 animate-pulse text-[#60f0ff]" />
              <span>Đang gửi về Server...</span>
            </>
          ) : pendingTelemetryCount > 0 ? (
            <>
              <CloudOff className="h-3.5 w-3.5 text-[#ffbc00]" />
              <span>Chờ gửi bù ({pendingTelemetryCount})</span>
            </>
          ) : (
            <>
              <Cloud className="h-3.5 w-3.5 text-[#1cfb8c]" />
              <span>Server Antigravity: Đã kết nối</span>
            </>
          )}
        </div>
      </div>
      <div className="space-y-3 p-4">

      {/* Thanh hành động siêu gọn: Loại ảnh + Nút chọn ảnh */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded border border-[#263036] bg-[#0c0f10] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setScreenMode('scoreboard');
              if (imageFile) void runScan(imageFile, 'scoreboard');
            }}
            className={`rounded-lg px-2.5 py-1.5 font-bold ${
              screenMode === 'scoreboard'
                ? 'bg-teal-400 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Bảng Điểm Trong Trận (Tự đọc tên)
          </button>
          <button
            type="button"
            onClick={() => {
              setScreenMode('champ_select');
              if (imageFile) void runScan(imageFile, 'champ_select');
            }}
            className={`rounded-lg px-2.5 py-1.5 font-bold ${
              screenMode === 'champ_select'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Màn Hình Cấm/Chọn
          </button>
        </div>

        {/* Công tắc chế độ đồ cho Quét Ảnh: Xếp Hạng (mặc định) | ARAM / AAA ARAM (A2 & E8) */}
        {screenMode === 'scoreboard' && (
          <div
            title="Mặc định chỉ nhận diện trang bị Xếp Hạng để tránh nhầm đồ ARAM; bật ARAM / AAA ARAM khi chơi chế độ ARAM"
            className="flex rounded border border-[#263036] bg-[#0c0f10] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              onClick={() => {
                setScanItemMode('ranked');
                if (imageFile) void runScan(imageFile, 'scoreboard', undefined, 'ranked');
              }}
              className={`rounded px-2.5 py-1 font-bold uppercase ${
                scanItemMode === 'ranked'
                  ? 'bg-[#1cfb8c] text-[#0c0f10]'
                  : 'text-[#c9c9c9] hover:text-white'
              }`}
            >
              Đồ Xếp Hạng
            </button>
            <button
              type="button"
              onClick={() => {
                setScanItemMode('aram');
                if (imageFile) void runScan(imageFile, 'scoreboard', undefined, 'aram');
              }}
              className={`rounded px-2.5 py-1 font-bold uppercase ${
                scanItemMode === 'aram'
                  ? 'bg-[#a56cff] text-white'
                  : 'text-[#c9c9c9] hover:text-white'
              }`}
            >
              ARAM / AAA
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={scanning}
          className="inline-flex items-center gap-1.5 rounded bg-[#1cfb8c] px-4 py-2 font-mono text-xs font-black uppercase text-[#0c0f10] shadow-[0_0_16px_rgba(28,251,140,0.25)] transition hover:brightness-110 active:scale-[0.99]"
        >
          <Camera className="h-4 w-4" />
          <span>{scanning ? 'Đang đọc ảnh...' : 'Chọn Ảnh Chụp Màn Hình'}</span>
        </button>

        {scanResult && (
          <span className="inline-flex items-center rounded border border-[#263036]/80 bg-[#0e1214]/80 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300">
            {PRESET_SHORT_VI[scanResult.presetId]} · {scanResult.imageWidth}×{scanResult.imageHeight}
          </span>
        )}

        {/* Chỉ hiện nút Chạm 2 Góc khi đang ở chế độ Cấm/Chọn */}
        {screenMode === 'champ_select' && (
          <button
            type="button"
            disabled={!previewUrl}
            onClick={() => {
              setTapAlly1(null);
              setTapStep(tapStep === 0 ? 1 : 0);
            }}
            className={`inline-flex items-center gap-1 rounded border px-3 py-2 text-xs font-bold ${
              !previewUrl
                ? 'cursor-not-allowed border-[#263036] bg-[#0e1214]/50 text-slate-500'
                : tapStep > 0
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                  : 'border-amber-400/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>{tapStep > 0 ? 'Hủy chạm 2 điểm' : 'Chạm 2 điểm căn khung'}</span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleSelectFile(f);
            e.target.value = '';
          }}
          className="hidden"
        />
      </div>

      {scanning && scanStageVi && (
        <div className="flex items-center gap-2 rounded border border-teal-400/35 bg-teal-500/10 px-3 py-2 text-xs font-semibold text-teal-200">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-teal-300/30 border-t-teal-300" />
          <span>{scanStageVi}</span>
        </div>
      )}

      {errorVi && (
        <div className="rounded border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {errorVi}
        </div>
      )}

      {scanResult?.warningVi && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-amber-400/45 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{scanResult.warningVi}</span>
          </div>
          {!scanResult.shouldAutoApply && scanResult.allyChampionIds.length + scanResult.enemyChampionIds.length > 0 && (
            <button
              type="button"
              onClick={() => onScanApplied({ result: scanResult, calibration })}
              className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
            >
              Vẫn áp dụng kết quả này
            </button>
          )}
        </div>
      )}

      {/* Chế độ Chạm 2 Điểm siêu dễ cho Cấm/Chọn (KHÔNG CÒN 4 THANH TRƯỢT!) */}
      {previewUrl && screenMode === 'champ_select' && tapStep > 0 && (
        <div className="space-y-2.5 rounded border border-amber-400/45 bg-[#0c0f10]/90 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-amber-200">
              {tapStep === 1
                ? '👉 Bước 1/2: Chạm đúng vào giữa mặt TƯỚNG TA #1 (ô trên cùng bên trái)'
                : '👉 Bước 2/2: Chạm đúng vào giữa mặt TƯỚNG ĐỊCH #5 (ô dưới cùng bên phải)'}
            </span>
            <button
              type="button"
              onClick={() => {
                const def = createDefaultCalibration(presetId, 'champ_select');
                setCalibration(def);
                saveCalibration(def);
                setTapStep(0);
                setTapAlly1(null);
                if (imageFile) void runScan(imageFile, 'champ_select', def);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#263036] px-2 py-1 text-[11px] text-slate-300"
            >
              <RotateCcw className="h-3 w-3" /> Đặt lại mặc định
            </button>
          </div>

          <div
            onClick={handleImageTap}
            className="relative mx-auto max-w-2xl cursor-crosshair overflow-hidden rounded border-2 border-amber-400/60"
          >
            <img
              src={previewUrl}
              alt="Chạm 2 góc để căn khung"
              className="block w-full h-auto select-none pointer-events-none"
            />
            {overlayLayout.allyBoxes.map((box, idx) => (
              <div
                key={`a-${idx}`}
                style={{
                  left: `${box.x * 100}%`,
                  top: `${box.y * 100}%`,
                  width: `${box.w * 100}%`,
                  height: `${box.h * 100}%`,
                }}
                className="pointer-events-none absolute rounded border-2 border-teal-400/70 bg-teal-400/10"
              />
            ))}
            {overlayLayout.enemyBoxes.map((box, idx) => (
              <div
                key={`e-${idx}`}
                style={{
                  left: `${box.x * 100}%`,
                  top: `${box.y * 100}%`,
                  width: `${box.w * 100}%`,
                  height: `${box.h * 100}%`,
                }}
                className="pointer-events-none absolute rounded border-2 border-rose-400/70 bg-rose-400/10"
              />
            ))}
            {tapAlly1 && (
              <div
                style={{ left: `${tapAlly1.x * 100}%`, top: `${tapAlly1.y * 100}%` }}
                className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-teal-400 shadow"
              />
            )}
          </div>
        </div>
      )}

      {savedToast && (
        <div className="inline-flex items-center gap-1.5 rounded border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200">
          <Check className="h-4 w-4" />
          <span>Đã căn chuẩn 2 điểm, tự quét lại và lưu nhớ cho máy này!</span>
        </div>
      )}

      {/* Kết quả 10 ô nhận diện + Chạm sửa 1 giây */}
      {scanResult && dictionary && (
        <div className="space-y-2.5 border-t border-[#263036] pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-200">
              Web đã đọc được {scanResult.allyChampionIds.length} tướng Ta
              {scanResult.detectedAllyItemIds && scanResult.detectedAllyItemIds.length > 0
                ? ` (${scanResult.detectedAllyItemIds.length} món)`
                : ''}{' '}
              &amp; {scanResult.enemyChampionIds.length} tướng Địch
              {scanResult.detectedEnemyItemIds && scanResult.detectedEnemyItemIds.length > 0
                ? ` (${scanResult.detectedEnemyItemIds.length} món)`
                : ''}
              {scanResult.liveState?.matchTimeText
                ? ` · ${scanResult.liveState.matchTimeText} (${scanResult.liveState.phaseLabelVi.split(' (')[0]})`
                : ''}{' '}
              — Độ tin cậy TB: {scanResult.averageConfidence}%:
            </span>
            {savedToast && <Save className="h-3.5 w-3.5 text-emerald-400" />}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {(['ally', 'enemy'] as const).map((team) => {
              const teamSlots = scanResult.slots.filter((s) => s.team === team);
              return (
                <div
                  key={team}
                  className={`space-y-1.5 rounded border p-2.5 ${
                    team === 'ally'
                      ? 'border-teal-500/30 bg-teal-500/5'
                      : 'border-rose-500/30 bg-rose-500/5'
                  }`}
                >
                  <div
                    className={`text-xs font-extrabold ${
                      team === 'ally' ? 'text-teal-300' : 'text-rose-300'
                    }`}
                  >
                    {team === 'ally' ? 'Đội Ta (5 ô)' : 'Đội Địch (5 ô)'}
                  </div>
                  {teamSlots.map((slot) => {
                    const champ = slot.championId ? championMap.get(slot.championId) : null;
                    const rowItems =
                      team === 'ally'
                        ? scanResult.allyItemRows?.find(
                            (r) => r.enemySlotIndex === slot.slotIndex,
                          )?.items ?? []
                        : scanResult.enemyItemRows?.find(
                            (r) => r.enemySlotIndex === slot.slotIndex,
                          )?.items ?? [];
                    const livePlayer = scanResult.liveState?.players.find(
                      (p) => p.team === team && p.slotIndex === slot.slotIndex,
                    );
                    const hasLiveTelemetry = Boolean(
                      livePlayer &&
                        (livePlayer.level !== null ||
                          livePlayer.gold !== null ||
                          livePlayer.kills !== null ||
                          livePlayer.keystoneId !== null ||
                          livePlayer.spellIds.length > 0),
                    );
                    const ksInfo = livePlayer?.keystoneId
                      ? keystoneMap.get(livePlayer.keystoneId)
                      : null;
                    return (
                      <div
                        key={`${team}-${slot.slotIndex}`}
                        className="space-y-1.5 rounded-lg border border-[#263036] bg-[#0c0f10]/80 px-2.5 py-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-500">
                              #{slot.slotIndex + 1}
                            </span>
                            {champ ? (
                              <>
                                <ChampionAvatar champion={champ} size="xs" />
                                <div>
                                  <div className="text-xs font-bold text-white">{champ.nameVi}</div>
                                  <div className="text-[10px] text-slate-400">
                                    Khớp {slot.confidence}%
                                  </div>
                                </div>
                              </>
                            ) : (
                              <span className="text-xs text-slate-500">Chưa nhận / Trống</span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1">
                            {slot.topCandidates.slice(1, 3).map((cand) => {
                              const cc = championMap.get(cand.championId);
                              if (!cc) return null;
                              return (
                                <button
                                  key={cand.championId}
                                  type="button"
                                  onClick={() =>
                                    handleQuickCorrect(team, slot.slotIndex, cand.championId)
                                  }
                                  className="rounded-md border border-[#263036] bg-[#0e1214] px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-amber-400 hover:text-amber-200"
                                >
                                  {cc.nameVi}?
                                </button>
                              );
                            })}
                            <select
                              value={slot.championId ?? ''}
                              onChange={(e) =>
                                handleQuickCorrect(
                                  team,
                                  slot.slotIndex,
                                  e.target.value || null,
                                )
                              }
                              className="rounded-md border border-[#263036] bg-[#0e1214] px-1.5 py-0.5 text-[10px] text-slate-200"
                            >
                              <option value="">-- Trống --</option>
                              {dictionary.champions.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.nameVi}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {hasLiveTelemetry && livePlayer && (
                          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#263036]/70 pt-1 text-[10px]">
                            {livePlayer.level !== null && (
                              <span className="rounded bg-[#12181b] px-1.5 py-0.5 font-bold text-sky-200">
                                Cấp {livePlayer.level}
                              </span>
                            )}
                            {livePlayer.kills !== null &&
                              livePlayer.deaths !== null &&
                              livePlayer.assists !== null && (
                                <span className="rounded bg-[#12181b] px-1.5 py-0.5 font-bold text-slate-200">
                                  {livePlayer.kills}/{livePlayer.deaths}/{livePlayer.assists}
                                </span>
                              )}
                            {livePlayer.gold !== null && (
                              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-bold text-amber-300">
                                {livePlayer.gold.toLocaleString('vi-VN')}g
                              </span>
                            )}
                            {ksInfo && (
                              <span
                                title={`Ngọc siêu cấp: ${ksInfo.nameVi}`}
                                className="inline-flex items-center gap-1 rounded bg-[#60f0ff]/15 px-1.5 py-0.5 font-semibold text-indigo-200"
                              >
                                <img
                                  src={ksInfo.iconUrl}
                                  alt={ksInfo.nameVi}
                                  className="h-3.5 w-3.5 rounded-full object-cover"
                                />
                                <span>{ksInfo.nameVi}</span>
                              </span>
                            )}
                            {livePlayer.spellIds.length > 0 && (
                              <span className="inline-flex items-center gap-1">
                                {livePlayer.spellIds.map((sid, idx) => {
                                  const sp = spellMap.get(sid);
                                  if (!sp) return null;
                                  return (
                                    <img
                                      key={`${sid}-${idx}`}
                                      src={sp.iconUrl}
                                      alt={sp.nameVi}
                                      title={`Phép bổ trợ: ${sp.nameVi}`}
                                      className="h-3.5 w-3.5 rounded border border-slate-600 object-cover"
                                    />
                                  );
                                })}
                              </span>
                            )}
                          </div>
                        )}

                        {rowItems.length > 0 && (
                          <div className="space-y-1.5 border-t border-[#263036]/80 pt-2">
                            <div
                              className={`text-[10px] font-bold ${
                                team === 'ally' ? 'text-teal-300/90' : 'text-amber-300/90'
                              }`}
                            >
                              Đồ đang cầm (di chuột / chạm xem mảnh ghép):
                            </div>
                            <div className="flex flex-wrap items-start gap-2">
                              {rowItems.map((it) => (
                                <EquippedItemTile
                                  key={`${team}-${slot.slotIndex}-${it.slotIndex}-${it.itemId}`}
                                  item={it}
                                  team={team}
                                  encyclopediaItems={encyclopedia?.items ?? []}
                                  onRemove={() =>
                                    handleDismissTeamItem(team, slot.slotIndex, it.slotIndex)
                                  }
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
