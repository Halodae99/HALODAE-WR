import React from 'react';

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
