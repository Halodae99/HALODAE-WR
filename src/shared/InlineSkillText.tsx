import React from 'react';
import { WRMETA_STAT_ICON_URLS } from './WrMetaIcons.tsx';

export interface InlineSkillRef {
  keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R';
  nameVi: string;
  nameEn?: string;
  iconUrl?: string;
}

interface InlineSkillTextProps {
  text: string;
  skills: InlineSkillRef[];
  className?: string;
}

const KEY_BADGE_COLORS: Record<'P' | 'Q' | 'W' | 'E' | 'R', string> = {
  P: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
  Q: 'bg-sky-500/25 text-sky-200 border-sky-400/50',
  W: 'bg-teal-500/25 text-teal-200 border-teal-400/50',
  E: 'bg-purple-500/25 text-purple-200 border-purple-400/50',
  R: 'bg-amber-500/25 text-amber-200 border-amber-400/50',
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Hiển thị văn bản hướng dẫn tiếng Việt có gắn trực tiếp [Icon kỹ năng + Phím P/Q/W/E/R]
 * ngay trong dòng chữ (đồng bộ phong cách trực quan của wrchina.gg/vi/guida/).
 */
export const InlineSkillText: React.FC<InlineSkillTextProps> = ({
  text,
  skills,
  className,
}) => {
  if (!text) return null;

  const skillByKey = new Map<'P' | 'Q' | 'W' | 'E' | 'R', InlineSkillRef>();
  const nameToKey = new Map<string, 'P' | 'Q' | 'W' | 'E' | 'R'>();
  const namedPatterns: string[] = [];

  for (const sk of skills) {
    skillByKey.set(sk.keyLabel, sk);
    const en = sk.nameEn?.trim();
    if (en && en.length >= 4 && !/^(ability|passive)\b/i.test(en)) {
      const low = en.toLowerCase();
      nameToKey.set(low, sk.keyLabel);
      // Ưu tiên khớp cả "Charm (E)" lẫn "Charm"
      namedPatterns.push(`${escapeRegExp(en)}(?:\\s*\\(${sk.keyLabel}\\))?`);
    }
  }

  // Sắp xếp tên dài trước để tránh khớp lồng
  namedPatterns.sort((a, b) => b.length - a.length);

  // Chỉ khớp tên kỹ năng thật, dạng "(Q)/(W)/(E)/(R)/(P)", hoặc phím IN HOA đứng độc lập
  const patternParts = [
    ...namedPatterns,
    '\\(([PQWER])\\)',
    '(?<![\\p{L}\\p{N}])([QWERP])(?![\\p{L}\\p{N}])',
  ];
  const matcher = new RegExp(patternParts.join('|'), 'gu');

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let chipCounter = 0;

  while ((match = matcher.exec(text)) !== null) {
    const full = match[0];
    const start = match.index;
    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }

    let resolvedKey: 'P' | 'Q' | 'W' | 'E' | 'R' | undefined;
    if (match[1] && ['P', 'Q', 'W', 'E', 'R'].includes(match[1])) {
      resolvedKey = match[1] as 'P' | 'Q' | 'W' | 'E' | 'R';
    } else if (match[2] && ['P', 'Q', 'W', 'E', 'R'].includes(match[2])) {
      resolvedKey = match[2] as 'P' | 'Q' | 'W' | 'E' | 'R';
    } else {
      const stripped = full.replace(/\s*\([PQWER]\)\s*$/i, '').trim().toLowerCase();
      resolvedKey = nameToKey.get(stripped);
      if (!resolvedKey) {
        const parenM = full.match(/\(([PQWER])\)$/);
        if (parenM) resolvedKey = parenM[1] as 'P' | 'Q' | 'W' | 'E' | 'R';
      }
    }

    const sk = resolvedKey ? skillByKey.get(resolvedKey) : undefined;
    if (resolvedKey && sk) {
      chipCounter += 1;
      const badgeCls = KEY_BADGE_COLORS[resolvedKey];
      nodes.push(
        <span
          key={`sk-${chipCounter}-${start}`}
          title={`${sk.nameVi}${sk.nameEn && sk.nameEn !== sk.nameVi ? ` (${sk.nameEn})` : ''}`}
          className="mx-0.5 inline-flex items-center gap-1 align-middle"
        >
          {sk.iconUrl && (
            <img
              src={sk.iconUrl}
              alt={sk.nameVi}
              className="inline-block h-[18px] w-[18px] rounded border border-slate-600/80 object-cover align-middle"
            />
          )}
          <span
            className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border px-1 text-[10px] font-black leading-none ${badgeCls}`}
          >
            {resolvedKey}
          </span>
        </span>,
      );
    } else {
      nodes.push(full);
    }

    lastIndex = start + full.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <span className={className}>{nodes}</span>;
};

interface StatTokenStyle {
  textCls: string;
  iconUrl?: string;
}

function classifyStatToken(token: string): StatTokenStyle {
  const low = token.toLowerCase();
  if (/smpt|sức mạnh phép thuật/.test(low)) {
    return { textCls: 'font-bold text-[#a56cff]', iconUrl: WRMETA_STAT_ICON_URLS.ap };
  }
  if (/sát thương phép/.test(low)) {
    return { textCls: 'font-semibold text-[#a56cff]' };
  }
  if (/smck|sức mạnh công kích/.test(low)) {
    return { textCls: 'font-bold text-[#ff9138]', iconUrl: WRMETA_STAT_ICON_URLS.ad };
  }
  if (/sát thương vật lý/.test(low)) {
    return { textCls: 'font-semibold text-[#ff9138]' };
  }
  if (/sát thương chuẩn/.test(low)) {
    return { textCls: 'font-bold text-[#ff6b9e]' };
  }
  if (/\/cấp/.test(low)) {
    return { textCls: 'font-bold text-white', iconUrl: WRMETA_STAT_ICON_URLS.perlevel };
  }
  if (/hồi máu|hồi phục|chữa lành|máu tối đa|máu đã mất|máu mỗi giây|\bmáu\b/.test(low)) {
    return {
      textCls: 'font-bold text-[#2bff65]',
      iconUrl: /\d/.test(low) || /máu/.test(low) ? WRMETA_STAT_ICON_URLS.hp : undefined,
    };
  }
  if (/giáp/.test(low)) {
    return { textCls: 'font-bold text-[#ffbc00]', iconUrl: WRMETA_STAT_ICON_URLS.ar };
  }
  if (/kháng phép/.test(low)) {
    return { textCls: 'font-bold text-[#60f0ff]', iconUrl: WRMETA_STAT_ICON_URLS.mres };
  }
  if (/năng lượng/.test(low)) {
    return { textCls: 'font-bold text-[#6093ff]', iconUrl: WRMETA_STAT_ICON_URLS.mana };
  }
  if (/tốc độ đánh/.test(low)) {
    return { textCls: 'font-bold text-[#ffbc00]', iconUrl: WRMETA_STAT_ICON_URLS.as };
  }
  if (/tốc độ di chuyển/.test(low)) {
    return { textCls: 'font-bold text-white', iconUrl: WRMETA_STAT_ICON_URLS.ms };
  }
  if (/chí mạng/.test(low)) {
    return { textCls: 'font-bold text-[#ff5c5c]', iconUrl: WRMETA_STAT_ICON_URLS.csc };
  }
  if (/điểm yếu|linh hồn|hưng phấn|hút hồn/.test(low)) {
    return { textCls: 'font-bold text-[#ffbc00]' };
  }
  return { textCls: 'font-bold text-[#60f0ff]' };
}

const RICH_STAT_REGEX = new RegExp(
  [
    // Tỉ lệ SMPT / SMCK (VD: 20% SMPT, 0.055% SMCK cộng thêm, 110/115/120/125% SMCK cộng thêm)
    '\\d+(?:[./]\\d+)*%\\s*(?:SMPT|Sức Mạnh Phép Thuật|SMCK(?:\\s+cộng thêm)?|Sức Mạnh Công Kích)',
    // Mốc tăng theo cấp (VD: +5/cấp, +10 mỗi 5 cấp)
    '\\+?\\d+(?:\\.\\d+)?\\/cấp',
    // Mốc hồi máu / Máu (VD: 45 Máu, 80 Máu mỗi giây, hồi máu, hồi phục, Máu tối đa, Máu đã mất)
    '\\d+(?:[./]\\d+)*\\s*Máu(?:\\s+mỗi giây)?',
    '(?:hồi máu|hồi phục|chữa lành|Máu tối đa|Máu đã mất)',
    // Loại sát thương
    '(?:sát thương chuẩn|sát thương phép|sát thương vật lý)',
    // Chỉ số kèm % hoặc giá trị (VD: +60% Tốc Độ Đánh, 30% Tốc Độ Di Chuyển, +2 Giáp, +2 Sức Mạnh Phép Thuật)
    '[+-]?\\d+(?:[./]\\d+)*%?\\s*(?:Tốc Độ Di Chuyển|Tốc Độ Đánh|Giáp|Kháng Phép|Năng Lượng|Sức Mạnh Phép Thuật|Hút Máu Toàn Phần)',
    // Từ khóa hiệu ứng / cơ chế đặc trưng
    '(?:Tốc Độ Di Chuyển|Tốc Độ Đánh|Điểm Yếu|Linh Hồn|Hút Hồn|Hưng Phấn|lá chắn|mê hoặc|làm choáng|trói chân|hất tung|chí mạng|làm chậm(?:\\s+\\d+(?:\\/\\d+)*%)?)',
  ].join('|'),
  'gi',
);

function renderHighlightedStatSlice(slice: string, keyPrefix: string): React.ReactNode {
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  RICH_STAT_REGEX.lastIndex = 0;
  let idx = 0;

  while ((m = RICH_STAT_REGEX.exec(slice)) !== null) {
    const token = m[0];
    const start = m.index;
    if (start > last) out.push(slice.slice(last, start));
    const st = classifyStatToken(token);
    idx += 1;
    out.push(
      <span key={`${keyPrefix}-${idx}-${start}`} className={`inline-flex items-baseline gap-0.5 ${st.textCls}`}>
        <span>{token}</span>
        {st.iconUrl && (
          <img
            src={st.iconUrl}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="inline-block h-3.5 w-3.5 shrink-0 translate-y-[2px] object-contain"
          />
        )}
      </span>,
    );
    last = start + token.length;
  }

  if (last < slice.length) out.push(slice.slice(last));
  return out.length > 0 ? out : slice;
}

/**
 * Hiển thị Mô Tả Kỹ Năng & Mẹo Về Kỹ Năng chuẩn phong cách WR-Meta:
 * giữ đủ chip icon kỹ năng (P/Q/W/E/R) và đồng thời tô màu + chèn icon chỉ số gốc (SMPT tím, SMCK cam, Máu xanh lá, +/cấp...).
 */
export const RichSkillText: React.FC<InlineSkillTextProps> = ({
  text,
  skills,
  className,
}) => {
  if (!text) return null;

  const skillByKey = new Map<'P' | 'Q' | 'W' | 'E' | 'R', InlineSkillRef>();
  const nameToKey = new Map<string, 'P' | 'Q' | 'W' | 'E' | 'R'>();
  const namedPatterns: string[] = [];

  for (const sk of skills) {
    skillByKey.set(sk.keyLabel, sk);
    const en = sk.nameEn?.trim();
    if (en && en.length >= 4 && !/^(ability|passive)\b/i.test(en)) {
      const low = en.toLowerCase();
      nameToKey.set(low, sk.keyLabel);
      namedPatterns.push(`${escapeRegExp(en)}(?:\\s*\\(${sk.keyLabel}\\))?`);
    }
  }
  namedPatterns.sort((a, b) => b.length - a.length);

  const patternParts = [
    ...namedPatterns,
    '\\(([PQWER])\\)',
    '(?<![\\p{L}\\p{N}])([QWERP])(?![\\p{L}\\p{N}])',
  ];
  const matcher = new RegExp(patternParts.join('|'), 'gu');

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let chipCounter = 0;

  while ((match = matcher.exec(text)) !== null) {
    const full = match[0];
    const start = match.index;
    if (start > lastIndex) {
      nodes.push(
        <React.Fragment key={`txt-${start}`}>
          {renderHighlightedStatSlice(text.slice(lastIndex, start), `st-${start}`)}
        </React.Fragment>,
      );
    }

    let resolvedKey: 'P' | 'Q' | 'W' | 'E' | 'R' | undefined;
    if (match[1] && ['P', 'Q', 'W', 'E', 'R'].includes(match[1])) {
      resolvedKey = match[1] as 'P' | 'Q' | 'W' | 'E' | 'R';
    } else if (match[2] && ['P', 'Q', 'W', 'E', 'R'].includes(match[2])) {
      resolvedKey = match[2] as 'P' | 'Q' | 'W' | 'E' | 'R';
    } else {
      const stripped = full.replace(/\s*\([PQWER]\)\s*$/i, '').trim().toLowerCase();
      resolvedKey = nameToKey.get(stripped);
      if (!resolvedKey) {
        const parenM = full.match(/\(([PQWER])\)$/);
        if (parenM) resolvedKey = parenM[1] as 'P' | 'Q' | 'W' | 'E' | 'R';
      }
    }

    const sk = resolvedKey ? skillByKey.get(resolvedKey) : undefined;
    if (resolvedKey && sk) {
      chipCounter += 1;
      const badgeCls = KEY_BADGE_COLORS[resolvedKey];
      nodes.push(
        <span
          key={`rsk-${chipCounter}-${start}`}
          title={`${sk.nameVi}${sk.nameEn && sk.nameEn !== sk.nameVi ? ` (${sk.nameEn})` : ''}`}
          className="mx-0.5 inline-flex items-center gap-1 align-middle"
        >
          {sk.iconUrl && (
            <img
              src={sk.iconUrl}
              alt={sk.nameVi}
              className="inline-block h-[18px] w-[18px] rounded border border-slate-600/80 object-cover align-middle"
            />
          )}
          <span
            className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border px-1 text-[10px] font-black leading-none ${badgeCls}`}
          >
            {resolvedKey}
          </span>
        </span>,
      );
    } else {
      nodes.push(full);
    }

    lastIndex = start + full.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key="txt-tail">
        {renderHighlightedStatSlice(text.slice(lastIndex), 'st-tail')}
      </React.Fragment>,
    );
  }

  return <span className={className}>{nodes}</span>;
};
