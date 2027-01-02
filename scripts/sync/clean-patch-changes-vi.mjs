import fs from 'node:fs';
import path from 'node:path';

const CHAMPS_DIR = path.join(process.cwd(), 'public/data/champions');

const REPLACEMENTS = [
  [/\bPassive Sát thương cơ bản\b/gi, 'Sát thương cơ bản Nội tại'],
  [/\bActive Sát thương cơ bản\b/gi, 'Sát thương cơ bản Kích hoạt'],
  [/\bPassive\b/g, 'Nội tại'],
  [/\bActive\b/g, 'Kích hoạt'],
  [/\bMagic Resistance\b/gi, 'Kháng Phép'],
  [/\bMagic Resist\b/gi, 'Kháng Phép'],
  [/\bJump speed increased\.?/gi, 'Tăng tốc độ nhảy.'],
  [/\bJax now dodges abilities with on-hit effects\.+/gi, 'Jax giờ né được cả kỹ năng mang hiệu ứng đòn đánh.'],
  [/\bSát thương to monsters\b/gi, 'Sát thương lên quái rừng'],
  [/\bto monsters\b/gi, 'lên quái rừng'],
  [/\btarget[’']s Máu tối đa\b/gi, 'Máu tối đa của mục tiêu'],
  [/\btarget[’']s\b/gi, 'của mục tiêu'],
  [/\bDeals an additional\b/gi, 'Gây thêm'],
  [/\bwith every 3 consecutive basic attacks he launches within 3s\.?/gi, 'sau mỗi 3 đòn đánh thường liên tiếp trong vòng 3 giây.'],
  [/\bSwings his stave, dealing\b/gi, 'Vung vũ khí gây'],
  [/\bto nearby enemies\.?/gi, 'lên kẻ địch xung quanh.'],
  [/\bWhen hitting only one enemy champion, gains\b/gi, 'Khi đánh trúng 1 tướng địch, nhận'],
  [/\band Kháng Phép equals? to 60% of that Giáp\b/gi, 'và lượng Kháng Phép bằng 60% số Giáp đó'],
  [/\bIf he hits more than one champion, he gains bonus\b/gi, 'Nếu trúng nhiều hơn 1 tướng, nhận thêm'],
  [/\bfor 8s per additional champion hit\.?/gi, 'trong 8 giây với mỗi tướng địch trúng thêm.'],
  [/\bDuring this time, his size increases by 10%, and he deals additional\b/gi, 'Trong thời gian này, kích thước tăng 10% và gây thêm'],
  [/\bwith mỗi đòn đánh thứ 2\.?/gi, 'ở mỗi đòn đánh thứ 2.'],
  [/\bIncreased attack range\b/gi, 'Tăng tầm đánh'],
  [/\bAttack Range\b/gi, 'Tầm đánh'],
  [/\bBase Health\b/gi, 'Máu cơ bản'],
  [/\bHealth per level\b/gi, 'Máu mỗi cấp'],
  [/\bBase Armor\b/gi, 'Giáp cơ bản'],
  [/\bArmor per level\b/gi, 'Giáp mỗi cấp'],
  [/\bBase Mana\b/gi, 'Năng lượng cơ bản'],
  [/\bMana cost\b/gi, 'Tiêu hao năng lượng'],
  [/\bMana\b/g, 'Năng lượng'],
  [/\bArmor\b/g, 'Giáp'],
];

let cleaned = 0;
for (const f of fs.readdirSync(CHAMPS_DIR)) {
  if (!f.endsWith('.json') || f === 'index.json') continue;
  const full = path.join(CHAMPS_DIR, f);
  const data = JSON.parse(fs.readFileSync(full, 'utf8'));
  const patches = data?.wrmeta?.patchChanges;
  if (!Array.isArray(patches)) continue;
  let changed = false;
  for (const p of patches) {
    for (const sec of p.sections || []) {
      for (let i = 0; i < (sec.linesVi || []).length; i++) {
        let s = sec.linesVi[i];
        const orig = s;
        for (const [re, rep] of REPLACEMENTS) s = s.replace(re, rep);
        if (s !== orig) {
          sec.linesVi[i] = s;
          changed = true;
        }
      }
    }
  }
  if (changed) {
    fs.writeFileSync(full, JSON.stringify(data, null, 2), 'utf8');
    cleaned++;
  }
}
console.log(`Cleaned patchChanges v2 across ${cleaned} champion files.`);
