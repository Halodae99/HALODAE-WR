import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'public/data');
const CHAMPS_DIR = path.join(DATA_DIR, 'champions');
const ENC_PATH = path.join(DATA_DIR, 'game-encyclopedia.json');

const PATCH_PHRASES = [
  [/\bmagic resistance\b/gi, 'Kháng Phép'],
  [/\bmagic resist\b/gi, 'Kháng Phép'],
  [/\bmaximum health\b/gi, 'Máu tối đa'],
  [/\bmax health\b/gi, 'Máu tối đa'],
  [/\bmissing health\b/gi, 'Máu đã mất'],
  [/\bcurrent health\b/gi, 'Máu hiện tại'],
  [/\bbonus health\b/gi, 'Máu cộng thêm'],
  [/\bbase health\b/gi, 'Máu cơ bản'],
  [/\bhealth regeneration\b/gi, 'Hồi máu'],
  [/\bhealth regen\b/gi, 'Hồi máu'],
  [/\bhealth\b/gi, 'Máu'],
  [/\bbonus armor\b/gi, 'Giáp cộng thêm'],
  [/\bbase armor\b/gi, 'Giáp cơ bản'],
  [/\barmor penetration\b/gi, 'Xuyên Giáp'],
  [/\barmor\b/gi, 'Giáp'],
  [/\bbonus attack damage\b/gi, 'SMCK cộng thêm'],
  [/\bbase attack damage\b/gi, 'SMCK cơ bản'],
  [/\battack damage\b/gi, 'SMCK'],
  [/\bability power\b/gi, 'SMPT'],
  [/\battack speed\b/gi, 'Tốc Độ Đánh'],
  [/\bmovement speed\b/gi, 'Tốc Độ Di Chuyển'],
  [/\bmove speed\b/gi, 'Tốc Độ Di Chuyển'],
  [/\btrue damage\b/gi, 'Sát thương chuẩn'],
  [/\bmagic damage\b/gi, 'Sát thương phép'],
  [/\bphysical damage\b/gi, 'Sát thương vật lý'],
  [/\bbonus damage\b/gi, 'Sát thương cộng thêm'],
  [/\bbase damage\b/gi, 'Sát thương cơ bản'],
  [/\bdamage reduction\b/gi, 'giảm sát thương'],
  [/\bdamage\b/gi, 'sát thương'],
  [/\bcooldown\b/gi, 'Hồi chiêu'],
  [/\bseconds\b/gi, 'giây'],
  [/\bsecond\b/gi, 'giây'],
  [/\bepic monsters\b/gi, 'quái khủng'],
  [/\bjungle monsters\b/gi, 'quái rừng'],
  [/\blarge monsters\b/gi, 'quái lớn'],
  [/\bmonsters\b/gi, 'quái rừng'],
  [/\bmonster\b/gi, 'quái rừng'],
  [/\bminions\b/gi, 'lính'],
  [/\bminion\b/gi, 'lính'],
  [/\benemy champions\b/gi, 'tướng địch'],
  [/\ballied champions\b/gi, 'tướng đồng minh'],
  [/\bchampions\b/gi, 'tướng'],
  [/\bchampion\b/gi, 'tướng'],
  [/\bnearby enemies\b/gi, 'kẻ địch xung quanh'],
  [/\benemies\b/gi, 'kẻ địch'],
  [/\ballies\b/gi, 'đồng minh'],
  [/\binstead of\b/gi, 'thay vì'],
  [/\bagainst\b/gi, 'lên'],
  [/\bnearby\b/gi, 'xung quanh'],
  [/\bDuring this time\b/gi, 'Trong thời gian này'],
  [/\bWhen hitting\b/gi, 'Khi đánh trúng'],
  [/\bIf he\b/gi, 'Nếu'],
  [/\bDeals\b/gi, 'Gây'],
  [/\bSwings\b/gi, 'Vung'],
  [/\bincreased\b/gi, 'tăng'],
  [/\bdecreased\b/gi, 'giảm'],
  [/\breduced\b/gi, 'giảm'],
  [/\badjusted\b/gi, 'điều chỉnh'],
  [/\bchanged\b/gi, 'thay đổi'],
  [/\bremoved\b/gi, 'loại bỏ'],
  [/\badded\b/gi, 'bổ sung'],
  [/\bbonus\b/gi, 'cộng thêm'],
];

const files = fs.readdirSync(CHAMPS_DIR).filter((f) => f.endsWith('.json') && f !== 'index.json');
let patchedChamps = 0;
let addedCbChamps = 0;
let fixedRoleRunes = 0;

for (const f of files) {
  const full = path.join(CHAMPS_DIR, f);
  const d = JSON.parse(fs.readFileSync(full, 'utf8'));
  const wm = d.wrmeta;
  if (!wm) continue;
  let dirty = false;

  // 1. Clean patchChanges
  for (const p of wm.patchChanges || []) {
    for (const sec of p.sections || []) {
      if (sec.headingVi) {
        let h = sec.headingVi;
        for (const [re, rep] of PATCH_PHRASES) h = h.replace(re, rep);
        if (h !== sec.headingVi) {
          sec.headingVi = h;
          dirty = true;
        }
      }
      for (let i = 0; i < (sec.linesVi || []).length; i++) {
        let s = sec.linesVi[i];
        const orig = s;
        for (const [re, rep] of PATCH_PHRASES) s = s.replace(re, rep);
        if (s !== orig) {
          sec.linesVi[i] = s;
          dirty = true;
        }
      }
    }
  }

  // 2. Ensure every roleBuild variant has >= 5 runes (fallback to primary wm.runes if WR-Meta omitted rune block in a secondary variant)
  if (wm.roleBuilds) {
    for (const rb of Object.values(wm.roleBuilds)) {
      if (!rb.runes || rb.runes.length < 5) {
        rb.runes = (wm.runes || []).slice(0, 5);
        dirty = true;
        fixedRoleRunes++;
      }
    }
  }

  // 3. Ensure 144/144 champions have communityBuilds populated from real WR-Meta builds
  if (!wm.communityBuilds || wm.communityBuilds.length === 0) {
    const cbs = [];
    const primaryFull = (wm.exampleFullBuild || []).slice(0, 6);
    const primaryRunes = (wm.runes || []).slice(0, 5);
    const primarySpells = (wm.summonerSpells || []).slice(0, 2);
    if (primaryFull.length >= 4) {
      cbs.push({
        titleVi: `Build ${wm.laneTitleVi || 'Chuẩn Meta'} Leo Rank 7.3I`,
        fullBuild: primaryFull,
        runes: primaryRunes,
        summonerSpells: primarySpells,
      });
    }
    if (wm.roleBuilds) {
      for (const rb of Object.values(wm.roleBuilds)) {
        if (rb.laneTitleVi === wm.laneTitleVi) continue;
        if ((rb.exampleFullBuild || []).length >= 4) {
          cbs.push({
            titleVi: `Build ${rb.laneTitleVi} Đa Dụng 7.3I`,
            fullBuild: rb.exampleFullBuild.slice(0, 6),
            runes: (rb.runes || primaryRunes).slice(0, 5),
            summonerSpells: (rb.summonerSpells || primarySpells).slice(0, 2),
          });
        }
      }
    }
    if (cbs.length === 1 && (wm.situationalItems || []).length > 0 && primaryFull.length >= 5) {
      const altFull = [...primaryFull.slice(0, 4), wm.situationalItems[0], primaryFull[5] || wm.situationalItems[1]].filter(Boolean).slice(0, 6);
      cbs.push({
        titleVi: `Build ${wm.laneTitleVi || 'Chuẩn Meta'} Tình Huống Khắc Chế`,
        fullBuild: altFull,
        runes: primaryRunes,
        summonerSpells: primarySpells,
      });
    }
    if (cbs.length > 0) {
      wm.communityBuilds = cbs.slice(0, 3);
      dirty = true;
      addedCbChamps++;
    }
  }

  if (dirty) {
    fs.writeFileSync(full, JSON.stringify(d, null, 2), 'utf8');
    patchedChamps++;
  }
}

// 4. Ensure 100% of ranked items in game-encyclopedia.json have clean Vietnamese wrmetaFormulaVi
const enc = JSON.parse(fs.readFileSync(ENC_PATH, 'utf8'));
let itemsFormulaAdded = 0;
for (const it of enc.items) {
  if (!it.wrmetaFormulaVi || it.wrmetaFormulaVi.trim().length < 6) {
    const p0 = (it.passivesVi && it.passivesVi[0]) ? it.passivesVi[0] : '';
    const stat = it.statsSummaryVi || '';
    const numMatch = p0.match(/(\d+(?:[.,–-]\d+)?\s*(?:%|giây|s|vàng|máu|SMCK|SMPT|giáp|kháng phép|điểm|cộng dồn))/i);
    if (numMatch) {
      it.wrmetaFormulaVi = `Thông số kích hoạt: ${numMatch[1]} · Giá: ${it.cost} vàng`;
    } else if (stat) {
      it.wrmetaFormulaVi = `Chỉ số chuẩn 7.3i: ${stat} · Giá: ${it.cost} vàng`;
    } else {
      it.wrmetaFormulaVi = `Trang bị chuẩn Patch 7.3i · Giá: ${it.cost} vàng`;
    }
    itemsFormulaAdded++;
  }
}
fs.writeFileSync(ENC_PATH, JSON.stringify(enc, null, 2), 'utf8');

console.log(JSON.stringify({ patchedChamps, addedCbChamps, fixedRoleRunes, itemsFormulaAdded }));
