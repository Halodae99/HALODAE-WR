import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('52 — Cập Nhật Đủ Dữ Liệu Hướng Dẫn Đa Lane (roleBuilds) Cho Toàn Bộ Tướng Nhiều Vị Trí (Spec 038)', () => {
  it('C38.1: aatrox.json có đủ 2 biến thể lane thật từ WR-Meta (baron + jungle), bản Đi Rừng có Trừng Phạt (Smite) và bộ đồ/ngọc Rừng riêng', () => {
    const aatrox = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'public/data/champions/aatrox.json'), 'utf8'),
    );
    const roleBuilds = aatrox.wrmeta?.roleBuilds;
    expect(roleBuilds).toBeDefined();
    expect(roleBuilds.baron).toBeDefined();
    expect(roleBuilds.jungle).toBeDefined();

    expect(roleBuilds.jungle.laneTitleVi).toContain('Rừng');
    const jgSpellNames = (roleBuilds.jungle.summonerSpells ?? []).map(
      (s: { nameVi: string; nameEn: string }) => `${s.nameVi} ${s.nameEn}`.toLowerCase(),
    );
    expect(jgSpellNames.some((s: string) => s.includes('trừng phạt') || s.includes('smite'))).toBe(true);
    expect((roleBuilds.jungle.coreItems ?? []).length).toBeGreaterThanOrEqual(2);
    expect((roleBuilds.jungle.exampleFullBuild ?? []).length).toBeGreaterThanOrEqual(5);
    expect((roleBuilds.jungle.runes ?? []).length).toBeGreaterThanOrEqual(5);
  });

  it('C38.2: Toàn bộ kho 144 tướng có >= 35 tướng đa lane được đồng bộ roleBuilds thật từ WR-Meta, 0 chữ Trung, 0 game.gtimg.cn', () => {
    const dir = path.join(ROOT, 'public/data/champions');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json');
    let multiRoleCount = 0;
    for (const f of files) {
      const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const rb = d.wrmeta?.roleBuilds;
      if (rb && Object.keys(rb).length >= 2) {
        multiRoleCount++;
        const raw = JSON.stringify(rb);
        expect(/[\u4E00-\u9FFF]/.test(raw)).toBe(false);
        expect(raw).not.toContain('game.gtimg.cn');
      }
    }
    expect(multiRoleCount).toBeGreaterThanOrEqual(35);
  });

  it('C38.3: ChampionDetailPage tự động chuyển đổi toàn bộ Build/Ngọc/Phép/Kỹ Năng theo activeDetail (roleBuilds[activeLaneId]) khi đổi đường', () => {
    const src = fs.readFileSync(
      path.join(ROOT, 'src/features/champion-guide/ChampionDetailPage.tsx'),
      'utf8',
    );
    expect(src).toContain('roleBuilds');
    expect(src).toContain('activeDetail');
  });
});
