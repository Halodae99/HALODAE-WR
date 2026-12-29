import { describe, expect, it } from 'vitest';
import { rollRandomBuild } from '../src/core/random-engine/index.ts';
import { FIXTURE_DICTIONARY } from './fixtures.ts';

function createSeededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('07 — Góc Giải Trí Random 2 Chế Độ: Tấu Hài 100% & Độc Lạ Chơi Được (M4, E1-E3)', () => {
  it('chế độ Tấu hài 100% luôn sinh đủ bộ hợp lệ cơ bản (không trùng đồ, không trùng phép, đủ nhánh ngọc)', () => {
    const rng = createSeededRng(42);
    for (let i = 0; i < 20; i++) {
      const res = rollRandomBuild({
        dictionary: FIXTURE_DICTIONARY,
        mode: 'fun',
        rng,
      });

      expect(res.spells[0].id).not.toBe(res.spells[1].id);
      expect(res.keystone.slot).toBe('keystone');
      expect(res.primaryRunes.map((r) => r.slot)).toEqual(['primary_1', 'primary_2', 'primary_3']);
      const primaryTree = res.primaryRunes[0].tree;
      expect(res.primaryRunes.every((r) => r.tree === primaryTree)).toBe(true);
      expect(res.secondaryRune.tree).not.toBe(primaryTree);
      expect(res.secondaryRune.slot).not.toBe('keystone');
      expect(res.boots.category).toBe('boots');
      expect(res.enchant.category).toBe('enchant');
      expect(new Set(res.items.map((it) => it.id)).size).toBe(5);
    }
  });

  it('chế độ Độc lạ chơi được: 50 lần quay 0 trùng nội tại duy nhất, Đi Rừng luôn có Trừng Phạt, không ra đồ thuần năng lượng cho tướng không dùng mana', () => {
    const rng = createSeededRng(99);
    for (let i = 0; i < 50; i++) {
      const res = rollRandomBuild({
        dictionary: FIXTURE_DICTIONARY,
        mode: 'playable',
        rng,
      });

      const passiveGroups = res.items.flatMap((it) => it.uniquePassiveGroups);
      expect(new Set(passiveGroups).size).toBe(passiveGroups.length);

      if (res.lane === 'jungle') {
        expect(res.spells.some((s) => s.isSmite)).toBe(true);
      }

      if (!res.champion.usesMana) {
        expect(res.items.some((it) => it.grantsManaOnly)).toBe(false);
      }
    }
  });

  it('khóa món đồ có nội tại duy nhất ở chế độ Độc lạ chơi được: các ô còn lại không bao giờ quay trúng món cùng nhóm nội tại (E2)', () => {
    const rng = createSeededRng(123);
    const base = rollRandomBuild({ dictionary: FIXTURE_DICTIONARY, mode: 'playable', rng });
    const mortalReminder = FIXTURE_DICTIONARY.items.find((i) => i.id === 'mortal-reminder')!;
    const seededPrev = {
      ...base,
      items: [mortalReminder, base.items[1], base.items[2], base.items[3], base.items[4]] as typeof base.items,
    };

    for (let i = 0; i < 25; i++) {
      const rerolled = rollRandomBuild({
        dictionary: FIXTURE_DICTIONARY,
        mode: 'playable',
        previous: seededPrev,
        locks: {
          champion: true,
          itemSlots: [true, false, false, false, false],
        },
        rng,
      });

      expect(rerolled.champion.id).toBe(seededPrev.champion.id);
      expect(rerolled.items[0].id).toBe('mortal-reminder');
      const passiveGroups = rerolled.items.flatMap((it) => it.uniquePassiveGroups);
      expect(new Set(passiveGroups).size).toBe(passiveGroups.length);
    }
  });

  it('khóa tất cả thành phần (E1) giữ nguyên toàn bộ kết quả cũ và trả thông báo tiếng Việt', () => {
    const rng = createSeededRng(7);
    const prev = rollRandomBuild({ dictionary: FIXTURE_DICTIONARY, mode: 'fun', rng });
    const next = rollRandomBuild({
      dictionary: FIXTURE_DICTIONARY,
      mode: 'fun',
      previous: prev,
      locks: {
        champion: true,
        lane: true,
        spells: true,
        runes: true,
        boots: true,
        enchant: true,
        itemSlots: [true, true, true, true, true],
      },
      rng,
    });

    expect(next.champion.id).toBe(prev.champion.id);
    expect(next.items.map((i) => i.id)).toEqual(prev.items.map((i) => i.id));
    expect(next.allLockedNoticeVi).toBeTruthy();
  });

  it('Đi Rừng nhưng người dùng tự khóa 2 phép không có Trừng Phạt (E3): tôn trọng khóa tay và trả cảnh báo nhẹ', () => {
    const rng = createSeededRng(77);
    const prev = rollRandomBuild({ dictionary: FIXTURE_DICTIONARY, mode: 'fun', rng });
    const flash = FIXTURE_DICTIONARY.spells.find((s) => s.id === 'flash')!;
    const ignite = FIXTURE_DICTIONARY.spells.find((s) => s.id === 'ignite')!;
    const customPrev = { ...prev, lane: 'jungle' as const, spells: [flash, ignite] as [typeof flash, typeof ignite] };

    const res = rollRandomBuild({
      dictionary: FIXTURE_DICTIONARY,
      mode: 'playable',
      previous: customPrev,
      locks: { lane: true, spells: true },
      rng,
    });

    expect(res.lane).toBe('jungle');
    expect(res.spells.map((s) => s.id)).toEqual(['flash', 'ignite']);
    expect(res.warningsVi.some((w) => w.includes('Trừng Phạt'))).toBe(true);
  });
});
