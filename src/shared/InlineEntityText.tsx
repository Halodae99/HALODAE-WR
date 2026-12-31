import React from 'react';

export interface InlineEntityRef {
  nameVi: string;
  iconUrl?: string;
  tone?: 'item' | 'rune' | 'spell';
  isCircle?: boolean;
  colorCls?: string;
}

interface InlineEntityTextProps {
  text: string;
  entities: InlineEntityRef[];
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Gắn icon nhỏ 16x16 và tên màu nổi bật ngay trong câu văn TIPS (giống wr-meta.com).
 * Khớp theo thứ tự tên dài trước để tránh cắt trùng (VD: "Giày Pháp Sư T3" trước "Giày").
 */
export const InlineEntityText: React.FC<InlineEntityTextProps> = ({ text, entities }) => {
  if (!text) return null;

  const unique = new Map<string, InlineEntityRef>();
  for (const ent of entities) {
    const key = ent.nameVi.trim();
    if (key.length >= 4 && !unique.has(key.toLowerCase())) {
      unique.set(key.toLowerCase(), ent);
    }
  }

  const sorted = Array.from(unique.values()).sort((a, b) => b.nameVi.length - a.nameVi.length);
  if (sorted.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${sorted.map((e) => escapeRegex(e.nameVi)).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, idx) => {
        const hit = unique.get(part.toLowerCase());
        if (!hit) return <React.Fragment key={idx}>{part}</React.Fragment>;
        const textCls =
          hit.colorCls ??
          (hit.tone === 'rune'
            ? 'text-[#ffbc00]'
            : hit.tone === 'spell'
              ? 'text-[#60f0ff]'
              : 'text-[#6093ff]');
        return (
          <span
            key={idx}
            className="mx-0.5 inline-flex items-center gap-1 align-baseline font-semibold"
          >
            {hit.iconUrl && (
              <img
                src={hit.iconUrl}
                alt={hit.nameVi}
                loading="lazy"
                className={`inline-block h-4 w-4 shrink-0 translate-y-[2px] border border-white/20 object-cover ${
                  hit.isCircle ? 'rounded-full bg-[#0e1214] p-[1px]' : 'rounded-[3px]'
                }`}
              />
            )}
            <span className={textCls}>{part}</span>
          </span>
        );
      })}
    </>
  );
};
