import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const AHRI_PATH = path.resolve(ROOT_DIR, 'public/data/champions/ahri.json');
const SRC_DIR = path.resolve(ROOT_DIR, 'src');

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_DIR, relPath), 'utf-8');
}

function readAhri(): ChampionDetailFile {
  return JSON.parse(fs.readFileSync(AHRI_PATH, 'utf-8')) as ChampionDetailFile;
}

describe('31 — Vá Triệt Để 7 Lỗi Trực Quan Bản Live & Khớp Pixel Tactical Dark HUD WR-Meta (Spec 017)', () => {
  it('V1: ahri.json sạch 100% URL game.gtimg.cn (hết vĩnh viễn lỗi ERR_BLOCKED_BY_ORB), toàn bộ 5 kỹ năng, trang bị, ngọc, đồ khắc chế & chân dung kèo dùng ảnh wr-meta.com', () => {
    const raw = fs.readFileSync(AHRI_PATH, 'utf-8');
    expect(containsChineseCharacters(raw)).toBe(false);
    expect(raw, 'ahri.json vẫn còn URL ảnh game.gtimg.cn bị chặn ORB').not.toContain(
      'game.gtimg.cn',
    );

    const ahri = readAhri();
    const wm = ahri.wrmeta;

    for (const ab of wm.abilities) {
      expect(ab.iconUrl, `Kỹ năng ${ab.keyLabel} phải dùng ảnh wr-meta.com`).toMatch(
        /^https:\/\/wr-meta\.com\//i,
      );
    }
    for (const sp of wm.summonerSpells) {
      expect(sp.iconUrl, `Phép ${sp.nameVi} phải dùng ảnh wr-meta.com`).toMatch(
        /^https:\/\/wr-meta\.com\//i,
      );
    }
    for (const it of [
      ...wm.startItems,
      ...wm.coreItems,
      ...wm.boots,
      ...wm.exampleFullBuild,
      ...wm.exampleFullBuild.flatMap((x) => x.alternatives ?? []),
    ]) {
      expect(it.iconUrl, `Trang bị ${it.nameVi} phải dùng ảnh wr-meta.com`).toMatch(
        /^https:\/\/wr-meta\.com\//i,
      );
    }
    for (const rn of [...wm.runes, ...wm.runes.flatMap((r) => r.alternatives ?? [])]) {
      expect(rn.iconUrl, `Ngọc ${rn.nameVi} phải dùng ảnh wr-meta.com`).toMatch(
        /^https:\/\/wr-meta\.com\//i,
      );
    }
    for (const grp of wm.counterItemGroups) {
      for (const it of grp.items) {
        expect(it.iconUrl, `Đồ khắc chế ${it.nameVi} phải dùng ảnh wr-meta.com`).toMatch(
          /^https:\/\/wr-meta\.com\//i,
        );
      }
    }

    const avatarMap = wm.matchupAvatarMap ?? {};
    const avatarKeys = Object.keys(avatarMap);
    expect(avatarKeys.length).toBeGreaterThanOrEqual(20);
    for (const k of avatarKeys) {
      expect(avatarMap[k], `Ảnh chân dung kèo ${k} phải dùng wr-meta.com`).toMatch(
        /^https:\/\/wr-meta\.com\//i,
      );
    }
  });

  it('V3: Hero Header Ahri đủ 6 chỉ số Meta thật từ WR-Meta, đủ 2 vai trò Sát Thủ + Pháp Sư, và bấm 5 kỹ năng trên Hero mở hộp xem nhanh tại chỗ', () => {
    const ahri = readAhri();
    const wm = ahri.wrmeta;

    expect(wm.heroRolesVi).toBeDefined();
    expect(wm.heroRolesVi).toContain('Sát Thủ');
    expect(wm.heroRolesVi).toContain('Pháp Sư');

    expect(wm.heroMetaStats).toBeDefined();
    expect((wm.heroMetaStats?.tier ?? '').trim().length).toBeGreaterThanOrEqual(1);
    expect(wm.heroMetaStats?.winRateText ?? '').toMatch(/%/);
    expect(wm.heroMetaStats?.pickRateText ?? '').toMatch(/%/);
    expect(wm.heroMetaStats?.banRateText ?? '').toMatch(/%/);
    expect((wm.heroMetaStats?.trendText ?? '').trim().length).toBeGreaterThanOrEqual(1);
    expect((wm.heroMetaStats?.championScoreText ?? '').trim().length).toBeGreaterThanOrEqual(1);

    const detailSrc = readSrc('features/champion-guide/ChampionDetailPage.tsx');
    expect(detailSrc).toContain('heroMetaStats');
    expect(detailSrc).toContain('heroRolesVi');
    expect(detailSrc).toContain('heroQuickSkillIdx');
  });

  it('V2, V4, V5, V6 & V7: Hết vỡ hàng Cốt Lõi, có InlineEntityText icon đồ/ngọc trong TIPS, bảng nâng chiêu 5 hàng viền màu riêng từng phím, DNA 2 cột song song & hệ token CSS --wrm2-*', () => {
    const cssSrc = readSrc('index.css');
    expect(cssSrc).toContain('--wrm2-canvas');
    expect(cssSrc).toContain('#0c0f10');
    expect(cssSrc).toContain('#1cfb8c');
    expect(cssSrc).toContain('.wrm2-grid-header');

    const inlineEntityPath = path.join(SRC_DIR, 'shared/InlineEntityText.tsx');
    expect(fs.existsSync(inlineEntityPath), 'Thiếu src/shared/InlineEntityText.tsx').toBe(true);

    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');
    const counterSrc = readSrc('features/champion-guide/ChampionCounterAndSynergySection.tsx');

    // V2: Không chia đều lg:grid-cols-4 cho cụm 4 khối trang bị (gây rớt dòng Cốt Lõi)
    expect(buildSrc).not.toContain('grid gap-4 lg:grid-cols-4');
    // V4: Có icon đồ/ngọc nội tuyến trong TIPS
    expect(buildSrc).toContain('InlineEntityText');
    // V5: Bảng nâng chiêu đủ hàng Nội tại 'P' và viền màu riêng từng phím Q/W/E/R
    expect(buildSrc).toContain('#ffbc00');
    expect(buildSrc).toContain('#60f0ff');
    expect(buildSrc).toContain('#2bff65');
    expect(buildSrc).toContain('#ff1c5c');
    // V6: DNA & Hồ Sơ Lối Chơi 2 cột song song có điểm /100
    expect(buildSrc).toContain('/100');
    expect(buildSrc).toContain('wrm2-grid-header');
    // V1 trên UI: Ưu tiên ảnh wr-meta.com (item.iconUrl) trước dictIt (game.gtimg.cn)
    expect(buildSrc).not.toContain('dictIt?.iconUrl || item.iconUrl');
    expect(counterSrc).not.toContain('dictIt?.iconUrl || encIt?.iconUrl || it.iconUrl');
    expect(counterSrc).toContain('matchupAvatarMap');
  });
});
