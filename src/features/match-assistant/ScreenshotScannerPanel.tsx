import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Cloud,
  CloudOff,
  Save,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type {
  DevicePresetId,
  GridCalibration,
  ScanCorrectionEntry,
  ScanScreenMode,
  ScreenshotScanResult,
} from '../../core/types/scanner.ts';
import {
  computeSlotBoxes,
  createDefaultCalibration,
} from '../../core/scanner-engine/layout-presets.ts';
import { scanScreenshotFileLocally } from '../../core/scanner-engine/canvas-extractor.ts';
import {
  detectDeviceKind,
  getSavedCalibration,
} from '../../core/storage/match-history.ts';
import { useAppData } from '../../shared/DataContext.tsx';
import { ChampionAvatar } from '../../shared/ChampionAvatar.tsx';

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
}

const PRESET_SHORT_VI: Record<DevicePresetId, string> = {
  ipad_landscape: 'iPad (4:3 / 10:7)',
  wide_16_9: 'Màn hình 16:9 / PC',
  phone_tall: 'Điện thoại màn hình dài',
};

const PRESET_LABELS: Array<{ id: DevicePresetId; label: string }> = [
  { id: 'ipad_landscape', label: 'iPad (4:3 / 10:7)' },
  { id: 'wide_16_9', label: 'Màn hình 16:9 / PC' },
  { id: 'phone_tall', label: 'Điện thoại dài' },
];

export const ScreenshotScannerPanel: React.FC<ScreenshotScannerPanelProps> = ({
  onScanApplied,
  onSlotManualCorrected,
}) => {
  const {
    visualFingerprints,
    championMap,
    dictionary,
    saveCalibration,
    pendingTelemetryCount,
    telemetrySyncing,
  } = useAppData();

  const initialPreset = useMemo<DevicePresetId>(() => {
    const dev = detectDeviceKind(navigator.userAgent, navigator.maxTouchPoints ?? 0);
    if (dev === 'ipad') return 'ipad_landscape';
    if (dev === 'iphone' || dev === 'android') return 'phone_tall';
    return 'ipad_landscape';
  }, []);

  const [presetId, setPresetId] = useState<DevicePresetId>(initialPreset);
  const [screenMode, setScreenMode] = useState<ScanScreenMode>('scoreboard');
  const [calibration, setCalibration] = useState<GridCalibration>(() => {
    return (
      getSavedCalibration(window.localStorage, initialPreset, 'scoreboard') ??
      createDefaultCalibration(initialPreset, 'scoreboard')
    );
  });

  const [imageFile, setImageFile] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScreenshotScanResult | null>(null);
  const [showCalibrator, setShowCalibrator] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [errorVi, setErrorVi] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Đồng bộ khung căn đã lưu khi đổi preset hoặc chế độ màn hình
  useEffect(() => {
    const saved = getSavedCalibration(window.localStorage, presetId, screenMode);
    setCalibration(saved ?? createDefaultCalibration(presetId, screenMode));
  }, [presetId, screenMode]);

  const runScan = async (file: Blob, manualCal?: GridCalibration) => {
    if (!visualFingerprints || visualFingerprints.champions.length === 0) {
      setErrorVi('Chưa tải xong kho dấu vân tay 144 tướng. Hãy tải lại trang.');
      return;
    }
    setScanning(true);
    setErrorVi(null);
    try {
      const { result: res, usedCalibration } = await scanScreenshotFileLocally({
        file,
        calibration: manualCal,
        screenMode,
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
    }
  };

  const handleSelectFile = (file: Blob) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setImageFile(file);
    setPreviewUrl(url);
    // Tự động nhận diện tỷ lệ thiết bị từ chính kích thước ảnh vừa gửi!
    void runScan(file);
  };

  // Lắng nghe Ctrl+V dán ảnh trực tiếp trên máy tính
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

    setScanResult({
      ...scanResult,
      slots: nextSlots,
      allyChampionIds: nextAllyIds,
      enemyChampionIds: nextEnemyIds,
    });

    onSlotManualCorrected(
      { team, slotIndex, fromChampionId, toChampionId: newChampId },
      nextAllyIds,
      nextEnemyIds,
    );
  };

  return (
    <div className="space-y-3 rounded-2xl border border-teal-500/30 bg-[#0d1628] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-extrabold text-white sm:text-base">
              Quét Ảnh Màn Hình Trận Đấu (Kiểu Bot TFT — 0% AI)
            </h2>
            <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              Không cần API Key · &lt; 0.5 giây
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Chọn ảnh chụp màn hình trên iPad hoặc dán <kbd className="rounded bg-slate-800 px-1 text-slate-200">Ctrl+V</kbd> trên máy tính — web tự đọc 10 tướng và chấm điểm tĩnh ngay.
          </p>
        </div>

        {/* Trạng thái tự đẩy ngầm về kho Antigravity */}
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-300">
          {telemetrySyncing ? (
            <>
              <Cloud className="h-3.5 w-3.5 animate-pulse text-teal-400" />
              <span>Đang gửi về Antigravity...</span>
            </>
          ) : pendingTelemetryCount > 0 ? (
            <>
              <CloudOff className="h-3.5 w-3.5 text-amber-400" />
              <span>Chờ đẩy ({pendingTelemetryCount})</span>
            </>
          ) : (
            <>
              <Cloud className="h-3.5 w-3.5 text-emerald-400" />
              <span>Tự gửi Antigravity: Sẵn sàng</span>
            </>
          )}
        </div>
      </div>

      {/* Chọn loại ảnh & Preset iPad */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex rounded-xl border border-slate-700 bg-slate-950 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setScreenMode('scoreboard')}
            className={`rounded-lg px-2.5 py-1.5 font-bold ${
              screenMode === 'scoreboard'
                ? 'bg-teal-400 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Bảng Điểm Trong Trận
          </button>
          <button
            type="button"
            onClick={() => setScreenMode('champ_select')}
            className={`rounded-lg px-2.5 py-1.5 font-bold ${
              screenMode === 'champ_select'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300'
            }`}
          >
            Màn Hình Cấm/Chọn
          </button>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={scanning}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-400 to-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm hover:brightness-110 active:scale-[0.99]"
        >
          <Camera className="h-4 w-4" />
          <span>{scanning ? 'Đang quét ảnh...' : 'Chọn Ảnh Chụp Màn Hình'}</span>
        </button>

        {/* Hiển thị tự nhận diện thiết bị theo ảnh (không cần chọn tay) */}
        <span className="inline-flex items-center rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-[11px] font-semibold text-slate-300">
          {scanResult
            ? `Tự nhận diện: ${PRESET_SHORT_VI[scanResult.presetId]} (${scanResult.imageWidth}×${scanResult.imageHeight})`
            : `Tự nhận khung theo ảnh (${PRESET_SHORT_VI[presetId]})`}
        </span>

        {previewUrl && (
          <button
            type="button"
            onClick={() => setShowCalibrator((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{showCalibrator ? 'Ẩn chỉnh khung' : 'Căn khung máy này'}</span>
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

      {errorVi && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {errorVi}
        </div>
      )}

      {scanResult?.warningVi && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/45 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{scanResult.warningVi}</span>
          </div>
          {!scanResult.shouldAutoApply && (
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

      {/* Khung xem trước ảnh + 10 ô cắt vẽ đè & 4 thanh chỉnh cho iPad */}
      {previewUrl && (showCalibrator || scanResult?.lowConfidenceWarning) && (
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
          <div className="relative mx-auto max-w-2xl overflow-hidden rounded-xl border border-slate-700">
            <img src={previewUrl} alt="Ảnh trận đấu đang quét" className="block w-full h-auto" />
            {overlayLayout.allyBoxes.map((box, idx) => (
              <div
                key={`a-${idx}`}
                style={{
                  left: `${box.x * 100}%`,
                  top: `${box.y * 100}%`,
                  width: `${box.w * 100}%`,
                  height: `${box.h * 100}%`,
                }}
                className="pointer-events-none absolute rounded border-2 border-teal-400 bg-teal-400/15"
              >
                <span className="absolute -top-4 left-0 rounded bg-teal-500 px-1 text-[9px] font-bold text-slate-950">
                  T{idx + 1}
                </span>
              </div>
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
                className="pointer-events-none absolute rounded border-2 border-rose-400 bg-rose-400/15"
              >
                <span className="absolute -top-4 left-0 rounded bg-rose-500 px-1 text-[9px] font-bold text-white">
                  Đ{idx + 1}
                </span>
              </div>
            ))}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4 text-[11px] text-slate-300">
            <label>
              Dịch ngang ({(calibration.offsetX * 100).toFixed(1)}%)
              <input
                type="range"
                min={-0.12}
                max={0.12}
                step={0.005}
                value={calibration.offsetX}
                onChange={(e) =>
                  setCalibration((c) => ({ ...c, offsetX: Number(e.target.value) }))
                }
                className="w-full accent-teal-400"
              />
            </label>
            <label>
              Dịch dọc ({(calibration.offsetY * 100).toFixed(1)}%)
              <input
                type="range"
                min={-0.12}
                max={0.12}
                step={0.005}
                value={calibration.offsetY}
                onChange={(e) =>
                  setCalibration((c) => ({ ...c, offsetY: Number(e.target.value) }))
                }
                className="w-full accent-teal-400"
              />
            </label>
            <label>
              Cỡ ngang ({Math.round(calibration.scaleX * 100)}%)
              <input
                type="range"
                min={0.75}
                max={1.25}
                step={0.02}
                value={calibration.scaleX}
                onChange={(e) =>
                  setCalibration((c) => ({ ...c, scaleX: Number(e.target.value) }))
                }
                className="w-full accent-amber-400"
              />
            </label>
            <label>
              Cỡ dọc ({Math.round(calibration.scaleY * 100)}%)
              <input
                type="range"
                min={0.75}
                max={1.25}
                step={0.02}
                value={calibration.scaleY}
                onChange={(e) =>
                  setCalibration((c) => ({ ...c, scaleY: Number(e.target.value) }))
                }
                className="w-full accent-amber-400"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={presetId}
              onChange={(e) => {
                const nextP = e.target.value as DevicePresetId;
                setPresetId(nextP);
                const nextCal =
                  getSavedCalibration(window.localStorage, nextP, screenMode) ??
                  createDefaultCalibration(nextP, screenMode);
                setCalibration(nextCal);
              }}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200"
            >
              {PRESET_LABELS.map((p) => (
                <option key={p.id} value={p.id}>
                  Đổi mẫu khung: {p.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                if (imageFile) void runScan(imageFile, calibration);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-400 px-3 py-1.5 text-xs font-extrabold text-slate-950"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Quét lại theo khung vừa chỉnh
            </button>
            <button
              type="button"
              onClick={() => {
                saveCalibration(calibration);
                setSavedToast(true);
                setTimeout(() => setSavedToast(false), 2500);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-400/45 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200"
            >
              {savedToast ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
              {savedToast ? 'Đã lưu cho máy này!' : 'Lưu khung cho iPad / máy này'}
            </button>
          </div>
        </div>
      )}

      {/* Kết quả 10 ô nhận diện + Top 3 chạm sửa 1 giây */}
      {scanResult && dictionary && (
        <div className="space-y-2.5 border-t border-slate-800 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-200">
              Web nhận diện được (Độ tin cậy TB: {scanResult.averageConfidence}% — chạm Top 3 hoặc chọn lại nếu có ô mặc skin lạ):
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {(['ally', 'enemy'] as const).map((team) => {
              const teamSlots = scanResult.slots.filter((s) => s.team === team);
              return (
                <div
                  key={team}
                  className={`space-y-1.5 rounded-xl border p-2.5 ${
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
                    return (
                      <div
                        key={`${team}-${slot.slotIndex}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-2.5 py-1.5"
                      >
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
                            <span className="text-xs text-slate-500">Ô trống</span>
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
                                className="rounded-md border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-300 hover:border-amber-400 hover:text-amber-200"
                                title="Chạm để sửa nhanh sang tướng này"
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
                            className="rounded-md border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-200"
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
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
