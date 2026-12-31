import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containsChineseCharacters } from '../src/core/search/index.ts';
import type { DictionaryData } from '../src/core/types/index.ts';
import type { GameEncyclopediaData } from '../src/core/types/encyclopedia.ts';

const ROOT_DIR = process.cwd();
const SRC_DIR = path.resolve(ROOT_DIR, 'src');
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');

function readSrc(relPath: string): string {
  return fs.readFileSync(path.join(SRC_DIR, relPath), 'utf-8');
}

describe('32 — Đồng Bộ WR-Meta Tactical Dark HUD Toàn Trang Web, Tinh Chỉnh Cuối Ahri & Xóa Sạch Ảnh Trống gtimg (Spec 018)', () => {
  it('C18.1: Khung Global Shell chuẩn wr-meta.com (Sidebar dọc + đường ray neon + Breadcrumb Topbar + route /trong-tran)', () => {
    const layoutSrc = readSrc('shared/Layout.tsx');
    const appSrc = readSrc('App.tsx');
    const cssSrc = readSrc('index.css');
    const avatarSrc = readSrc('shared/ChampionAvatar.tsx');

    // Sidebar dọc cố định + đường ray neon phát sáng + phân nhóm điều hướng
    expect(layoutSrc).toContain('<aside');
    expect(layoutSrc).toContain('wrm2-sidebar-rail');
    expect(layoutSrc).toContain('KHÁM PHÁ');
    expect(layoutSrc).toContain('XẾP HẠNG');
    expect(layoutSrc).toContain('useLocation');
    // Giữ tương thích tests/30 + áp dụng token chuẩn WR-Meta
    expect(layoutSrc).toContain('#0a0e13');
    expect(layoutSrc).toContain('#34f5a1');
    expect(layoutSrc).toContain('#0c0f10');
    expect(layoutSrc).toContain('#1cfb8c');

    // Route /trong-tran không bị trắng trang
    expect(appSrc).toContain('path="/trong-tran"');

    // Token CSS mới cho đường ray dọc neon, huy hiệu Tier lục giác & thanh tab neon
    expect(cssSrc).toContain('.wrm2-sidebar-rail');
    expect(cssSrc).toContain('.wrm2-hex-badge');
    expect(cssSrc).toContain('.wrm2-tab-rail');

    // ChampionAvatar dùng khung vuông góc sắc nét WR-Meta
    expect(avatarSrc).not.toContain('rounded-xl');
    expect(avatarSrc).not.toContain('bg-slate-800');
  });

  it('C18.2: 5 điểm tinh chỉnh cuối trên trang chi tiết tướng (Splash Art sáng rõ, tiêu đề 1 dòng #1cfb8c, Tier lục giác, tab rail neon, căn đỉnh hàng Build)', () => {
    const detailSrc = readSrc('features/champion-guide/ChampionDetailPage.tsx');
    const buildSrc = readSrc('features/champion-guide/ChampionWrMetaBuildSection.tsx');

    // Huy hiệu Hạng lục giác + đường neon thanh tab + tiêu đề 1 dòng không thừa " & CÁCH CHƠI"
    expect(detailSrc).toContain('wrm2-hex-badge');
    expect(detailSrc).toContain('wrm2-tab-rail');
    expect(detailSrc).not.toContain('HƯỚNG DẪN LÊN ĐỒ & CÁCH CHƠI');
    expect(detailSrc).toMatch(/opacity-(?:45|50|55|60)/);

    // Hàng Build 4 nhóm dùng items-start để nhãn 2 dòng (Giày Năng Lượng) thẳng hàng tuyệt đối
    expect(buildSrc).toContain('items-start');
  });

  it('C18.3: 0 URL game.gtimg.cn trong dictionary.json (144 tướng + 62 đồ) & 0 URL game.gtimg.cn trên 100% đồ Xếp Hạng + 11 Phép + 55 Ngọc của game-encyclopedia.json', () => {
    const dictRaw = fs.readFileSync(path.join(DATA_DIR, 'dictionary.json'), 'utf-8');
    const encRaw = fs.readFileSync(path.join(DATA_DIR, 'game-encyclopedia.json'), 'utf-8');
    expect(containsChineseCharacters(dictRaw)).toBe(false);
    expect(containsChineseCharacters(encRaw)).toBe(false);

    const dict = JSON.parse(dictRaw) as DictionaryData;
    const enc = JSON.parse(encRaw) as GameEncyclopediaData;

    expect(dict.champions.length).toBeGreaterThanOrEqual(144);
    for (const c of dict.champions) {
      expect(c.avatarUrl, `Tướng ${c.id} thiếu avatarUrl HTTPS`).toMatch(/^https:\/\//);
      expect(c.avatarUrl, `Tướng ${c.id} vẫn trỏ game.gtimg.cn`).not.toContain('game.gtimg.cn');
    }

    expect(dict.items.length).toBeGreaterThanOrEqual(60);
    for (const it of dict.items) {
      expect(it.iconUrl ?? '', `Đồ ${it.id} thiếu iconUrl HTTPS`).toMatch(/^https:\/\//);
      expect(it.iconUrl ?? '', `Đồ ${it.id} vẫn trỏ game.gtimg.cn`).not.toContain('game.gtimg.cn');
    }

    const rankedItems = enc.items.filter(
      (i) => Array.isArray(i.gameModes) && i.gameModes.includes('ranked'),
    );
    expect(rankedItems.length).toBeGreaterThanOrEqual(160);
    for (const it of rankedItems) {
      expect(it.iconUrl, `Đồ Xếp Hạng ${it.itemId} thiếu iconUrl HTTPS`).toMatch(/^https:\/\//);
      expect(it.iconUrl, `Đồ Xếp Hạng ${it.itemId} vẫn trỏ game.gtimg.cn`).not.toContain('game.gtimg.cn');
    }

    expect(enc.spells.length).toBeGreaterThanOrEqual(11);
    for (const sp of enc.spells) {
      expect(sp.iconUrl, `Phép ${sp.id} thiếu iconUrl HTTPS`).toMatch(/^https:\/\//);
      expect(sp.iconUrl, `Phép ${sp.id} vẫn trỏ game.gtimg.cn`).not.toContain('game.gtimg.cn');
    }

    expect(enc.runes.length).toBeGreaterThanOrEqual(55);
    for (const r of enc.runes) {
      expect(r.iconUrl, `Ngọc ${r.id} thiếu iconUrl HTTPS`).toMatch(/^https:\/\//);
      expect(r.iconUrl, `Ngọc ${r.id} vẫn trỏ game.gtimg.cn`).not.toContain('game.gtimg.cn');
    }

    // Adapter ảnh sạch được tích hợp bền vững vào pipeline đồng bộ
    const adapterPath = path.resolve(ROOT_DIR, 'scripts/sync/adapters/wrmeta-media-catalog.ts');
    expect(fs.existsSync(adapterPath)).toBe(true);
    const runSyncSrc = fs.readFileSync(path.resolve(ROOT_DIR, 'scripts/sync/run-sync.ts'), 'utf-8');
    expect(runSyncSrc).toContain('wrmeta-media-catalog');
  });

  it('C18.4 & C18.5: Toàn bộ 100% trang web & panel (17 tệp UI) sạch lớp navy/bo tròn cũ (0 bg-slate-900/950/800, 0 bg-indigo-500/600, 0 rounded-2xl/3xl, 0 "0% AI") và dùng chuẩn WR-Meta HUD', () => {
    const allActiveUiFiles = [
      'App.tsx',
      'shared/Layout.tsx',
      'shared/ChampionAvatar.tsx',
      'features/match-assistant/MatchAssistantPage.tsx',
      'features/match-assistant/ScreenshotScannerPanel.tsx',
      'features/match-assistant/TacticalSimulatorPanel.tsx',
      'features/match-assistant/StaticScorecardView.tsx',
      'features/match-assistant/ScorecardCharts.tsx',
      'features/match-assistant/BattleArena2D.tsx',
      'features/match-assistant/BattleArena3D.tsx',
      'features/match-assistant/EquippedItemTile.tsx',
      'features/match-assistant/PostMatchFeedbackBox.tsx',
      'features/meta-lab/MetaLabPage.tsx',
      'features/champion-guide/ChampionCatalogPage.tsx',
      'features/encyclopedia/EncyclopediaPage.tsx',
      'features/fun-random/FunRandomPage.tsx',
      'features/sync-center/SyncCenterPage.tsx',
    ];

    const forbiddenLegacyRe =
      /\b(?:bg-slate-950|bg-slate-900|bg-slate-800|bg-indigo-600|bg-indigo-500|rounded-2xl|rounded-3xl)\b/;

    for (const rel of allActiveUiFiles) {
      const src = readSrc(rel);
      expect(src, `${rel} vẫn còn chuỗi "0% AI"`).not.toMatch(/0%\s*AI/i);
      const match = src.match(forbiddenLegacyRe);
      expect(
        match,
        `${rel} vẫn còn class giao diện cũ (${match?.[0] ?? ''}) — phải chuyển sang WR-Meta Tactical Dark HUD`,
      ).toBeNull();
    }

    // Toàn bộ 6 trang chính phải có header lưới kỹ thuật 24px (.wrm2-grid-header) & bảng màu WR-Meta
    const topLevelPages = [
      'features/match-assistant/MatchAssistantPage.tsx',
      'features/meta-lab/MetaLabPage.tsx',
      'features/champion-guide/ChampionCatalogPage.tsx',
      'features/encyclopedia/EncyclopediaPage.tsx',
      'features/fun-random/FunRandomPage.tsx',
      'features/sync-center/SyncCenterPage.tsx',
    ];
    for (const rel of topLevelPages) {
      const src = readSrc(rel);
      expect(src, `${rel} thiếu header lưới kỹ thuật .wrm2-grid-header`).toContain('wrm2-grid-header');
      expect(src, `${rel} thiếu bề mặt WR-Meta (#0e1214 / #12181b / --wrm2-panel)`).toMatch(
        /#0e1214|#12181b|--wrm2-panel/i,
      );
      expect(src, `${rel} thiếu điểm nhấn neon WR-Meta (#1cfb8c / --wrm2-mint)`).toMatch(
        /#1cfb8c|--wrm2-mint/i,
      );
    }
  });
});
