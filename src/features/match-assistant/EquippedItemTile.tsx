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
      <div className="relative">
        <button
          type="button"
          onClick={() => setPinned((v) => !v)}
          title={`${item.nameVi} (Khớp ${item.confidence}%) — Di chuột hoặc chạm để xem mảnh ghép`}
          className={`group relative block h-12 w-12 overflow-hidden rounded border-2 bg-[#0c0f10] transition hover:scale-105 ${
            team === 'ally'
              ? 'border-[#1cfb8c]/60 hover:border-[#1cfb8c]'
              : 'border-[#ffbc00]/65 hover:border-[#ffbc00]'
          }`}
        >
          {item.iconUrl ? (
            <img
              src={item.iconUrl}
              alt={item.nameVi}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-mono text-[10px] font-bold text-[#7f8e95]">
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
          className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-[#43515a] bg-[#0c0f10] text-[#c9c9c9] shadow hover:border-[#ff1c5c] hover:bg-[#ff1c5c] hover:text-white"
        >
          <X className="h-2.5 w-2.5" />
        </button>
      </div>

      <span
        onClick={() => setPinned((v) => !v)}
        className={`mt-1 line-clamp-2 cursor-pointer text-center text-[10px] font-semibold leading-tight ${
          team === 'ally' ? 'text-[#1cfb8c]' : 'text-[#ffbc00]'
        }`}
      >
        {item.nameVi}
      </span>

      {showPopover && tooltip && (
        <div
          className={`absolute bottom-full z-50 mb-2 w-64 rounded border border-[#1cfb8c]/50 bg-[#0e1214]/98 p-3 text-left shadow-2xl shadow-black/90 backdrop-blur-md sm:w-72 ${
            team === 'enemy' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {tooltip.iconUrl && (
              <img
                src={tooltip.iconUrl}
                alt={tooltip.nameVi}
                className="h-10 w-10 shrink-0 rounded border border-[#43515a] object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-black uppercase text-white">
                  {tooltip.nameVi}
                </span>
                <span className="shrink-0 rounded border border-[#ffbc00]/45 bg-[#ffbc00]/15 px-1.5 py-0.5 font-mono text-[10px] font-black text-[#ffbc00]">
                  {tooltip.cost}g
                </span>
              </div>
              {tooltip.statsSummaryVi && (
                <p className="mt-0.5 text-[10px] font-semibold text-[#60f0ff]">
                  {tooltip.statsSummaryVi}
                </p>
              )}
            </div>
          </div>

          {tooltip.passivesVi.length > 0 && (
            <p className="mt-1.5 line-clamp-2 border-t border-[#263036] pt-1.5 text-[10px] leading-relaxed text-[#c9c9c9]">
              {tooltip.passivesVi[0]}
            </p>
          )}

          {tooltip.mode === 'recipe' && tooltip.components.length > 0 && (
            <div className="mt-2 border-t border-[#263036] pt-2">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-black uppercase tracking-wide text-[#ffbc00]">
                <span>Mảnh đồ nhỏ ghép thành:</span>
                {tooltip.combineCost > 0 && (
                  <span className="text-[#7f8e95]">+ {tooltip.combineCost}g ghép</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tooltip.components.map((comp, idx) => (
                  <div
                    key={`${comp.id}-${idx}`}
                    className="flex items-center gap-1.5 rounded border border-[#263036] bg-[#0c0f10] px-1.5 py-1"
                  >
                    {comp.iconUrl && (
                      <img
                        src={comp.iconUrl}
                        alt={comp.nameVi}
                        className="h-6 w-6 rounded border border-[#43515a] object-cover"
                      />
                    )}
                    <div className="leading-tight">
                      <div className="text-[10px] font-bold text-white">{comp.nameVi}</div>
                      <div className="font-mono text-[9px] text-[#ffbc00]">{comp.cost}g</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tooltip.mode === 'builds_into' && tooltip.buildsInto.length > 0 && (
            <div className="mt-2 border-t border-[#263036] pt-2">
              <div className="mb-1.5 font-mono text-[10px] font-black uppercase tracking-wide text-[#60f0ff]">
                Mảnh cơ bản — ghép lên thành:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tooltip.buildsInto.map((target) => (
                  <div
                    key={target.id}
                    className="flex items-center gap-1 rounded border border-[#263036] bg-[#0c0f10] px-1.5 py-1"
                  >
                    {target.iconUrl && (
                      <img
                        src={target.iconUrl}
                        alt={target.nameVi}
                        className="h-5 w-5 rounded border border-[#43515a] object-cover"
                      />
                    )}
                    <span className="text-[10px] font-semibold text-[#c9c9c9]">
                      {target.nameVi}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tooltip.mode === 'standalone' && (
            <div className="mt-2 border-t border-[#263036] pt-1.5 text-[10px] font-semibold text-[#a56cff]">
              Trang bị đặc biệt chế độ ARAM / AAA ARAM (không ghép từ mảnh nhỏ).
            </div>
          )}
        </div>
      )}
    </div>
  );
};
