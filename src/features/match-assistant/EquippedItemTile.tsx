import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { ScannedEnemyItemEntry } from '../../core/types/scanner.ts';
import type { EncyclopediaItemEntry } from '../../core/types/encyclopedia.ts';
import { resolveEquippedItemTooltipData } from '../../core/combat-sim/item-tooltip.ts';

interface EquippedItemTileProps {
  item: ScannedEnemyItemEntry;
  team: 'ally' | 'enemy';
  encyclopediaItems: EncyclopediaItemEntry[];
  onRemove: () => void;
}

export const EquippedItemTile: React.FC<EquippedItemTileProps> = ({
  item,
  team,
  encyclopediaItems,
  onRemove,
}) => {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const tooltip = useMemo(
    () => resolveEquippedItemTooltipData(item.itemId, encyclopediaItems),
    [item.itemId, encyclopediaItems],
  );

  const showPopover = (hovered || pinned) && Boolean(tooltip);

  // Đóng popover khi chạm ra ngoài trên iPad / mobile
  useEffect(() => {
    if (!pinned) return;
    const onOutside = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setPinned(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
    };
  }, [pinned]);

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex w-[74px] flex-col items-center sm:w-[80px]"
    >
      {/* Ô biểu tượng trang bị lớn 48x48 + nút bỏ góc trên phải */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setPinned((v) => !v)}
          title={`${item.nameVi} (Khớp ${item.confidence}%) — Di chuột hoặc chạm để xem mảnh ghép`}
          className={`group relative block h-12 w-12 overflow-hidden rounded-xl border-2 bg-slate-900 shadow-sm transition hover:scale-105 ${
            team === 'ally'
              ? 'border-teal-400/55 hover:border-teal-300'
              : 'border-amber-400/60 hover:border-amber-300'
          }`}
        >
          {item.iconUrl ? (
            <img
              src={item.iconUrl}
              alt={item.nameVi}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-[10px] font-bold text-slate-400">
              ?
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          aria-label={`Bỏ ${item.nameVi}`}
          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-slate-300 shadow hover:border-rose-400 hover:bg-rose-500 hover:text-white"
        >
          <X className="h-2.5 w-2.5" />
        </button>
      </div>

      {/* Tên trang bị tiếng Việt hiển thị gọn ngay bên dưới icon */}
      <span
        onClick={() => setPinned((v) => !v)}
        className={`mt-1 line-clamp-2 cursor-pointer text-center text-[10px] font-semibold leading-tight ${
          team === 'ally' ? 'text-teal-100' : 'text-amber-100'
        }`}
      >
        {item.nameVi}
      </span>

      {/* Khung nổi (Tooltip / Popover) hiển thị các mảnh đồ nhỏ ghép thành */}
      {showPopover && tooltip && (
        <div
          className={`absolute bottom-full z-50 mb-2 w-64 rounded-2xl border border-amber-400/45 bg-[#0b1222]/98 p-3 text-left shadow-2xl shadow-black/80 backdrop-blur-md sm:w-72 ${
            team === 'enemy' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Đầu tooltip: ảnh + tên + giá */}
          <div className="flex items-start gap-2.5">
            {tooltip.iconUrl && (
              <img
                src={tooltip.iconUrl}
                alt={tooltip.nameVi}
                className="h-10 w-10 shrink-0 rounded-lg border border-amber-400/50 object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-extrabold text-white">
                  {tooltip.nameVi}
                </span>
                <span className="shrink-0 rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                  {tooltip.cost}g
                </span>
              </div>
              {tooltip.statsSummaryVi && (
                <p className="mt-0.5 text-[10px] font-semibold text-teal-300">
                  {tooltip.statsSummaryVi}
                </p>
              )}
            </div>
          </div>

          {/* Nội tại rút gọn */}
          {tooltip.passivesVi.length > 0 && (
            <p className="mt-1.5 line-clamp-2 border-t border-slate-800 pt-1.5 text-[10px] leading-relaxed text-slate-300">
              {tooltip.passivesVi[0]}
            </p>
          )}

          {/* Các mảnh đồ nhỏ ghép thành */}
          {tooltip.mode === 'recipe' && tooltip.components.length > 0 && (
            <div className="mt-2 border-t border-slate-800 pt-2">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wide text-amber-300">
                <span>Mảnh đồ nhỏ ghép thành:</span>
                {tooltip.combineCost > 0 && (
                  <span className="text-slate-400">+ {tooltip.combineCost}g ghép</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tooltip.components.map((comp, idx) => (
                  <div
                    key={`${comp.id}-${idx}`}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 px-1.5 py-1"
                  >
                    {comp.iconUrl && (
                      <img
                        src={comp.iconUrl}
                        alt={comp.nameVi}
                        className="h-6 w-6 rounded border border-slate-600 object-cover"
                      />
                    )}
                    <div className="leading-tight">
                      <div className="text-[10px] font-bold text-white">{comp.nameVi}</div>
                      <div className="text-[9px] text-amber-300">{comp.cost}g</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Nếu đang trỏ vào chính mảnh đồ nhỏ -> hiện ghép lên thành món nào */}
          {tooltip.mode === 'builds_into' && tooltip.buildsInto.length > 0 && (
            <div className="mt-2 border-t border-slate-800 pt-2">
              <div className="mb-1.5 text-[10px] font-extrabold uppercase tracking-wide text-sky-300">
                Mảnh cơ bản — ghép lên thành:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tooltip.buildsInto.map((target) => (
                  <div
                    key={target.id}
                    className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/90 px-1.5 py-1"
                  >
                    {target.iconUrl && (
                      <img
                        src={target.iconUrl}
                        alt={target.nameVi}
                        className="h-5 w-5 rounded border border-slate-600 object-cover"
                      />
                    )}
                    <span className="text-[10px] font-semibold text-slate-200">
                      {target.nameVi}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tooltip.mode === 'standalone' && (
            <div className="mt-2 border-t border-slate-800 pt-1.5 text-[10px] font-semibold text-fuchsia-200">
              Trang bị đặc biệt chế độ ARAM / AAA ARAM (không ghép từ mảnh nhỏ).
            </div>
          )}
        </div>
      )}
    </div>
  );
};
