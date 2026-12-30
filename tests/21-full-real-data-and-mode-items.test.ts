import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type {
  BuildsWrMetaData,
  MechanicsWikiData,
  QuickGuidesData,
} from '../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../src/core/types/encyclopedia.ts';
import type { ItemFingerprintsData } from '../src/core/types/scanner.ts';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import { cleanRiotSkillTextVi } from '../src/core/guide-engine/index.ts';
import { filterItemFingerprintsByMode } from '../src/core/scanner-engine/item-matcher.ts';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');

function readDataJson<T>(filename: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), 'utf-8')) as T;
}

describe('21 — Dữ Liệu Thật 144/144 Tướng (Không Chung Chung) & Phân Tách Đồ Xếp Hạng vs ARAM / AAA ARAM (Spec 007)', () => {
  it('S7.1, A1 & E6: Bách Khoa tách chuẩn Chế độ Xếp Hạng (sạch 100%) và Chế độ ARAM / AAA ARAM (đủ đồ độc quyền 34xx & giày nâng cấp, 0 chữ Trung)', () => {
    const enc = readDataJson<GameEncyclopediaData>('game-encyclopedia.json');
    expect(enc.items.length).toBeGreaterThanOrEqual(220);

    for (const item of enc.items) {
      expect(Array.isArray(item.gameModes)).toBe(true);
      expect(item.gameModes.length).toBeGreaterThanOrEqual(1);
      expect(containsChineseCharacters(item.nameVi)).toBe(false);
      expect(containsChineseCharacters(item.statsSummaryVi)).toBe(false);
      for (const p of item.passivesVi) {
        expect(containsChineseCharacters(p)).toBe(false);
      }
    }

    const rankedItems = enc.items.filter((i) => i.gameModes.includes('ranked'));
    const aramOnlyItems = enc.items.filter(
      (i) => i.aramExclusive === true && !i.gameModes.includes('ranked'),
    );

    // Chế độ Xếp Hạng phải có đồ Rank chuẩn và TUYỆT ĐỐI không lẫn đồ độc quyền ARAM / Giày nâng cấp
    const rankedIds = new Set(rankedItems.map((i) => i.itemId));
    expect(rankedIds.has('ludens-echo')).toBe(true);
    expect(rankedIds.has('trinity-force')).toBe(true);
    expect(rankedIds.has('boots-of-mana')).toBe(true);
    expect(rankedIds.has('boots-plated-steelcaps')).toBe(true);
    expect(rankedIds.has('boots-gunmetal')).toBe(false);
    expect(rankedIds.has('spectral-cutlass')).toBe(false);
    expect(rankedIds.has('tycoons-plate')).toBe(false);
    expect(rankedIds.has('hysteria-blade')).toBe(false);
    expect(rankedItems.some((i) => i.aramExclusive === true)).toBe(false);

    // Chế độ ARAM / AAA ARAM phải có đầy đủ nhóm độc quyền (>= 45 món gồm 7 giày nâng cấp + 27xx-29xx + 34xx)
    expect(aramOnlyItems.length).toBeGreaterThanOrEqual(45);
    const aramOnlyIds = new Set(aramOnlyItems.map((i) => i.itemId));
    expect(aramOnlyIds.has('boots-gunmetal')).toBe(true);
    expect(aramOnlyIds.has('spectral-cutlass')).toBe(true);
    expect(aramOnlyIds.has('demon-kings-crown')).toBe(true);
  });

  it('A2 & E8: filterItemFingerprintsByMode mặc định chỉ giữ đồ Xếp Hạng cho Quét Ảnh và mở đồ ARAM khi bật chế độ ARAM', () => {
    const fpData = readDataJson<ItemFingerprintsData>('item-fingerprints.json');
    expect(fpData.items.length).toBeGreaterThanOrEqual(220);
    for (const fp of fpData.items) {
      expect(containsChineseCharacters(fp.nameVi)).toBe(false);
      expect(Array.isArray(fp.gameModes) && fp.gameModes.length > 0).toBe(true);
    }

    const rankedFps = filterItemFingerprintsByMode(fpData.items, 'ranked');
    const aramFps = filterItemFingerprintsByMode(fpData.items, 'aram');

    expect(rankedFps.length).toBeGreaterThanOrEqual(140);
    expect(rankedFps.some((fp) => fp.aramExclusive === true)).toBe(false);
    expect(rankedFps.some((fp) => fp.itemId === 'boots-gunmetal')).toBe(false);
    expect(aramFps.length).toBeGreaterThan(rankedFps.length);
    expect(aramFps.some((fp) => fp.itemId === 'demon-kings-crown')).toBe(true);
  });

  it('S7.2, E4 & E5: builds-wrmeta.json cào thật toàn bộ tướng kèm kèo khắc chế thực tế, không tự khắc chế & không xung đột', () => {
    const buildsData = readDataJson<BuildsWrMetaData>('builds-wrmeta.json');
    const entries = Object.values(buildsData.builds);
    expect(entries.length).toBeGreaterThanOrEqual(140);

    const withRealMatchups = entries.filter(
      (b) => b.strongAgainstIds.length > 0 || b.weakAgainstIds.length > 0,
    );
    expect(withRealMatchups.length).toBeGreaterThanOrEqual(110);

    for (const b of entries) {
      expect(b.strongAgainstIds).not.toContain(b.championId);
      expect(b.weakAgainstIds).not.toContain(b.championId);
      const strongSet = new Set(b.strongAgainstIds);
      for (const w of b.weakAgainstIds) {
        expect(strongSet.has(w)).toBe(false);
      }
    }
  });

  it('S7.3 & E1: mechanics-wiki.json phủ thật 144 tướng với chỉ số gốc đa dạng và lịch sử bản vá thực tế (không giới hạn 16 tướng)', () => {
    const mech = readDataJson<MechanicsWikiData>('mechanics-wiki.json');
    const list = Object.values(mech.champions);
    expect(list.length).toBe(144);

    const withRealPatch = list.filter(
      (c) =>
        c.patchHistory.length > 0 &&
        !c.patchHistory[0].summaryVi.includes('Đang theo dõi cân bằng mới nhất'),
    );
    expect(withRealPatch.length).toBeGreaterThanOrEqual(110);

    // Chỉ số gốc thật không thể chỉ quanh quẩn 3 mẫu mặc định 570/600/650
    const uniqueHp = new Set(list.map((c) => c.baseStats.hp));
    expect(uniqueHp.size).toBeGreaterThanOrEqual(20);
  });

  it('S7.3, E1 & E2: cleanRiotSkillTextVi làm sạch HTML/placeholder và toàn bộ 144/144 tướng trong quick-guides.json không còn mô tả kỹ năng chung chung', () => {
    expect(
      cleanRiotSkillTextVi(
        'Ahri phóng <magicDamage>Quả Cầu</magicDamage><br>gây {{ e1 }} sát thương @TotalDamage@.',
      ),
    ).toBe('Ahri phóng Quả Cầu gây sát thương.');

    const guidesData = readDataJson<QuickGuidesData>('quick-guides.json');
    const guides = Object.values(guidesData.guides);
    expect(guides.length).toBe(144);

    const BANNED_GENERIC_PHRASES = [
      'Kỹ năng gây sát thương và dọn lính chủ lực',
      'Kích hoạt hiệu ứng đặc trưng giúp',
      'Chiêu thức tạo đột biến lớn nhất của tướng — hãy giữ cho pha dồn sát thương',
      'Giúp giảm sát thương nhận vào, tạo lợi thế trụ đường và băng xả',
      'Hỗ trợ tăng cường nhịp đánh, phòng thủ hoặc tạo khoảng trống',
      'Kỹ năng khống chế quan trọng để giữ chân mục tiêu hoặc ngắt chiêu',
    ];

    for (const g of guides) {
      expect(g.skills.length).toBe(5);
      expect(g.combos.length).toBeGreaterThanOrEqual(2);
      expect(g.commonMistakesVi.length).toBeGreaterThanOrEqual(2);
      expect(containsChineseCharacters(g.summaryVi)).toBe(false);

      for (const sk of g.skills) {
        expect(sk.iconUrl).toBeTruthy();
        expect(sk.plainSummaryVi.length).toBeGreaterThanOrEqual(20);
        expect(containsChineseCharacters(sk.nameVi)).toBe(false);
        expect(containsChineseCharacters(sk.plainSummaryVi)).toBe(false);
        expect(['Chiêu 1', 'Chiêu 2', 'Chiêu 3', 'Chiêu cuối']).not.toContain(sk.nameVi);
        expect(sk.plainSummaryVi).not.toMatch(/<[^>]+>|\{\{[^}]+\}\}/);
        for (const phrase of BANNED_GENERIC_PHRASES) {
          expect(sk.plainSummaryVi).not.toContain(phrase);
        }
      }
    }

    // E1: Tướng độc quyền Tốc Chiến (Norra) phải có đủ mô tả 5 chiêu tiếng Việt thật
    const norra = guidesData.guides.norra;
    expect(norra).toBeDefined();
    expect(norra.skills.length).toBe(5);
    expect(norra.skills.every((s) => s.plainSummaryVi.length >= 25)).toBe(true);
  });
});
