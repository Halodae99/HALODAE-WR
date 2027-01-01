import React from 'react';
import type { InlineEntityRef } from './InlineEntityText.tsx';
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
  entities?: InlineEntityRef[];
  className?: string;
}

const AA_INLINE_ICON_URL = 'https://wr-meta.com/uploads/aa.png';
const EAA_INLINE_ICON_URL = 'https://wr-meta.com/uploads/eaa.webp';

const KEY_BADGE_COLORS: Record<'P' | 'Q' | 'W' | 'E' | 'R', string> = {
  P: 'bg-[#a56cff]/20 text-[#d3b3ff] border-[#a56cff]/65',
  Q: 'bg-[#ffbc00]/20 text-[#ffd666] border-[#ffbc00]/65',
  W: 'bg-[#2bff65]/20 text-[#7dff9e] border-[#2bff65]/65',
  E: 'bg-[#60f0ff]/20 text-[#9cf6ff] border-[#60f0ff]/65',
  R: 'bg-[#ff1c5c]/20 text-[#ff7da2] border-[#ff1c5c]/65',
};

const KEY_TEXT_COLORS: Record<'P' | 'Q' | 'W' | 'E' | 'R', string> = {
  P: 'text-[#d3b3ff]',
  Q: 'text-[#ffbc00]',
  W: 'text-[#2bff65]',
  E: 'text-[#60f0ff]',
  R: 'text-[#ff6b9e]',
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function baseSkillKeyOf(token: string): 'P' | 'Q' | 'W' | 'E' | 'R' | undefined {
  const up = token.trim().toUpperCase();
  if (/^P[12]?$/.test(up)) return 'P';
  if (/^Q[123]?$/.test(up)) return 'Q';
  if (/^W[123]?$/.test(up)) return 'W';
  if (/^E[123]?$/.test(up)) return 'E';
  if (/^R[123]?$/.test(up)) return 'R';
  return undefined;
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
      namedPatterns.push(`${escapeRegExp(en)}(?:\\s*\\(${sk.keyLabel}[123]?\\))?`);
    }
  }

  namedPatterns.sort((a, b) => b.length - a.length);

  const patternParts = [
    ...namedPatterns,
    '\\(([PQWER][123]?)\\)',
    '(?<![\\p{L}\\p{N}])([QWERP][123]?)(?![\\p{L}\\p{N}])',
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

    const rawKeyToken = match[1] || match[2];
    let displayKey = rawKeyToken ? rawKeyToken.toUpperCase() : undefined;
    let resolvedKey = rawKeyToken ? baseSkillKeyOf(rawKeyToken) : undefined;
    let showViName = false;

    if (!resolvedKey) {
      const stripped = full.replace(/\s*\([PQWER][123]?\)\s*$/i, '').trim().toLowerCase();
      resolvedKey = nameToKey.get(stripped);
      if (resolvedKey) {
        displayKey = resolvedKey;
        showViName = true;
      } else {
        const parenM = full.match(/\(([PQWER][123]?)\)$/);
        if (parenM) {
          displayKey = parenM[1].toUpperCase();
          resolvedKey = baseSkillKeyOf(displayKey);
        }
      }
    }

    const sk = resolvedKey ? skillByKey.get(resolvedKey) : undefined;
    if (resolvedKey && displayKey && sk) {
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
            {displayKey}
          </span>
          {showViName && (
            <span className={`font-bold ${KEY_TEXT_COLORS[resolvedKey]}`}>{sk.nameVi}</span>
          )}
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
  if (/sát thương phép|xuyên kháng phép|xuyên phép/.test(low)) {
    return { textCls: 'font-semibold text-[#a56cff]' };
  }
  if (/smck|sức mạnh công kích/.test(low)) {
    return { textCls: 'font-bold text-[#ff9138]', iconUrl: WRMETA_STAT_ICON_URLS.ad };
  }
  if (/sát thương vật lý|xuyên giáp|chảy máu/.test(low)) {
    return { textCls: 'font-semibold text-[#ff9138]' };
  }
  if (/sát thương chuẩn|vết thương sâu|giảm hồi máu|thiêu đốt|kết liễu/.test(low)) {
    return { textCls: 'font-bold text-[#ff6b9e]' };
  }
  if (/\/cấp|mỗi cấp/.test(low)) {
    return { textCls: 'font-bold text-white', iconUrl: WRMETA_STAT_ICON_URLS.perlevel };
  }
  if (/hồi chiêu|điểm hồi kỹ năng/.test(low)) {
    return { textCls: 'font-bold text-[#60f0ff]', iconUrl: WRMETA_STAT_ICON_URLS.cdr };
  }
  if (/hồi máu|hồi phục|chữa lành|hút máu|máu tối đa|máu đã mất|máu mỗi giây|\bmáu\b/.test(low)) {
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
  if (/năng lượng|hồi năng lượng|\bmana\b/.test(low)) {
    return { textCls: 'font-bold text-[#6093ff]', iconUrl: WRMETA_STAT_ICON_URLS.mana };
  }
  if (/tốc độ đánh/.test(low)) {
    return { textCls: 'font-bold text-[#ffbc00]', iconUrl: WRMETA_STAT_ICON_URLS.as };
  }
  if (/tốc độ di chuyển|tốc chạy/.test(low)) {
    return { textCls: 'font-bold text-white', iconUrl: WRMETA_STAT_ICON_URLS.ms };
  }
  if (/chí mạng/.test(low)) {
    return { textCls: 'font-bold text-[#ff5c5c]', iconUrl: WRMETA_STAT_ICON_URLS.csc };
  }
  if (/tàng hình|ngụy trang/.test(low)) {
    return { textCls: 'font-bold text-[#c084fc]' };
  }
  if (/lá chắn|bất tử|không thể bị chọn|miễn nhiễm khống chế|miễn nhiễm|kháng hiệu ứng|giảm sát thương/.test(low)) {
    return { textCls: 'font-bold text-[#ffd666]' };
  }
  if (/điểm yếu|linh hồn|hưng phấn|hút hồn/.test(low)) {
    return { textCls: 'font-bold text-[#ffbc00]' };
  }
  // Khống chế cứng / CC & hiệu ứng trạng thái
  return { textCls: 'font-bold text-[#60f0ff]' };
}

const RICH_STAT_REGEX = new RegExp(
  [
    // Tỉ lệ SMPT / SMCK (VD: 20% SMPT, 0.055% SMCK cộng thêm, 110/115/120/125% SMCK cộng thêm)
    '\\d+(?:[./]\\d+)*%\\s*(?:SMPT|Sức Mạnh Phép Thuật|SMCK(?:\\s+cộng thêm)?|Sức Mạnh Công Kích)',
    // Mốc tăng theo cấp (VD: +5/cấp, +10 mỗi cấp)
    '\\+?\\d+(?:\\.\\d+)?\\s*(?:\\/cấp|mỗi cấp)',
    // Mốc hồi máu / Máu (VD: 45 Máu, 80 Máu mỗi giây, hồi máu, hồi phục, Máu tối đa, Máu đã mất)
    '\\d+(?:[./]\\d+)*\\s*Máu(?:\\s+mỗi giây)?',
    '(?:hồi máu|hồi phục|chữa lành|Máu tối đa|Máu đã mất|hút máu toàn phần|hút máu|hồi năng lượng)',
    // Loại sát thương & xuyên kháng
    '(?:sát thương chuẩn|sát thương phép|sát thương vật lý|vết thương sâu|giảm hồi máu|xuyên kháng phép|xuyên phép|xuyên giáp|giảm sát thương)',
    // Chỉ số kèm % hoặc giá trị
    '[+-]?\\d+(?:[./]\\d+)*%?\\s*(?:Tốc Độ Di Chuyển|tốc chạy|Tốc Độ Đánh|Giáp|Kháng Phép|Năng Lượng|Điểm Hồi Kỹ Năng|Sức Mạnh Phép Thuật|Hút Máu Toàn Phần)',
    // Hiệu ứng khống chế cứng, sinh tồn & cơ chế chiến đấu đặc trưng
    '(?:Tốc Độ Di Chuyển|tốc chạy|Tốc Độ Đánh|Điểm Hồi Kỹ Năng|hồi chiêu|khống chế cứng|khống chế|miễn nhiễm khống chế|không thể bị chọn|kháng hiệu ứng|Điểm Yếu|Linh Hồn|Hút Hồn|Hưng Phấn|lá chắn|bất tử|mê hoặc|làm choáng|choáng|trói chân|trói|hất tung|đẩy lùi|câm lặng|khiêu khích|hoảng sợ|sợ hãi|áp chế|tàng hình|ngụy trang|thiêu đốt|chảy máu|kết liễu|chí mạng|làm chậm(?:\\s+\\d+(?:\\/\\d+)*%)?|(?<![\\p{L}\\p{N}])(?:mana|mù)(?![\\p{L}\\p{N}]))',
  ].join('|'),
  'giu',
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

interface CompiledEntityMatcher {
  regex: RegExp;
  map: Map<string, InlineEntityRef>;
}

const entityMatcherCache = new WeakMap<InlineEntityRef[], CompiledEntityMatcher | null>();

function getCompiledEntityMatcher(entities?: InlineEntityRef[]): CompiledEntityMatcher | null {
  if (!entities || entities.length === 0) return null;
  if (entityMatcherCache.has(entities)) return entityMatcherCache.get(entities) ?? null;

  const map = new Map<string, InlineEntityRef>();
  for (const ent of entities) {
    const key = ent.nameVi.trim();
    if (key.length >= 4 && !map.has(key.toLowerCase())) {
      map.set(key.toLowerCase(), ent);
    }
  }
  const sorted = Array.from(map.values()).sort((a, b) => b.nameVi.length - a.nameVi.length);
  if (sorted.length === 0) {
    entityMatcherCache.set(entities, null);
    return null;
  }

  const regex = new RegExp(
    `(?<![\\p{L}\\p{N}])(${sorted.map((e) => escapeRegExp(e.nameVi)).join('|')})(?![\\p{L}\\p{N}])`,
    'giu',
  );
  const compiled: CompiledEntityMatcher = { regex, map };
  entityMatcherCache.set(entities, compiled);
  return compiled;
}

function renderEntityAndStatSlice(
  slice: string,
  keyPrefix: string,
  compiledEntities: CompiledEntityMatcher | null,
): React.ReactNode {
  if (!slice) return null;
  if (!compiledEntities) return renderHighlightedStatSlice(slice, keyPrefix);

  const out: React.ReactNode[] = [];
  const regex = new RegExp(compiledEntities.regex.source, compiledEntities.regex.flags);
  let last = 0;
  let m: RegExpExecArray | null;
  let eIdx = 0;

  while ((m = regex.exec(slice)) !== null) {
    const full = m[0];
    const start = m.index;
    if (start > last) {
      out.push(
        <React.Fragment key={`${keyPrefix}-s-${start}`}>
          {renderHighlightedStatSlice(slice.slice(last, start), `${keyPrefix}-st-${start}`)}
        </React.Fragment>,
      );
    }

    const hit = compiledEntities.map.get(full.toLowerCase());
    if (hit) {
      eIdx += 1;
      const textCls =
        hit.colorCls ??
        (hit.tone === 'rune'
          ? 'text-[#ffbc00]'
          : hit.tone === 'spell'
            ? 'text-[#60f0ff]'
            : 'text-[#6093ff]');
      out.push(
        <span
          key={`${keyPrefix}-ent-${eIdx}-${start}`}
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
          <span className={textCls}>{full}</span>
        </span>,
      );
    } else {
      out.push(full);
    }

    last = start + full.length;
  }

  if (last < slice.length) {
    out.push(
      <React.Fragment key={`${keyPrefix}-tail`}>
        {renderHighlightedStatSlice(slice.slice(last), `${keyPrefix}-st-tail`)}
      </React.Fragment>,
    );
  }

  return out.length > 0 ? out : slice;
}

/**
 * Bộ hiển thị 3 lớp hợp nhất chuẩn WR-Meta cho toàn bộ văn bản hướng dẫn:
 *  1) Kỹ năng (P/Q/W/E/R + recast Q1-3/W1-3/E1-3/R1-3 + tên chiêu Anh→Việt + tên chiêu Việt) & kiếm AA / kiếm phát sáng eAA.
 *  2) Trang bị, Giày Thường, Ngọc (tô màu nhánh) & Phép Bổ Trợ kèm icon 16x16.
 *  3) Đầy đủ Chỉ số (13 icon .webp gốc WR-Meta) & Hiệu ứng chiến đấu/CC tô màu nổi bật.
 */
export const RichSkillText: React.FC<InlineSkillTextProps> = ({
  text,
  skills,
  entities,
  className,
}) => {
  if (!text) return null;

  const compiledEntities = getCompiledEntityMatcher(entities);
  const skillByKey = new Map<'P' | 'Q' | 'W' | 'E' | 'R', InlineSkillRef>();
  const enNameToKey = new Map<string, 'P' | 'Q' | 'W' | 'E' | 'R'>();
  const viNameToKey = new Map<string, 'P' | 'Q' | 'W' | 'E' | 'R'>();
  const namedPatterns: string[] = [];

  for (const sk of skills) {
    skillByKey.set(sk.keyLabel, sk);
    const en = sk.nameEn?.trim();
    if (en && en.length >= 4 && !/^(ability|passive)\b/i.test(en)) {
      enNameToKey.set(en.toLowerCase(), sk.keyLabel);
      namedPatterns.push(`(?<![\\p{L}\\p{N}])${escapeRegExp(en)}(?:\\s*\\(${sk.keyLabel}[123]?\\))?(?![\\p{L}\\p{N}])`);
    }
    const vi = sk.nameVi?.trim();
    if (vi && vi.length >= 5 && vi.toLowerCase() !== en?.toLowerCase()) {
      viNameToKey.set(vi.toLowerCase(), sk.keyLabel);
      namedPatterns.push(`(?<![\\p{L}\\p{N}])${escapeRegExp(vi)}(?![\\p{L}\\p{N}])`);
    }
  }
  namedPatterns.sort((a, b) => b.length - a.length);

  const patternParts = [
    ...namedPatterns,
    '\\(([PQWER][123]?)\\)',
    '\\((eAA|AA)\\)',
    '(?<![\\p{L}\\p{N}])(eAA|AA)(?![\\p{L}\\p{N}])',
    '(?<![\\p{L}\\p{N}])([QWERP][123]?)(?![\\p{L}\\p{N}])',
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
          {renderEntityAndStatSlice(text.slice(lastIndex, start), `sl-${start}`, compiledEntities)}
        </React.Fragment>,
      );
    }

    const attackToken = match[2] || match[3];
    if (attackToken) {
      chipCounter += 1;
      const isEmpowered = attackToken.toUpperCase() === 'EAA';
      nodes.push(
        <span
          key={`atk-${chipCounter}-${start}`}
          title={isEmpowered ? 'Đòn đánh cường hóa (eAA)' : 'Đòn đánh thường (AA)'}
          className={`mx-0.5 inline-flex items-center gap-1 rounded border px-1 py-0.5 align-middle font-mono text-[10px] font-black leading-none ${
            isEmpowered
              ? 'border-[#60f0ff]/75 bg-[#60f0ff]/15 text-[#60f0ff]'
              : 'border-[#d7dfe3]/50 bg-[#12181b] text-[#e5e7eb]'
          }`}
        >
          <img
            src={isEmpowered ? EAA_INLINE_ICON_URL : AA_INLINE_ICON_URL}
            alt={isEmpowered ? 'eAA' : 'AA'}
            loading="lazy"
            className="inline-block h-3.5 w-3.5 object-contain"
          />
          <span>{isEmpowered ? 'eAA' : 'AA'}</span>
        </span>,
      );
      lastIndex = start + full.length;
      continue;
    }

    const keyGroup = match[1] || match[4];
    let displayKey = keyGroup ? keyGroup.toUpperCase() : undefined;
    let resolvedKey = keyGroup ? baseSkillKeyOf(keyGroup) : undefined;
    let showNameAfterChip: string | null = null;
    let suppressIconBecausePreceded = false;

    if (!resolvedKey) {
      const stripped = full.replace(/\s*\([PQWER][123]?\)\s*$/i, '').trim().toLowerCase();
      const fromEn = enNameToKey.get(stripped);
      const fromVi = viNameToKey.get(stripped);
      if (fromEn) {
        resolvedKey = fromEn;
        displayKey = fromEn;
        const skObj = skillByKey.get(fromEn);
        showNameAfterChip = skObj?.nameVi ?? full;
      } else if (fromVi) {
        resolvedKey = fromVi;
        displayKey = fromVi;
        const before = text.slice(Math.max(0, start - 7), start);
        if (/\([PQWER][123]?\)\s*$/i.test(before)) {
          suppressIconBecausePreceded = true;
        }
        showNameAfterChip = full;
      }
    }

    const sk = resolvedKey ? skillByKey.get(resolvedKey) : undefined;
    if (resolvedKey && displayKey && sk) {
      chipCounter += 1;
      const badgeCls = KEY_BADGE_COLORS[resolvedKey];
      if (suppressIconBecausePreceded && showNameAfterChip) {
        nodes.push(
          <span key={`rnm-${chipCounter}-${start}`} className={`font-bold ${KEY_TEXT_COLORS[resolvedKey]}`}>
            {showNameAfterChip}
          </span>,
        );
      } else {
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
              {displayKey}
            </span>
            {showNameAfterChip && (
              <span className={`font-bold ${KEY_TEXT_COLORS[resolvedKey]}`}>
                {showNameAfterChip}
              </span>
            )}
          </span>,
        );
      }
    } else {
      nodes.push(full);
    }

    lastIndex = start + full.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key="txt-tail">
        {renderEntityAndStatSlice(text.slice(lastIndex), 'sl-tail', compiledEntities)}
      </React.Fragment>,
    );
  }

  return <span className={className}>{nodes}</span>;
};
