import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ChampionRole, DictionaryData } from '../src/core/types/index.ts';
import type { ChampionDetailFile } from '../src/core/types/champion-detail-file.ts';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.resolve(ROOT_DIR, 'src');
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const SCRIPTS_DIR = path.resolve(ROOT_DIR, 'scripts');

function readJson<T>(relPath: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, relPath), 'utf-8')) as T;
}

function readText(absPath: string): string {
  return fs.readFileSync(absPath, 'utf-8');
}

const SAMPLE_5_CHAMPIONS = ['ahri', 'fiora', 'jinx', 'leesin', 'thresh'] as const;

describe('35 — Đủ 174 Tướng Đa Vai Trò, Bảng Ngọc Chuẩn Màu/Icon & Combo/Mẹo/Mạnh-Yếu Chuẩn WR-Meta (Spec 021)', () => {
  it('C21.1: dictionary.json có >=95 tướng 2 vai trò (Ahri đủ Sát Thủ & Pháp Sư), 6 vai trò khớp wr-meta & ChampionCatalogPage tự reset Đường khi đổi Vai trò', () => {
    const dict = readJson<DictionaryData>('dictionary.json');
    const byId = new Map(dict.champions.map((c) => [c.id, c]));

    const multiRoleCount = dict.champions.filter((c) => c.roles.length >= 2).length;
    expect(multiRoleCount).toBeGreaterThanOrEqual(95);

    // Các cặp đa vai trò trọng yếu
    expect(byId.get('ahri')?.roles).toEqual(expect.arrayContaining(['assassin', 'mage']));
    expect(byId.get('thresh')?.roles).toEqual(expect.arrayContaining(['support', 'tank']));
    expect(byId.get('blitzcrank')?.roles).toEqual(expect.arrayContaining(['support', 'tank']));
    expect(byId.get('leona')?.roles).toEqual(expect.arrayContaining(['support', 'tank']));
    expect(byId.get('lux')?.roles).toEqual(expect.arrayContaining(['mage', 'support']));
    expect(byId.get('seraphine')?.roles).toEqual(expect.arrayContaining(['mage', 'support']));
    expect(byId.get('yasuo')?.roles).toEqual(expect.arrayContaining(['assassin', 'fighter']));
    expect(byId.get('yone')?.roles).toEqual(expect.arrayContaining(['assassin', 'fighter']));
    expect(byId.get('leesin')?.roles).toEqual(expect.arrayContaining(['assassin', 'fighter']));
    expect(byId.get('senna')?.roles).toEqual(expect.arrayContaining(['marksman', 'support']));
    expect(byId.get('corki')?.roles).toEqual(expect.arrayContaining(['mage', 'marksman']));
    expect(byId.get('vayne')?.roles).toEqual(expect.arrayContaining(['assassin', 'marksman']));

    const countRole = (role: ChampionRole) =>
      dict.champions.filter((c) => c.roles.includes(role)).length;
    expect(countRole('assassin')).toBeGreaterThanOrEqual(29);
    expect(countRole('fighter')).toBeGreaterThanOrEqual(45);
    expect(countRole('mage')).toBeGreaterThanOrEqual(60);
    expect(countRole('marksman')).toBeGreaterThanOrEqual(30);
    expect(countRole('support')).toBeGreaterThanOrEqual(38);
    expect(countRole('tank')).toBeGreaterThanOrEqual(35);

    const wmAdapterSrc = readText(path.join(SCRIPTS_DIR, 'sync/adapters/wrmeta-adapter.ts'));
    expect(wmAdapterSrc).toContain('fetchWrMetaRoleDirectory');
    expect(wmAdapterSrc).toContain('reconcileChampionRolesWithWrMeta');

    const catalogSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionCatalogPage.tsx'),
    );
    expect(catalogSrc).toMatch(/setLane\(\s*l\s*\?\?\s*['"]all['"]\s*\)/);
    expect(catalogSrc).toContain('upcomingChampions');
  });

  it('C21.2: upcoming-champions.json có đủ 30 tướng SẮP RA MẮT (tổng 174 tướng khớp 36/55/70/33/43/38), 0 trùng ID, 0 gtimg, 0 chữ Trung & mở xem được ở ChampionDetailPage', () => {
    const upcomingPath = path.join(DATA_DIR, 'upcoming-champions.json');
    expect(fs.existsSync(upcomingPath), 'Thiếu public/data/upcoming-champions.json').toBe(true);

    const raw = readText(upcomingPath);
    expect(/[\u4E00-\u9FFF]/.test(raw), 'upcoming-champions.json dính ký tự Trung Quốc').toBe(false);
    expect(raw, 'upcoming-champions.json dính game.gtimg.cn').not.toContain('game.gtimg.cn');

    const upcoming = JSON.parse(raw) as {
      champions: Array<{
        id: string;
        nameVi: string;
        avatarUrl: string;
        wrmetaUrl: string;
        isComingSoon: boolean;
        roles: ChampionRole[];
        skills: Array<{ slot: string; nameVi: string; iconUrl: string }>;
      }>;
    };
    expect(upcoming.champions).toHaveLength(30);

    const dict = readJson<DictionaryData>('dictionary.json');
    const liveIds = new Set(dict.champions.map((c) => c.id));

    for (const u of upcoming.champions) {
      expect(liveIds.has(u.id), `Trùng ID giữa upcoming và dictionary: ${u.id}`).toBe(false);
      expect(u.isComingSoon).toBe(true);
      expect(u.roles.length).toBeGreaterThanOrEqual(1);
      expect(u.avatarUrl).toMatch(/^https:\/\//);
      expect(u.wrmetaUrl).toMatch(/^https:\/\/wr-meta\.com\/\d+-/);
      expect(u.skills).toHaveLength(5);
    }

    const all = [...dict.champions, ...upcoming.champions];
    expect(all).toHaveLength(174);
    const totalRole = (role: ChampionRole) => all.filter((c) => c.roles.includes(role)).length;
    expect(totalRole('assassin')).toBeGreaterThanOrEqual(36);
    expect(totalRole('fighter')).toBeGreaterThanOrEqual(55);
    expect(totalRole('mage')).toBeGreaterThanOrEqual(70);
    expect(totalRole('marksman')).toBeGreaterThanOrEqual(33);
    expect(totalRole('support')).toBeGreaterThanOrEqual(43);
    expect(totalRole('tank')).toBeGreaterThanOrEqual(38);

    const ctxSrc = readText(path.join(SRC_DIR, 'shared/DataContext.tsx'));
    expect(ctxSrc).toContain('upcoming-champions.json');

    const catalogSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionCatalogPage.tsx'),
    );
    expect(catalogSrc).toContain('SẮP RA MẮT');

    const detailSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionDetailPage.tsx'),
    );
    expect(detailSrc).toContain('upcomingChampion');
  });

  it('C21.3: Bảng Ngọc dùng màu động theo nhánh & 5 icon SVG nhánh thật (RuneTreeIconSvg + getRuneVisualTheme); 100% ngọc trong 5 tệp champions/*.json đủ shortTagVi & mô tả chuẩn 7.3i', () => {
    const iconsSrc = readText(path.join(SRC_DIR, 'shared/WrMetaIcons.tsx'));
    expect(iconsSrc).toContain('RuneTreeIconSvg');
    expect(iconsSrc).toContain('getRuneVisualTheme');
    for (const hex of ['#2bff65', '#ff1c5c', '#ffbc00', '#6093ff', '#47d7ff']) {
      expect(iconsSrc, `WrMetaIcons thiếu màu nhánh ${hex}`).toContain(hex);
    }

    const buildSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionWrMetaBuildSection.tsx'),
    );
    expect(buildSrc).toContain('RuneTreeIconSvg');
    expect(buildSrc).toContain('getRuneVisualTheme');
    // Không còn hardcode màu xanh dương cố định cho toàn bộ Nhánh Chính
    expect(buildSrc).not.toContain("renderRuneRow(keystoneRune, 0, 'border-[#ff1c5c]', 'text-[#ff1c5c]')");

    for (const cid of SAMPLE_5_CHAMPIONS) {
      const detail = readJson<ChampionDetailFile>(`champions/${cid}.json`);
      expect(detail.wrmeta.runes.length).toBe(5);
      for (const rn of detail.wrmeta.runes) {
        expect(
          (rn.shortTagVi ?? '').trim().length,
          `${cid}: Ngọc ${rn.nameVi} (${rn.nameEn}) thiếu shortTagVi`,
        ).toBeGreaterThanOrEqual(4);
        expect(
          (rn.shortDescVi ?? '').trim().length,
          `${cid}: Ngọc ${rn.nameVi} (${rn.nameEn}) thiếu shortDescVi`,
        ).toBeGreaterThanOrEqual(15);
        expect(rn.nameVi, `${cid}: Ngọc Battle Zeal chưa Việt hóa`).not.toBe('Battle Zeal');
      }
    }

    const fiora = readJson<ChampionDetailFile>('champions/fiora.json');
    const suddenImpact = fiora.wrmeta.runes.find((r) => /sudden\s*impact/i.test(r.nameEn));
    expect(suddenImpact).toBeDefined();
    expect(`${suddenImpact!.shortTagVi} ${suddenImpact!.shortDescVi}`).toMatch(/sát thương chuẩn/i);
    expect(suddenImpact!.shortTagVi).not.toMatch(/Xuyên Giáp/i);
  });

  it('C21.4: Combo có Video MP4 + Poster thật, không lặp đôi bước kỹ năng, ô ảnh kỹ năng + kiếm AA; Mẹo Chơi & Mạnh/Yếu chuẩn editorial WR-Meta đầy đủ cho cả 5 tướng', () => {
    const guideSrc = readText(
      path.join(SRC_DIR, 'features/champion-guide/ChampionGameplayGuideSection.tsx'),
    );
    expect(guideSrc).toContain('<video');
    expect(guideSrc).toContain('https://wr-meta.com/uploads/aa.png');
    expect(guideSrc).toContain('LỜI KHUYÊN CHIẾN THUẬT');
    expect(guideSrc).toContain('HƯỚNG DẪN');
    expect(guideSrc).toContain('PHÂN TÍCH KÈO ĐẤU');
    expect(guideSrc).toContain('LỢI THẾ');
    expect(guideSrc).toContain('RỦI RO');
    expect(guideSrc).toContain('<details');
    expect(guideSrc).not.toMatch(/0%\s*AI/i);

    for (const cid of SAMPLE_5_CHAMPIONS) {
      const raw = readText(path.join(DATA_DIR, `champions/${cid}.json`));
      expect(/[\u4E00-\u9FFF]/.test(raw), `${cid}.json dính chữ Trung Quốc`).toBe(false);
      expect(raw, `${cid}.json dính game.gtimg.cn`).not.toContain('game.gtimg.cn');

      const detail = JSON.parse(raw) as ChampionDetailFile;
      const wm = detail.wrmeta;

      expect(wm.combos?.length ?? 0, `${cid} thiếu combos`).toBeGreaterThanOrEqual(1);
      const cb = wm.combos![0];
      expect(cb.videoUrl, `${cid} thiếu videoUrl combo`).toMatch(/^https:\/\/wr-meta\.com\/.+\.mp4$/i);
      expect(cb.posterUrl, `${cid} thiếu posterUrl combo`).toMatch(/^https:\/\/wr-meta\.com\/.+/i);
      // Không được lặp đôi liên tiếp phím kỹ năng (vd E>E, R>R, W>W, Q>Q) do lỗi parser
      for (let i = 1; i < cb.steps.length; i++) {
        const prev = cb.steps[i - 1].toUpperCase();
        const cur = cb.steps[i].toUpperCase();
        if (['Q', 'W', 'E', 'R'].includes(cur)) {
          expect(
            prev === cur,
            `${cid} bị lặp đôi bước kỹ năng ${prev}->${cur} trong [${cb.steps.join('>')}]`,
          ).toBe(false);
        }
      }

      expect(wm.tipsSections?.length ?? 0, `${cid} thiếu tipsSections`).toBeGreaterThanOrEqual(2);
      expect(wm.strengthsVi?.length ?? 0, `${cid} thiếu strengthsVi`).toBeGreaterThanOrEqual(2);
      expect(wm.weaknessesVi?.length ?? 0, `${cid} thiếu weaknessesVi`).toBeGreaterThanOrEqual(2);
    }
  });
});
