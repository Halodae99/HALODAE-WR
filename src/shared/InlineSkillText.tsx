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

const GENERIC_SKILL_ALIAS_STOPWORDS = new Set([
  'passive',
  'active',
  'recast',
  'toggle',
  'bonus',
  'stack',
  'stacks',
  'first',
  'second',
  'third',
  'damage',
  'shield',
  'strike',
  'blast',
  'surge',
  'slash',
  'dash',
  'leap',
  'range',
  'speed',
  'armor',
  'health',
  'magic',
  'physical',
  'nội tại',
  'kích hoạt',
  'chủ động',
  'bị động',
  'tái kích hoạt',
  'sát thương',
  'lá chắn',
  'hồi máu',
  'làm chậm',
  'làm choáng',
]);

interface SkillSpan {
  start: number;
  end: number;
  priority: number;
  kind: 'skill' | 'attack';
  resolvedKey?: 'P' | 'Q' | 'W' | 'E' | 'R';
  displayKey?: string;
  displayLabel?: string;
  isEmpoweredAttack?: boolean;
}

interface SkillAliasEntry {
  raw: string;
  keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R';
  /** true nếu là tên tiếng Anh gốc (cần thay bằng nameVi tiếng Việt để không sót chữ Anh) */
  replaceWithVi: boolean;
  /** true nếu giữ nguyên chuỗi đã khớp (VD: alias ngắn "Tibbers" hoặc tên tiếng Việt) */
  preserveMatchedText: boolean;
}

function extractSkillAliases(skills: InlineSkillRef[]): SkillAliasEntry[] {
  const seen = new Set<string>();
  const entries: SkillAliasEntry[] = [];

  const pushAlias = (entry: SkillAliasEntry) => {
    const norm = entry.raw.trim();
    const low = norm.toLowerCase();
    if (norm.length < 4 || seen.has(low) || GENERIC_SKILL_ALIAS_STOPWORDS.has(low)) return;
    if (/^(ability|passive)\b/i.test(norm)) return;
    seen.add(low);
    entries.push({ ...entry, raw: norm });
  };

  for (const sk of skills) {
    const en = sk.nameEn?.trim();
    const vi = sk.nameVi?.trim();

    if (en && en.length >= 4) {
      pushAlias({
        raw: en,
        keyLabel: sk.keyLabel,
        replaceWithVi: true,
        preserveMatchedText: false,
      });

      // Tách bí danh sau dấu ":" (VD: "SUMMON: TIBBERS" -> "Tibbers") hoặc "/" (VD: "SONIC WAVE / RESONATING STRIKE")
      if (en.includes(':')) {
        const afterColon = en.split(':').slice(1).join(':').trim();
        if (afterColon.length >= 5) {
          const inViName = Boolean(vi && vi.toLowerCase().includes(afterColon.toLowerCase()));
          pushAlias({
            raw: afterColon,
            keyLabel: sk.keyLabel,
            replaceWithVi: !inViName,
            preserveMatchedText: inViName,
          });
        }
      }
      if (en.includes('/')) {
        for (const part of en.split('/').map((p) => p.trim())) {
          if (part.length >= 5) {
            pushAlias({
              raw: part,
              keyLabel: sk.keyLabel,
              replaceWithVi: true,
              preserveMatchedText: false,
            });
          }
        }
      }
    }

    if (vi && vi.length >= 5) {
      pushAlias({
        raw: vi,
        keyLabel: sk.keyLabel,
        replaceWithVi: false,
        preserveMatchedText: true,
      });
      if (vi.includes(':')) {
        const afterColonVi = vi.split(':').slice(1).join(':').trim();
        if (afterColonVi.length >= 5) {
          pushAlias({
            raw: afterColonVi,
            keyLabel: sk.keyLabel,
            replaceWithVi: false,
            preserveMatchedText: true,
          });
        }
      }
      if (vi.includes('/')) {
        for (const part of vi.split('/').map((p) => p.trim())) {
          if (part.length >= 5) {
            pushAlias({
              raw: part,
              keyLabel: sk.keyLabel,
              replaceWithVi: false,
              preserveMatchedText: true,
            });
          }
        }
      }
    }
  }

  entries.sort((a, b) => b.raw.length - a.raw.length);
  return entries;
}

/**
 * Bộ tách 2 tầng chống trùng lặp icon tuyệt đối (Spec 027):
 * - Tầng 1 (`giu` không phân biệt HOA/thường): cụm ghép tiếng Việt ("Nội tại (P) ...", "Chiêu cuối (R) ...",
 *   "Chiêu 1/2/3", "Tuyệt kỹ"), cụm "(Q3) <tên chiêu>", tên tiếng Anh `nameEn` (kể cả viết HOA toàn bộ như
 *   `PYROMANIA`, `DISINTEGRATE`, `STEEL TEMPEST`), bí danh sau dấu `:` (`Tibbers`), và tên tiếng Việt `nameVi`.
 * - Tầng 2 (`gu` phân biệt HOA/thường chặt): phím rời in HOA `P/Q/W/E/R` + recast `Q1-3/W1-3/E1-3/R1-3`
 *   và đòn đánh `(AA)` / `(eAA)` — không bao giờ bắt nhầm chữ thường trong tiếng Việt.
 */
function findSkillSpans(
  text: string,
  skills: InlineSkillRef[],
  includeAttacks: boolean,
): SkillSpan[] {
  const skillByKey = new Map<'P' | 'Q' | 'W' | 'E' | 'R', InlineSkillRef>();
  for (const sk of skills) skillByKey.set(sk.keyLabel, sk);

  const candidates: SkillSpan[] = [];
  const aliases = extractSkillAliases(skills);
  const aliasesByKey = new Map<'P' | 'Q' | 'W' | 'E' | 'R', string[]>();
  for (const al of aliases) {
    const arr = aliasesByKey.get(al.keyLabel) ?? [];
    arr.push(escapeRegExp(al.raw));
    aliasesByKey.set(al.keyLabel, arr);
  }

  const keySlotDefs: Array<{
    keyLabel: 'P' | 'Q' | 'W' | 'E' | 'R';
    prefixPattern: string;
    keyTokenPattern: string;
    negativeSuffix?: string;
  }> = [
    {
      keyLabel: 'P',
      prefixPattern: 'Nội\\s+tại',
      keyTokenPattern: 'P[12]?',
      negativeSuffix: '(?!\\s*(?:duy\\s+nhất|trang\\s+bị|của\\s+trang\\s+bị|\\/))',
    },
    {
      keyLabel: 'Q',
      prefixPattern: '(?:Chiêu\\s+1|Kỹ\\s+năng\\s+1|Chiêu\\s+Q)',
      keyTokenPattern: 'Q[123]?',
    },
    {
      keyLabel: 'W',
      prefixPattern: '(?:Chiêu\\s+2|Kỹ\\s+năng\\s+2|Chiêu\\s+W)',
      keyTokenPattern: 'W[123]?',
    },
    {
      keyLabel: 'E',
      prefixPattern: '(?:Chiêu\\s+3|Kỹ\\s+năng\\s+3|Chiêu\\s+E)',
      keyTokenPattern: 'E[123]?',
    },
    {
      keyLabel: 'R',
      prefixPattern: '(?:Chiêu\\s+cuối|Tuyệt\\s+kỹ|Chiêu\\s+4|Kỹ\\s+năng\\s+4|Chiêu\\s+R)',
      keyTokenPattern: 'R[123]?',
    },
  ];

  // Tầng 1A: Cụm tiếng Việt ghép (VD: "Nội tại (P) Vũ Điệu Kiếm Sư", "Chiêu cuối (R) Đại Thử Thách", "chiêu 1", "nội tại")
  for (const def of keySlotDefs) {
    const sk = skillByKey.get(def.keyLabel);
    if (!sk) continue;
    const keyNames = aliasesByKey.get(def.keyLabel) ?? [];
    const optNameGroup = keyNames.length > 0 ? `(?:\\s+(${keyNames.join('|')}))?` : '';
    const re = new RegExp(
      `(?<![\\p{L}\\p{N}])(${def.prefixPattern})(?:\\s*\\((${def.keyTokenPattern})\\))?${optNameGroup}${def.negativeSuffix ?? ''}(?![\\p{L}\\p{N}])`,
      'giu',
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const prefixText = m[1];
      const parenKey = m[2];
      const matchedName = m[3];
      const displayKey = parenKey ? parenKey.toUpperCase() : def.keyLabel;

      let displayLabel = prefixText;
      if (matchedName) {
        const matchedEntry = aliases.find(
          (a) => a.keyLabel === def.keyLabel && a.raw.toLowerCase() === matchedName.toLowerCase(),
        );
        const cleanName = matchedEntry?.replaceWithVi ? sk.nameVi : matchedName;
        displayLabel = `${prefixText} ${cleanName}`;
      }

      candidates.push({
        start: m.index,
        end: m.index + m[0].length,
        priority: matchedName ? 100 : parenKey ? 90 : 75,
        kind: 'skill',
        resolvedKey: def.keyLabel,
        displayKey,
        displayLabel,
      });
    }

    // Tầng 1B: Cụm "(Q3) <Tên chiêu>" hoặc "(E) Nhất Kiếm Nhị Dụng" -> chỉ 1 icon duy nhất
    if (keyNames.length > 0) {
      const parenThenNameRe = new RegExp(
        `\\((${def.keyTokenPattern})\\)\\s+(${keyNames.join('|')})(?![\\p{L}\\p{N}])`,
        'giu',
      );
      while ((m = parenThenNameRe.exec(text)) !== null) {
        const matchedName = m[2];
        const matchedEntry = aliases.find(
          (a) => a.keyLabel === def.keyLabel && a.raw.toLowerCase() === matchedName.toLowerCase(),
        );
        candidates.push({
          start: m.index,
          end: m.index + m[0].length,
          priority: 95,
          kind: 'skill',
          resolvedKey: def.keyLabel,
          displayKey: m[1].toUpperCase(),
          displayLabel: matchedEntry?.replaceWithVi ? sk.nameVi : matchedName,
        });
      }
    }
  }

  // Tầng 1C: Tên kỹ năng không phân biệt HOA/thường (nameEn ALL CAPS như PYROMANIA/DISINTEGRATE, alias Tibbers, nameVi)
  if (aliases.length > 0) {
    const aliasMap = new Map<string, SkillAliasEntry>();
    for (const al of aliases) aliasMap.set(al.raw.toLowerCase(), al);
    const aliasRe = new RegExp(
      `(?<![\\p{L}\\p{N}])(${aliases.map((a) => escapeRegExp(a.raw)).join('|')})(?:\\s*\\(([PQWER][123]?)\\))?(?![\\p{L}\\p{N}])`,
      'giu',
    );
    let m: RegExpExecArray | null;
    while ((m = aliasRe.exec(text)) !== null) {
      const entry = aliasMap.get(m[1].toLowerCase());
      if (!entry) continue;
      const sk = skillByKey.get(entry.keyLabel);
      if (!sk) continue;
      const parenKey = m[2]?.toUpperCase();
      const validParenKey =
        parenKey && baseSkillKeyOf(parenKey) === entry.keyLabel ? parenKey : entry.keyLabel;

      candidates.push({
        start: m.index,
        end: m.index + m[0].length,
        priority: entry.replaceWithVi ? 85 : 80,
        kind: 'skill',
        resolvedKey: entry.keyLabel,
        displayKey: validParenKey,
        displayLabel: entry.replaceWithVi ? sk.nameVi : m[1],
      });
    }
  }

  // Tầng 2 (`gu` phân biệt HOA/thường chặt): (Q3), Q, W, E, R, P và (eAA)/(AA)
  const shortParts: string[] = [];
  if (includeAttacks) {
    shortParts.push('\\((eAA|AA)\\)', '(?<![\\p{L}\\p{N}])(eAA|AA)(?![\\p{L}\\p{N}])');
  }
  shortParts.push(
    '\\(([PQWER][123]?)\\)',
    '(?<![\\p{L}\\p{N}])([PQWER][123]?)(?![\\p{L}\\p{N}])',
  );
  const shortRe = new RegExp(shortParts.join('|'), 'gu');
  let sm: RegExpExecArray | null;
  while ((sm = shortRe.exec(text)) !== null) {
    const atkToken = includeAttacks ? sm[1] || sm[2] : undefined;
    if (atkToken) {
      candidates.push({
        start: sm.index,
        end: sm.index + sm[0].length,
        priority: 70,
        kind: 'attack',
        isEmpoweredAttack: atkToken.toUpperCase() === 'EAA',
      });
      continue;
    }

    const keyToken = includeAttacks ? sm[3] || sm[4] : sm[1] || sm[2];
    const resolvedKey = keyToken ? baseSkillKeyOf(keyToken) : undefined;
    if (resolvedKey && skillByKey.has(resolvedKey)) {
      candidates.push({
        start: sm.index,
        end: sm.index + sm[0].length,
        priority: sm[0].startsWith('(') ? 65 : 60,
        kind: 'skill',
        resolvedKey,
        displayKey: keyToken!.toUpperCase(),
      });
    }
  }

  // Gộp span không chồng lấn: ưu tiên bắt đầu sớm nhất -> dài nhất -> priority cao nhất
  candidates.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return b.priority - a.priority;
  });

  const accepted: SkillSpan[] = [];
  let cursor = 0;
  for (const cand of candidates) {
    if (cand.start < cursor) continue;
    accepted.push(cand);
    cursor = cand.end;
  }
  return accepted;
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
  for (const sk of skills) skillByKey.set(sk.keyLabel, sk);

  const spans = findSkillSpans(text, skills, false);
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let chipCounter = 0;

  for (const sp of spans) {
    if (sp.start > lastIndex) {
      nodes.push(text.slice(lastIndex, sp.start));
    }

    const sk = sp.resolvedKey ? skillByKey.get(sp.resolvedKey) : undefined;
    if (sp.resolvedKey && sp.displayKey && sk) {
      chipCounter += 1;
      const badgeCls = KEY_BADGE_COLORS[sp.resolvedKey];
      nodes.push(
        <span
          key={`sk-${chipCounter}-${sp.start}`}
          title={`${sk.nameVi}${sk.nameEn && sk.nameEn !== sk.nameVi ? ` (${sk.nameEn})` : ''}`}
          className="mx-0.5 inline-flex items-center gap-1 align-middle"
        >
          {sk.iconUrl && (
            <img
              src={sk.iconUrl}
              alt={sk.nameVi}
              loading="lazy"
              className="inline-block h-[18px] w-[18px] rounded border border-slate-600/80 object-cover align-middle"
            />
          )}
          <span
            className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border px-1 text-[10px] font-black leading-none ${badgeCls}`}
          >
            {sp.displayKey}
          </span>
          {sp.displayLabel && (
            <span className={`font-bold ${KEY_TEXT_COLORS[sp.resolvedKey]}`}>
              {sp.displayLabel}
            </span>
          )}
        </span>,
      );
    } else {
      nodes.push(text.slice(sp.start, sp.end));
    }

    lastIndex = sp.end;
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
 * Bộ hiển thị 3 lớp hợp nhất chuẩn WR-Meta cho toàn bộ văn bản hướng dẫn (Spec 026 + 027):
 *  1) Kỹ năng & Nội tại 2 tầng chống lặp đôi: khớp HOA/thường `nameEn` (PYROMANIA/DISINTEGRATE -> tên Việt),
 *     bí danh sau `:` (Tibbers), cụm tiếng Việt (Nội tại, Chiêu 1/2/3, Chiêu cuối, Tuyệt kỹ),
 *     phím recast Q1-3/W1-3/E1-3/R1-3, và kiếm AA / kiếm phát sáng eAA.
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
  for (const sk of skills) skillByKey.set(sk.keyLabel, sk);

  const spans = findSkillSpans(text, skills, true);
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let chipCounter = 0;

  for (const sp of spans) {
    if (sp.start > lastIndex) {
      nodes.push(
        <React.Fragment key={`txt-${sp.start}`}>
          {renderEntityAndStatSlice(text.slice(lastIndex, sp.start), `sl-${sp.start}`, compiledEntities)}
        </React.Fragment>,
      );
    }

    if (sp.kind === 'attack') {
      chipCounter += 1;
      const isEmpowered = Boolean(sp.isEmpoweredAttack);
      nodes.push(
        <span
          key={`atk-${chipCounter}-${sp.start}`}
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
      lastIndex = sp.end;
      continue;
    }

    const sk = sp.resolvedKey ? skillByKey.get(sp.resolvedKey) : undefined;
    if (sp.resolvedKey && sp.displayKey && sk) {
      chipCounter += 1;
      const badgeCls = KEY_BADGE_COLORS[sp.resolvedKey];
      nodes.push(
        <span
          key={`rsk-${chipCounter}-${sp.start}`}
          title={`${sk.nameVi}${sk.nameEn && sk.nameEn !== sk.nameVi ? ` (${sk.nameEn})` : ''}`}
          className="mx-0.5 inline-flex items-center gap-1 align-middle"
        >
          {sk.iconUrl && (
            <img
              src={sk.iconUrl}
              alt={sk.nameVi}
              loading="lazy"
              className="inline-block h-[18px] w-[18px] rounded border border-slate-600/80 object-cover align-middle"
            />
          )}
          <span
            className={`inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border px-1 text-[10px] font-black leading-none ${badgeCls}`}
          >
            {sp.displayKey}
          </span>
          {sp.displayLabel && (
            <span className={`font-bold ${KEY_TEXT_COLORS[sp.resolvedKey]}`}>
              {sp.displayLabel}
            </span>
          )}
        </span>,
      );
    } else {
      nodes.push(text.slice(sp.start, sp.end));
    }

    lastIndex = sp.end;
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
