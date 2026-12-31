import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { BuildsWrMetaData, DictionaryData, MetaCnData } from '../src/core/types/index.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'public/data');
const SCRIPTS_DIR = path.resolve(ROOT_DIR, 'scripts');

const PURE_DRAGON_ADCS = [
  'ashe',
  'caitlyn',
  'draven',
  'ezreal',
  'jhin',
  'jinx',
  'kaisa',
  'kogmaw',
  'lucian',
  'missfortune',
  'samira',
  'sivir',
  'smolder',
  'tristana',
  'twitch',
  'varus',
  'xayah',
  'yunara',
  'zeri',
] as const;

const FLEX_DRAGON_ADCS = {
  kalista: ['dragon', 'baron'],
  vayne: ['dragon', 'baron'],
  corki: ['dragon', 'mid'],
  senna: ['support', 'dragon'],
} as const;

const PRIMARY_DRAGON_BUILDS = [...PURE_DRAGON_ADCS, 'corki', 'kalista', 'vayne'] as const;

function readJson<T>(fileName: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, fileName), 'utf-8')) as T;
}

describe('34 — Sửa Sạch 23 Tướng AD Về Đường Rồng & Giữ Đủ 5 Bậc Rank Meta (Spec 020)', () => {
  it('C20.1: cn-adapter.ts dịch đủ 射手/双人路/下路 -> dragon; wrmeta-adapter.ts có fetchWrMetaLaneDirectory (duo -> dragon) & reconcileChampionLanesWithWrMeta', () => {
    const cnSrc = fs.readFileSync(path.join(SCRIPTS_DIR, 'sync/adapters/cn-adapter.ts'), 'utf-8');
    expect(cnSrc).toMatch(/射手\s*:\s*['"]dragon['"]/);
    expect(cnSrc).toMatch(/双人路\s*:\s*['"]dragon['"]/);
    expect(cnSrc).toMatch(/下路\s*:\s*['"]dragon['"]/);
    expect(cnSrc).toMatch(/发育路\s*:\s*['"]dragon['"]/);

    const wmSrc = fs.readFileSync(path.join(SCRIPTS_DIR, 'sync/adapters/wrmeta-adapter.ts'), 'utf-8');
    expect(wmSrc).toContain('fetchWrMetaLaneDirectory');
    expect(wmSrc).toContain('reconcileChampionLanesWithWrMeta');
    expect(wmSrc).toMatch(/duo\s*:\s*['"]dragon['"]/);
  });

  it('C20.2: dictionary.json xếp sạch 19 AD thuần vào dragon (0 baron), 4 AD đa đường đủ dragon & tổng tướng Đường Rồng >= 23', () => {
    const dict = readJson<DictionaryData>('dictionary.json');
    const byId = new Map(dict.champions.map((c) => [c.id, c]));

    const dragonChamps = dict.champions.filter((c) => c.primaryLanes.includes('dragon'));
    expect(dragonChamps.length).toBeGreaterThanOrEqual(23);

    for (const id of PURE_DRAGON_ADCS) {
      const champ = byId.get(id);
      expect(champ, `Thiếu tướng ${id} trong dictionary.json`).toBeDefined();
      expect(champ!.primaryLanes[0], `${id} phải có đường chính là dragon`).toBe('dragon');
      expect(champ!.primaryLanes, `${id} là AD thuần, không được nằm ở baron`).not.toContain('baron');
    }

    for (const [id, expectedLanes] of Object.entries(FLEX_DRAGON_ADCS)) {
      const champ = byId.get(id);
      expect(champ, `Thiếu tướng ${id}`).toBeDefined();
      expect(champ!.primaryLanes[0], `${id} sai đường chính`).toBe(expectedLanes[0]);
      for (const lane of expectedLanes) {
        expect(champ!.primaryLanes, `${id} thiếu đường ${lane}`).toContain(lane);
      }
    }

    // Nhóm xạ thủ đặc thù vẫn giữ đúng đường đặc thù
    expect(byId.get('akshan')?.primaryLanes).toContain('mid');
    expect(byId.get('kindred')?.primaryLanes).toContain('jungle');
    expect(byId.get('nilah')?.primaryLanes).toContain('jungle');
  });

  it('C20.3: builds-wrmeta.json cập nhật lane="dragon" cho toàn bộ 22 tướng Đường Rồng chủ lực (không còn dính baron cũ)', () => {
    const builds = readJson<BuildsWrMetaData>('builds-wrmeta.json');
    for (const id of PRIMARY_DRAGON_BUILDS) {
      const b = builds.builds[id];
      expect(b, `Thiếu build cho ${id}`).toBeDefined();
      expect(b.lane, `Build của ${id} đang bị sai lane=${b.lane}`).toBe('dragon');
    }
  });

  it('C20.4: meta-cn.json giữ nguyên đủ 5 bậc rank & 5 đường; dictionary/builds/quick-guides giữ 0 chữ Trung và 0 ảnh gtimg', () => {
    const meta = readJson<MetaCnData>('meta-cn.json');
    const tiers = new Set(meta.rows.map((r) => r.rankTier));
    for (const t of ['diamond_plus', 'master_plus', 'challenger_plus', 'sovereign', 'legendary'] as const) {
      expect(tiers.has(t), `meta-cn.json thiếu bậc rank ${t}`).toBe(true);
    }
    const lanes = new Set(meta.rows.map((r) => r.lane));
    for (const l of ['baron', 'jungle', 'mid', 'dragon', 'support'] as const) {
      expect(lanes.has(l), `meta-cn.json thiếu đường ${l}`).toBe(true);
    }

    const cjkRe = /[\u4E00-\u9FFF]/;
    for (const file of ['dictionary.json', 'builds-wrmeta.json', 'quick-guides.json']) {
      const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf-8');
      expect(cjkRe.test(raw), `${file} bị lọt ký tự Trung Quốc`).toBe(false);
      expect(raw, `${file} bị lọt URL game.gtimg.cn`).not.toContain('game.gtimg.cn');
    }
  });
});
