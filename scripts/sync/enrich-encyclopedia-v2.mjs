import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ENC_PATH = path.join(ROOT, 'public/data/game-encyclopedia.json');
const CHAMPS_DIR = path.join(ROOT, 'public/data/champions');

const enc = JSON.parse(fs.readFileSync(ENC_PATH, 'utf8'));

// 1. Phủ 100% 55/55 Ngọc có wrmetaFormulaVi tiếng Việt sạch (thông số / hồi chiêu / cơ chế)
let runesUpdated = 0;
for (const r of enc.runes) {
  if (!r.wrmetaFormulaVi || r.wrmetaFormulaVi.trim().length < 6) {
    const desc = String(r.descriptionVi || r.summaryVi || '').trim();
    const numMatch = desc.match(/(\d+(?:[.,–-]\d+)?\s*(?:%|giây|s|máu|SMCK|SMPT|giáp|kháng phép|vàng|điểm|cộng dồn|đòn))/i);
    const cdText = r.cooldownText && r.cooldownText !== '—' ? `Hồi chiêu: ${r.cooldownText}` : '';
    const treeLabel =
      r.tree === 'keystone'
        ? 'Ngọc Siêu Cấp'
        : r.tree === 'domination'
          ? 'Áp Đảo'
          : r.tree === 'precision'
            ? 'Chuẩn Xác'
            : r.tree === 'resolve'
              ? 'Kiên Định'
              : 'Cảm Hứng';

    const parts = [];
    if (numMatch) parts.push(`Ngưỡng hiệu ứng: ${numMatch[1]}`);
    if (cdText) parts.push(cdText);
    if (parts.length === 0) {
      parts.push(`Nhánh ${treeLabel} · Hiệu ứng nội tại kích hoạt theo giao tranh`);
    }
    r.wrmetaFormulaVi = parts.join(' · ');
    runesUpdated++;
  }
}

// 2. Phủ 100% 250/250 Trang bị có wrmetaTipsVi (MẸO SỬ DỤNG TRANG BỊ thực chiến tiếng Việt)
const GROUP_TIP_PREFIX = {
  physical: 'Phù hợp cho Đấu Sĩ, Sát Thủ và Xạ Thủ cần khuếch đại sát thương vật lý',
  magic: 'Lựa chọn cốt lõi cho Pháp Sư cần dồn sát thương phép và kiểm soát giao tranh',
  defense: 'Ưu tiên lên khi cần gia tăng độ chống chịu và sống sót trước sát thương chủ lực địch',
  boots: 'Nâng cấp sớm để tối ưu tốc độ di chuyển, đảo đường và phù phép tình huống',
  enchant: 'Phù phép kích hoạt bước ngoặt giúp lật kèo hoặc bảo kê trong giao tranh tổng',
  starter: 'Trang bị khởi đầu tối ưu chỉ số đi đường và tăng tốc hoàn thành món lớn đầu tiên',
};

let itemsUpdated = 0;
for (const it of enc.items) {
  const name = it.nameVi || it.id;
  const stats = it.statsSummaryVi || '';
  const passive = (it.passivesVi && it.passivesVi[0]) ? it.passivesVi[0] : '';
  const counter = it.counterTipVi || '';
  const prefix = GROUP_TIP_PREFIX[it.group] || 'Trang bị chiến thuật giúp hoàn thiện ngưỡng sức mạnh giữa trận';

  let tip = '';
  if (it.tier === 'component' || it.tier === 'basic') {
    tip = `${name} là mảnh ghép quan trọng (${it.cost} vàng) giúp giữ nhịp sức mạnh đầu trận${stats ? ` với ${stats}` : ''}. Nên ưu tiên mua sớm trong lần biến về đầu tiên để nâng cấp lên trang bị lớn.`;
  } else if (counter && counter.length >= 20) {
    tip = `${prefix}. ${name} phát huy hiệu quả cao nhất khi kết hợp cùng chất tướng tận dụng tốt chỉ số ${stats || 'cốt lõi'}. Lưu ý thực chiến: ${counter}`;
  } else if (passive && passive.length >= 20) {
    tip = `${prefix}. Tận dụng tối đa hiệu ứng của ${name} (${passive.slice(0, 140)}${passive.length > 140 ? '…' : ''}) để áp đảo giao tranh mục tiêu.`;
  } else {
    tip = `${prefix}. Lên ${name} (${it.cost} vàng) khi đội hình cần bổ sung ${stats || 'chỉ số giao tranh'} để chiếm ưu thế ở giai đoạn giữa và cuối trận.`;
  }
  it.wrmetaTipsVi = tip.replace(/\s+/g, ' ').trim();
  itemsUpdated++;
}

fs.writeFileSync(ENC_PATH, JSON.stringify(enc, null, 2), 'utf8');
console.log(`Updated encyclopedia: runesWithFormula added=${runesUpdated}/${enc.runes.length}, itemsWithTips=${itemsUpdated}/${enc.items.length}`);

// 3. Dọn sạch các cụm tiếng Anh sót trong patchChanges của 144 tướng
const PATCH_CLEANUPS = [
  [/\bMáu tối đa Damage\b/gi, 'Sát thương theo Máu tối đa'],
  [/\bMax Health Damage\b/gi, 'Sát thương theo Máu tối đa'],
  [/\bbased on\b/gi, 'dựa trên'],
  [/\bgained by hitting a champion\b/gi, 'nhận được khi đánh trúng tướng'],
  [/\bCan be cast to wards\b/gi, 'Có thể thi triển lên mắt'],
  [/\bevery giây attack\b/gi, 'mỗi đòn đánh thứ 2'],
  [/\bevery third attack\b/gi, 'mỗi đòn đánh thứ 3'],
  [/\bAttack Speed\b/gi, 'Tốc Độ Đánh'],
  [/\bAttack Damage\b/gi, 'SMCK'],
  [/\bAbility Power\b/gi, 'SMPT'],
  [/\bMovement Speed\b/gi, 'Tốc Độ Di Chuyển'],
  [/\bCooldown\b/gi, 'Hồi chiêu'],
  [/\bBase Damage\b/gi, 'Sát thương cơ bản'],
  [/\bBonus Damage\b/gi, 'Sát thương cộng thêm'],
  [/\bMagic Damage\b/gi, 'Sát thương phép'],
  [/\bPhysical Damage\b/gi, 'Sát thương vật lý'],
  [/\bTrue Damage\b/gi, 'Sát thương chuẩn'],
  [/\bDamage\b/gi, 'Sát thương'],
  [/\bDuration\b/gi, 'Thời gian hiệu lực'],
  [/\bShield\b/gi, 'Lá chắn'],
  [/\bHeal\b/gi, 'Hồi máu'],
];

let champFilesCleaned = 0;
const files = fs.readdirSync(CHAMPS_DIR).filter((f) => f.endsWith('.json') && f !== 'index.json');
for (const f of files) {
  const full = path.join(CHAMPS_DIR, f);
  const data = JSON.parse(fs.readFileSync(full, 'utf8'));
  const patches = data?.wrmeta?.patchChanges;
  if (!Array.isArray(patches) || patches.length === 0) continue;
  let changed = false;
  for (const p of patches) {
    for (const sec of p.sections || []) {
      for (let i = 0; i < (sec.linesVi || []).length; i++) {
        let s = sec.linesVi[i];
        const orig = s;
        for (const [re, rep] of PATCH_CLEANUPS) s = s.replace(re, rep);
        if (s !== orig) {
          sec.linesVi[i] = s;
          changed = true;
        }
      }
    }
  }
  if (changed) {
    fs.writeFileSync(full, JSON.stringify(data, null, 2), 'utf8');
    champFilesCleaned++;
  }
}
console.log(`Cleaned patchChanges English leftovers in ${champFilesCleaned} champion files.`);
